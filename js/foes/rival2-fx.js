'use strict';
// The rival, duel 2 (plan 25 §3.1): his new poses, what he holds (a scabbard, a sword thrown away, a sheathed sword,
// a blade stabbed into the floor), the ember (his second blade of gold lightning, hung on the far side of the hero),
// the effects of his eight new moves, their sounds, his serious idle, and his duel 2 rules shown as icons. The moves
// and rules are in js/foes/rival2-moves.js. Everything stays in his look: gold-white lightning (RV_EL), flash steps,
// flips, called names.
//
// New pose channels (every pose gets them, so blends never jump): dz (up the field, for Comet Tail's curve), nos (the
// sword not in his hand), scb (1: the scabbard in his hand; 2: the sword sheathed at his hip), sunk (the blade's
// point under the floor, clipped), plant (rival.js rvAng: the floor rule off).

// ---------------------------------------------------------------- poses
{
  const P = RV_POSES_ALL, B = { fl: 1, fire: 0.35, face: 0, turn: 0, dz: 0, nos: 0, scb: 0, sunk: 0, plant: 0 };
  for (const n in P) for (const c in B) if (P[n][c] == null) P[n][c] = c === 'fl' || c === 'fire' ? P[n][c] : B[c];
  const add = (n, o) => { P[n] = Object.assign({}, CAST_BASE, B, o); };
  const A = (n, o) => Object.assign({}, P[n], o);
  // ---- Comet Tail: set low facing them; turned away and sprinting off right and up the field; round at the top of the
  // curve (facing them again); back in along the floor; down into a slide with the blade trailing low; the rising cut
  // carries him up; a front flip (tucked, the blade held out); the heel-drop cut down onto them; landed, turned away;
  // pointing behind him without a look; turned back round
  add('ctSet', A('ready', { adv: 0, drop: 4, lean: 3, tip: 2, wa: 150, rEx: -4, rEy: -15, rHx: -7, rHy: -12, fire: 1.0 }));
  // (2026-12-10) the loop kept on screen and round: the edge is about adv -0.2 from where he stands
  add('ctOut1', A('dash', { adv: -0.1, dz: 8, fl: 0, lean: 6, fire: 1.2 }));
  add('ctOut2', A('dash', { adv: -0.19, dz: 24, fl: 0, lean: 5, ff: 9, fb: -11, fire: 1.3 }));
  add('ctTurn', A('dash', { adv: -0.14, dz: 42, fl: 1, lean: 3, ff: 11, fb: -8, fire: 1.3 }));
  add('ctTop', A('dash', { adv: 0.06, dz: 52, fl: 1, lean: 5, ff: 13, fb: -12, fire: 1.35 }));
  add('ctBack', A('dash', { adv: 0.32, dz: 40, lean: 7, ff: 13, fb: -12, fire: 1.4 }));
  add('ctBack2', A('dash', { adv: 0.6, dz: 18, lean: 8, ff: 13, fb: -12, fire: 1.45 }));
  add('ctLow', A('ksG', { adv: 0.86, dz: 0, drop: 7, lean: 4, fire: 1.5 }));
  add('ctSlide', A('ks', { adv: 1.02, wa: 172, rEx: -4, rEy: -14, rHx: -8, rHy: -9, tip: -8, fire: 1.6 }));
  add('ctRise', A('ri', { adv: 1.12, air: 10, fire: 1.8 }));
  add('ctRiseF', A('riF', { adv: 1.16, air: 30, fire: 1.8 }));
  add('ctFlA', A('flA', { adv: 1.18, air: 44, turn: 110, wa: -40, fire: 1.8 }));
  add('ctFlB', A('flB', { adv: 1.2, air: 46, turn: 225, fire: 1.8 }));
  add('ctFlC', A('flC', { adv: 1.18, air: 28, turn: 318, rEx: -3, rEy: -27, rHx: -2, rHy: -33, wa: -128, fire: 1.9 }));
  add('ctDrop', A('fc', { adv: 1.12, air: 6, turn: 360, drop: 6, lean: 7, fby: 5, tip: 8, wa: 52, rHx: 13, rHy: -14, fire: 2.0 }));
  add('ctLand', A('lkCr', { adv: 0.94, air: 0, fl: 0, turn: 360, drop: 8, wa: 40, rEx: 6, rEy: -15, rHx: 11, rHy: -11, fire: 1.4 }));
  add('ctPoint', A('poseA', { adv: 0.94, fl: 0, turn: 360, tip: -10, lean: -1, lEx: -6, lEy: -24, lHx: -15, lHy: -25, face: 1, fire: 1.2 }));
  add('ctPoint2', A('ctPoint', { lHx: -17, lHy: -27, tip: -12 }));
  add('ctTurnB', A('poseA', { adv: 0.94, fl: 1, turn: 360, fire: 0.8 }));
  // ---- Kingfisher: wound low; the arm whipped straight up and the sword let go (nos); the scabbard off his hip; the
  // skim in with it; a jab to the chest and a bonk on the head; a step back, hand on his hip, grinning; the hand up
  // behind him without a look; the catch; wound over and down in one cut
  add('kfWind', A('rbG', { adv: 0, drop: 6, lean: 2, tip: 4, fire: 1.2 }));
  add('kfThrow', { ff: 5, fb: -5, drop: 0, lean: -2, tip: -12, rEx: 3, rEy: -31, rHx: 4, rHy: -41, wa: -90, lEx: 6, lEy: -19, lHx: 9, lHy: -16, fire: 1.6 });
  add('kfLet', A('kfThrow', { nos: 1, rHy: -42, tip: -14 }));
  add('kfDraw', { nos: 1, scb: 1, ff: 6, fb: -5, drop: 2, lean: 1, tip: -6, rEx: -3, rEy: -18, rHx: -2, rHy: -14, wa: 150, lEx: 6, lEy: -20, lHx: 9, lHy: -18, fire: 0 });
  add('kfDash', A('dash', { nos: 1, scb: 1, wa: 165, fire: 0 }));
  add('kfS1G', A('thG', { nos: 1, scb: 1, wa: -6, fire: 0, face: 0 }));
  add('kfS1', A('th', { nos: 1, scb: 1, adv: 1.04, fire: 0, face: 1 }));
  add('kfS1F', A('kfS1', { rHx: 11, lean: 4 }));
  add('kfS2G', { adv: 1, nos: 1, scb: 1, ff: 9, fb: -7, drop: 1, lean: 0, tip: -4, rEx: 2, rEy: -29, rHx: 5, rHy: -36, wa: -110, lEx: 7, lEy: -18, lHx: 3, lHy: -15, fire: 0, face: 0 });
  add('kfS2', A('kfS2G', { drop: 3, lean: 5, rEx: 8, rEy: -26, rHx: 14, rHy: -28, wa: 24, face: 1 }));
  add('kfS2F', A('kfS2', { rHy: -30, wa: 6 }));
  add('kfCock', { adv: 0.86, nos: 1, ff: 5, fb: -4, lean: -2, tip: -10, rEx: 4, rEy: -18, rHx: 3, rHy: -14, wa: 60, lEx: 7, lEy: -18, lHx: 3, lHy: -15, fire: 0, face: 0 });
  add('kfReach', A('kfCock', { adv: 0.9, rEx: -1, rEy: -31, rHx: -3, rHy: -41, wa: -95, tip: -8, face: 1 }));
  add('kfCatch', A('kfReach', { nos: 0, fire: 1.6, rHy: -40 }));
  add('kfCatchG', A('fcG', { adv: 0.98, fire: 1.8, face: 0 }));
  add('kfCut', A('fc', { adv: 1.08, drop: 7, lean: 7, fire: 2.0 }));
  add('kfCutF', A('fcF', { adv: 1.08, drop: 7, fire: 1.6 }));
  // ---- Thunder Road: in, the point set at their feet; walking backward away from them (feet in turn), dragging it;
  // the blade swung up and sheathed (scb 2); the draw stance; coiled; gone along the line; the draw cut through them
  // and out past; sheathed again behind them, his back to them
  const drag = { wa: 58, rEx: 3, rEy: -16, rHx: 10, rHy: -12, lean: -1, tip: -6, lEx: 7, lEy: -18, lHx: 3, lHy: -15, fire: 1.2 };
  add('trIn', A('blink', { adv: 0.9, wa: 60, fire: 1.4 }));
  add('trSet', A('ready', Object.assign({}, drag, { adv: 0.9, drop: 3 })));
  add('trDragA', A('ready', Object.assign({}, drag, { adv: 0.7, ff: 3, fb: -8, drop: 1 })));
  add('trDragB', A('ready', Object.assign({}, drag, { adv: 0.5, ff: 8, fb: -3, drop: 0 })));
  add('trDragA2', A('trDragA', { adv: 0.3 }));
  add('trDragB2', A('trDragB', { adv: 0.1 }));
  add('trSheathG', { adv: 0.02, ff: 5, fb: -5, drop: 1, lean: -1, tip: -8, rEx: 3, rEy: -27, rHx: 6, rHy: -33, wa: -70, lEx: 4, lEy: -17, lHx: -1, lHy: -15, fire: 1.4, face: 0 });
  add('trSheath', A('trSheathG', { nos: 1, scb: 2, rEx: -3, rEy: -18, rHx: -1, rHy: -15, wa: 170, tip: -4 }));
  add('trIai', { adv: 0, nos: 1, scb: 2, ff: 10, fb: -9, drop: 5, lean: 4, tip: 2, rEx: -2, rEy: -17, rHx: 1, rHy: -15, wa: 170, lEx: 3, lEy: -16, lHx: -1, lHy: -14, fire: 0, face: 2 });
  add('trIai2', A('trIai', { drop: 7, lean: 6 }));
  add('trIai3', A('trIai', { drop: 8, lean: 7, tip: 4 }));
  add('trGo', A('trIai3', { adv: 0.96, drop: 7, lean: 8 }));
  add('trDraw', { adv: 1, bk: 0.3, scb: 2, ff: 16, fb: -13, drop: 6, lean: 7, tip: 4, rEx: 7, rEy: -20, rHx: 15, rHy: -22, wa: -18, lEx: -6, lEy: -17, lHx: -2, lHy: -14, fire: 2.0, face: 2 });
  add('trDrawF', A('trDraw', { bk: 1.0, rHx: 9, rHy: -31, wa: -88, lean: 4, drop: 4 }));
  add('trSheathB', A('trSheath', { adv: 1, bk: 1.0, nos: 0, scb: 2, rEx: -2, rEy: -18, rHx: 1, rHy: -15, wa: 172, fire: 0.8, face: 2 }));
  add('trClick', A('trSheathB', { nos: 1, tip: -8 }));
  // ---- Your Move: the hero's own stance (low, the blade forward, the free hand back, a grin); his burst in; the
  // hero's three cuts in the rival's body; the hero's finish held; a wink
  add('ymStance', A('ready', { adv: 0, drop: 5, lean: 3, tip: 0, wa: 22, rEx: 2, rEy: -16, rHx: 8, rHy: -16, lEx: -6, lEy: -18, lHx: -11, lHy: -13, fire: 1.0, face: 0 }));
  add('ymDash', A('dash', { fire: 1.2 }));
  add('ymGA', A('fcG', { fire: 1.2 })); add('ymCA', A('fc', { fire: 1.3 })); add('ymFA', A('fcF', { fire: 1.2 }));
  add('ymGB', A('rbG', { fire: 1.2 })); add('ymCB', A('rb', { fire: 1.3 })); add('ymFB', A('rbF', { fire: 1.2 }));
  add('ymGC', A('ohG', { fire: 1.4 })); add('ymCoil', A('ohG', { drop: 3, lean: -4, tip: -10, fire: 1.6 }));
  add('ymCC', A('oh', { fire: 1.8 })); add('ymFC', A('ohF', { fire: 1.5 }));
  add('ymHold', A('ohF', { tip: -4, fire: 1.2, face: 0 }));
  add('ymWink', A('ymHold', { tip: -8, face: 1 }));
  // ---- Birdcage: lifted point down in both hands; stabbed into the floor before him (sunk); leaning on the pommel, the
  // free hand on his hip; a shift of weight; the free hand to the grip (the tell); both hands, sunk into his knees;
  // wrenched up out of the floor
  add('bcLift', { ff: 5, fb: -5, drop: 0, lean: 0, tip: -8, rEx: 4, rEy: -30, rHx: 8, rHy: -38, wa: 90, lEx: 5, lEy: -29, lHx: 8, lHy: -37, fire: 1.4 });
  add('bcStab', { plant: 1, sunk: 1, ff: 9, fb: -7, drop: 6, lean: 5, tip: 6, rEx: 6, rEy: -19, rHx: 11, rHy: -18, wa: 90, lEx: 6, lEy: -19, lHx: 11, lHy: -19, fire: 2.0 });
  add('bcLean', { plant: 1, sunk: 1, ff: 9, fb: -2, drop: 0, lean: 4, tip: -6, rEx: 6, rEy: -20, rHx: 11, rHy: -19, wa: 90, lEx: 7, lEy: -18, lHx: 3, lHy: -15, fire: 1.4 });
  add('bcLean2', A('bcLean', { lean: 3, tip: -8, drop: 1 }));
  add('bcHand', A('bcLean', { lEx: 7, lEy: -20, lHx: 11, lHy: -20, tip: -2, drop: 2, fire: 1.8 }));
  add('bcGrip', A('bcHand', { drop: 6, lean: 6, tip: 4, fire: 2.2 }));
  add('bcPull', A('arRise', { plant: 0, sunk: 0, rHy: -34, lEx: 4, lEy: -24, lHx: 6, lHy: -30, fire: 2.4 }));
  add('bcPullF', A('bcPull', { rHy: -36, tip: -10 }));
  // ---- the ember's turn (his body, if he isn't holding a pose): watching, serious
  add('srWatch', A('ready', { face: 2, fire: 0.8, tip: -4 }));
  // ---- Twin Suns: in with a flash step; set; between his cuts, a half step back as the ember passes, chin up
  add('tsIn', A('blink', { adv: 1, fire: 1.6 }));
  add('tsSet', A('ready', { adv: 1, fire: 1.6, face: 2 }));
  add('tsWait', A('ready', { adv: 0.9, drop: 3, lean: -2, tip: -6, wa: -30, rEx: 3, rEy: -22, rHx: 6, rHy: -27, fire: 1.6, face: 2 }));
  add('tsWait2', A('tsWait', { adv: 0.86, lean: -4, tip: -10 }));
  // ---- Heaven's Applause: the salute (the blade upright before his face, hilt at his chin); held, lit; flicked down and
  // out to his side; down in front of them out of the air; up; the deep bow (the blade held out to his side, the free
  // hand on his chest); deeper; up out of it
  add('haSalute', { ff: 3, fb: -3, drop: 0, lean: -1, tip: -2, rEx: 3, rEy: -20, rHx: 4, rHy: -25, wa: -90, lEx: 7, lEy: -18, lHx: 3, lHy: -15, fire: 1.0, face: 2 });
  add('haSalute2', A('haSalute', { tip: 2, fire: 2.0 }));
  add('haFlick', A('haSalute', { rEx: 6, rEy: -17, rHx: 11, rHy: -13, wa: 70, tip: -6, fire: 2.2 }));
  add('haLand', A('lkCr', { adv: 0.8, air: 0, fire: 1.6, face: 2 }));
  add('haStand', A('poseA', { adv: 0.8, fire: 1.2, face: 2 }));
  add('haBow', { adv: 0.8, ff: 6, fb: -6, drop: 2, lean: 9, tip: 14, rEx: -2, rEy: -17, rHx: -8, rHy: -15, wa: 165, lEx: 9, lEy: -19, lHx: 5, lHy: -21, fire: 0.8, face: 2 });
  add('haBow2', A('haBow', { lean: 10, tip: 16, drop: 3 }));
  add('haRise', A('poseA', { adv: 0.8, face: 0, fire: 0.6 }));
  // (the catch) his own bolt back into him: thrown up and back out of the bow, the sword flung out wide; two steps back,
  // the free hand flat on his chest; standing, looking down at it
  add('haHit', { adv: 0.74, ff: 3, fb: -9, drop: 1, lean: -7, tip: -12, rEx: -6, rEy: -22, rHx: -13, rHy: -26, wa: -150, lEx: 2, lEy: -22, lHx: 6, lHy: -28, fire: 2.4, face: 2 });
  add('haStumble', { adv: 0.62, ff: 7, fb: -6, drop: 3, lean: -3, tip: 6, rEx: -4, rEy: -16, rHx: -7, rHy: -12, wa: 150, lEx: 6, lEy: -20, lHx: 3, lHy: -23, fire: 1.2, face: 2 });
  add('haStumble2', A('haStumble', { adv: 0.58, ff: 4, fb: -4, drop: 1, lean: 1, tip: 10 }));
  // ---- serious, standing by (no twirl): and the wipe of his mouth with the back of his hand
  add('srIdle', A('idle', { face: 2, tip: -4 }));
  add('srWipe', A('idle', { face: 2, lEx: 8, lEy: -24, lHx: 7, lHy: -31, tip: 2 }));
}

// ---------------------------------------------------------------- what he holds (rival.js draw, wrapped)
// No sword in his hand (thrown up, or sheathed): only the scabbard in it (scb 1) or the sword sheathed at his hip
// (scb 2). The scabbard: dark wood bound in gold, a gold chape at its end and a gold throat; sheathed, the hilt shows.
const RV2_DRAW = { p: null };
function rv2Scab(H, ang, R, len = 27) {
  const at = castAt(H, ang);
  prPart(); prCap(at(-1), at(len - 2), 1.6, 1.2, R.grip, 0);
  prPart(); prCap(at(len - 3), at(len), 1.4, 1.0, R.gold, 0);
  prPart(); prCap(at(-1.5), at(0.8), 1.8, 1.8, R.gold, 0);
  for (const k of [7, 14, 21]) prDot(at(k, -1.2), R.gold.m);
}
function rv2Sheathed(G, R) {
  // at the near hip, slung back and down: the scabbard, and the hilt forward of it (the gold guard, the grip, the pommel)
  const h = { x: G.front.H.x + 1, y: G.hipY + 1 };
  rv2Scab(h, 158, R, 26);
  const at = castAt(h, -22);
  prPart(); prCap(at(0), at(5), 0.9, 0.9, R.grip, 0); prPart(); prEll(at(5.8), 1.1, 1.1, R.gold);
  prPart(); prCap(at(-0.4, -3), at(-0.4, 3), 0.9, 0.9, R.gold); prDot(at(-0.4, 0), RV_STONE[0]);
}
if (typeof rvSword === 'function' && !rvSword.rv2) {
  const sw0 = rvSword, draw0 = ART.rivalGC.draw;
  rvSword = function (H, ang, R) {
    const p = RV2_DRAW.p;
    if (p && (p.scb || 0) > 1.5) rv2Sheathed(rvRig(p), R);
    if (p && (p.nos || 0) > 0.5) { if ((p.scb || 0) > 0.5 && (p.scb || 0) < 1.5) rv2Scab(H, ang, R); return; }
    sw0(H, ang, R);
  };
  rvSword.rv2 = true;
  ART.rivalGC.draw = function (p, st, o) { RV2_DRAW.p = p; try { return draw0.call(this, p, st, o); } finally { RV2_DRAW.p = null; } };
  ART.rival = ART.rivalGC;
}

// ---------------------------------------------------------------- where he is, from his move's own track
// (the path planned from the pose keys, on the fight clock: where his hand and point are at time t)
function rv2At(V, a, t) {
  const A = ART.rivalGC, p = poseAt(actionKeys(a), A.poses, A.rest, t), st = V.strikeAt(a);
  const x = Math.round(lerp(a.actor.x, st.x, p.adv || 0) + V.pastOf(a, p)), y = Math.round(lerp(a.actor.y, st.y, p.adv || 0) - (p.dz || 0));
  const G = rvRig(p), ang = rvAng(G, p), at = castAt(G.hand, ang), fl = (p.fl || 0) > 0.5, w = q => ({ x: fl ? x - q.x - 0.5 : x + q.x, y: y + q.y });
  return { p, x, y, hand: w(G.hand), tip: w(at(RV_BLADE * G.bl)), fl, ang: fl ? 180 - ang : ang };
}
const rv2Hero = F => F.living('hero').find(q => q.kind === 'hero') || F.living('hero')[0] || F.units[0];

// ---------------------------------------------------------------- a blade drawn straight onto the stage
// (the thrown sword, in steel; the ember, in light). x, y: its guard; ang: where its point goes (degrees); k: 0..1 along
// it lit by a pulse (or -1)
const RV2_STEEL = ['#6a4010', '#c48a2c', '#f2c862', '#fff4d4'],          // (plan 42) gold like his blade in hand
      RV2_GOLD = ['#6a4610', '#b8862a', '#f0c860', '#fff0b8'];
function rv2Blade(q, x, y, ang, o = {}) {
  const a = ang * D2R, ux = Math.cos(a), uy = Math.sin(a), L = o.len || 28, light = !!o.light, al = o.a == null ? 1 : o.a;
  const half = [[0, 1.6], [0.05, 2.7], [0.8, 2.3], [0.93, 1.4], [1, 0.2]];
  const hw = k => { for (let j = 1; j < half.length; j++) if (k <= half[j][0]) return lerp(half[j - 1][1], half[j][1], (k - half[j - 1][0]) / (half[j][0] - half[j - 1][0])); return 0; };
  const x0 = Math.floor(Math.min(x, x + ux * L) - 6), x1 = Math.ceil(Math.max(x, x + ux * L) + 6), y0 = Math.floor(Math.min(y, y + uy * L) - 6), y1 = Math.ceil(Math.max(y, y + uy * L) + 6);
  const put = (px, py, c, aa) => { q.globalAlpha = al * aa; q.fillStyle = c; q.fillRect(px, py, 1, 1); };
  for (let py = y0; py <= y1; py++) for (let px = x0; px <= x1; px++) {
    const dx = px + 0.5 - x, dy = py + 0.5 - y, s = dx * ux + dy * uy, w = -uy * dx + ux * dy;
    // the grip and pommel behind the guard, the guard across
    if (s < -0.5 && s > -6 && Math.abs(w) < 1) { put(px, py, light ? RV_EL[2] : '#561a14', light ? 0.7 : 1); continue; }
    if (s >= -1 && s < 1.2 && Math.abs(w) < 4) { put(px, py, light ? RV_EL[3] : Math.abs(w) > 3 ? RV2_GOLD[1] : RV2_GOLD[2], 1); continue; }
    const k = (s - 1.2) / (L - 1.2);
    if (k < 0 || k > 1 || Math.abs(w) > hw(k)) continue;
    const edge = Math.abs(w) > hw(k) - 0.85, pulse = o.k != null && o.k >= 0 && Math.abs(k - o.k) < 0.12;
    if (light) put(px, py, pulse ? '#ffffff' : edge ? RV_EL[2] : Math.abs(w) < 0.9 ? RV_EL[4] : RV_EL[3], edge ? 0.75 : 0.95);
    else put(px, py, edge ? ((w < 0) === (ux >= 0) ? RV2_STEEL[3] : RV2_STEEL[1]) : Math.abs(w) < 0.95 && k < 0.88 ? (k < 0.3 ? '#fff6d6' : '#ffe08a') : RV2_STEEL[2], 1);
  }
  q.globalAlpha = 1;
}

// ---------------------------------------------------------------- the ember (plan 25 rule 2)
// It hangs on the far side of the hero, a little up, its point at them, bobbing; arcs crawl on it. Its own moves:
//  Ember's Cut: drawn back (0.3-0.7), the pulse along it (0.8), one turn where it hangs (0.9-1.15), through them from
//  behind (1.30), stopped on the near side with a ring, and back round over them to its place (1.5-2.2).
//  Twin Suns: the same cut, quicker, at 1.90 and 2.90; at 3.60 down across them from high behind (the cross).
// Its place each frame comes from the fight clock, planned from the move's start (never the pose clock).
function rv2EmberAt(V, r, t) {
  const F = V.F, h = rv2Hero(F), hx = h.x, hy = h.y, R = r.mem.rv2, E = R.ember;
  const rest = { x: hx - 40, y: hy - 30 + Math.round(Math.sin(t * 2.2) * 1.5), ang: 8, k: -1 };
  const a = F.act && F.act.actor === r ? F.act : F.lastAct && F.lastAct.actor === r && t - F.lastAct.t0 < 6 ? F.lastAct : null;
  if (!a) return rest;
  const q = t - a.t0, L = (p0, p1, s) => ({ x: lerp(p0.x, p1.x, s), y: lerp(p0.y, p1.y, s), ang: lerp(p0.ang, p1.ang, s), k: -1 });
  const cut = (c, back, spin) => {          // one cut through them landing at c (seconds from the move's start)
    const pb = { x: hx - 66, y: hy - 34, ang: -6 }, pt = { x: hx + 34, y: hy - 22, ang: 8 }, ps = { x: hx + 50, y: hy - 22, ang: 8 };
    const s0 = c - back;          // drawn back from here
    if (q < s0) return null;
    if (q < s0 + 0.4) return L(rest, pb, smooth((q - s0) / 0.4));
    if (q < c - 0.5) return Object.assign(L(pb, pb, 0), { k: -1 });
    if (q < c - 0.15) { const s = (q - (c - 0.5)) / 0.35; return { x: pb.x, y: pb.y, ang: pb.ang + (spin ? 360 * smooth(clamp((s - 0.3) / 0.7, 0, 1)) : 0), k: clamp(s * 1.6, 0, 1) }; }
    if (q < c) return L(pb, pt, easeIn((q - (c - 0.15)) / 0.15));
    if (q < c + 0.14) return L(pt, ps, easeOut((q - c) / 0.14));
    if (q < c + 0.3) return L(ps, ps, 0);
    if (q < c + 0.95) { const s = smooth((q - c - 0.3) / 0.65), p = L(ps, rest, s); p.y -= Math.round(36 * Math.sin(Math.PI * s)); p.ang = 8 - 360 * s; return p; }
    return null;
  };
  if (a.id === 'rvEmber') return cut(1.30, 1.0, true) || rest;
  if (a.id === 'rv2Twin') {
    for (const c of [1.90, 2.90]) { const p = q < c + 0.95 ? cut(c, 0.62, false) : null; if (p) return p; }
    // the cross: from high behind, down across them
    const c = 3.60, hi = { x: hx - 46, y: hy - 64, ang: 40 }, lo = { x: hx + 26, y: hy - 2, ang: 40 };
    if (q >= c - 0.6 && q < c - 0.15) { const s = smooth((q - (c - 0.6)) / 0.45), p = L(rest, hi, s); p.k = clamp((q - (c - 0.5)) / 0.35, 0, 1); return p; }
    if (q >= c - 0.15 && q < c) return L(hi, lo, easeIn((q - (c - 0.15)) / 0.15));
    if (q >= c && q < c + 0.4) return L(lo, lo, 0);
    if (q >= c + 0.4 && q < c + 1.2) { const s = smooth((q - c - 0.4) / 0.8), p = L(lo, rest, s); p.y -= Math.round(30 * Math.sin(Math.PI * s)); p.ang = 40 - 32 * s; return p; }
    return rest;
  }
  return rest;
}
FX_KINDS.rv2Ember = function (q, e, u, dt, t) {
  const tq = Math.floor(t * 30), al = e.a;
  if (al <= 0.02) return;
  // a soft halo, the blade of light, arcs crawling on it and jumping off
  const a = e.ang * D2R, ux = Math.cos(a), uy = Math.sin(a), mx = e.x + ux * 14, my = e.y + uy * 14;
  q.globalAlpha = 0.16 * al; q.fillStyle = RV_EL[2]; q.fillRect(Math.round(mx - 12), Math.round(my - 5), 24, 10); q.globalAlpha = 1;
  rv2Blade(q, Math.round(e.x), Math.round(e.y), e.ang, { light: true, a: al * (tq % 4 === 0 ? 0.82 : 1), k: e.k });
  if (al > 0.5 && hash2(tq >> 1, 3, 901) < 0.55) {
    const s0 = 4 + 22 * hash2(tq, 1, 902), off = (hash2(tq, 2, 903) - 0.5) * 16;
    trBoltDraw(q, e.x + ux * s0, e.y + uy * s0, e.x + ux * (s0 + 8) - uy * off, e.y + uy * (s0 + 8) + ux * off, 1900 + tq, 2, 1, { thin: true, forks: 0.2, pal: RV_EL });
  }
  // the pulse running to its point: a bright bead, and arcs off it
  if (e.k >= 0 && e.k <= 1) { const px = e.x + ux * (2 + 26 * e.k), py = e.y + uy * (2 + 26 * e.k); Fx.star && null; q.fillStyle = '#ffffff'; q.fillRect(Math.round(px) - 1, Math.round(py) - 1, 3, 3); trBoltDraw(q, px, py, px - uy * 10, py + ux * 10, 1950 + tq, 2, 1, { thin: true, pal: RV_EL }); }
};

// what of his state shows (rival.js state, wrapped): no blade light without a blade; the sunk blade clipped at the
// floor; the ember, each frame
if (!ART.rivalGC.state.rv2) {
  const st0 = ART.rivalGC.state;
  ART.rivalGC.state = function (v, p, t, a) {
    st0.call(this, v, p, t, a);
    if ((p.nos || 0) > 0.5) v.rvBlade = null;
    if ((p.sunk || 0) > 0.5) { v.rvSunk = v.u.y + 2; v.clipY = v.rvSunk; v.rv2Sunk = true; }
    else if (v.rv2Sunk) { v.rvSunk = null; v.clipY = null; v.rv2Sunk = false; }
    const R = v.u.mem && v.u.mem.rv2, V = View, F = V.F;
    if (!R || !F) return;
    const E = R.ember, lit = E.on && !v.u.broken && !v.u.down;
    v.rv2EA = clamp((v.rv2EA || 0) + (lit ? 1 : -1) / 12, 0, 1);
    if (E.litT != null && F.t - E.litT < 0.7) v.rv2EA = Math.min(v.rv2EA, clamp((F.t - E.litT - 0.25) / 0.3, 0, 1));
    if (v.rv2EA > 0.02 && rv2Hero(F)) { const e = rv2EmberAt(V, v.u, F.t); Fx.kind('rv2Ember', Object.assign({ t0: t, life: 1 / 30, a: v.rv2EA }, e)); }
  };
  ART.rivalGC.state.rv2 = true;
}

// ---------------------------------------------------------------- his serious idle (rule 4), and the wipe
if (!ART.rivalGC.idle.rv2) {
  const id0 = ART.rivalGC.idle;
  ART.rivalGC.idle = function (p, t, id, c) {
    const F = View.F, u = F && F.units[id], R = u && u.mem && u.mem.rv2;
    if (!R || !R.halfT) return id0.call(this, p, t, id, c);
    // no twirl, no flourish: he breathes, watches, and once wipes his mouth with the back of his hand
    castBreath(p, t, id); p.gls = 0; p.face = 2; p.tip = Math.min(p.tip, -2);
    const T = F.t - R.halfT, k = castBump(T, 0.35, 1.7, 0.3, 0.35);
    if (k) { const W = RV_POSES_ALL.srWipe, s = smooth(clamp((Math.floor(T * 30) / 30 - 0.6) / 0.5, 0, 1)); for (const n of ['lEx', 'lEy', 'lHx', 'lHy', 'tip']) p[n] += (W[n] + (n === 'lHx' ? -6 * s : 0) - p[n]) * k; }
  };
  ART.rivalGC.idle.rv2 = true;
}

// ---------------------------------------------------------------- the camera and the dark (Heaven's Applause)
const RV2_HA_CAM = [[0, null], [0.3, 'R'], [2.3, 'R'], [2.6, 'Rup'], [2.85, 'H'], [3.75, 'H'], [3.95, 'Hw'], [4.1, 'H'], [4.95, 'H'], [5.15, 'Hw'], [5.3, 'H'], [5.9, 'H'], [6.3, 'B'], [6.9, 'B'], [7.15, 'Hp'], [7.9, 'Hp'], [8.6, null]];
if (!ART.rivalGC.cineCam.rv2) {
  const cc0 = ART.rivalGC.cineCam, cd0 = ART.rivalGC.cineDark;
  ART.rivalGC.cineCam = function (V, a, t, c) {
    if (a.id !== 'rv2Applause') return cc0.call(this, V, a, t, c);
    if (Settings.motion === 'reduced') return null;
    const q = t - a.t0;
    if (q < 0 || q > 8.6) return null;
    const av = V.of(a.actor), tx = a.target.x, ty = a.target.y;
    const P = { R: { x: av.x - 6, y: a.actor.y - 30, z: 2.0 }, Rup: { x: av.x - 6, y: a.actor.y - 70, z: 1.5 }, H: { x: tx + 10, y: ty - 32, z: 1.75 }, Hw: { x: tx + 10, y: ty - 36, z: 1.55 },
      B: { x: (tx + av.x) / 2, y: ty - 30, z: 1.9 }, Hp: { x: tx + 8, y: ty - 34, z: 2.1 } }, at = k => (k ? P[k] : c);
    let i = 0;
    while (i < RV2_HA_CAM.length - 2 && q >= RV2_HA_CAM[i + 1][0]) i++;
    const [q0, k0] = RV2_HA_CAM[i], [q1, k1] = RV2_HA_CAM[i + 1], A = at(k0), B = at(k1), k = smooth(clamp((q - q0) / Math.max(0.01, q1 - q0), 0, 1));
    return { x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: lerp(A.z, B.z, k) };
  };
  ART.rivalGC.cineDark = function (V, a, t) {
    if (a.id !== 'rv2Applause') return cd0.call(this, V, a, t);
    const q = t - a.t0;
    // dark from the salute; darker still at the bow; lifting after the bolt
    return (0.45 * smooth(clamp((q - 0.4) / 0.6, 0, 1)) + 0.25 * smooth(clamp((q - 6.0) / 0.5, 0, 1))) * (1 - smooth(clamp((q - 7.6) / 0.7, 0, 1)));
  };
  ART.rivalGC.cineCam.rv2 = true;
}
// the fight clock slows for each burst of cuts (the view's rate; the presses keep the fight clock)
const RV2_HA_SLOW = [[2.88, 3.72], [4.08, 4.92], [5.28, 5.82]];
if (typeof View !== 'undefined' && !View.rate0.rv2) {
  const r0 = View.rate0;
  View.rate0 = function (t) {
    const F = this.F, a = F && F.act;
    let k = 1;
    if (a && a.id === 'rv2Applause' && Settings.motion !== 'reduced') { const q = t - a.t0; for (const [s, e] of RV2_HA_SLOW) if (q > s - 0.1 && q < e + 0.1) k = Math.min(k, lerp(1, 0.6, smooth(clamp(Math.min(q - (s - 0.1), e + 0.1 - q) / 0.1, 0, 1)))); }
    return r0.call(this, t) * k;
  };
  View.rate0.rv2 = true;
}

// ---------------------------------------------------------------- effects of the new moves
// (v0.89.1, plan 43, sheet C10) his gold cuts here are rvArc now (rvSlash: the sheet's arc, lightning laced along it), and
// the big strikes leave rvScar burned into the floor and the sheet's X (rival.js)
// Comet Tail's trail: his ground path (the run out, the curve, the run back, the slide) planned once from his keys,
// drawn as a ribbon of light that follows him and keeps coming after he stops: its head reaches the hero, along the
// floor, at the third blow. e.path: [[x, y]], e.hT: path index of the head at each moment (from e.t0)
FX_KINDS.rv2Trail = function (q, e, u, dt, t) {
  const P = e.path, n = P.length, tq = Math.floor(t * 30);
  const head = clamp((dt - e.d0) / e.dur, 0, 1) * (n - 1), tail = Math.max(0, head - e.len), fade = dt > e.d0 + e.dur ? 1 - clamp((dt - e.d0 - e.dur) / 0.25, 0, 1) : 1;
  if (fade <= 0 || head < 1) return;
  const at = s => { const i = Math.min(n - 2, Math.floor(s)), f = s - i; return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)]; };
  // the ribbon: thick and white near the head, thin and gold toward the tail, at body height, coming down to the floor
  // over the slide
  const H = s => lerp(14, 1, smooth(clamp((s / (n - 1) - 0.72) / 0.28, 0, 1)));
  let prev = null;
  for (let s = tail; s <= head; s += 0.5) {
    const [x, y] = at(s), k = (s - tail) / Math.max(1, head - tail), yy = y - H(s);
    if (prev) {
      rvGlowLine(q, prev[0], prev[1], x, yy, fade * (0.3 + 0.7 * k), k > 0.7 ? RV_EL[4] : RV_EL[3], RV_EL[2]);
      if (k > 0.45) rvGlowLine(q, prev[0], prev[1] - 2, x, yy - 2, fade * 0.4 * k, RV_EL[3], RV_EL[1]);
    }
    prev = [x, yy];
  }
  const [hx, hy0] = at(head), hy = hy0 - H(head);
  q.globalAlpha = fade; q.fillStyle = '#ffffff'; q.fillRect(Math.round(hx) - 1, Math.round(hy) - 1, 3, 3); q.globalAlpha = 1;
  for (let i = 0; i < 2; i++) if (hash2(i, tq, 911) < 0.7) trBoltDraw(q, hx, hy, hx + (hash2(i, tq, 912) - 0.3) * 18, hy + (hash2(i, tq, 913) - 0.5) * 12, 2000 + tq * 2 + i, 2, 1, { thin: true, forks: 0.3, pal: RV_EL });
};
// ...and its arrival: the comet striking along the floor into them, a fan of gold lines thrown up off the ground behind
// it, a flash standing on the spot
FX_KINDS.rv2CometHit = function (q, e, u, dt, t) {
  const k = 1 - u, tq = Math.floor(t * 30);
  if (k <= 0) return;
  for (let i = 0; i < 9; i++) {
    const A = (-160 + i * 17.5 + (hash2(i, 5, 921) - 0.5) * 8) * D2R, L = (14 + 30 * hash2(i, 6, 922)) * easeOut(Math.min(1, dt / 0.12));
    rvGlowLine(q, e.x, e.y, e.x + Math.cos(A) * L * e.dir, e.y + Math.sin(A) * L, k * (i % 2 ? 0.6 : 1));
  }
  if (dt < 0.12) for (let j = -3; j <= 3; j++) rvGlowLine(q, e.x + j, e.y, e.x + j, e.y - 44 * (1 - dt / 0.12), (1 - Math.abs(j) / 4) * (1 - dt / 0.12));
  if (tq % 2 === 0) trBoltDraw(q, e.x, e.y, e.x - e.dir * 30, e.y - 2, 2100 + tq, k > 0.5 ? 3 : 2, 0, { floorY: e.y + 2, forks: 0.4, pal: RV_EL });
};
// Kingfisher: the sword in the air on its own clock: up out of the top of the screen spinning, then back down spinning
// slower and slower into his hand, so it arrives turned to the angle he catches it at
FX_KINDS.rv2Sword = function (q, e, u, dt, t) {
  const T = e.t0 + dt, tq = Math.floor(t * 30);
  let x, y, ang;
  if (T < e.up1) { const s = (T - e.up0) / (e.up1 - e.up0); x = e.x0; y = lerp(e.y0, e.yTop, easeOut(clamp(s, 0, 1)) * 0.6 + clamp(s, 0, 1) * 0.4); ang = e.a0 - 1600 * (T - e.up0); }
  else if (T < e.dn0) return;
  else { const s = clamp((T - e.dn0) / (e.dn1 - e.dn0), 0, 1); x = lerp(e.x0, e.x1, s); y = lerp(e.yTop, e.y1, s * s); ang = e.a1 + 900 * Math.pow(e.dn1 - T, 2); }
  if (T > e.dn1 + 0.01) return;
  // a smear of it behind its spin
  q.globalAlpha = 0.3; q.fillStyle = RV_EL[2]; q.fillRect(Math.round(x) - 5, Math.round(y) - 5, 10, 10); q.globalAlpha = 1;
  const a = ang * D2R;
  rv2Blade(q, Math.round(x - Math.cos(a) * 13), Math.round(y - Math.sin(a) * 13), ang);
  if (hash2(tq, 1, 931) < 0.4) trBoltDraw(q, x, y, x + (hash2(tq, 2, 932) - 0.5) * 16, y + (hash2(tq, 3, 933) - 0.5) * 16, 2200 + tq, 2, 1, { thin: true, pal: RV_EL });
};
// the glint high up as it falls back (the tell): a four-point twinkle at the top of the screen over where he stands
FX_KINDS.rv2Glint = function (q, e, u, dt, t) {
  const tq = Math.floor(t * 30), r = 2 + Math.round(4 * Math.sin(Math.PI * u)) + (tq % 6 < 2 ? 1 : 0);
  for (let d = -r; d <= r; d++) { const a = 1 - Math.abs(d) / (r + 1); q.globalAlpha = a; q.fillStyle = Math.abs(d) < 2 ? '#ffffff' : RV_EL[3]; q.fillRect(Math.round(e.x) + d, Math.round(e.y), 1, 1); q.fillRect(Math.round(e.x), Math.round(e.y) + d, 1, 1); }
  q.globalAlpha = 0.5; q.fillStyle = RV_EL[2]; q.fillRect(Math.round(e.x) - 1, Math.round(e.y) - 1, 3, 3); q.globalAlpha = 1;
};
// Thunder Road's line: scratched into the floor from their feet to where his point drags it (e.x0 to the moving end),
// faint gold; lit from his end (e.lit: when); a flash along it as he rides it in (e.ride)
FX_KINDS.rv2Road = function (q, e, u, dt, t) {
  const T = e.t0 + dt, tq = Math.floor(t * 30), grow = clamp((T - e.g0) / (e.g1 - e.g0), 0, 1), x1 = lerp(e.x0, e.x1, grow), y = e.y;
  if (grow <= 0) return;
  const lit = clamp((T - e.lit) / 0.14, 0, 1), end = T > e.ride ? 1 - clamp((T - e.ride - 0.1) / 0.5, 0, 1) : 1;
  if (end <= 0) return;
  const n = Math.round(Math.abs(x1 - e.x0));
  for (let i = 0; i <= n; i++) {
    const x = Math.round(lerp(e.x0, x1, i / n)), fromHim = 1 - i / Math.max(1, n), on = lit > 0 && fromHim <= lit * 1.2 ? 1 : 0;
    const wob = hash2(x, 7, 941) < 0.15 ? 1 : 0;
    q.globalAlpha = end * (on ? 0.95 : 0.55); q.fillStyle = on ? (tq % 3 && hash2(x, tq, 942) < 0.85 ? RV_EL[3] : '#ffffff') : RV_EL[1]; q.fillRect(x, y - wob, 1, 1);
    if (on) { q.globalAlpha = end * 0.35; q.fillStyle = RV_EL[2]; q.fillRect(x, y - 1, 1, 1); q.fillRect(x, y + 1, 1, 1); }
  }
  q.globalAlpha = 1;
  // sparks off the dragged point while it's drawn
  if (grow < 1 && tq % 2 === 0) { q.fillStyle = '#ffffff'; q.fillRect(Math.round(x1), y - 1, 2, 2); trBoltDraw(q, x1, y, x1 + 6, y - 6 - 6 * hash2(tq, 1, 943), 2300 + tq, 2, 1, { thin: true, pal: RV_EL }); }
  if (lit > 0 && end > 0.5 && hash2(tq >> 1, 2, 944) < 0.5) { const x = lerp(e.x0, x1, hash2(tq, 3, 945)); trBoltDraw(q, x, y, x + (hash2(tq, 4, 946) - 0.5) * 12, y - 5, 2350 + tq, 1, 1, { thin: true, pal: RV_EL }); }
};
// a bolt walking up the line: a column standing up off it (w: how wide, bigger each time), bolts in it
FX_KINDS.rv2Step = function (q, e, u, dt, t) {
  const k = 1 - smooth(u), tq = Math.floor(t * 30), h = Math.round((26 + e.w * 4) * easeOut(Math.min(1, dt / 0.05)));
  if (k <= 0.04) return;
  for (let x = -e.w; x <= e.w; x++) { const z = Math.abs(x) / (e.w + 1); q.globalAlpha = k * (z > 0.6 ? 0.45 : 0.95); q.fillStyle = z < 0.35 ? RV_EL[4] : RV_EL[3]; q.fillRect(Math.round(e.x + x), Math.round(e.y - h * (1 - z * 0.4)), 1, Math.round(h * (1 - z * 0.4))); }
  q.globalAlpha = 1;
  trBoltDraw(q, e.x, e.y, e.x + (hash2(e.seed, 1, 951) - 0.5) * 10, e.y - h - 8, 2400 + e.seed * 7 + (Math.floor(dt * 24) >= 3 ? 1 : 0), trLvl(dt, 0.5), 1, { forks: 0.4, pal: RV_EL });
};
// Birdcage: bars of lightning standing round them on a ring (seen from the side, an ellipse), joined at their tops by a
// faint dome. The ring's radius steps in at each step (e.steps: [[time, radius]]); it shuts to nothing at e.shut.
FX_KINDS.rv2Cage = function (q, e, u, dt, t) {
  const T = e.t0 + dt, tq = Math.floor(t * 30);
  let r = e.r0;
  for (const [st, rr] of e.steps) if (T >= st) r = T < st + 0.08 ? lerp(r, rr, easeOut((T - st) / 0.08)) : rr;
  const shutK = clamp((T - (e.shut - 0.08)) / 0.08, 0, 1); r *= 1 - shutK;
  const rise = easeOut(clamp((T - e.rise) / 0.3, 0, 1)), H = 46 * rise, gone = T > e.shut ? 1 - clamp((T - e.shut) / 0.06, 0, 1) : 1;
  if (rise <= 0 || gone <= 0) return;
  const N = 10, top = [];
  for (let i = 0; i < N; i++) {
    const th = (i / N) * TAU + 0.3, x = e.x + Math.cos(th) * r, y = e.y + Math.sin(th) * r * 0.32, front = Math.sin(th) > 0, hh = H * (0.95 + 0.1 * hash2(i, 1, 961));
    top.push([x, y - hh, front]);
    if (!front) q.globalAlpha = 0.6;
    trBoltDraw(q, x, y, x + (hash2(i, tq >> 1, 962) - 0.5) * 4, y - hh, 2500 + i * 11 + (tq >> 1), front ? 3 : 2, 1, { thin: !front, forks: 0.15, pal: RV_EL });
    q.globalAlpha = 1;
    q.fillStyle = '#ffffff'; q.fillRect(Math.round(x), Math.round(y) - 1, 1, 2);
  }
  // the dome: from each bar's top to the top of the cage, faint
  const apex = [e.x, e.y - H - 12 * rise];
  for (const [x, y, f] of top) rvGlowLine(q, x, y, lerp(x, apex[0], 0.5), lerp(y, apex[1], 0.75), (f ? 0.32 : 0.18) * gone, RV_EL[3], RV_EL[1]);
  q.globalAlpha = 1;
};
// the cage shuts: a white burst at its middle, the bars' light thrown in and out
FX_KINDS.rv2Shut = function (q, e, u, dt, t) {
  const k = 1 - u;
  if (dt < 0.1) { q.globalAlpha = 1 - dt / 0.1; q.fillStyle = '#ffffff'; const r = Math.round(10 + 30 * dt / 0.1), my = Math.round(e.y) - 30; for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); q.fillRect(Math.round(e.x) - w, my + Math.round(j * 0.8), 2 * w, 1); } q.globalAlpha = 1; }
  for (let i = 0; i < 12; i++) { const A = i / 12 * TAU, L = 10 + 40 * easeOut(Math.min(1, dt / 0.2)); rvGlowLine(q, e.x + Math.cos(A) * L * 0.4, e.y - 24 + Math.sin(A) * L * 0.4, e.x + Math.cos(A) * L, e.y - 24 + Math.sin(A) * L * 0.7, k * 0.8); }
};
// the ember's cut: a gold line left through them, flickering, and gone
FX_KINDS.rv2Line = function (q, e, u, dt, t) {
  const k = 1 - smooth(u), tq = Math.floor(t * 30);
  if (k <= 0.03) return;
  const g = Math.min(1, dt / 0.04);
  rvGlowLine(q, e.x0, e.y0, lerp(e.x0, e.x1, g), lerp(e.y0, e.y1, g), k * (tq % 3 === 0 ? 0.75 : 1));
  rvGlowLine(q, e.x0, e.y0 - 2, lerp(e.x0, e.x1, g), lerp(e.y0, e.y1, g) - 2, k * 0.3, RV_EL[3], RV_EL[1]);
};
// Twin Suns' end: a cross of light on them, the two strokes flaring white and opening out
FX_KINDS.rv2Cross = function (q, e, u, dt, t) {
  const k = 1 - smooth(u), L = 22 + 22 * easeOut(Math.min(1, dt / 0.12));
  if (k <= 0.03) return;
  for (const A of [36, -36]) { const a = A * D2R, dx = Math.cos(a) * L, dy = Math.sin(a) * L; for (let j = -2; j <= 2; j++) { const z = 1 - Math.abs(j) * 0.36; rvGlowLine(q, e.x - dx * z, e.y - dy * z + j, e.x + dx * z, e.y + dy * z + j, k * (j ? 0.55 : 1), j ? RV_EL[3] : '#ffffff'); } }
  if (dt < 0.08) { q.globalAlpha = 1 - dt / 0.08; q.fillStyle = '#ffffff'; for (let j = -7; j <= 7; j++) { const w = 7 - Math.abs(j); q.fillRect(Math.round(e.x) - w, Math.round(e.y) + j, 2 * w + 1, 1); } q.globalAlpha = 1; }
};
// Heaven's Applause: the sky gone dark gold (a wash over the stage), and the bolts that clap down round it
FX_KINDS.rv2Sky = function (q, e, u, dt, t) {
  const a = e.k * (dt < 0.4 ? dt / 0.4 : dt > e.life - 0.6 ? Math.max(0, (e.life - dt) / 0.6) : 1);
  if (a <= 0) return;
  q.globalAlpha = 0.16 * a; q.fillStyle = '#c89020'; q.fillRect(-200, -300, 1200, 640); q.globalAlpha = 1;
};
FX_KINDS.rv2Clap = function (q, e, u, dt, t) {
  const lv = trLvl(dt, e.life);
  if (lv <= 0) return;
  trBoltDraw(q, e.x + 10, e.y - 300, e.x, e.y, 2600 + e.seed * 13 + (Math.floor(dt * 21) >= 3 ? 1 : 0), lv, 0, { forks: 0.5, floorY: e.y + 2, pal: RV_EL });
  if (dt < 0.1) { q.globalAlpha = 0.5 * (1 - dt / 0.1); q.fillStyle = RV_EL[3]; q.fillRect(e.x - 6, e.y - 3, 12, 4); q.globalAlpha = 1; }
};
// (the applause) one clap: two short arcs of gold lightning snapping together from either side onto a point on the
// ground (two hands meeting), a white pip where they meet and a flat flash along the floor. e.s: how big (0.4 .. 1.2)
FX_KINDS.rv2Hands = function (q, e, u, dt, t) {
  const s = e.s, meet = 0.05, tq = Math.floor(t * 30);
  if (dt < meet) {
    const k = easeIn(dt / meet), w = 16 * s * (1 - k), h = 12 * s;
    for (const sd of [-1, 1]) trBoltDraw(q, e.x + sd * (w + 10 * s), e.y - h, e.x + sd * w, e.y - 2, 2800 + e.seed * 5 + sd, 2, 1, { thin: s < 0.8, forks: 0.1, pal: RV_EL });
    return;
  }
  const k = 1 - smooth((dt - meet) / (e.life - meet));
  if (k <= 0.03) return;
  const r = Math.round(1 + 2 * s * k);
  q.globalAlpha = k; q.fillStyle = '#ffffff'; q.fillRect(Math.round(e.x) - r, Math.round(e.y) - 2 - r, 2 * r + 1, 2 * r + 1);
  q.globalAlpha = 0.6 * k; q.fillStyle = RV_EL[3]; q.fillRect(Math.round(e.x - 14 * s * (1.4 - k)), Math.round(e.y), Math.round(28 * s * (1.4 - k)), 1);
  if (dt < meet + 0.1 && tq % 2 === 0) trBoltDraw(q, e.x, e.y - 2, e.x + (hash2(e.seed, 1, 991) - 0.5) * 8, e.y - 14 * s, 2850 + e.seed, 1, 1, { thin: true, pal: RV_EL });
  q.globalAlpha = 1;
};
// (the applause) his signature: the eight cuts leave the eight lines of a star drawn in one stroke ({8/3}) hanging over
// the hero. Each line is drawn out from its first point (0.06 s), stays, shimmers once the star is whole (e.full), and
// at the bolt is pulled into the middle (e.pull) as the bolt comes down through it
FX_KINDS.rv2StarEdge = function (q, e, u, dt, t) {
  const tq = Math.floor(t * 30), g = Math.min(1, dt / 0.06);
  let x0 = e.x0, y0 = e.y0, x1 = lerp(e.x0, e.x1, easeOut(g)), y1 = lerp(e.y0, e.y1, easeOut(g)), a = tq % 4 === 0 ? 0.8 : 1;
  if (dt > e.pull) { const k = easeIn(clamp((dt - e.pull) / 0.12, 0, 1)); x0 = lerp(x0, e.cx, k); y0 = lerp(y0, e.cy, k); x1 = lerp(x1, e.cx, k); y1 = lerp(y1, e.cy, k); a *= 1 - k * 0.3; if (k >= 1) return; }
  if (dt > e.full && dt < e.pull) { const w = ((dt - e.full) * 1.6 + e.i / 8) % 1; a *= 0.75 + 0.25 * Math.sin(w * TAU); }
  rvGlowLine(q, x0, y0, x1, y1, a, dt < 0.1 ? '#ffffff' : RV_EL[4], RV_EL[2]);
  // the point it starts from: a small four-way glint, brightest as it is drawn
  const gl = dt < 0.2 ? 1 - dt / 0.2 : dt > e.full ? 0.4 + 0.4 * Math.sin((dt + e.i * 0.13) * 9) : 0;
  if (gl > 0.05 && dt < e.pull) { const r = Math.round(1 + 3 * gl); q.globalAlpha = gl; q.fillStyle = '#ffffff'; q.fillRect(Math.round(e.x0) - r, Math.round(e.y0), 2 * r + 1, 1); q.fillRect(Math.round(e.x0), Math.round(e.y0) - r, 1, 2 * r + 1); q.globalAlpha = 1; }
  if (dt < e.pull && hash2(tq >> 1, e.i, 993) < 0.12) { const f = hash2(tq, e.i, 994); trBoltDraw(q, lerp(e.x0, e.x1, f), lerp(e.y0, e.y1, f), lerp(e.x0, e.x1, f) + (hash2(tq, 2, 995) - 0.5) * 10, lerp(e.y0, e.y1, f) + (hash2(tq, 3, 996) - 0.5) * 10, 2900 + tq + e.i, 1, 1, { thin: true, pal: RV_EL }); }
};
// ...and the star made whole: a thin ring drawn round it, and a faint gold light filling it, until the bolt
FX_KINDS.rv2StarFull = function (q, e, u, dt, t) {
  if (dt > e.pull + 0.1) return;
  const k = dt > e.pull ? 1 - (dt - e.pull) / 0.1 : Math.min(1, dt / 0.25), n = 64, drawn = Math.min(1, dt / 0.3) * n;
  // The eight sword strokes wind up like a clock and collapse into the bolt.
  const turn = dt * 1.5, r = (e.R + 16) * (1 - smooth((dt - e.pull) / 0.1));
  rvFinOrbit(q, e.cx, e.cy, r, 1, turn, 8, k);
  for (let i = 0; i < 8; i++) {
    const a = turn + i * TAU / 8, length = (i % 2 ? 12 : 23) * k;
    rvFinBlade(q, e.cx + Math.cos(a) * (r + length), e.cy + Math.sin(a) * (r + length), a, length, 3, k);
  }
  for (let i = 0; i < drawn; i++) {
    const a = i / n * TAU - Math.PI / 2, x = Math.round(e.cx + Math.cos(a) * (e.R + 5)), y = Math.round(e.cy + Math.sin(a) * (e.R + 5));
    q.globalAlpha = k * (i % 2 ? 0.55 : 0.85); q.fillStyle = i > drawn - 3 ? '#ffffff' : RV_EL[3]; q.fillRect(x, y, 1, 1);
  }
  for (let y = -e.R; y <= e.R; y++) for (let x = -e.R; x <= e.R; x++) {
    const d = Math.hypot(x, y) / e.R; if (d > 0.7 || bayer(x + 64, y + 64) > 0.22 * (1 - d) * k) continue;
    q.globalAlpha = 0.45 * k; q.fillStyle = RV_EL[2]; q.fillRect(Math.round(e.cx + x), Math.round(e.cy + y), 1, 1);
  }
  q.globalAlpha = 1;
};
// (the catch) the bolt held on the hero's blade: a knot of light crackling there, pulled tight before it goes back
FX_KINDS.rv2Held = function (q, e, u, dt, t) {
  const k = 1 - u, tq = Math.floor(t * 30), r = Math.round(3 + 4 * Math.sin(Math.PI * Math.min(1, dt / 0.2)) * (0.6 + 0.4 * k));
  q.globalAlpha = 0.35; q.fillStyle = RV_EL[2]; q.fillRect(e.x - r - 3, e.y - r - 3, 2 * r + 7, 2 * r + 7);
  q.globalAlpha = 1; q.fillStyle = '#ffffff'; q.fillRect(e.x - r + 1, e.y - r + 1, 2 * r - 1, 2 * r - 1);
  for (let i = 0; i < 3; i++) { const A = hash2(i, tq, 997) * TAU, L = 8 + 10 * hash2(i, tq, 998); trBoltDraw(q, e.x, e.y, e.x + Math.cos(A) * L, e.y + Math.sin(A) * L, 3000 + tq * 3 + i, 2, 1, { thin: true, pal: RV_EL }); }
};
// ...and thrown back: a thick bolt from his blade into the rival's chest, the head arriving first
FX_KINDS.rv2Throw = function (q, e, u, dt, t) {
  const g = Math.min(1, dt / 0.06), x1 = lerp(e.x0, e.x1, g), y1 = lerp(e.y0, e.y1, g), lv = trLvl(dt, e.life);
  if (lv <= 0) return;
  for (const j of [-2, 0, 2]) trBoltDraw(q, e.x0, e.y0 + j, x1, y1 + j, 3100 + j + (Math.floor(dt * 24) >= 3 ? 7 : 0), j ? Math.max(1, lv - 1) : lv, 1, { forks: 0.3, pal: RV_EL });
  if (dt < 0.1) rvGlowLine(q, e.x0, e.y0, x1, y1, 1 - dt / 0.1, '#ffffff', RV_EL[3]);
};
// ...landing on him: a hard gold star of rays thrown out of his chest, and a ring pushed out along the floor under him
FX_KINDS.rv2Back = function (q, e, u, dt, t) {
  const k = 1 - smooth(u);
  if (k <= 0.03) return;
  for (let i = 0; i < 12; i++) {
    const A = i / 12 * TAU + 0.13, L = (i % 2 ? 14 : 26) * easeOut(Math.min(1, dt / 0.1)) + 6;
    rvGlowLine(q, e.x + Math.cos(A) * 4, e.y + Math.sin(A) * 4, e.x + Math.cos(A) * L, e.y + Math.sin(A) * L * 0.8, k * (i % 2 ? 0.6 : 1));
  }
  const r = 6 + 40 * easeOut(Math.min(1, dt / 0.3)), n = Math.ceil(r * 3);
  for (let i = 0; i < n; i++) { const a = i / n * TAU; q.globalAlpha = k * 0.7; q.fillStyle = RV_EL[3]; q.fillRect(Math.round(e.x + Math.cos(a) * r), Math.round(e.fy + Math.sin(a) * r * 0.25), 1, 1); }
  q.globalAlpha = 1;
};
// ...and the last bolt, as wide as the hero: a white column with lightning writhing at its edges, the floor flashing
FX_KINDS.rv2Wide = function (q, e, u, dt, t) {
  const ct = e.act && e.act.rv2caught ? e.act.rv2caughtT - e.t0 : null;
  const k = (1 - smooth(Math.max(0, (dt - 0.12) / (e.life - 0.12)))) * (ct != null ? 1 - clamp((dt - ct - 0.04) / 0.08, 0, 1) : 1), tq = Math.floor(t * 30), w = Math.round(e.w * (dt < 0.05 ? dt / 0.05 : 1) * (0.5 + 0.5 * k));
  if (k <= 0.03) return;
  // Rings travel down the lightning channel and spread at the ground.
  for (let i = 0; i < 3; i++) {
    const age = (dt - i * 0.085) / 0.44;
    if (age < 0 || age > 1) continue;
    const fall = easeOut(age / 0.72);
    rvFinOrbit(q, e.x, e.y - 170 * (1 - fall) - 6, 20 + 58 * age * age,
      0.26, age * 2 + i, 6, k * (1 - smooth((age - 0.66) / 0.34)));
  }
  for (let x = -w - 3; x <= w + 3; x++) { const z = Math.abs(x) / (w + 3); q.globalAlpha = k * (z > 0.85 ? 0.35 : z > 0.6 ? 0.7 : 1); q.fillStyle = z < 0.4 ? '#ffffff' : z < 0.7 ? RV_EL[3] : RV_EL[2]; q.fillRect(Math.round(e.x + x), e.y - 320, 1, 320); }
  q.globalAlpha = 1;
  for (const sd of [-1, 1]) trBoltDraw(q, e.x + sd * (w + 2), e.y - 260, e.x + sd * (w + 4), e.y, 2700 + sd + (tq >> 1), trLvl(dt, e.life), 1, { forks: 0.5, floorY: e.y + 2, pal: RV_EL });
  if (dt < 0.3) { q.globalAlpha = 0.6 * (1 - dt / 0.3); for (let j = -9; j <= 9; j++) { const w = Math.round((62 + 40 * dt) * Math.pow(Math.max(0, 1 - Math.abs(j) / 10), 1.6)); q.fillStyle = Math.abs(j) < 3 ? '#ffffff' : RV_EL[3]; q.fillRect(Math.round(e.x) - w, Math.round(e.y) + j, 2 * w, 1); } q.globalAlpha = 1; }
};

// (the catch) Every blow of a move blocked clean is a counter (view.js counterOf): the hero dashes in and cuts. Here
// the counter is the bolt thrown back instead: the same slow motion and the same hit on him (with the bolt's own damage
// added to the number), but the hero stays where he caught it, and the bolt does the work (actFx below)
if (typeof View !== 'undefined' && !View.counterOf.rv2) {
  const co0 = View.counterOf;
  View.counterOf = function (e, hv, av, c, dir) {
    const a = e.act;
    if (!a || !a.rv2caught) return co0.call(this, e, hv, av, c, dir);
    const t0 = e.t, t1 = t0 + SLOW.hit, adir = -dir;
    hv.react = { kind: 'braced', t0, w: 1 };
    av.stagger = { t0, hitAt: SLOW.hit, dir: adir }; av.hit = null;
    this.warp = { act: a, at: e.blow.L, t0, hold: SLOW.hit + 0.12, catch: 0.14, slow: true };
    this.slowmo = Object.assign(this.slowAt(hv, av), { t0, ex: av.x, P: e.slowP, cont: e.slowCont, keep: e.slowKeep, from: e.slowFrom });
    Sfx.play('slowmo');
    a.rv2throwT = t1 - 0.05;
    const cc = { x: av.x + adir * 12, y: this.hitY(av, 40) };
    av.hit = { t0: t1, amp: 7, dir: adir, hold: SLOW.stopT, fl: 1.15 }; av.flashT = t1; av.lagT = t1 + 0.45;
    this.shake = { t0: t1, amp: 6 };
    if (this.perf && this.perf.act === a) this.perf.e.life = Math.min(this.perf.e.life, t0 - this.perf.e.t0 + 0.3);
    this.num(a.actor, cc.x, cc.y, (e.counter || 0) + (a.rv2caughtDmg || 0), 'counter', t1, { by: a.target });
    this.banner = { text: 'THROWN BACK!', t0: t0 + 0.04, hit: t1 };
    if (a.actor.down) av.fallT = t1 + 0.1;
  };
  View.counterOf.rv2 = true;
}

// the move effects (rival.js actFx, wrapped): the calls are his own already (rival2-moves.js fightStart); these are
// the new moves' trails, flights, lines, bars and bolts, and the lie's call-out
if (!ART.rivalGC.actFx.rv2) {
  const af0 = ART.rivalGC.actFx;
  ART.rivalGC.actFx = function (V, a, t, due, dir) {
    af0.call(this, V, a, t, due, dir);
    rv2Fx(V, a, t, due, dir);
  };
  ART.rivalGC.actFx.rv2 = true;
}
function rv2Say(V, u, text, t0, life = 2.0, o = {}) { V.sayLines = (V.sayLines || []).filter(s => s.t0 + s.life > t0 - 1 && s.t0 < t0 + 30); V.sayLines.push(Object.assign({ u, text, t0, life, color: '#ffe8b0' }, o)); }
function rv2Fx(V, a, t, due, dir) {
  const m = a.move, u = a.actor, R = u.mem.rv2, t0 = a.t0, y = u.y, tg = a.target, strike = V.strikeAt(a), av = V.of(u);
  const light = (x, yy, r, al, at, life) => V.lights.push({ x, y: yy, r, col: [255, 236, 180], a: al, t0: at, life });
  // ---- duel 2's words: the skill he remembers (his first turn); "That one again?" on its first parry; the lie called out
  if (R && !u.mem.rv3 && a.id === 'rvFlash' && !R.remSaid && R.rem && MOVES[R.rem]) { R.remSaid = true; rv2Say(V, u, 'Still using ' + MOVES[R.rem].name + '? I practised.', t0 - 0.2, 2.4); }
  if (R && a.rv2call && a.rv2call.first && a.done && due('lie1', a.lastL + 0.55)) {
    // (the party calls it out: the mage if she is here, else whoever is; the hero doesn't talk)
    const F = V.F, who = F.living('hero').find(q => q.kind === 'mage') || F.living('hero').find(q => q.kind !== 'hero'), nm = RV2_NAME[a.rv2call.lie] || (typeof RV3_NAME !== 'undefined' && RV3_NAME[a.rv2call.lie]) || a.rv2call.lie;
    if (who) rv2Say(V, who, 'Wait, that wasn\'t ' + nm + '!', a.lastL + 0.55, 1.9, { color: '#c8e0ff' });
    rv2Say(V, u, 'Keep up.', who ? a.lastL + 1.6 : a.lastL + 0.6, 1.6, { under: !!u.mem.rv3 });
  }
  const B = a.blows;
  // ---------------------------------------------------------------- Comet Tail
  if (m.comet) {
    if (due('cmp', t0 + 0.12)) {
      // the path he runs, planned once, from his keys
      const path = [];
      for (let s = 0.14; s <= 1.6 + 1e-9; s += 1 / 30) { const w = rv2At(V, a, t0 + s); path.push([w.x, w.y]); }
      // Give the last stretch several frames instead of crossing it in one sample.
      const [x, floor] = path[path.length - 1];
      for (let j = 1; j <= 5; j++) path.push([lerp(x, tg.x + 2, j / 5), lerp(floor, tg.y, j / 5)]);
      Fx.kind('rv2Trail', { path, d0: 0.24, dur: B[2].L - t0 - 0.36, len: 16, t0: t0 + 0.12, life: 2.9 });
      Sfx.play('rvDash', t0 + 0.2 - t); Fx.dust({ x: u.x - dir * 4, y, dir: -dir, n: 6, t0: t0 + 0.2 });
    }
    if (due('cmt', t0 + 0.72)) { const w = rv2At(V, a, t0 + 0.72); Fx.dust({ x: w.x, y: w.y, dir: 1, n: 6, t0: t0 + 0.72 }); Fx.star({ x: w.x, y: w.y - 22, t0: t0 + 0.72, size: 5, life: 0.08 }); Sfx.play('rvStep', t0 + 0.72 - t); }
    if (due('cms', t0 + 1.42)) { Sfx.play('rvDash', t0 + 1.42 - t); for (let n = 0; n < 3; n++) Fx.dust({ x: strike.x - dir * 10 + n * 6, y, dir: -dir, n: 4, t0: t0 + 1.42 + n * 0.04 }); }
    if (due('cmr', B[0].L)) { const c = V.contactAt(a); rvSlash({ x: c.x + 4, y: c.y + 2, dir, t0: B[0].L - 0.04, a0: 170, a1: 30, r: 34, w: 8, life: 0.3, tones: ['#ffffff', '#fff2c0', '#e8b848'] }); Fx.kind('trBolt', { bolts: [[c.x, c.y, c.x + dir * 10, c.y - 30]], seed: 30, sp: 1, pal: RV_EL, thin: true, t0: B[0].L, life: 0.3 }); }
    if (due('cmh', B[1].L)) {
      const c = V.contactAt(a);
      rvSlash({ x: c.x - dir * 6, y: c.y - 18, dir, t0: B[1].L - 0.06, a0: 100, a1: -60, r: 40, w: 10, life: 0.34, tones: ['#ffffff', '#fff2c0', '#e8b848'] });
      Fx.kind('rvBurst', { x: tg.x - dir * 8, y: tg.y + 1, t0: B[1].L + 0.12, life: 0.6, seed: 21 }); V.shake = { t0: B[1].L, amp: 3.5, down: true, len: 0.24 };
      Sfx.play('rvLand', B[1].L + 0.12 - t);
    }
    if (due('cmpt', B[2].L - 0.3)) { const w = rv2At(V, a, B[2].L - 0.28); Fx.star({ x: w.x + 18, y: w.y - 26, t0: B[2].L - 0.3, size: 4, life: 0.1 }); Sfx.play('rvSnap', B[2].L - 0.3 - t); }
    if (due('cmx', B[2].L)) {
      Fx.kind('rv2CometHit', { x: tg.x, y: tg.y, dir: -dir, t0: B[2].L, life: 0.5 });
      Fx.kind('rvPillar', { x: tg.x, y: tg.y + 1, w: 8, t0: B[2].L, life: 0.7, seed: 23 });
      Fx.kind('rvScar', { x: tg.x, y: tg.y + 1, w: 22, t0: B[2].L, life: 1.4, seed: 23 });          // (v0.89.1, plan 43, sheet C10: burned into the floor)
      Fx.sparks({ x: tg.x, y: tg.y - 6, dx: 0, dy: -1, n: 18, speed: 170, t0: B[2].L, tones: RV_TONES });
      Fx.ring({ x: tg.x, y: tg.y, t0: B[2].L, r0: 4, r1: 40, life: 0.34, tones: RV_TONES.slice(0, 3) });
      light(tg.x, tg.y - 20, 80, 0.5, B[2].L, 0.28); V.shake = { t0: B[2].L, amp: 5, dir, down: true, len: 0.3 };
      Sfx.play('rvThunder', B[2].L - t); Sfx.play('rvBoom', B[2].L + 0.02 - t);
    }
    if (a.done && due('cmhome', a.lastL + 0.79 + (a.tailLate || 0))) { const at = a.lastL + 0.79 + (a.tailLate || 0), w = rv2At(V, a, at); Sfx.play('rvBlink', at - t); Fx.kind('rvStreak', { x0: w.x, x1: u.x, y: y - 20, t0: at, life: 0.26 }); }
  }
  // ---------------------------------------------------------------- Kingfisher
  if (m.king) {
    const rel = t0 + 0.4;
    if (due('kft', rel)) {
      const w = rv2At(V, a, rel), c = rv2At(V, a, t0 + B[2].at - 0.18);
      Fx.kind('rv2Sword', { x0: w.hand.x, y0: w.hand.y, yTop: w.y - 340, a0: w.ang, up0: rel, up1: rel + 0.55, dn0: t0 + 1.55, dn1: t0 + B[2].at - 0.18, x1: c.hand.x, y1: c.hand.y, a1: c.ang, t0: rel, life: B[2].at - 0.18 - 0.4 + 0.05 });
      Sfx.play('rvWaveFly', rel - t); Fx.sparks({ x: w.hand.x, y: w.hand.y, dx: 0, dy: -1, n: 6, speed: 110, t0: rel, tones: RV_TONES });
    }
    // the glint up in the sky as it falls back: the tell
    if (due('kfg', t0 + 1.25)) { const c = rv2At(V, a, t0 + B[2].at - 0.18); Fx.kind('rv2Glint', { x: c.hand.x, y: y - 112, t0: t0 + 1.25, life: 0.5 }); Sfx.play('rvGlint', t0 + 1.25 - t); }
    for (const i of [0, 1]) if (due('kfs' + i, B[i].L)) {
      const c = V.contactAt(a), hy = i ? tg.y - 33 : c.y;
      Fx.star({ x: c.x, y: hy, t0: B[i].L, size: 4, life: 0.09 }); Fx.sparks({ x: c.x, y: hy, dx: dir, dy: -0.8, n: 5, speed: 90, t0: B[i].L, tones: ['#fff0b8', '#d0a040', '#7a5418'] });
      Sfx.play('rv2Bonk', B[i].L - t);
    }
    if (due('kfc', t0 + B[2].at - 0.18)) { const c = rv2At(V, a, t0 + B[2].at - 0.18), at = t0 + B[2].at - 0.18; Fx.star({ x: c.hand.x, y: c.hand.y, t0: at, size: 8, life: 0.14 }); Fx.sparks({ x: c.hand.x, y: c.hand.y, dx: 0, dy: -1, n: 10, speed: 140, t0: at, tones: RV_TONES }); light(c.hand.x, c.hand.y, 50, 0.4, at, 0.16); Sfx.play('rv2Catch', at - t); }
    if (due('kfx', B[2].L)) {
      const c = V.contactAt(a);
      rvSlash({ x: strike.x + dir * 10, y: y - 26, dir, t0: B[2].L - 0.05, a0: 130, a1: -70, r: 54, w: 13, life: 0.4, tones: ['#ffffff', '#fff2c0', '#e8b848', '#8a5a14'] });
      Fx.kind('trBolt', { bolts: [[c.x, c.y - 10, c.x + dir * 20, tg.y + 1], [c.x, c.y, c.x + dir * 30, c.y + 6]], seed: 35, sp: 0.9, pal: RV_EL, floorY: tg.y + 2, t0: B[2].L, life: 0.4 });
      Fx.ring({ x: c.x, y: tg.y, t0: B[2].L, r0: 4, r1: 36, life: 0.3, tones: RV_TONES.slice(0, 3) }); V.shake = { t0: B[2].L, amp: 4, dir, down: true, len: 0.26 };
      Sfx.play('rvThunder', B[2].L - t);
    }
  }
  // ---------------------------------------------------------------- Thunder Road
  if (m.road) {
    const x0 = tg.x - dir * 10;
    if (due('trl', t0 + 0.3)) {
      const w0 = rv2At(V, a, t0 + 0.42), w1 = rv2At(V, a, t0 + 1.0);
      Fx.kind('rv2Road', { x0, x1: w1.tip.x, y: tg.y + 1, g0: t0 + 0.42, g1: t0 + 1.0, lit: t0 + 1.06, ride: B[1].L - 0.06, t0: t0 + 0.3, life: B[1].L - t0 + 0.4 });
      Sfx.play('rvBlink', t0 + 0.23 - t); Fx.kind('rvStreak', { x0: u.x, x1: w0.x, y: y - 20, t0: t0 + 0.23, life: 0.22 });
    }
    if (due('trg', t0 + 0.44)) Sfx.play('rv2Grind', t0 + 0.44 - t);
    if (due('trsh', t0 + 1.24)) { Sfx.play('rv2Sheath', t0 + 1.24 - t); }
    if (due('trlit', t0 + 1.06)) { Sfx.play('rvCrack', t0 + 1.06 - t); }
    const x1 = rv2At(V, a, t0 + 1.0).tip.x;
    [[1.20, 0.75, 2], [1.50, 0.5, 3], [1.80, 0.25, 4]].forEach(([at, f, w], j) => {
      if (!due('trb' + j, t0 + at)) return;
      const x = lerp(x0, x1, f);
      Fx.kind('rv2Step', { x, y: tg.y + 1, w, seed: j, t0: t0 + at, life: 0.4 });
      Fx.sparks({ x, y: tg.y - 4, dx: 0, dy: -1, n: 6 + 3 * j, speed: 140, t0: t0 + at, tones: RV_TONES });
      light(x, tg.y - 16, 40 + 12 * j, 0.25 + 0.08 * j, t0 + at, 0.18); V.shake = { t0: t0 + at, amp: 1 + j, down: true, len: 0.16 };
      Sfx.play(j < 2 ? 'rvZap' : 'rvShock', t0 + at - t); if (j) Sfx.play('rvCrack', t0 + at - t);
    });
    if (due('trh', B[0].L)) {
      Fx.kind('rv2Step', { x: tg.x, y: tg.y + 1, w: 7, seed: 5, t0: B[0].L, life: 0.55 });
      Fx.kind('trBolt', { bolts: [[tg.x + 8, tg.y - 240, tg.x, tg.y - 30], [tg.x, tg.y - 30, tg.x - 2, tg.y + 1]], seed: 45, sp: 0.7, pal: RV_EL, floorY: tg.y + 2, t0: B[0].L, life: 0.45 });
      Fx.ring({ x: tg.x, y: tg.y, t0: B[0].L, r0: 4, r1: 34, life: 0.3, tones: RV_TONES.slice(0, 3) }); light(tg.x, tg.y - 30, 80, 0.5, B[0].L, 0.24);
      Fx.kind('rvScar', { x: tg.x, y: tg.y + 1, w: 18, t0: B[0].L, life: 1.2, seed: 45 });          // (v0.89.1, plan 43)
      V.shake = { t0: B[0].L, amp: 5, down: true, len: 0.28 }; Sfx.play('rvThunder', B[0].L - t);
    }
    if (due('trr', B[1].L - 0.06)) {
      const at = B[1].L - 0.06;
      Fx.kind('rvStreak', { x0: u.x, x1: tg.x - dir * 30, y: y - 14, t0: at, life: 0.3 });
      for (let n = 0; n < 4; n++) Fx.dust({ x: lerp(u.x, tg.x, n / 4), y, dir, n: 3, t0: at + n * 0.015 });
      Sfx.play('rvBlink', at - t);
    }
    if (due('trd', B[1].L)) { const c = V.contactAt(a); rvSlash({ x: c.x, y: c.y + 4, dir, t0: B[1].L - 0.03, a0: 160, a1: -20, r: 40, w: 9, life: 0.3, tones: ['#ffffff', '#fff2c0', '#e8b848'] }); Fx.star({ x: c.x, y: c.y, t0: B[1].L, size: 9, life: 0.14 }); light(c.x, c.y, 70, 0.45, B[1].L, 0.2); V.shake = { t0: B[1].L, amp: 4, dir, len: 0.24 }; }
    if (a.done && due('trk', a.lastL + 0.96 + (a.tailLate || 0))) { const at = a.lastL + 0.96 + (a.tailLate || 0), w = rv2At(V, a, at); Sfx.play('rv2Sheath', at - t); Fx.star({ x: w.x + 2, y: w.y - 14, t0: at, size: 4, life: 0.1 }); Fx.kind('trBolt', { bolts: [[tg.x, tg.y - 24, tg.x + 6, tg.y - 6]], seed: 47, sp: 1.2, pal: RV_EL, thin: true, t0: at + 0.04, life: 0.25 }); }
    if (a.done && due('trhome', a.lastL + 1.29 + (a.tailLate || 0))) { const at = a.lastL + 1.29 + (a.tailLate || 0), w = rv2At(V, a, at); Sfx.play('rvBlink', at - t); Fx.kind('rvStreak', { x0: w.x, x1: u.x, y: y - 20, t0: at, life: 0.26 }); }
  }
  // ---------------------------------------------------------------- Your Move: his grin as he takes the hero's stance
  if (m.yours && due('ym', t0 + 0.12)) { Fx.star({ x: u.x - 2, y: y - 34, t0: t0 + 0.12, size: 3, life: 0.08 }); Sfx.play('rvGlint', t0 + 0.12 - t); }
  if (m.yours && a.done && due('ymw', a.lastL + 0.8)) Sfx.play('rvFlick', a.lastL + 0.8 - t);
  // ---------------------------------------------------------------- Birdcage
  if (m.cage) {
    const st = t0 + 0.6;
    if (due('bcs', st)) {
      const sx = u.x + dir * 12;
      Fx.kind('rvBurst', { x: sx, y: y + 1, t0: st, life: 0.6, seed: 31 }); Fx.dust({ x: sx, y, dir: -1, n: 5, t0: st }); Fx.dust({ x: sx, y, dir: 1, n: 5, t0: st });
      Fx.kind('trCrawl', { x0: sx, x1: tg.x, y: tg.y + 1, dur: 0.38, big: false, seed: 77, pal: RV_EL, t0: st, life: 0.5 });
      V.shake = { t0: st, amp: 3, down: true, len: 0.2 }; Sfx.play('rvHeavy', st - t); Sfx.play('rvCrack', st + 0.02 - t);
      Fx.kind('rv2Cage', { x: tg.x, y: tg.y, r0: 40, rise: t0 + 1.0, steps: [[B[0].L, 31], [B[1].L, 22], [B[2].L, 14]], shut: B[3].L, t0: st, life: B[3].L - st + 0.1 });
    }
    if (due('bcr', t0 + 1.0)) Sfx.play('rv2Cage', t0 + 1.0 - t);
    for (const i of [0, 1, 2]) if (due('bcst' + i, B[i].L)) { light(tg.x, tg.y - 24, 50 + 8 * i, 0.32, B[i].L, 0.12); Fx.star({ x: tg.x, y: tg.y - 46 - 6 * i, t0: B[i].L, size: 4, life: 0.08 }); Sfx.play('rvZap', B[i].L - t); Sfx.play('rvShock', B[i].L + 0.01 - t); }
    if (due('bch', B[3].L - 0.5)) { const w = rv2At(V, a, B[3].L - 0.36); Fx.star({ x: w.hand.x, y: w.hand.y, t0: B[3].L - 0.42, size: 4, life: 0.1 }); Sfx.play('rvGlint', B[3].L - 0.42 - t); }
    if (due('bcx', B[3].L)) {
      Fx.kind('rv2Shut', { x: tg.x, y: tg.y, t0: B[3].L, life: 0.4 });
      Fx.kind('rvX', { x: tg.x, y: tg.y - 24, s: 1.2, ang: 36, floorY: tg.y + 2, t0: B[3].L, life: 0.5, seed: 55 });          // (v0.89.1, plan 43, sheet C10)
      Fx.kind('rvScar', { x: tg.x, y: tg.y + 1, w: 28, t0: B[3].L, life: 1.6, seed: 55 });
      Fx.kind('trBolt', { bolts: [[tg.x - 30, tg.y, tg.x, tg.y - 26], [tg.x + 30, tg.y, tg.x, tg.y - 26], [tg.x, tg.y - 60, tg.x, tg.y - 26]], seed: 55, sp: 0.6, pal: RV_EL, forks: 0.5, t0: B[3].L, life: 0.5 });
      Fx.sparks({ x: tg.x, y: tg.y - 24, dx: 0, dy: -1, n: 26, speed: 190, t0: B[3].L, tones: RV_TONES });
      Fx.ring({ x: tg.x, y: tg.y, t0: B[3].L, r0: 6, r1: 56, life: 0.42, tones: RV_TONES.slice(0, 3) });
      light(tg.x, tg.y - 24, 120, 0.6, B[3].L, 0.3); V.shake = { t0: B[3].L, amp: 6, len: 0.36 };
      Sfx.play('rvThunder', B[3].L - t); Sfx.play('rvBoom', B[3].L + 0.02 - t);
      const sx = u.x + dir * 12; Fx.dust({ x: sx, y, dir: -1, n: 6, t0: B[3].L }); Fx.dust({ x: sx, y, dir: 1, n: 6, t0: B[3].L });
    }
  }
  // ---------------------------------------------------------------- the ember: its pulse and its cuts
  if (m.ember || (m.twin && !m.late)) {
    const R2 = u.mem.rv2, hit = (L, big) => {
      const h = tg, yy = h.y - 22;
      Fx.kind('rv2Line', { x0: h.x - 34, y0: yy - 6, x1: h.x + 40, y1: yy + 2, t0: L, life: 0.5 });
      Fx.ring({ x: h.x + 50, y: yy, t0: L + 0.12, r0: 3, r1: 22, ry: 0.9, life: 0.3, tones: RV_TONES.slice(0, 3) });
      Fx.sparks({ x: h.x, y: yy, dx: -dir, dy: -0.4, n: big ? 14 : 9, speed: 150, t0: L, tones: RV_TONES });
      light(h.x, yy, 56, 0.4, L, 0.2); V.shake = { t0: L, amp: 3, dir: -dir, len: 0.2 };
      Sfx.play('rv2Pass', L - 0.06 - t); Sfx.play('rvShock', L - t);
    };
    if (m.ember) {
      if (due('ep', t0 + 0.8)) Sfx.play('rv2Pulse', t0 + 0.8 - t);
      if (due('ec', B[0].L)) hit(B[0].L, true);
    }
    if (m.twin) {
      if (due('tsi', t0 + 0.38)) { Sfx.play('rvBlink', t0 + 0.38 - t); Fx.kind('rvStreak', { x0: u.x, x1: strike.x, y: y - 20, t0: t0 + 0.38, life: 0.24 }); }
      for (const i of [1, 3]) { if (due('tsp' + i, B[i].L - 0.5)) Sfx.play('rv2Pulse', B[i].L - 0.5 - t); if (due('tse' + i, B[i].L)) hit(B[i].L, false); }
      for (const i of [0, 2]) if (due('tsa' + i, B[i].L)) { const c = V.contactAt(a); rvSlash({ x: c.x + dir * 4, y: c.y, dir, t0: B[i].L - 0.04, a0: i ? -150 : 120, a1: i ? 60 : -40, r: 34, w: 8, life: 0.28, tones: ['#ffffff', '#fff2c0', '#e8b848'] }); }
      if (due('tsp4', B[4].L - 0.5)) Sfx.play('rv2Pulse', B[4].L - 0.5 - t);
      if (due('tsx', B[4].L)) {
        const c = V.contactAt(a);
        Fx.kind('rv2Cross', { x: c.x, y: c.y, t0: B[4].L, life: 0.6 });
        Fx.kind('rv2Line', { x0: tg.x - 46, y0: tg.y - 64, x1: tg.x + 26, y1: tg.y - 2, t0: B[4].L - 0.04, life: 0.5 });
        Fx.sparks({ x: c.x, y: c.y, dx: 0, dy: -1, n: 24, speed: 190, t0: B[4].L, tones: RV_TONES });
        Fx.ring({ x: c.x, y: tg.y, t0: B[4].L, r0: 5, r1: 50, life: 0.4, tones: RV_TONES.slice(0, 3) });
        light(c.x, c.y, 110, 0.6, B[4].L, 0.3); V.shake = { t0: B[4].L, amp: 6, len: 0.34 };
        Sfx.play('rvThunder', B[4].L - t); Sfx.play('rvBoom', B[4].L + 0.02 - t);
      }
      void R2;
    }
  }
  // ---------------------------------------------------------------- Heaven's Applause
  if (m.applause && !m.stopped) {
    if (due('has', t0 + 0.3)) { Fx.kind('rv2Sky', { k: 1, t0: t0 + 0.3, life: 7.6 }); Sfx.play('rvIgnite', t0 + 0.3 - t); }
    if (due('hag', t0 + 1.2)) { const w = rv2At(V, a, t0 + 1.2); Fx.star({ x: w.tip.x, y: w.tip.y, t0: t0 + 1.2, size: 6, life: 0.14 }); Sfx.play('rvGlint', t0 + 1.2 - t); light(w.tip.x, w.tip.y, 50, 0.35, t0 + 1.2, 0.3); }
    if (due('hau', t0 + 2.5)) { Sfx.play('rvBlink', t0 + 2.5 - t); Fx.kind('rvStreak', { x0: u.x, x1: u.x, y0: y - 10, y1: y - 230, t0: t0 + 2.5, life: 0.3 }); Fx.dust({ x: u.x, y, dir: -1, n: 6, t0: t0 + 2.5 }); Fx.dust({ x: u.x, y, dir: 1, n: 6, t0: t0 + 2.5 }); }
    // his star: the eight cuts are the eight lines of one star drawn in one stroke over the hero, the last bolt comes
    // down through its middle. (Each line from where the cut lands, its time from the blow.)
    const S = a.rv2Star || (a.rv2Star = { cx: tg.x, cy: tg.y - 32, R: 30 });
    const P = k => ({ x: S.cx + Math.sin(k * TAU / 8) * S.R, y: S.cy - Math.cos(k * TAU / 8) * S.R });
    const cuts = B.filter(b => b.def.burst), bolt = B[B.length - 1], all8 = rv2AllClean(a, cuts.length);
    cuts.forEach((b, i) => {
      if (due('hal' + i, b.L)) {
        const p0 = P(3 * i % 8), p1 = P(3 * (i + 1) % 8), c = V.contactAt(a);
        Fx.kind('rv2StarEdge', { x0: p0.x, y0: p0.y, x1: p1.x, y1: p1.y, cx: S.cx, cy: S.cy, i, full: cuts[7].L - b.L, pull: bolt.L - b.L, t0: b.L, life: bolt.L - b.L + 0.14 });
        Fx.sparks({ x: c.x, y: c.y, dx: -dir, dy: -0.4, n: 6, speed: 110, t0: b.L, tones: RV_TONES });
      }
    });
    if (due('hafull', cuts[7].L + 0.02)) {
      Fx.kind('rv2StarFull', { cx: S.cx, cy: S.cy, R: S.R, pull: bolt.L - cuts[7].L, t0: cuts[7].L + 0.02, life: bolt.L - cuts[7].L + 0.14 });
      Sfx.play('rv2Star', cuts[7].L + 0.02 - t); light(S.cx, S.cy, 70, 0.3, cuts[7].L, 0.4);
    }
    // the applause: lightning clapping at the edges of the stage on an even beat (0.15 s) from the first cut to just after
    // the last, a bigger clap on every cut, louder as it goes, two at once to end each burst; then nothing, for the bow
    const claps = [];
    cuts.forEach((b, i) => {
      const next = cuts[i + 1], n = next ? Math.round((next.L - b.L) / 0.15) : 3;
      for (let j = 0; j < n; j++) claps.push({ at: b.L + j * 0.15, big: j === 0, end: !next || next.def.burst !== b.def.burst ? j === n - 1 : false, k: i / 7 });
    });
    claps.forEach((c, j) => {
      if (!due('hcl' + j, c.at)) return;
      const side = j % 2 ? 1 : -1, x = tg.x + 70 + side * (150 + 110 * hash2(j, 1, 981)), yy = tg.y - 18 + Math.round(52 * hash2(j, 2, 982)), sz = (c.big ? 1 : 0.55) + 0.25 * c.k;
      Fx.kind('rv2Hands', { x, y: yy, s: sz, seed: j, t0: c.at, life: 0.32 });
      if (c.big) Fx.kind('rv2Clap', { x, y: yy, seed: j, t0: c.at, life: 0.3 });
      Sfx.play('rv2Clap', c.at - t, sz);
      if (c.end) { Fx.kind('rv2Hands', { x: tg.x + 70 - side * 180, y: yy - 10, s: sz, seed: j + 50, t0: c.at + 0.04, life: 0.32 }); Sfx.play('rv2Clap', c.at + 0.04 - t, sz); }
    });
    if (due('hab', bolt.L - 0.6)) { Sfx.play('rv2Bow', bolt.L - 0.6 - t); }
    if (due('haw', bolt.L)) {
      const x = tg.x, ty = tg.y;
      Fx.kind('rv2Wide', { x, y: ty + 1, w: 9, act: a, t0: bolt.L, life: 0.9 });
      Fx.kind('rvBurst', { x, y: ty + 1, t0: bolt.L, life: 0.9, seed: 41 });
      Fx.kind('rvScar', { x, y: ty + 1, w: 44, t0: bolt.L, life: 2.2, seed: 41 });          // (v0.89.1, plan 43, sheet C10)
      Fx.ring({ x, y: ty, t0: bolt.L, r0: 8, r1: 80, life: 0.55, tones: RV_TONES.slice(0, 3) });
      Fx.sparks({ x, y: ty - 10, dx: 0, dy: -1, n: 34, speed: 220, t0: bolt.L, tones: RV_TONES });
      Fx.dust({ x: x - 12, y: ty, dir: -1, n: 9, t0: bolt.L }); Fx.dust({ x: x + 12, y: ty, dir: 1, n: 9, t0: bolt.L });
      light(x, ty - 40, 150, 0.7, bolt.L, 0.45); V.shake = { t0: bolt.L, amp: 8, down: true, len: 0.5 };
      Sfx.play('rvThunder', bolt.L - t); Sfx.play('rvBoom', bolt.L + 0.02 - t);
    }
    // the catch: held on his blade, then thrown back into him while he is still bowing (rival2-moves.js fightResolve)
    if (a.rv2caught) {
      const ct = a.rv2caughtT, hb = { x: tg.x - dir * 8, y: tg.y - 38 }, th = a.rv2throwT || bolt.L + 0.34;
      if (due('hcat', ct)) { Fx.kind('rv2Held', { x: hb.x, y: hb.y, t0: ct, life: th - ct + 0.04 }); Sfx.play('rv2Hold', ct - t); light(hb.x, hb.y, 60, 0.5, ct, th - ct); }
      if (due('hthr', th)) {
        const w = rv2At(V, a, th + 0.06), cx = w.x + (w.fl ? 2 : -2), cy = w.y - 24;
        Fx.kind('rv2Throw', { x0: hb.x, y0: hb.y, x1: cx, y1: cy, t0: th, life: 0.34 });
        Fx.kind('rv2Back', { x: cx, y: cy, fy: w.y, t0: th + 0.04, life: 0.5 });
        Fx.sparks({ x: cx, y: cy, dx: -dir, dy: -0.5, n: 22, speed: 200, t0: th + 0.06, tones: RV_TONES });
        light(cx, cy, 110, 0.6, th + 0.06, 0.3); V.shake = { t0: th + 0.06, amp: 6, dir: -dir, len: 0.3 };
        Sfx.play('rv2Throw', th - t); Sfx.play('rvThunder', th + 0.06 - t);
      }
      if (due('hsay1', bolt.L + 1.0)) rv2Say(V, u, '...Huh.', bolt.L + 1.0, 1.0);
      if (due('hsay2', bolt.L + 1.9)) rv2Say(V, u, 'Okay. That one counts.', bolt.L + 1.9, 1.7);
    }
  }
}

// ---------------------------------------------------------------- his new sounds
Object.assign(SOUNDS, {
  // the scabbard on them: a dry wooden knock, a rattle of the gold on it
  rv2Bonk(S, t) { S.thump(t, { f0: 420, f1: 180, dur: 0.07, gain: 0.22 }); S.burst(t, { dur: 0.03, f: 1400, q: 3, gain: 0.16 }); S.ring(t + 0.01, { f: 2200, dur: 0.12, gain: 0.02, parts: [1, 2.7] }); },
  // the catch: the grip slapped into his palm, the blade ringing
  rv2Catch(S, t) { S.burst(t, { dur: 0.02, f: 900, q: 2, gain: 0.2 }); S.ring(t + 0.01, { f: 1320, dur: 0.6, gain: 0.04, parts: [1, 2.41, 3.87] }); S.burst(t, { dur: 0.03, f: 6000, type: 'highpass', gain: 0.08 }); },
  // the point dragged on the ground: a long grinding scrape with sparks in it
  rv2Grind(S, t) { S.scrape(t, { dur: 0.6, f0: 2600, f1: 1800, q: 1.2, gain: 0.07, flutter: 40, peak: 0.1 }); S.burst(t + 0.2, { dur: 0.3, f: 5000, type: 'highpass', gain: 0.03 }); },
  // sheathed: the slide in and the click home
  rv2Sheath(S, t) { S.scrape(t, { dur: 0.14, f0: 3400, f1: 2200, q: 2, gain: 0.06, peak: 0.6 }); S.burst(t + 0.14, { dur: 0.012, f: 2800, q: 5, gain: 0.3 }); S.ring(t + 0.15, { f: 2640, dur: 0.2, gain: 0.025, parts: [1, 2.01] }); },
  // the bars rising out of the ground: a rising hum with static over it
  rv2Cage(S, t) { S.tone(t, 0.5, { type: 'sawtooth', f0: 70, f1: 140, gain: 0.05, attack: 0.3 }); S.scrape(t, { dur: 0.5, f0: 3000, f1: 5200, q: 1.3, gain: 0.06, flutter: 120, peak: 0.6 }); },
  // the ember's pulse: a hum that swells and cuts off
  rv2Pulse(S, t) { S.tone(t, 0.36, { type: 'sawtooth', f0: 220, f1: 440, gain: 0.04, attack: 0.25 }); S.ring(t + 0.3, { f: 1760, dur: 0.2, gain: 0.03, parts: [1, 2.41] }); },
  // ...and it passing through: a hard rush with a crackle
  rv2Pass(S, t) { S.swish(t, { dur: 0.14, f0: 900, fp: 3400, f1: 1800, q: 1.8, gain: 0.16, peak: 0.7, pan: -0.3 }); S.burst(t + 0.05, { dur: 0.03, f: 5200, type: 'highpass', gain: 0.12 }); },
  // a bolt clapping down at the edge of the stage: a far crack, like a hand clap
  // one clap of the applause (k: how big, 0.5 .. 1.3): a dry slap with a crackle in it, and under the big ones a far
  // roll of thunder. Each a little different, so a run of them sounds like many hands
  rv2Clap(S, t, k = 1) {
    const f = 1300 + ((t * 7919) % 1) * 1500;
    S.burst(t, { dur: 0.018, f, q: 1.4, gain: 0.12 + 0.1 * k });
    S.burst(t + 0.004, { dur: 0.02, f: 5200, type: 'highpass', gain: 0.05 + 0.05 * k });
    if (k > 0.9) S.burst(t + 0.02, { dur: 0.35, f: 700, f1: 90, type: 'lowpass', gain: 0.1 * k });
  },
  // the star made whole: a bright chord that rings on
  rv2Star(S, t) { S.ring(t, { f: 1318, dur: 0.9, gain: 0.035, parts: [1, 1.5, 2.0, 3.0] }); S.burst(t, { dur: 0.04, f: 6000, type: 'highpass', gain: 0.06 }); },
  // the bolt held on the blade: a hum rising and a crackle
  rv2Hold(S, t) { S.tone(t, 0.3, { type: 'sawtooth', f0: 110, f1: 330, gain: 0.06, attack: 0.2 }); S.scrape(t, { dur: 0.3, f0: 4000, f1: 6000, q: 1.2, gain: 0.06, flutter: 140, peak: 0.6 }); },
  // ...thrown back: a hard tearing rush
  rv2Throw(S, t) { S.swish(t, { dur: 0.12, f0: 1200, fp: 4200, f1: 2200, q: 1.6, gain: 0.2, peak: 0.6, pan: 0.3 }); S.burst(t, { dur: 0.04, f: 3000, type: 'highpass', gain: 0.25 }); },
  // the bow: the cloak's rustle, then nothing
  rv2Bow(S, t) { S.swish(t, { dur: 0.4, f0: 300, fp: 900, f1: 400, q: 0.8, gain: 0.06, peak: 0.5 }); },
});

// ---------------------------------------------------------------- his duel 2 rules, shown as icons
if (typeof GLOSSARY !== 'undefined' && typeof GLOSS !== 'undefined' && !GLOSS.practised) {
  const add = e => { const i = GLOSSARY.findIndex(q => q.id === 'onGuard'); e.tab = GLOSS.onGuard ? GLOSS.onGuard.tab : undefined; GLOSSARY.splice(i < 0 ? GLOSSARY.length : i + 1, 0, e); GLOSS[e.id] = e; };
  add({ id: 'practised', name: 'Practised', icon: 'practised', short: 'He blocks one of your skills, even in time. The number: how many more times.',
    full: 'The rival remembers the skill you used most on him last time. He blocks it every time, in time or not, until he has blocked it three times. Then it works on him again.' });
  add({ id: 'emberLit', name: 'His ember', icon: 'emberLit', short: 'A second blade fights for him. It has its own turns.',
    full: 'Below half HP his ember fights beside him: a blade of light behind you. It takes its own turns and joins some of his moves. Fill his stagger bar and it goes out until he gets up.' });
}
if (typeof document !== 'undefined') {
  const late = () => {
    if (typeof STATUS_ART !== 'undefined') Object.assign(STATUS_ART, {
      practised: { pal: { a: '#ffffff', b: '#f0c860', c: '#8a5a14' }, rows: ['.bbbbb.', 'b.....b', 'b.aaa.b', 'b.a.a.b', 'b.aaa.b', 'b.....b', '.bbbbb.'] },
      emberLit: { pal: { a: '#ffffff', b: '#f0c860', c: '#8a5a14' }, rows: ['......a', '.....ab', '....ab.', 'c..ab..', '.cab...', '..c....', '.c.c...'] },
    });
    if (typeof unitStatuses === 'function' && !unitStatuses.rv2) {
      const base = unitStatuses;
      unitStatuses = function (F, u) {
        const L = base(F, u), R = u.mem && u.mem.rv2;
        if (R && !u.down) {
          const add = (id, n) => { const G = GLOSS[id]; if (G) L.unshift({ id, icon: G.icon, n: n || 0, name: G.name, desc: G.short, unit: G.unit }); };
          if (R.ember.on && !u.broken) add('emberLit');
          if (R.rem && R.remN < RV2.remN && !u.broken) add('practised', RV2.remN - R.remN);
        }
        return L;
      };
      unitStatuses.rv2 = true;
    }
    // the ember's card in the turn strip: its blade of light on dark
    if (typeof Portraits !== 'undefined' && !Portraits.draw.rv2) {
      const pd0 = Portraits.draw;
      Portraits.draw = function (u, x, y, s) {
        if (!u || !u.ember) return pd0.call(this, u, x, y, s);
        const g = UI.g; g.fillStyle = '#1a1206'; g.fillRect(x, y, s, s);
        rv2Blade(g, x + 3, y + s - 4, -45, { light: true, len: Math.round(s * 1.1) });
      };
      Portraits.draw.rv2 = true;
    }
    // (Heaven's Applause) every cut blocked clean: the catch is offered, over the middle of the field where every press
    // cue stands (View.cueSpot), from his bow until the bolt lands. One press, the block key, on the bolt
    if (typeof drawHud === 'function' && !drawHud.rv2) {
      const dh0 = drawHud;
      drawHud = function (t) {
        dh0(t);
        const F = App.F, a = F && F.act;
        if (!a || a.id !== 'rv2Applause' || a.done) return;
        const cuts = a.blows.filter(b => b.def.burst), bolt = a.blows[a.blows.length - 1];
        if (!rv2AllClean(a, cuts.length) || bolt.grade || t < cuts[cuts.length - 1].L + 0.3 || t > bolt.L + 0.12) return;
        const c = View.cueSpot(), k = clamp((t - cuts[cuts.length - 1].L - 0.3) / 0.2, 0, 1), near = clamp(1 - (bolt.L - t) / 0.6, 0, 1), G = UI.g;
        G.save(); G.globalAlpha = k;
        uiText('ALL 8 BLOCKED', c.x, c.y - 30, { color: '#fff2c0', edge: 'line', align: 'center', track: 1 });
        uiText('CATCH THE BOLT', c.x, c.y - 18, { font: 'M', n: 2, color: near > 0.7 && Math.floor(t * 12) % 2 ? '#ffffff' : '#ffd060', edge: 'line', align: 'center', track: 2 });
        uiKeys([['SPACE', 'as it lands']], c.x, c.y + 14);
        G.restore();
      };
      drawHud.rv2 = true;
    }
  };
  if (typeof unitStatuses === 'function' && typeof Portraits !== 'undefined' && typeof drawHud === 'function') late(); else document.addEventListener('DOMContentLoaded', late);
}
