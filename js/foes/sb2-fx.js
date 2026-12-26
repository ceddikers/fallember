'use strict';
// THE SHELL BEAST, REMADE: how it looks (plan 31; its rules are js/foes/sb2-moves.js). Loaded after js/shellbeast.js.
//  - the tide: the court's water drawn on the floor under everyone (Fx.drawFloor wrapped). Low: the stones dry, a few
//    pools left. Mid: the sea over the beast's half, its edge lapping. High: over the whole court. The edge moves when
//    the tide changes, and with the waves of its moves;
//  - its new poses (Call the Tide's claw beats; reared and bellowing as the sea goes out; over onto its back, legs in the
//    air, rocking, and heaving itself back over), with a whole-body roll (sprite roll) for the topple;
//  - the effects: the swell rolling through, the outrushing water, the sea wall of Deepwake, wet grit
//    (2026-12-13: the ring of water closing on whoever is struck next is gone, the user: the marks say who, never when);
//  - its entrance (it surfaces out of the water) and its fall (its plates go dark one by one and the water closes over it).

// ---------------------------------------------------------------- poses
// roll: the whole body turned in the picture (degrees; negative tips the head back), about piv pixels above its feet
SB_BASE.roll = 0; SB_BASE.piv = 28;
for (const k in SB_POSES) { if (SB_POSES[k].roll == null) SB_POSES[k].roll = 0; if (SB_POSES[k].piv == null) SB_POSES[k].piv = 28; }
Object.assign(SB_POSES, {
  // Call the Tide: three beats of both front claws down into the water, the third from highest up
  ctBrace: sbP({ yaw: 6, crouch: 5, bx: -6, head: -4, lean: 3, hot: 0.4, jaw: 0.6 }),
  ctUp: sbP({ yaw: 4, rear: 34, bx: -10, head: 22, crouch: 1, jaw: 0.9, hot: 0.7, claw: 0.8 }),
  ctTop: sbP({ yaw: 4, rear: 40, bx: -11, head: 26, jaw: 1.1, hot: 0.9, claw: 1, neck: 0.2 }),
  ctFall: sbP({ yaw: 3, rear: 14, bx: 4, head: 6, jaw: 0.8, hot: 0.9, claw: 0.8, fdx: 18, lean: 2 }),
  ctHit: sbP({ yaw: 2, rear: -2, lean: 7, bx: 14, crouch: 5, head: -6, jaw: 0.5, hot: 0.8, fdx: 20, tsw: 6 }),
  ctHitF: sbP({ yaw: 2, rear: -3, lean: 8, bx: 13, crouch: 7, head: -10, jaw: 0.4, hot: 0.6, fdx: 20, tsw: 9 }),
  ctUp2: sbP({ yaw: 3, rear: 22, bx: -6, head: 14, jaw: 0.9, hot: 0.8, claw: 0.7, lean: 2 }),
  ctFall2: sbP({ yaw: 2, rear: 8, bx: 6, head: 4, jaw: 0.8, hot: 0.9, claw: 0.7, fdx: 18, lean: 3 }),
  ctHit2: sbP({ yaw: 2, rear: -2, lean: 8, bx: 15, crouch: 6, head: -7, jaw: 0.5, hot: 0.9, fdx: 20, tsw: 8 }),
  ctUp3: sbP({ yaw: 3, rear: 50, bx: -14, head: 34, crouch: 1, jaw: 1.3, hot: 1.2, claw: 1, neck: 0.3, tail: 0.2 }),
  ctTop3: sbP({ yaw: 3, rear: 56, bx: -15, head: 38, jaw: 1.35, hot: 1.25, claw: 1, neck: 0.35, tail: 0.25 }),
  ctFall3: sbP({ yaw: 2, rear: 18, bx: 8, head: 6, jaw: 1, hot: 1.2, claw: 0.8, fdx: 24, lean: 3 }),
  ctHit3: sbP({ yaw: 1, rear: -4, lean: 10, bx: 20, crouch: 9, head: -6, jaw: 0.6, hot: 1.2, fdx: 24, tsw: 10 }),
  ctHit3F: sbP({ yaw: 2, rear: -3, lean: 8, bx: 17, crouch: 7, head: 10, jaw: 1, hot: 0.9, fdx: 22, tsw: 6 }),
  ctWatch: sbP({ yaw: 4, crouch: 3, head: 12, hyaw: -6, jaw: 0.8, hot: 0.7, lean: 1, bx: 4 }),
  // The Sea Goes Out: reared up and bellowing, the water runs out from under it; it looks round, sways, and goes over
  ebRoar: sbP({ rear: 60, bx: -16, head: 46, neck: -0.2, jaw: 1.4, hot: 1.3, claw: 1, flare: 0.5, tail: 0.3 }),
  ebRoarF: sbP({ rear: 56, bx: -14, head: 36, jaw: 1.0, hot: 1.1, claw: 0.9, flare: 0.3, tail: 0.2 }),
  ebWatch: sbP({ rear: 48, bx: -12, head: 8, hyaw: -16, jaw: 0.6, hot: 0.9, claw: 0.7 }),
  // (2026-12-26, the user on the topple: "it feels so halfassed can we make it look and seem and flow better") It used to be the finished
  // picture turned upside down, end over end. Now the body falls: the last of the water goes and it stands there on bare wet stone; a hind foot
  // skids out; it claws at the air to get its balance, hangs at the top of it, twists, and comes down on its shell along the court, its head on
  // the party's side; the shell bounces once, and the tail and then the head drop after it
  ebDrop: sbP({ yaw: 6, rear: 6, bx: 2, crouch: 2, head: -8, jaw: 0.7, hot: 1, claw: 0.5, fdx: 14, tail: 0.5, tsw: 8 }),
  ebDropF: sbP({ yaw: 8, rear: -3, bx: 6, lean: 7, crouch: 10, head: -14, hyaw: -8, jaw: 0.4, hot: 1, fdx: 18, tail: 0.1, tsw: -12 }),
  // the blow that takes it below half: thrown up onto its hind legs, where it totters until the attack is over; then right back, and over
  fkTotter: sbP({ rear: 40, bx: -10, head: 14, hyaw: -10, neck: 0.2, jaw: 1.1, hot: 1, claw: 0.8, crouch: 3, tail: 0.5, tsw: 10, roll: -3 }),
  fkReel: sbP({ rear: 58, bx: -20, head: 44, hyaw: 20, neck: 0.3, jaw: 1.45, hot: 1.2, claw: 1, tail: 0.6, tsw: -22, roll: 7, over: -4 }),
  ebSkid: sbP({ rear: 24, bx: -26, head: 30, hyaw: -14, jaw: 1.25, hot: 0.9, claw: 1, crouch: 11, tail: 0.8, tsw: -26, over: -9, roll: -7 }),
  ebClaw: sbP({ rear: 33, bx: 12, head: -10, hyaw: 18, jaw: 0.9, hot: 0.9, claw: 0.1, neck: 0.7, crouch: 2, tail: 0.1, tsw: 28, over: 13, roll: 9, fdx: 16 }),
  cpHang: sbP({ rear: 70, bx: -22, head: 26, hyaw: -24, jaw: 1.4, hot: 1.1, claw: 1, neck: 0.4, tail: 0.9, tsw: -34, over: 22, roll: -10, k1: 0.6, k3: -0.6 }),
  cpTip: sbP({ rear: 54, bx: -14, head: 34, hyaw: -26, jaw: 1.4, hot: 1.1, neck: 0.5, tail: 0.8, tsw: -20, over: 66, roll: -4, limb: 0.9, k0: 0.7, k1: 1, k2: -0.6, k3: -0.8 }),
  cpOver: sbP({ rear: 9, bx: -3, head: 24, hyaw: -10, jaw: 1.3, hot: 1, neck: 0.4, tail: 0.6, tsw: 0, over: 142, limb: 1, k0: -0.4, k1: 0.3, k2: 0.5, k3: 0.4 }),
  cpLand: sbP({ rear: -3, crouch: 4, head: 34, jaw: 0.5, hot: 1.2, neck: -0.2, tail: 0.75, over: 171, limb: -0.7, k0: 0.4, k1: -0.5, k2: -0.3, k3: 0.2, dig: 1 }),          // the shell hits; everything on it is thrown up or in
  cpBounce: sbP({ rear: 4, jy: 6, head: -14, hyaw: 12, jaw: 1.3, hot: 0.9, neck: 0.5, tail: 0.1, tsw: 14, over: 145, limb: 1, k0: 0.9, k1: 0.7, k2: -0.7, k3: -0.9, dig: 0.7 }),
  cpSettle: sbP({ rear: -1, crouch: 2, head: 26, hyaw: -4, jaw: 0.7, hot: 0.7, neck: 0.1, tail: 0, tsw: -6, over: 163, limb: 0.1, k0: -0.3, k1: -0.4, k2: 0.4, k3: 0.5, dig: 1 }),
  // on its back: it lies on the dome of its shell, its spines stuck in the paving; the idle below kicks its legs and rocks it
  capsized: sbP({ crouch: 1, head: 12, jaw: 0.8, hot: 0.65, over: 156, limb: 0.25, tail: 0.05, neck: 0.2, dig: 1 }),
  // Right Itself: legs drawn in, then flung out, each swing bigger, until the spines tear out of the stones; then the tail and the neck shove and
  // it goes up on its side, hangs there, and falls onto its feet
  cpDraw: sbP({ crouch: 2, head: -20, hyaw: 6, jaw: 0.5, hot: 0.8, neck: -0.4, over: 166, limb: -1, k0: 0.3, k1: -0.3, k2: 0.3, k3: -0.3, tail: 0.3, tsw: 16, dig: 1 }),
  cpRock1: sbP({ crouch: 0, head: 16, hyaw: -10, jaw: 1, hot: 0.8, neck: 0.4, over: 138, limb: 0.9, k0: 0.6, k1: 0.8, k2: -0.5, k3: -0.6, tail: 0, tsw: -14, dig: 1 }),
  cpRock2: sbP({ crouch: 1, head: -16, hyaw: 14, jaw: 0.6, hot: 0.95, neck: 0, over: 186, limb: -0.8, k0: -0.5, k1: -0.7, k2: 0.6, k3: 0.5, tail: 0.5, tsw: 20, dig: 0.9 }),
  cpRock1b: sbP({ crouch: 0, head: 30, hyaw: -16, jaw: 1.2, hot: 1, neck: 0.7, over: 117, limb: 1, k0: 0.9, k1: 1, k2: -0.8, k3: -0.9, tail: 0, tsw: -24, dig: 0.45, roll: 2 }),
  cpRock2b: sbP({ crouch: 1, head: -24, hyaw: 18, jaw: 0.7, hot: 1.1, neck: -0.2, over: 193, limb: -1, k0: -0.7, k1: -0.8, k2: 0.7, k3: 0.6, tail: 0.8, tsw: 30, dig: 0.3 }),
  cpHeave: sbP({ rear: 7, head: 40, hyaw: -20, jaw: 1.35, hot: 1.2, neck: 1, over: 92, limb: 1, k0: 0.5, k1: 0.7, k2: -0.9, k3: -0.8, tail: 0, tsw: -30, roll: 3 }),
  cpBal: sbP({ rear: 12, head: 30, hyaw: -10, jaw: 1.2, hot: 1.2, neck: 0.6, over: 72, limb: 0.7, k0: 0.1, k1: 0.3, k2: -0.4, k3: -0.3, tail: 0.3, tsw: -10, roll: 4 }),
  cpUp: sbP({ rear: 9, bx: 2, head: 16, jaw: 1, hot: 1.2, neck: 0.2, claw: 0.6, over: 27, limb: 0.5, tail: 0.6, tsw: 10, fdx: 14 }),
  cpSlam: sbP({ rear: -3, lean: 9, bx: 10, crouch: 9, head: -10, jaw: 0.4, hot: 1.2, fdx: 20, tail: 0.5, tsw: 14 }),
  cpSlamF: sbP({ rear: -2, lean: 6, bx: 8, crouch: 10, head: -14, hyaw: -10, jaw: 0.5, hot: 1.1, fdx: 20, tail: 0.1, tsw: -16 }),
  // and it isn't beaten, it is furious: it gathers, and bellows at them with its whole front
  cpGather: sbP({ yaw: 2, crouch: 9, bx: -6, lean: 3, head: -10, hyaw: 8, neck: -0.6, jaw: 0.4, hot: 1.2, tail: 0.3, tsw: 12 }),
  cpBellow: sbP({ yaw: 2, crouch: 4, bx: 12, lean: 5, head: 16, neck: 0.8, jaw: 1.45, hot: 1.3, flare: 0.35, tail: 0.6, tsw: -8, fdx: 8 }),
  cpBellowF: sbP({ yaw: 3, crouch: 5, bx: 10, lean: 4, head: 12, hyaw: -12, neck: 0.6, jaw: 1.2, hot: 1.2, flare: 0.25, tail: 0.5, tsw: 8, fdx: 6 }),
  cpWatch: sbP({ yaw: 4, crouch: 4, head: 6, jaw: 0.7, hot: 0.9, bx: 4 }),
  recover0: sbP({ yaw: 6, crouch: 2, head: 2, jaw: 0.4 }),
  // Deepwake: plates flared, watching the sea stand up
  dwWatch: sbP({ yaw: 4, rear: 10, bx: -4, head: 20, jaw: 1, hot: 1.1, flare: 0.6, claw: 0.3 }),
  // ---- (v0.89.1, plan 43: nothing held dead still) the beats between the beats.
  // the waves of Call the Tide and Deepwake: it rocks back and throws its whole front into each one, driving it on
  ctLift: sbP({ yaw: 5, rear: 17, bx: -7, head: 24, hyaw: 5, crouch: 2, jaw: 1.1, hot: 0.9, claw: 0.6, tail: 0.2, tsw: -6 }),
  ctShove: sbP({ yaw: 2, rear: -2, bx: 14, head: 2, hyaw: -8, neck: 0.4, crouch: 7, lean: 7, jaw: 1.3, hot: 1, fdx: 14, tsw: 9 }),
  dwGather: sbP({ yaw: 6, bx: -10, rear: 2, crouch: 9, lean: 4, head: -4, neck: -0.5, jaw: 0.5, hot: 0.9, flare: 0.3, tail: 0.3, tsw: 8 }),
  dwLift: sbP({ yaw: 5, rear: 36, bx: -12, head: 32, hyaw: 8, jaw: 1.3, hot: 1.2, flare: 0.8, claw: 1, neck: 0.1, tail: 0.3, tsw: -10 }),
  dwDrop: sbP({ yaw: 2, rear: -3, bx: 17, head: 0, hyaw: -8, neck: 0.5, crouch: 8, lean: 9, jaw: 1.35, hot: 1.25, flare: 1, fdx: 20, tsw: 12 }),
  dwDropF: sbP({ yaw: 3, rear: 2, bx: 12, head: 10, hyaw: -4, neck: 0.2, crouch: 6, lean: 6, jaw: 1, hot: 1.1, flare: 0.8, fdx: 14, tsw: 5 }),
  // Tidebreak: the floor throws it up off its belly; then it heaves and thrashes to get its claws under it while the sea
  // it threw up comes down
  tbReel: sbP({ rear: 65, bx: -20, head: 38, hyaw: 10, jaw: 1.25, hot: 1.1, claw: 1, neck: 0.1, tail: 0.5, tsw: -12, roll: -6, lean: -2 }),
  tbReel2: sbP({ rear: 49, bx: -7, head: 12, hyaw: -10, jaw: 0.9, hot: 1, claw: 0.6, neck: 0.3, tail: 0.1, tsw: 12, roll: 5, crouch: 3 }),
  tbBounce: sbP({ adv: 1, rear: 5, lean: 4, crouch: 3, bx: 22, head: 8, jaw: 0.9, hot: 0.7, fdx: 24, claw: 0.3, tail: 0.5, tsw: -8 }),
  tbGasp: sbP({ adv: 1, rear: 1, lean: 5, crouch: 6, bx: 18, head: 14, hyaw: 12, jaw: 1.2, hot: 0.6, fdx: 22, tail: 0.25, tsw: 14 }),
  tbSlump: sbP({ adv: 1, rear: -4, lean: 11, crouch: 10, bx: 23, head: -20, hyaw: -12, jaw: 0.4, hot: 0.5, fdx: 26, tail: 0, tsw: -12 }),
  tbGasp2: sbP({ adv: 1, rear: 4, lean: 3, crouch: 5, bx: 15, head: 18, hyaw: -14, jaw: 1.25, hot: 0.6, fdx: 20, tail: 0.3, tsw: -16, claw: 0.2 }),
  tbSlump2: sbP({ adv: 1, rear: -3, lean: 10, crouch: 9, bx: 22, head: -16, hyaw: 14, jaw: 0.4, hot: 0.5, fdx: 24, tail: 0, tsw: 12 }),
  // The Sea Goes Out: the bellow shaken from side to side; then each time the water drags at them it is dragged too, a
  // stagger on its hind legs one way and the other
  ebRoarL: sbP({ rear: 62, bx: -18, head: 48, hyaw: 20, neck: -0.1, jaw: 1.4, hot: 1.3, claw: 0.8, flare: 0.5, tail: 0.35, tsw: -14, roll: -4 }),
  ebRoarR: sbP({ rear: 58, bx: -13, head: 42, hyaw: -22, neck: 0.1, jaw: 1.3, hot: 1.2, claw: 1, flare: 0.4, tail: 0.3, tsw: 14, roll: 4 }),
  ebLurch: sbP({ rear: 57, bx: -18, head: 26, hyaw: 10, jaw: 1.1, hot: 0.9, claw: 1, tail: 0.5, tsw: -16, roll: -7 }),
  ebCatch: sbP({ rear: 43, bx: -6, head: 2, hyaw: -18, jaw: 0.7, hot: 0.9, claw: 0.5, crouch: 4, tail: 0.1, tsw: 12, roll: 4 }),
  ebLurch2: sbP({ rear: 60, bx: -18, head: 30, hyaw: -12, jaw: 1.2, hot: 0.9, claw: 1, tail: 0.5, tsw: 16, roll: 8 }),
  ebCatch2: sbP({ rear: 45, bx: -7, head: 4, hyaw: 16, jaw: 0.8, hot: 0.9, claw: 0.5, crouch: 4, tail: 0.1, tsw: -12, roll: -5 }),
  // Snapjaw: drawn right back into the shell before the first bite. The tail wheels: the club lifted and weighed as it looks
  snBack1b: sbP({ adv: 1, bx: -14, neck: -0.85, head: 30, jaw: 1.3, crouch: 9, lean: 0, hyaw: 18, hot: 0.8, tsw: 18, tail: 0.3, rear: 2 }),
  wheelLook: sbP({ adv: 1, crouch: 6, bx: -5, lean: 3, head: -10, hyaw: -34, jaw: 0.8, hot: 0.4, tail: 0.45, tsw: -22, yaw: -6 }),
  wrLook: sbP({ adv: 1, crouch: 6, bx: -5, lean: 3, head: -10, hyaw: 34, jaw: 0.8, hot: 0.4, tail: 0.45, tsw: -22, yaw: 6 }),
  // Brine shot: the sea sucked up in three gulps, the neck pumping; and the kick of the shot
  bsGulp: sbP({ yaw: 6, rear: 5, head: 20, neck: -0.2, jaw: 0.7, hot: 0.8, tail: 0.15, lean: 1, crouch: 5, bx: 2, tsw: 5 }),
  bsGulp2: sbP({ yaw: 6, rear: 10, head: 32, neck: -0.35, jaw: 0.9, hot: 1, tail: 0.25, lean: -2, crouch: 4, bx: 0, tsw: -6 }),
  bsHold2: sbP({ yaw: 6, rear: 17, head: 44, neck: -0.75, jaw: 1.35, hot: 1.2, tail: 0.5, lean: -7, claw: 0.4, crouch: 0, bx: -5, tsw: 6 }),
  bsKick: sbP({ yaw: 5, rear: 11, head: 26, neck: 0.1, jaw: 1.2, hot: 0.7, lean: -2, bx: -9, crouch: 3, tail: 0.4, tsw: 10, claw: 0.3 }),
  // surfacing (its entrance) and going under (its fall)
  sfUnder: sbP({ yaw: 10, crouch: 12, lean: 4, head: -14, neck: -0.6, jaw: 0.3, hot: 0.3, tail: 0.1 }),
  sfRise: sbP({ yaw: 8, rear: 22, bx: -6, head: 30, neck: 0.2, jaw: 1.2, hot: 1, claw: 0.6, flare: 0.4, tail: 0.3 }),
  sfShake: sbP({ yaw: 12, crouch: 3, head: 4, hyaw: 20, jaw: 0.6, hot: 0.7, flare: 0.2, tsw: -10 }),
  sfShake2: sbP({ yaw: 12, crouch: 3, head: 6, hyaw: -18, jaw: 0.7, hot: 0.7, flare: 0.1, tsw: 10 }),
  fdSag: sbP({ yaw: 16, crouch: 6, lean: 4, head: -10, jaw: 0.9, hot: 0.4, tail: 0.1 }),
  fdLast: sbP({ yaw: 16, rear: 12, head: 24, neck: 0.1, jaw: 1.2, hot: 0.5, claw: 0.3 }),
  fdDown: sbP({ yaw: 18, crouch: 12, lean: 6, head: -22, neck: -0.4, jaw: 0.5, hot: 0 }),
});
const sb2Lies = p => !!p && (p.over || 0) > 110;          // on its shell
{
  // on its back: it fights to get up in fits. For a second and a half all four legs run in the air and rock the shell, the tail beating the floor;
  // it tires, the legs only twitch and the belly heaves; it cranes its head up over itself to see who is coming; and starts again
  const A = ART.shellbeast, id0 = A.idle, hurt0 = A.hurt, st0 = A.state;
  A.idle = function (p, t, id, ctx) {
    id0.call(this, p, t, id, ctx);
    if (ctx && ctx.stance === 'fkTotter') { const q = Math.floor(t * 30) / 30, w = Math.sin(q * 5.2), z = Math.sin(q * 5.2 + 1.3); p.rear += 7 * w; p.bx += -5 * w; p.roll += 4 * z; p.head += -9 * w; p.hyaw += 10 * z; p.claw += 0.2 * z; p.tail += 0.25 * z; p.tsw += 16 * z; p.jaw += 0.2 * w; return; }
    if (!sb2Lies(p)) return;
    const q = Math.floor(t * 30) / 30 + id * 0.7, c = q % 5.4, fit = smooth(clamp(c / 0.4, 0, 1)) * (1 - smooth(clamp((c - 1.7) / 0.7, 0, 1))), look = bump(c, 3.7, 1.1), w = 0.16 + 0.84 * fit;
    p.k0 += w * Math.sin(q * 6.4); p.k1 += w * Math.sin(q * 7.3 + 2); p.k2 += w * Math.sin(q * 6.4 + 3.4); p.k3 += w * Math.sin(q * 7.3 + 5.1);
    p.limb += 0.45 * fit * Math.sin(q * 3.6 + 1) - 0.2 * look - 0.15 * (1 - fit);
    p.over += (1.5 + 8.5 * fit) * Math.sin(q * 3.6);          // (the shell rocks at half the pace of the legs that rock it)
    p.head += -34 * look + 14 * fit * Math.sin(q * 3.6 + 2); p.hyaw += 12 * look; p.jaw += 0.35 * fit + 0.3 * look; p.neck += 0.5 * look;
    p.tail += 0.5 * fit * Math.max(0, Math.sin(q * 3.6 + 0.8)); p.tsw += 14 * fit * Math.sin(q * 3.6);
    p.breath = 0.5 + (0.45 + 0.55 * (1 - fit)) * Math.sin(q * 3.4); p.hot += 0.25 * fit;          // (one pace, deeper when it is spent: changing the pace itself makes it skip)
  };
  // struck in the belly: it folds round the blow, legs snatched in, head whipped up, and the shell rocks under it
  A.hurt = function (h, p) {
    if (!sb2Lies(p)) return hurt0.call(this, h, p);
    return { over: p.over + 15 * (h.down ? 1 : -1), limb: -0.85, k0: 0.5, k1: -0.6, k2: 0.4, k3: -0.5, head: -30, hyaw: -16, neck: 0.3, jaw: 1.4, crouch: 4, tail: 0.6, tsw: 16, hot: 1.15 };
  };
  // where a blow lands on it: on its flank when it stands, up on its belly when it lies on its back
  let up = 0;
  Object.defineProperty(A, 'hitY', { configurable: true, enumerable: true, get: () => 30 + Math.round(15 * up) });
  // the hole it lies in: made as the shell comes down, there until a moment after it is off it again
  A.state = function (v, p, t) {
    st0.call(this, v, p, t);
    up = smooth(clamp(((p.over || 0) - 100) / 40, 0, 1));
    const C = v.sb2Hole;
    if (sb2Lies(p) && p.dig > 0.65 && (!C || C.F !== View.F || C.gone != null)) v.sb2Hole = { F: View.F, x: v.x, y: v.y, t0: t, gone: null };
    else if (C && C.gone == null && !sb2Lies(p)) C.gone = t;
  };
  // the paving round it: a dark bed where it broke through, long cracks running out along the floor, and big slabs of the paving tipped up on
  // their inner edges all round: a lit top, a dark broken edge under it. The far ones stand behind the shell, the near ones lie low in front of it
  const slabs = (V, q, v, t, near) => {
    const C = v.sb2Hole; if (!C || C.F !== V.F || t < C.t0) return;
    const left = C.gone == null ? 0 : clamp((t - C.gone - 1.7) / 1.1, 0, 1), fell = v.fallT != null && t >= v.fallT && C.gone == null ? clamp((t - Math.max(v.fallT, v.fallShownT || 0) - 1.8) / 1.3, 0, 1) : 0, go = Math.max(left, fell); if (go >= 1) { v.sb2Hole = null; return; }
    const T = enFloorTones(), dt = t - C.t0, g = bxPop(dt, 0.07), keep = (x, y) => bxKeep(x, y, go, 812);
    if (!near) {
      const R = i => 0.86 + 0.24 * hash2(i, 2, 811), N = 14, P = []; for (let i = 0; i < N; i++) { const w = i / N * TAU; P.push([C.x + Math.cos(w) * 70 * R(i) * g, C.y + 1 + Math.sin(w) * 18 * R(i) * g]); }
      P.unshift([C.x, C.y + 1]); P.push(P[1]);
      enPoly(q, P, (X, Y) => (keep(X, Y) ? T[0] : null));
      for (let k = 0; k < 8; k++) {
        let w = (k + 0.5 * hash2(k, 1, 821)) / 8 * TAU, x = C.x + Math.cos(w) * 62, y = C.y + Math.sin(w) * 16; const L = (22 + 34 * hash2(k, 2, 821)) * easeOut(clamp(dt / 0.16, 0, 1));
        for (let i = 0; i < L; i++) { if (i % 9 === 0) w += (hash2(k, i, 822) - 0.5) * 0.9; x += Math.cos(w); y += Math.sin(w) * 0.32; const X = Math.round(x), Y = Math.round(y); if (!keep(X, Y)) continue; q.fillStyle = T[0]; q.fillRect(X, Y, 2, i < L * 0.5 ? 2 : 1); if (i < L * 0.7) { q.fillStyle = T[3]; q.fillRect(X, Y + (i < L * 0.5 ? 2 : 1), 2, 1); } }
      }
    }
    const M = near ? 5 : 7;
    for (let i = 0; i < M; i++) {
      const h = j => hash2(i, j, near ? 841 : 831), m = (i + 0.5) / M * 2 - 1, w = near ? Math.PI * (0.5 - 0.46 * m) : -Math.PI * (0.5 - 0.48 * m), k = bxPop(dt - 0.03 * h(4), 0.07) * (1 - smooth(go));
      const x = C.x + Math.cos(w) * (68 + 6 * h(5)), y = C.y + 1 + Math.sin(w) * (near ? 17 : 14), W = (near ? 11 : 12) + 6 * h(6), H = (near ? 5 + 2 * h(7) : 9 + 6 * h(7)) * k, ln = Math.cos(w) * 1.1 * H, th = near ? 3 : 2; if (H < 2) continue;
      // its top, tipped toward us, and the broken edge it stands on
      const A0 = [x - W + 3 * h(8), y], B0 = [x + W - 3 * h(9), y + 1], B1 = [x + W * 0.82 + ln, y - H * (0.8 + 0.3 * h(10))], A1 = [x - W * 0.86 + ln, y - H * (0.8 + 0.3 * h(11))], dn = p => [p[0], p[1] + th];
      enPoly(q, [A0, B0, dn(B0), dn(A0)], (X, Y) => (keep(X, Y) ? T[0] : null));
      enPoly(q, [A0, B0, B1, A1], (X, Y) => { if (!keep(X, Y)) return null; const e = (Y - lerp(A1[1], B1[1], clamp((X - A1[0]) / (B1[0] - A1[0] || 1), 0, 1))); return e < 1.2 ? T[4] : (X - A0[0]) < 2 ? T[3] : near || Math.cos(w) < 0.3 ? T[2] : T[1]; });
    }
  };
  const back0 = A.drawBack, over0 = A.drawOver;
  A.drawBack = function (q, v, t) { if (back0) back0.call(this, q, v, t); slabs(View, q, v, t, false); };
  A.drawOver = function (q, v, t) { if (over0) over0.call(this, q, v, t); slabs(View, q, v, t, true); };
  ART.shellbeast.sb2 = true;
}

// lumps of the paving thrown up and out from under it: they turn over in the air, hit the floor, hop once and lie there
FX_KINDS.sb2Stones = (q, e, u, dt) => {
  const T = enFloorTones(), fade = bxFade(u, 0.72);
  for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, e.seed), a = h(1) * TAU, gy = e.y + Math.sin(a) * 14 * (1 + h(2)), vx = (Math.cos(a) * 62 + (h(3) - 0.5) * 40) * e.k + (e.dir || 0) * 50, vy = (110 + 120 * h(4)) * e.k, g = 430, T1 = 2 * vy / g, r = 1.6 + 3.4 * h(5) * h(5) * e.k;
    let z, x; if (dt < T1) { z = vy * dt - g / 2 * dt * dt; x = vx * dt; } else { const d2 = dt - T1, v2 = vy * 0.32, T2 = 2 * v2 / g; x = vx * T1 + vx * 0.35 * Math.min(d2, T2); z = d2 < T2 ? v2 * d2 - g / 2 * d2 * d2 : 0; }
    enRock(q, e.x + Math.cos(a) * 40 * e.k + x, gy - z - r * 0.6, r, (dt < T1 ? dt : T1) * (6 + 8 * h(6)) * (h(7) < 0.5 ? -1 : 1) + i, T, fade, e.seed + i);
  }
};

// the dust of the broken stones, driven out along the floor in a ring and rising as it slows (near: the half of it in front)
FX_KINDS.sb2Dust = (q, e, u, dt) => {
  const T = enFloorTones(), D = [T[1], T[1], T[2], T[3], T[3]], fade = bxFade(u, 0.25), n = 9;
  for (let i = 0; i < n; i++) { const h = j => hash2(i, j, e.seed), w = (e.near ? 1 : -1) * Math.PI * (i + 0.2 + 0.6 * h(1)) / n, out = e.R * (0.75 + (0.55 + 0.4 * h(2)) * easeOut(u)); enPuff(q, e.x + Math.cos(w) * out, e.y + Math.sin(w) * out * 0.24 - (4 + 13 * h(3)) * easeOut(u) - 2, (4 + 6 * h(4)) * (0.55 + 0.6 * easeOut(Math.min(1, u * 2))) * (e.near ? 0.75 : 1), D, fade, e.seed + i); }
};

// ---------------------------------------------------------------- the tide on the floor
const SB2_TOP = FLOOR_TOP + 2;          // art y where the court's floor meets the far wall
// where the water's edge stands at each tide (art x: water from there to the right edge)
const SB2_EDGE = [AW + 40, 360, -40];
// the water's edge now (art x), following the tide over 1.4 s; moves override it (the swell, the drain, the wave)
function sb2EdgeNow(V, u, t) {
  const S = V.sb2 = V.sb2 || {};
  const want = SB2_EDGE[u.mem.tide == null ? 1 : u.mem.tide];
  if (S.F !== V.F) { S.F = V.F; S.x = want; S.t = t; S.lvl = u.mem.tide == null ? 1 : u.mem.tide; }
  const dt = clamp(t - S.t, 0, 0.1); S.t = t;
  S.x += (want - S.x) * Math.min(1, dt * 2.4);
  if (Math.abs(want - S.x) < 0.5) S.x = want;
  let x = S.x;
  const a = V.F.act;
  if (a && a.actor === u) {
    const s = t - a.t0;
    // The Sea Goes Out: from its bellow the water runs off the court, back to the right, as the beats come
    if (a.id === 'sbEbb') { const k = smooth(clamp((s - 2.2) / 2.8, 0, 1)); x = lerp(Math.min(x, SB2_EDGE[1]), SB2_EDGE[0], k); }
    // Deepwake: the wall's foot is the water's edge as it comes in
    // Call the Tide: the sea answers each claw beat, rushing in round its claws; then it follows the swell in
    if (a.id === 'sbCall') {
      const ax = V.of(u).x;
      x = lerp(x, Math.min(x, ax + 60), smooth(clamp((s - 1.2) / 0.45, 0, 1)));
      x = lerp(x, Math.min(x, ax - 50), smooth(clamp((s - 1.91) / 0.45, 0, 1)));
      if (a.sb2Front && s > 3.4) x = Math.min(x, Math.max(a.sb2Front(t) + 60, SB2_EDGE[Math.min(2, (u.mem.tide == null ? 1 : u.mem.tide) + 1)]));
    }
    if (a.id === 'sbDeep2' && a.sb2Wall) x = Math.min(x, Math.max(a.sb2Wall(t), -40));
  }
  return x;
}
function sb2DrawTide(q, V, u, t) {
  const X = sb2EdgeNow(V, u, t), tk = Math.floor(t * 12) / 12, Y1 = AH + 10;
  // pools left on the stones (always there; under the water they don't show)
  for (const [px, py, rx, ry] of [[96, 300, 22, 4], [214, 262, 16, 3], [300, 330, 26, 5], [430, 250, 18, 3], [520, 318, 24, 4], [160, 214, 14, 2]]) {
    if (px > X - 10) continue;
    for (let dy = -ry; dy <= ry; dy++) for (let dx = -rx; dx <= rx; dx++) {
      const d = (dx / rx) ** 2 + (dy / ry) ** 2 + 0.25 * hash2(px + dx, py + dy, 7); if (d > 1) continue;
      sb2Q(q, d > 0.75 ? 0.5 : 0.75); sb2Px(q, px + dx, py + dy, d > 0.75 ? SBW[2] : dy < 0 && d > 0.4 ? SBW[3] : SBW[1]);
    }
    sb2Q(q, 0.5); sb2Px(q, px - Math.round(rx * 0.4), py - 1, SBW[5]);
  }
  if (X >= AW + 20) { sb2Q(q, 1); return; }
  // the water: a shallow sheet of dark sea over the stones, rippled, catching the light; its edge lapping in slow bulges
  const X0 = -60, X1 = AW + 60;
  for (let y = SB2_TOP; y < Y1; y++) {
    const depth = (y - SB2_TOP) / (Y1 - SB2_TOP);
    const lap = 14 * Math.sin(y * 0.035 + tk * 0.8) + 6 * Math.sin(y * 0.11 - tk * 1.7) + 3 * Math.sin(y * 0.31 + tk * 3), ex = Math.max(X0, Math.round(X + lap * (0.5 + depth)));
    if (ex > X1) continue;
    sb2Q(q, 0.25); q.fillStyle = depth < 0.25 ? SBW[2] : SBW[3]; q.fillRect(ex, y, X1 - ex, 1);          // (light: darker hides the court's light pool)
    // ripples: rows of moving crests, thin and close far off, wider apart near
    const gap = Math.round(3 + depth * 6), row = Math.floor((y - SB2_TOP) / gap);
    if ((y - SB2_TOP) % gap === 0) {
      const sp = (row % 2 ? 1 : -1) * (6 + 4 * hash2(row, 1, 17)), len = 10 + Math.round(depth * 22), per = len * 4 + 11;
      for (let x = ex + 4 + Math.floor((tk * sp + row * 13) % per + per) % per - per; x < X1; x += per) {
        if (x + len < ex + 3) continue;
        const lit = hash2(row, Math.floor((x - tk * sp) / per), 19);
        sb2Q(q, lit > 0.8 ? 0.5 : 0.25); q.fillStyle = lit > 0.9 ? SBW[5] : lit > 0.5 ? SBW[4] : SBW[3];
        const xa = Math.max(x, ex + 3); q.fillRect(xa, y, x + len - xa, 1);
      }
    }
    // the edge: a lit lip, a band of foam behind it
    // (a soft band of broken foam, wider near, not a hard line)
    const bw = Math.round(3 + 7 * depth);
    for (let i = 0; i < bw; i++) {
      const fo = hash2(Math.floor((ex + i) / 2), Math.floor(y / 2) + Math.floor(tk * 5) * 7, 31 + i); if (fo < 0.35 + 0.5 * i / bw) continue;
      sb2Q(q, i < 2 ? 0.75 : 0.5); q.fillStyle = fo > 0.85 ? SBW[6] : fo > 0.6 ? SBW[5] : SBW[4]; q.fillRect(ex + i, y, 1, 1);
    }
  }
  // the court's lamps on the water: a broken shimmer under each light
  for (const [lx, ly] of [[128, 250], [512, 256], [300, 300]]) {
    if (lx < X + 10) continue;
    for (let i = 0; i < 14; i++) {
      const y = ly + i * 3 + Math.round(4 * Math.sin(tk * 2 + i)), w = Math.round(10 - Math.abs(i - 5) * 1.2 + 4 * Math.sin(tk * 3 + i * 1.7)); if (w < 2 || y >= Y1) continue;
      const x = lx - (w >> 1) + Math.round(3 * Math.sin(tk * 4 + i * 2.1));
      sb2Q(q, i < 3 ? 0.75 : 0.5); q.fillStyle = i < 4 ? '#ffd8a8' : '#c88a7a'; q.fillRect(x, y, w, 1);
    }
  }
  // round each fighter standing in it: a ring of ripples at their feet
  for (const v of V.vis) {
    if (!v || v.alpha <= 0 || v.u.down || v.x < X) continue;
    const r = v.u === u ? 46 : 12, ry = v.u === u ? 7 : 2.5;
    for (let i = 0, n = Math.ceil(r * 4); i < n; i++) {
      const a = i / n * TAU, w = 1 + 0.12 * Math.sin(a * 3 + tk * 4);
      if (Math.sin(a) < -0.2) continue;          // the half behind them is hidden by them
      if (hash2(i, Math.floor(tk * 6), 77) < 0.25) continue;
      sb2Q(q, 0.75); sb2Px(q, v.x + Math.cos(a) * r * w, v.y + 1 + Math.sin(a) * ry * w, i % 3 ? SBW[4] : SBW[5]);
    }
  }
  sb2Q(q, 1);
}
{
  const df0 = Fx.drawFloor;
  Fx.drawFloor = function (q, t) {
    const V = typeof View !== 'undefined' ? View : null, u = V && V.F && V.F.units.find(w => w.kind === 'shellbeast' && KITS.shellbeast.tide && !(w.down && V.of(w) && V.of(w).alpha <= 0));
    if (u && !(typeof location !== 'undefined' && location.search.includes('notide'))) sb2DrawTide(q, V, u, t);
    return df0.call(this, q, t);
  };
}

// ---------------------------------------------------------------- effects
FX_FLOOR.add('sb2Rush'); FX_FLOOR.add('sb2Drain'); FX_FLOOR.add('sb2Ripple');
FX_FLOOR.add('sb2Swell'); FX_FLOOR.add('sb2Wall');          // (2026-12-13) the big waves go behind the fighters: they hid whoever they hit
Object.assign(FX_KINDS, {
  // the swell (Call the Tide): a body of water rolling across the court. Each floor row (far to near) is a slice of
  // it: a steep lit front with a breaking crest of foam, a long back sloping down into the sea that follows it in,
  // taller near (perspective). Foam spills off its foot, spray flies ahead of the crest. e.front(t) is its front.
  sb2Swell(q, e, u, dt, t) {
    const X = e.front(t), fade = t < e.endT ? 1 : clamp(1 - (t - e.endT) * 2.5, 0, 1); if (fade <= 0) return;
    const rise = smooth(clamp(dt / 0.35, 0, 1)), tk = Math.floor(dt * 12) / 12, Y1 = AH + 6;
    for (let y = e.y0 || SB2_TOP + 2; y < Y1; y++) {
      const depth = (y - SB2_TOP) / (Y1 - SB2_TOP);
      const wob = 7 * Math.sin(y * 0.05 + tk * 4) + 4 * Math.sin(y * 0.13 - tk * 6) + 4 * (hash2(y >> 2, Math.floor(tk * 8), 41) - 0.5);
      const xf = Math.round(X + wob * (0.4 + depth)), H = (4 + 22 * depth) * fade * rise * (e.hk || 1); if (H < 1) continue;
      const Lb = Math.round(30 + 100 * depth), curl = Math.round(H * 0.25);
      // the back, then the face: columns of water standing on the row
      for (let i = Lb; i >= 0; i -= 2) {
        const k = i / Lb, prof = k < 0.12 ? Math.pow(k / 0.12, 0.55) : Math.pow(1 - (k - 0.12) / 0.88, 1.5), h = Math.round(H * prof);
        if (h < 1) continue;
        const x = xf + i, face = k < 0.12;
        sb2Q(q, face ? 0.5 : k > 0.45 ? 0.25 : 0.5); q.fillStyle = face ? SBW[2] : k < 0.3 ? SBW[3] : SBW[2]; q.fillRect(x, y - h, 2, h);
        if (face && h > 4) { sb2Q(q, 0.25); q.fillStyle = SBW[1]; q.fillRect(x, y - (h >> 1), 2, h >> 1); }          // its foot in shadow
        // its top: foam along the crest, streaks of light running down the back
        const lit = hash2(Math.floor((x + tk * 30) / 3), y >> 1, 43);
        if (k < 0.16) { sb2Q(q, 1); q.fillStyle = lit > 0.4 ? SBW[6] : SBW[5]; q.fillRect(x, y - h - 1, 2, 1 + (lit > 0.6 ? 1 : 0)); }
        else if (k < 0.3 && lit > 0.45) { sb2Q(q, 0.75); q.fillStyle = SBW[5]; q.fillRect(x, y - h, 2, 1); }
        else if (lit > 0.7) { sb2Q(q, 0.5); q.fillStyle = lit > 0.9 ? SBW[5] : SBW[4]; q.fillRect(x, y - h, 2, 1); }
        // foam running down its face
        if (face && hash2(x >> 1, Math.floor(tk * 10) + y, 44) > 0.75) { sb2Q(q, 0.75); q.fillStyle = SBW[5]; q.fillRect(x, y - h + 2 + Math.floor(hash2(x, y, 45) * Math.max(1, h - 3)), 1, 2); }
      }
      // the lip curling over in front of it
      if (H > 6) for (let c = 0; c < curl; c++) { const yy = y - Math.round(H) - 1 + Math.round(c * c / Math.max(1, curl) * 0.8); sb2Q(q, 1); sb2Px(q, xf - c, yy, c < curl - 1 ? SBW[6] : SBW[5]); }
      // white water at its foot, spilling ahead over the stones
      const sp = hash2(y, Math.floor(tk * 9), 46);
      if (sp > 0.35) { sb2Q(q, sp > 0.75 ? 1 : 0.75); q.fillStyle = sp > 0.6 ? SBW[6] : SBW[5]; q.fillRect(xf - 2 - Math.round(sp * 6 * (0.5 + depth)), y, 1 + Math.round(sp * 3), 1); }
      // spray thrown ahead of the crest
      if (H > 8 && hash2(y, Math.floor(tk * 12), 47) > 0.82) for (let d = 0; d < 3; d++) {
        const r = hash2(y, d, 48), ag = clamp(dt * 3, 0, 1);
        sb2Q(q, d ? 0.75 : 1); sb2Px(q, xf - curl - 3 - d * 4 - r * 8 * ag, y - H - 2 - r * 10 + d * 2, d ? SBW[5] : SBW[6]);
      }
    }
    sb2Q(q, 1);
  },
  // (2026-12-13) the part of the swell nearer than the fighters, low, drawn over their feet (the rest goes behind them)
  sb2SwellNear(q, e, u, dt, t) { FX_KINDS.sb2Swell(q, e, u, dt, t); },
  // a crown of water thrown up where something strikes it: a column that rises and breaks, droplets flung up and out
  // and falling back with gravity, and foam on the water where it fell. e.r size (1 a claw, 2+ a body breaking out)
  sb2Crown(q, e, u, dt) { const r = e.r || 1; efSplash(q, e, e.x, e.y, dt, SB2_SEA, e.seed, { r: 13 + 12 * r, h: 14 + 18 * r, dir: (e.dir || 0) * 0.8, n: Math.round(14 + 14 * r) }); },
  // rings spreading over the water from where it was struck, broken, fading as they widen
  // water slapped up off the floor: a rounded sheet that breaks into drops
  sb2Slap(q, e, u, dt) { efSplash(q, e, e.x, e.y, dt, SB2_SEA, e.seed, { r: e.r, h: e.h, dir: e.dir || 0, n: e.n }); },
  sb2Ripple(q, e, u, dt) {
    for (let k = 0; k < (e.n || 3); k++) {
      const s = dt - k * 0.16; if (s < 0) continue;
      const R = (e.r0 || 8) + (e.sp || 120) * s, ry = R * 0.28, a = (1 - u) * (1 - k * 0.2); if (a <= 0) continue;
      for (let i = 0, m = Math.ceil(R * 3); i < m; i++) {
        const ag = i / m * TAU; if (hash2(i >> 1, k, e.seed) < 0.3) continue;
        sb2Q(q, a * 0.75); sb2Px(q, e.x + Math.cos(ag) * R, e.y + Math.sin(ag) * ry, Math.sin(ag) > 0 ? SBW[5] : SBW[4]);
      }
    }
    sb2Q(q, 1);
  },
  // the sea going out (The Sea Goes Out): water streaming off the court under them, to the right, in long lit streaks
  sb2Rush(q, e, u, dt) {
    const fade = u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3;
    for (let i = 0; i < 26; i++) {
      const y = Math.round(e.y - 10 + hash2(i, 1, e.seed) * 20), sp = 160 + 120 * hash2(i, 2, e.seed), d0 = hash2(i, 3, e.seed) * 0.3;
      const s = dt - d0; if (s < 0) continue;
      const x = e.x - 40 + s * sp, w = 6 + 14 * hash2(i, 4, e.seed);
      sb2Q(q, fade * (i % 3 ? 0.5 : 0.75)); q.fillStyle = i % 4 ? SBW[4] : SBW[5]; q.fillRect(Math.round(x), y, Math.round(w), 1);
    }
    sb2Q(q, 1);
  },
  // (2026-12-23: the whole sea going out was a few thin lines at each fighter's feet) the water off the whole road, running back to it: long ragged
  // streaks of it over the stones, thick at first and thinner as there is less, faster each time it takes somebody's feet
  sb2Drain(q, e, u, dt, t) {
    const inn = clamp(dt / 0.5, 0, 1), left = 1 - smooth(clamp((u - 0.72) / 0.28, 0, 1)), hit = e.at.reduce((m, L) => (t > L - 0.2 ? Math.max(m, 1 - Math.abs(t - L) / 0.4) : m), 0);
    let run = dt * 230; for (const L of e.at) run += 70 * smooth(clamp((t - L + 0.2) / 0.5, 0, 1));
    for (let i = 0; i < 150; i++) {
      const h = j => hash2(i, j, 77), y = 232 + Math.floor(i / 150 * 116), k = 0.6 + 0.7 * h(1), W = AW + 240, x = ((h(2) * W + run * k * (0.8 + (y - 232) / 260)) % W) - 120, L = (26 + 74 * h(3)) * (0.7 + 0.5 * hit), show = h(4) < (0.86 - 0.5 * u) * inn * left + 0.3 * hit; if (!show) continue;
      const Y = y + Math.round(1.5 * Math.sin(x * 0.05 + i)), thick = h(5) < 0.28; sb2Q(q, 0.5 + 0.2 * h(6)); q.fillStyle = SB2_SEA[thick ? 1 : 0]; q.fillRect(Math.round(x), Y, Math.round(L), thick ? 3 : 2);
      sb2Q(q, 0.85); q.fillStyle = SB2_SEA[2]; q.fillRect(Math.round(x + L * 0.35), Y, Math.round(L * 0.65), 1); if (h(7) < 0.5) { q.fillStyle = SB2_SEA[3]; q.fillRect(Math.round(x + L * 0.8), Y, Math.round(L * 0.2) + 2, thick ? 2 : 1); }
    }
    sb2Q(q, 1);
  },
  // Deepwake's sea wall: far off it stands up, then comes in over the court from the right; e.front(t) is its foot.
  // (v0.89.1, plan 43: it was one flat green slab.) One standing body of water: white foam tearing along its leading
  // edge, the dark hollow under the curl behind that, then its back in ribs of light and dark running up to the crest
  // as it is sucked upright, thinning into broken water and foam streaks behind.
  sb2Wall(q, e, u, dt, t) {
    const X = e.front(t), Y1 = AH + 8, tk = t;
    if (X > AW + 120) return;
    const grow = smooth(clamp(dt / 0.7, 0, 1)), end = e.endT != null ? clamp((t - e.endT) / 0.5, 0, 1) : 0, H = e.h * grow * (1 - end);
    if (H < 3) return;
    const top = Math.floor(SB2_TOP - H * 0.5), n = Y1 - top, left = new Float32Array(n).fill(1e9);
    for (let y = SB2_TOP; y < Y1; y += 2) {
      const depth = (y - SB2_TOP) / (Y1 - SB2_TOP), hh = H * (0.5 + 0.5 * depth), xf = X + 9 * Math.sin(y * 0.045 + tk * 3) * (1 - depth * 0.4) + 10 * depth;
      for (let j = 0; j < hh; j += 2) { const x = xf - hh * 0.26 * Math.pow(j / hh, 3), k = Math.round(y - j - top); for (const m of [k, k + 1]) if (m >= 0 && m < n && x < left[m]) left[m] = x; }
    }
    let lo = 1e9, hi = -1e9; for (const x of left) if (x < 1e8) { lo = Math.min(lo, x); hi = Math.max(hi, x); }
    const ix = Math.floor(lo) - 6; if (lo > 1e8) return;
    efImg(q, e, Math.floor(t * 30), ix, top, Math.min(AW + 80, Math.ceil(hi) + 136) - ix > 0 ? Math.ceil(hi) + 136 - ix : 1, n, (px, S) => {
    const put = (x, y, w, c, a) => { const x0 = Math.max(0, Math.round(x) - ix), o = (y - top) * S; px.fill(efRGBA(c, a), o + x0, o + Math.min(S, x0 + w)); };
    for (let k = 0; k < n; k++) {
      const y = top + k, f = k / n; if (left[k] > 1e8) continue;
      const x0 = left[k] + (efNoise(y * 0.16, tk * 5, 5) - 0.5) * 9, wd = (46 + 78 * f) * grow;
      let pc = '', pa = 0, run = 0, xs = 0;
      for (let d = 0; d <= wd; d += 2) {
        // the ribs: long noise drawn out up the wave, leaning back off the crest, climbing as it stands
        const g = efNoise(d * 0.13 - k * 0.035, k * 0.045 + tk * 3.2, 7), b = efNoise(d * 0.3, k * 0.1 + tk * 5, 9), back = d / wd;
        let c, a = 1;
        if (d < 3 + 5 * b) c = SBW[6];
        else if (d < 8 + 9 * b) c = b > 0.5 ? SBW[5] : SBW[6];
        else if (d < 20 + 8 * g) { c = b > 0.72 ? SBW[4] : SBW[1]; a = 0.75; }
        else { c = g > 0.74 ? SBW[5] : g > 0.6 ? SBW[4] : g > 0.4 ? SBW[3] : g > 0.24 ? SBW[2] : SBW[1]; a = back + (b - 0.5) * 0.5 > 0.92 ? 0 : back + (b - 0.5) * 0.4 > 0.72 ? 0.5 : 0.75; if (a < 0.75 && g > 0.6) { c = SBW[5]; a = 0.5; } }
        if (c !== pc || a !== pa) { if (run && pa) put(xs, y, run, pc, pa); pc = c; pa = a; xs = x0 + d; run = 0; }
        run += 2;
      }
      if (run && pa) put(xs, y, run, pc, pa);
    }
    });
    // solid tongues of spray torn forward off the crest, and the foot of it spilling ahead over the stones
    for (let i = 0; i < 12; i++) {
      const per = 0.5, T = ((t + hash2(i, 3, 61) * per) % per) / per, n0 = Math.floor((t + hash2(i, 3, 61) * per) / per), k = Math.floor(hash2(i, n0, 62) * n * 0.6), x = left[k]; if (x > 1e8 || T > 0.85) continue;
      const a = T * 0.3, b2 = T, pt = z => ({ x: x - z * (26 + 22 * hash2(i, n0, 63)), y: top + k - 14 * z + 44 * z * z });
      efStreak(q, [pt(a), pt((a + b2) / 2), pt(b2)], z => (2.6 - 1.8 * T) * Math.sin(clamp(z, 0.05, 0.95) * Math.PI), [SBW[4], SBW[5], SBW[6]]);
    }
    sb2Q(q, 1);
  },
  // wet sand and shell grit thrown off its shell as it slams back onto its feet, flying at one of them (x1, y1)
  // (2026-12-15) thrown hard: every chunk leaves at once, fast and slowing, and the clump reaches them on the hit (e.fly), a
  // short streak behind each; it was 24 specks drifting over with some arriving after the hit
  sb2Grit(q, e, u, dt) {
    const at = s => { const k = clamp(s / e.fly, 0, 1), g = 1 - (1 - k) * (1 - k); return { k, g }; };
    for (let i = 0; i < 34; i++) {
      const s = dt - hash2(i, 1, e.seed) * 0.03, ox = (hash2(i, 3, e.seed) - 0.5) * 22, oy = (hash2(i, 4, e.seed) - 0.5) * 20, arc = 6 + 10 * hash2(i, 5, e.seed);
      if (s < 0) continue;
      const pos = s => { const { k, g } = at(s), over = Math.max(0, s - e.fly); return { x: lerp(e.x0, e.x1 + ox, g) - 60 * over * (0.4 + hash2(i, 6, e.seed)), y: lerp(e.y0, e.y1 + oy, g) - Math.sin(Math.PI * k) * arc + 160 * over * over, k }; };
      if (s > e.fly + 0.28) continue;
      const p = pos(s), b = pos(Math.max(0, s - 0.03)), big = i % 3 === 0, c = i % 5 === 0 ? '#d8cfae' : i % 2 ? '#4a4434' : SBW[3];
      if (p.k < 1) { sb2Q(q, 0.5); q.fillStyle = c; for (let j = 1; j <= 3; j++) q.fillRect(Math.round(lerp(p.x, b.x, j / 3)), Math.round(lerp(p.y, b.y, j / 3)), 1, 1); }
      sb2Q(q, 1); q.fillStyle = c; q.fillRect(Math.round(p.x), Math.round(p.y), big ? 3 : 2, big ? 2 : 1);
    }
    sb2Q(q, 1);
  },
  // the water closing over it (its entrance and its fall): a pool round it, the near half drawn over its body so the
  // part under water is hidden; e.sink(t) 0..1 how deep
  sb2Pool(q, e, u, dt, t) {
    const v = e.v, x = v.x + 6, y = v.y, rx = e.rx, k = e.sink(t), ry = 4 + 26 * k, tk = Math.floor(t * 12) / 12;
    if (k <= 0.01 && !e.keep) return;
    for (let dy = 0; dy <= ry + 2; dy++) for (let dx = -rx; dx <= rx; dx++) {
      const yy = y + dy - 2, el = (dx / rx) ** 2 + (dy / (ry + 2)) ** 2; if (el > 1) continue;
      const lip = dy < 2 || el > 0.85;
      sb2Q(q, lip ? 1 : 0.75 + 0.25 * k); sb2Px(q, x + dx, yy, lip ? (hash2(dx >> 1, Math.floor(tk * 6), 3) > 0.5 ? SBW[5] : SBW[4]) : dy < ry * 0.4 ? SBW[2] : SBW[1]);
    }
    sb2Q(q, 1);
  },
});
{
  // the back half of the pool: on the floor, behind it
  FX_FLOOR.add('sb2PoolBack');
  FX_KINDS.sb2PoolBack = function (q, e, u, dt, t) {
    const v = e.v, x = v.x + 6, y = v.y, rx = e.rx, k = e.sink(t), ry = 5 + 8 * k, tk = Math.floor(t * 12) / 12;
    for (let dy = -ry; dy <= 0; dy++) for (let dx = -rx; dx <= rx; dx++) {
      const el = (dx / rx) ** 2 + (dy / ry) ** 2; if (el > 1) continue;
      const lip = el > 0.82;
      sb2Q(q, lip ? 1 : 0.75); sb2Px(q, x + dx, y + dy - 2, lip ? (hash2(dx >> 1, Math.floor(tk * 6), 5) > 0.5 ? SBW[5] : SBW[4]) : SBW[1]);
    }
    sb2Q(q, 1);
  };
}

// ---------------------------------------------------------------- its moves' effects
// a front moving through timed points [[t, x], ...], on past the last at speed v (px/s, leftward)
const sb2Path = (pts, v) => T => { if (T <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (T <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (T - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])); const L = pts[pts.length - 1]; return L[1] - (T - L[0]) * v; };
{
  const ax0 = ART.shellbeast.actFx;
  ART.shellbeast.actFx = function (V, a, t, due, dir) {
    if (!['sbCall', 'sbEbb', 'sbFall', 'sbRight', 'sbDeep2'].includes(a.id)) return ax0.call(this, V, a, t, due, dir);
    const av = V.of(a.actor), t0 = a.t0;
    // Call the Tide: each claw beat throws up a wall of spray in front of it; the third sends the swell out
    if (a.id === 'sbCall') {
      [[1.2, 1, 0.6], [1.91, 0.8, 0.5], [3.3, 1.4, 1]].forEach(([s, r, big], i) => {
        if (!due('beat' + i, t0 + s)) return;
        const x = av.x - 74 - (i === 2 ? 8 : 0), y = av.y;
        Sfx.play(i === 2 ? 'sbSlam' : 'sbPound', t0 + s - t); Sfx.play('splash', t0 + s + 0.03 - t);
        V.shake = { t0: t0 + s, amp: 2 + 3 * big };
        Fx.kind('sb2Crown', { x, y: y + 2, r: 0.7 + 0.8 * big, dir: -0.25, t0: t0 + s, life: 1.1, seed: 71 + i });
        Fx.kind('sb2Ripple', { x, y: y + 2, r0: 10, sp: 140 + 80 * big, n: 3, t0: t0 + s, life: 1.2, seed: 81 + i });
        V.lights.push({ x, y: y - 10, r: 50 + 30 * big, col: [90, 240, 200], a: 0.25 + 0.15 * big, t0: t0 + s, life: 0.2 });
      });
      if (due('swell', t0 + 3.4)) {
        // its crest reaches each of them as their beat lands, and runs on off the court
        const pts = [[t0 + 3.4, av.x - 50]].concat(a.blows.map(b => [b.L, V.of(b.tgt || a.target).x + 16])), last = pts[pts.length - 1][0];          // (2026-12-15: +2 had its foam and face on them 0.1 s before the hit)
        a.sb2Front = sb2Path(pts, 260);
        Fx.kind('sb2Swell', { front: a.sb2Front, endT: last + 0.5, t0: t0 + 3.4, life: last + 0.9 - (t0 + 3.4), seed: 9 });
        Fx.kind('sb2SwellNear', { front: a.sb2Front, y0: Math.round(Math.max(...a.blows.map(b => V.of(b.tgt || a.target).y))) + 4, hk: 0.45, endT: last + 0.5, t0: t0 + 3.4, life: last + 0.9 - (t0 + 3.4), seed: 9 });
        Sfx.play('sbWave', t0 + 3.4 - t);
      }
      a.blows.forEach((b, i) => {
        const tv = V.of(b.tgt || a.target);
        if (due(i + 'hit', b.L)) { Fx.kind('sb2Crown', { x: tv.x + 4, y: tv.y + 1, r: 0.9, dir: -0.6, t0: b.L, life: 1.0, seed: 91 + i }); Fx.kind('sb2Ripple', { x: tv.x, y: tv.y + 1, r0: 6, sp: 110, n: 2, t0: b.L, life: 0.9, seed: 95 + i }); Sfx.play('splash', b.L - t); }
      });
    }
    // The Sea Goes Out: its bellow; the water streams out from under each of them on their beat
    if (a.id === 'sbEbb') {
      if (due('roar', t0 + 2.1)) { Sfx.play('sbRoar', t0 + 2.1 - t); V.shake = { t0: t0 + 2.1, amp: 3 }; V.lights.push({ follow: av, r: 90, col: [90, 240, 200], a: 0.3, t0: t0 + 2.1, life: 0.6 }); }
      if (due('drain', t0 + 2.3)) { Sfx.play('sbDrain', t0 + 2.3 - t); const E = a.blows.length ? a.blows[a.blows.length - 1].L : t0 + 4.9; Fx.kind('sb2Drain', { at: a.blows.map(b => b.L), t0: t0 + 2.3, life: E + 0.9 - t0 - 2.3 }); }
      a.blows.forEach((b, i) => {
        const tv = V.of(b.tgt || a.target);
        if (due(i + 'rush', b.L - 0.25)) Fx.kind('sb2Rush', { x: tv.x, y: tv.y, t0: b.L - 0.25, life: 0.9, seed: 21 + i });
      });
      // it drops back onto its front feet, on dry stone now
      const last = a.blows[a.blows.length - 1], D = (last ? last.L : t0 + 4.9) + 0.62 + Math.max(0, t - V.dispTime(a, t));          // (the picture runs behind the clock after a hold on contact: so does this)
      if (due('drop', D)) { Sfx.play('sbPound', D - t); V.shake = { t0: D, amp: 4, down: true }; Fx.kind('sb2Stones', { x: av.x - 34, y: av.y + 3, n: 7, k: 0.5, t0: D, life: 1.1, seed: 345 }); Fx.kind('sb2Dust', { x: av.x - 30, y: av.y + 5, R: 40, near: true, t0: D, life: 0.8, seed: 346 }); }
    }
    // Knocked Over: a hind foot goes from under it; it falls, and the whole court feels it; the shell comes down once more, softer. With the sea in, it goes up in two walls round it
    if (a.id === 'sbFall') {
      const f = SB2_FALL, u = a.actor, T = t0, wet = (u.mem.tide == null ? 1 : u.mem.tide) > 0;
      if (due('skid', T + f.skid)) { Sfx.play('sbShellHit', T + f.skid - t); V.shake = { t0: T + f.skid, amp: 2 }; if (wet) { Sfx.play('splash', T + f.skid + 0.02 - t); Fx.kind('sb2Crown', { x: av.x + 38, y: av.y + 3, r: 0.7, dir: 0.8, t0: T + f.skid, life: 0.8, seed: 341 }); } Fx.kind('sb2Stones', { x: av.x + 36, y: av.y + 3, n: 5, k: 0.35, dir: 0.5, t0: T + f.skid, life: 0.9, seed: 342 }); }
      if (due('claw', T + f.hang - 0.3)) Sfx.play('sbHeave', T + f.hang - 0.3 - t);
      if (due('over', T + f.hit)) {
        const H = T + f.hit;
        Sfx.play('sbSlam', H - t); Sfx.play('sbShellHit', H + 0.03 - t);
        if (wet) { Sfx.play('splash', H + 0.05 - t); for (const d of [-1, 1]) Fx.kind('sb2Crown', { x: av.x + d * 62, y: av.y + 5, r: 1.35, dir: d * 0.7, t0: H, life: 1.1, seed: 356 + d }); Fx.kind('sb2Ripple', { x: av.x, y: av.y + 3, r0: 60, sp: 170, n: 3, t0: H + 0.03, life: 1.1, seed: 358 }); }
        V.shake = { t0: H, amp: 9, len: 0.5, down: true }; V.punch = { t0: H, amp: 0.09, x: av.x - 10, y: av.y - 24 };
        V.lights.push({ x: av.x, y: av.y - 20, r: 110, col: [110, 245, 215], a: 0.3, t0: H, life: 0.22 });
        Fx.kind('sb2Stones', { x: av.x, y: av.y, n: 20, k: 1.1, t0: H, life: 1.9, seed: 351 }); Fx.kind('sb2Stones', { x: av.x, y: av.y, n: 12, k: 0.8, t0: H + 0.02, life: 1.7, seed: 352, hitBehind: u });
        Fx.kind('sb2Dust', { x: av.x, y: av.y + 3, R: 74, t0: H, life: 1.25, seed: 361, hitBehind: u }); Fx.kind('sb2Dust', { x: av.x, y: av.y + 6, R: 74, near: true, t0: H, life: 1.0, seed: 362 });
        av.sb2Hole = { F: V.F, x: av.x, y: av.y, t0: H, gone: null };
      }
      if (due('over2', T + f.hit2)) { const H = T + f.hit2; Sfx.play('sbPound', H - t); V.shake = { t0: H, amp: 3.5, down: true }; Fx.kind('sb2Stones', { x: av.x, y: av.y, n: 8, k: 0.55, t0: H, life: 1.3, seed: 355 }); Fx.kind('sb2Dust', { x: av.x, y: av.y + 6, R: 66, near: true, t0: H, life: 0.7, seed: 364 }); }
    }
    // Right Itself: the rocking scrapes the stones; it comes down on its feet and the grit flies
    if (a.id === 'sbRight') {
      const f = SB2_RISE, u = a.actor;
      f.fling.forEach((s, i) => { if (due('rock' + i, t0 + s)) { const H = t0 + s; Sfx.play('sbHeave', H - 0.15 - t); Sfx.play('sbShellHit', H - t); Fx.kind('sb2Stones', { x: av.x, y: av.y + 3, n: 5 + 3 * i, k: 0.45, t0: H, life: 1, seed: 368 + i }); V.shake = { t0: H, amp: 1.5 + i }; } });
      // the spines tear out of the paving
      if (due('tear', t0 + f.tear)) { const H = t0 + f.tear; Sfx.play('sbPlates', H - t); Sfx.play('sbPound', H - t); V.shake = { t0: H, amp: 4 }; Fx.kind('sb2Stones', { x: av.x, y: av.y - 2, n: 16, k: 0.9, t0: H, life: 1.7, seed: 371 }); Fx.kind('sb2Stones', { x: av.x, y: av.y, n: 9, k: 0.8, t0: H, life: 1.6, seed: 372, hitBehind: u }); }
      // the club of its tail comes down to shove with
      if (due('tail', t0 + f.tail)) { const H = t0 + f.tail; Sfx.play('sbPound', H - t); V.shake = { t0: H, amp: 3, down: true }; Fx.kind('sb2Stones', { x: av.x + 100, y: av.y + 2, n: 7, k: 0.5, t0: H, life: 1.2, seed: 375 }); Fx.kind('sb2Dust', { x: av.x + 100, y: av.y + 4, R: 16, near: true, t0: H, life: 0.7, seed: 376 }); }
      if (due('slam', t0 + f.slam)) {
        const T = t0 + f.slam, b = a.blows[0], tv = V.of((b && b.tgt) || a.target);
        Sfx.play('sbSlam', T - t); V.shake = { t0: T, amp: 7, len: 0.4, down: true }; V.punch = { t0: T, amp: 0.06, x: av.x - 20, y: av.y - 24 };
        Fx.kind('sb2Dust', { x: av.x, y: av.y + 3, R: 60, t0: T, life: 1.1, seed: 365, hitBehind: u }); Fx.kind('sb2Dust', { x: av.x, y: av.y + 6, R: 60, near: true, t0: T, life: 0.9, seed: 366 });
        Fx.kind('sb2Stones', { x: av.x - 6, y: av.y + 2, n: 12, k: 0.75, t0: T, life: 1.5, seed: 381 });
        Fx.kind('sbCrack', { x: av.x - 10, y: av.y + 2, t0: T, life: 3.2, seed: 35 });
        if (b) Fx.kind('sb2Grit', { x0: av.x - 40, y0: av.y - 14, x1: tv.x + 4, y1: tv.y - 16, fly: b.L - T, t0: T, life: b.L - T + 0.5, seed: 13 });
      }
      // and it bellows: from here on it hits harder
      if (due('roar', t0 + f.roar)) { const H = t0 + f.roar; Sfx.play('sbRoar', H - t); V.shake = { t0: H + 0.05, amp: 3.5, len: 0.6 }; V.lights.push({ follow: av, r: 95, col: [90, 240, 200], a: 0.34, t0: H, life: 0.7 }); Fx.kind('sb2Ripple', { x: av.x - 30, y: av.y + 3, r0: 30, sp: 210, n: 3, t0: H + 0.05, life: 0.9, seed: 385 }); }
      a.blows.forEach((b, i) => { const tv = V.of(b.tgt || a.target); if (due(i + 'hit', b.L)) { Fx.sparks({ x: tv.x + 6, y: tv.y - 18, t0: b.L, n: 10, dx: -1, tones: ['#f0e8c8', '#a89a72', '#4a4434'] }); Sfx.play('sbShellHit', b.L - t); } });
    }
    // Deepwake: the bellow; far off the sea stands up and comes in through each of them; it rides in on the last of it
    if (a.id === 'sbDeep2') {
      if (due('roar', t0 + 0.9)) { Sfx.play('sbRoar', t0 + 0.9 - t); Sfx.play('sbPlates', t0 + 1.1 - t); V.shake = { t0: t0 + 1.1, amp: 2 }; }
      if (due('roar2', t0 + 2.6)) { Sfx.play('sbRoar', t0 + 2.6 - t); V.shake = { t0: t0 + 2.6, amp: 3 }; }
      const each = a.blows.filter(b => b.def.sb2Each), row = each.map(b => ({ b, v: V.of(b.tgt || a.target) }));
      if (!a.sb2Wall && row.length) {
        // the wall's foot: from off the right edge at 2.8 s, through each of them at their beat, on past the last
        const pts = [[t0 + 2.8, AW + 110]].concat(row.map(r => [r.b.L, r.v.x - 4])), lastP = pts[pts.length - 1];
        pts.push([lastP[0] + 0.6, lastP[1] - 140]);
        a.sb2Wall = sb2Path(pts, 200);
        const W = Fx.kind('sb2Wall', { front: a.sb2Wall, h: 124, t0: t0 + 2.4, life: lastP[0] + 1.2 - (t0 + 2.4), endT: lastP[0] + 0.5, seed: 5 });
        W.over = false;
      }
      if (due('rush', t0 + 2.8)) { Sfx.play('sbWave', t0 + 2.8 - t); Sfx.play('sbWave', t0 + 3.6 - t); }
      row.forEach((r, i) => { if (due(i + 'hit', r.b.L)) { Fx.kind('sbSplash', { x: r.v.x + 6, y: r.v.y - 20, fy: r.v.y, r: 32, t0: r.b.L, life: 1, seed: 101 + i }); Sfx.play('splash', r.b.L - t); V.shake = { t0: r.b.L, amp: 3 }; } });
      const ride = a.blows.find(b => b.def.sbRide);
      if (ride) {
        const tv = V.of(ride.tgt || a.target);
        if (due('ride', ride.L)) {
          Sfx.play('sbSlam', ride.L - t); Sfx.play('splash', ride.L + 0.02 - t); V.shake = { t0: ride.L, amp: 7 };
          Fx.kind('sbCrack', { x: tv.x + 14, y: tv.y + 2, t0: ride.L, life: 3.2, seed: 37 });
          Fx.kind('sbBurst', { x: tv.x + 10, y: tv.y - 16, fy: tv.y, r: 46, t0: ride.L, life: 1.2, seed: 47 });
          Fx.kind('sbSplash', { x: tv.x + 4, y: tv.y - 24, fy: tv.y, r: 40, t0: ride.L + 0.03, life: 1.1, seed: 49 });
          V.lights.push({ x: tv.x, y: tv.y - 20, r: 90, col: [120, 245, 215], a: 0.4, t0: ride.L, life: 0.25 });
        }
        // it rides in on a sheet of water: foam under its body as it flies
        if (t > ride.L - 0.4 && t < ride.L && due('rideFoam' + Math.floor(t * 12), t)) Fx.kind('sbSplash', { x: av.x - 10, y: av.y - 6, fy: av.y, r: 16, t0: t, life: 0.5, seed: 120 + Math.floor(t * 12) });
      }
    }
  };
}

// ---------------------------------------------------------------- (v0.89.1, plan 43) its effects renewed
// The bites used to be only a sound: now the clap of its jaws on them squeezes brine out between its teeth in jets; Pounce, Shell Pound and Right Itself burst in its sea colours;
// the court darkens to sea-green while Deepwake stands up out there, and goes white as it lands.
const SB2_SEA = ['#0d4d42', '#1d8a74', '#7fe8cc', '#f0fffa'];          // water: its dark, its body, its light, its lip
const SB_HIT = ['#ffffff', '#e8fff8', '#9cf0d8', '#46c8b0', '#1e7a78', '#0a2a30'];          // Fx.burst in its brine
const sb2Q = (q, a) => { q.globalAlpha = Math.round(clamp(a, 0, 1) * 4) / 4; };
const sb2Px = (q, x, y, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
// where its club is for a pose, on the stage (its tail is worked out the way js/shellbeast.js draws it)
function sb2ClubAt(av, p0) {
  const p = Object.assign({}, SB_BASE, p0), R = sbRig(p), tl = p.tail || 0, ts = ((p.tsw || 0) + (p.drag || 0) * 1.2) * D2R, TP = [[-56, 0, 27], [-68, 3, 22 + tl * 4], [-79, 6, 16 + tl * 10], [-89, 8, 11 + tl * 17], [-98, 9, 10 + tl * 24], [-106, 9, 13 + tl * 30]], TR = [12, 10, 8, 6.4, 5.4, 5];
  const at = i => { const Q = TP[i], a = ts * (0.4 + 0.6 * i / 5), df = Q[0] + 56, b = R.body(-56 + df * Math.cos(a) - Q[1] * Math.sin(a), df * Math.sin(a) + Q[1] * Math.cos(a), Q[2]); b[2] = Math.max(b[2], 4); return R.rot(b, R.Y); };
  const A = at(4), B = at(5), d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(...d) || 1, c = R.scr([B[0] + d[0] / l * 7, B[1] + d[1] / l * 7, Math.max(9, B[2] + 2 + d[2] / l * 7)]);
  return { x: av.x + c.x * (av.flip ? -1 : 1), y: av.y + c.y * SB.tilt - c.u };
}
FX_FLOOR.add('sb2Dim');
Object.assign(FX_KINDS, {
  sb2Dim(q, e, u, dt) {
    const k = (e.k || 0.3) * smooth(clamp(dt / 0.4, 0, 1)) * (1 - smooth(clamp((u - 0.82) / 0.18, 0, 1)));
    if (k <= 0.01) return;
    q.save(); q.globalAlpha = k; q.fillStyle = '#021418'; q.fillRect(-40, -40, AW + 80, AH + 80); q.restore();
  },
  // the path of its club as its body drags it round: a heavy crescent of brine thrown off it, dark under, white along the
  // outside, thinning behind the swing
  // the brine ball bursting on someone (shellbeast.js threw leaf-shaped arcs): the same water, broken open on them
  sbBurst(q, e, u, dt) {
    const r = (e.r || 34) * 0.85, s = clamp(dt / 0.09, 0, 1);
    if (s < 0.6) { const R = r * (0.22 + 0.3 * s); for (let j = -Math.ceil(R); j <= R; j++) { const w = Math.floor(Math.sqrt(R * R - j * j)); q.fillStyle = SB2_SEA[3]; q.fillRect(Math.round(e.x - w), Math.round(e.y + j), w * 2 + 1, 1); } }
    e.m = e.m || [{}, {}];
    efSplash(q, e.m[0], e.x, e.y + r * 0.45, dt, SB2_SEA, e.seed, { r, h: r * 0.95, n: 26, dir: -0.15, floor: Math.max(0, e.fy - e.y - r * 0.45) });
    if (dt > 0.16) efSplash(q, e.m[1], e.x - 3, e.fy + 1, dt - 0.16, SB2_SEA, e.seed + 4, { r: r * 0.8, h: 11, n: 10 });          // (what falls off them hits the floor)
  },
  sb2Club(q, e, u, dt, t) {
    const a = e.act, av = View.of(a.actor); if (!av) return;
    const K = actionKeys(a), now = Math.min(View.dispTime ? View.dispTime(a, t) : t, e.t1), out = clamp((t - e.t1) / Math.max(0.01, e.t0 + e.life - e.t1), 0, 1), from = lerp(e.t0, e.t1, out * 0.92), pts = [], to = Math.max(from, now);
    for (let i = 0; i <= 18; i++) pts.push(sb2ClubAt(av, poseAt(K, SB_POSES, 'idle', lerp(from, to, i / 18))));
    // (one sheet of water dragged round behind the club, its inner side torn; drops fly off the outside and fall)
    const C = pts.reduce((m, P) => ({ x: m.x + P.x / 19, y: m.y + P.y / 19 }), { x: 0, y: 0 }), I = pts.map((P, j) => { const d = Math.hypot(P.x - C.x, P.y - C.y) || 1, w = 15 + 4 * Math.sin(j * 0.9 + dt * 12); return { x: P.x + (C.x - P.x) / d * w, y: P.y + (C.y - P.y) / d * w }; });
    if (Math.hypot(pts[0].x - pts[18].x, pts[0].y - pts[18].y) > 5) efBlade(q, pts, I, [SBW[2], SBW[3], SBW[4], SBW[6]], 61, { out });
    for (let i = 0; i < 26; i++) {
      const h = j => hash2(i, j, 63), T0 = lerp(e.t0, e.t1, h(1)), s = now + Math.max(0, t - e.t1) - T0; if (s < 0 || s > 0.6) continue;
      if (!e.d) e.d = []; if (!e.d[i]) { const P = sb2ClubAt(av, poseAt(K, SB_POSES, 'idle', T0)), N = sb2ClubAt(av, poseAt(K, SB_POSES, 'idle', T0 + 0.01)), vx = (N.x - P.x) * 100, vy = (N.y - P.y) * 100, sp = Math.hypot(vx, vy) || 1, k = Math.min(170, sp) / sp * (0.5 + 0.5 * h(2)); e.d[i] = [P.x, P.y, vx * k + (P.x - C.x) * 0.5, vy * k * 0.5 - 40 - 60 * h(3)]; }
      const [x0, y0, vx, vy] = e.d[i], x = x0 + vx * s, y = y0 + vy * s + 380 * s * s; if (y > av.y + 14) continue;
      const R = h(4) < 0.4 ? 2 : 1; sb2Q(q, 1); q.fillStyle = SBW[3]; q.fillRect(Math.round(x) - R, Math.round(y) - R + 1, R * 2 + 1, R * 2 - 1); q.fillRect(Math.round(x) - R + 1, Math.round(y) - R, R * 2 - 1, R * 2 + 1); q.fillStyle = SBW[5]; q.fillRect(Math.round(x) - R + 1, Math.round(y) - R + 1, R, R);
    }
  },
  // plates grinding shut or standing up: light running out along the joints between them, one after the other
  sb2Joint(q, e, u, dt) {
    for (let i = 0; i < 4; i++) {
      const T = dt - i * 0.1; if (T < 0 || T > 0.5) continue;
      const k = T / 0.5, x = e.x + [-34, -10, 14, 36][i], h = e.h * [0.8, 1, 0.95, 0.75][i], run = easeOut(clamp(k * 1.8, 0, 1)), tail = smooth(clamp((k - 0.3) / 0.7, 0, 1)), pts = [];
      for (let j = 0; j <= 8; j++) { const z = lerp(tail, run, j / 8) * 2 - 1; pts.push({ x: x + 9 * (1 - z * z) + (j % 2 ? 1.5 : -1.5), y: e.y - h * (1 - 0.45 * (z + 1)) }); }
      efStreak(q, pts, z => 2.2 * Math.sin(clamp(z, 0.05, 0.95) * Math.PI) * (1 - k * 0.5), [SBW[3], SBW[4], SBW[6]]);
    }
  },
  // the clap of its jaws shutting on them (its drawn head does the biting): brine squeezed out from between its teeth in
  // long tapering jets, up and out on both sides, white at the root; each jet lets go of the mouth and falls apart
  sb2Jaws(q, e, u, dt) {
    const s = dt - 0.07; if (s < 0) return;
    // (water squeezed out of both sides of the jaws as they shut: a sheet each way, and its drops fall to the floor)
    e.m = e.m || [{}, {}];
    for (const d of [-1, 1]) efSplash(q, e.m[(d + 1) / 2], e.x + d * e.w * 0.36, e.y + 8, s, SB2_SEA, e.seed + d, { r: e.w * 0.4, h: 17, dir: d * 0.9, n: 12, floor: 20 });
  },
});
{
  const ax1 = ART.shellbeast.actFx;
  ART.shellbeast.actFx = function (V, a, t, due, dir) {
    ax1.call(this, V, a, t, due, dir);
    const av = V.of(a.actor), id = a.id;
    if (!av) return;
    a.blows.forEach((b, i) => {
      if (a.done && i >= a.bi) return;
      const tv = V.of(b.tgt || a.target);
      if (!tv) return;
      const hy = (tv.art && tv.art.hitY) || 22, d = b.def;
      const bite = id === 'sbSnap' || id === 'sbShear' || (id === 'sbDeep' && i < 2) || (id === 'sbPounce' && i === 1) || (d.pound && d.smash);
      if (bite && due('n43j' + i, b.L - 0.08)) { Fx.kind('sb2Jaws', { x: tv.x + 4, y: tv.y - hy, w: 34, t0: b.L - 0.08, life: 0.5, seed: 200 + i }); V.lights.push({ x: tv.x, y: tv.y - hy, r: 34, col: [140, 250, 225], a: 0.25, t0: b.L, life: 0.12 }); }
      if ((d.pounce || d.pound || id === 'sbRight') && due('n43b' + i, b.L)) Fx.burst({ x: tv.x + 6, y: tv.y - hy, r: d.pound === undefined ? 16 : 9 + (i === 2 ? 5 : 0), t0: b.L, tones: SB_HIT });
    });
    // Tail Wheel: the club drags a crescent of brine round with it and bursts on them
    if (id === 'sbWheel' || id === 'sbWheelR') a.blows.forEach((b, i) => {
      const tv = V.of(b.tgt || a.target); if (!tv || (a.done && i >= a.bi)) return;
      if (due('n43w' + i, b.L - 0.2)) Fx.kind('sb2Club', { act: a, t0: b.L - 0.2, t1: b.L + 0.12, life: 0.62 });
      if (due('n43wh' + i, b.L)) {
        Fx.burst({ x: tv.x + 6, y: tv.y - 22, r: 17, t0: b.L, tones: SB_HIT });
        Fx.kind('sb2Crown', { x: tv.x + 6, y: tv.y + 2, r: 1.5, dir: -0.5, t0: b.L, life: 1.1, seed: 240 });
        Fx.kind('sb2Ripple', { x: tv.x + 4, y: tv.y + 2, r0: 10, sp: 130, n: 2, t0: b.L, life: 0.8, seed: 241 });
        V.shake = { t0: b.L, amp: 5, dir: -1 };
      }
    });
    // Plate Up: light runs along the joints as the plates grow, and again, with a ripple, as they slam shut
    // Pound: every stomp drives the water out from under its forefeet, the last one highest (and so does every gout that lands, and the shell going round); Ebb: the water that takes
    // their feet kicks up as it runs back to it (v0.89.1, plan 43)
    if (['sbPound', 'sbEbb', 'sbBrine', 'sbSpin', 'sbTideFall'].includes(id)) a.blows.forEach((b, i) => {
      const tv = V.of(b.tgt || a.target), big = (id === 'sbPound' || id === 'sbTideFall') && i === a.blows.length - 1;
      if (!tv || (a.done && i >= a.bi) || !due('n43s' + i, b.L)) return;
      const ebb = id === 'sbEbb', x = tv.x + (id === 'sbPound' ? -dir * 14 : 0), y = tv.y + 3;
      Fx.kind('sb2Slap', { x, y, r: big ? 38 : 24, h: big ? 44 : 26, n: big ? 36 : 20, dir: ebb ? -dir * 0.7 : 0, t0: b.L, life: big ? 1.1 : 0.85, seed: 280 + i });
      if (!ebb) Fx.kind('sb2Ripple', { x, y, r0: 12, sp: big ? 190 : 120, n: big ? 3 : 2, t0: b.L, life: big ? 1.1 : 0.7, seed: 290 + i });
      V.lights.push({ x, y: y - 14, r: big ? 70 : 40, col: [110, 245, 215], a: big ? 0.3 : 0.18, t0: b.L, life: 0.18 });
      if (big) V.shake = { t0: b.L, amp: 5, len: 0.35, down: true };
    });
    if (id === 'sbPlate') [0.8, 1.72].forEach((s, i) => { if (due('n43p' + i, a.t0 + s)) { Fx.kind('sb2Joint', { x: av.x + 4, y: av.y - 4, h: 52, t0: a.t0 + s, life: 0.9 }); V.lights.push({ x: av.x, y: av.y - 36, r: 70, col: [70, 240, 195], a: 0.16 + 0.1 * i, t0: a.t0 + s, life: 0.6 }); if (i) { Fx.kind('sb2Ripple', { x: av.x, y: av.y + 2, r0: 60, sp: 150, n: 2, t0: a.t0 + s, life: 0.8, seed: 251 }); for (const d of [-1, 1]) Fx.kind('sb2Crown', { x: av.x + d * 62, y: av.y + 2, r: 0.8, dir: d * 0.6, t0: a.t0 + s, life: 0.8, seed: 252 + d }); } } });
    // Tidebreak, rising: the sea comes up with it, pouring off its plates, and the court darkens under it
    if (id === 'sbTideUp' && due('n43up', a.t0 + 0.5)) {
      const T = a.t0 + 0.5;
      Fx.kind('sb2Dim', { t0: T, life: 1.9, k: 0.26 }); Fx.kind('sb2Pour', { x: av.x + 4, y: av.y, w: 110, h: 110, t0: T, life: 1.9, seed: 260 });
      for (const [dx, d] of [[-44, -0.5], [40, 0.5]]) Fx.kind('sb2Crown', { x: av.x + dx, y: av.y + 3, r: 1.4, dir: d, t0: T + 0.1, life: 1.2, seed: 262 + dx });
      Fx.kind('sb2Ripple', { x: av.x, y: av.y + 2, r0: 50, sp: 130, n: 3, t0: T + 0.1, life: 1.3, seed: 264 });
    }
    // Deepwake: the court goes dark sea-green while the wave stands up out there; white as it lands on them
    if (id === 'sbDeep2') {
      const ride = a.blows.find(b => b.def.sbRide);
      if (due('n43dim', a.t0 + 0.9)) { const D = Fx.kind('sb2Dim', { t0: a.t0 + 0.9, life: (ride ? ride.L : a.t0 + 5) - a.t0 - 0.9 + 0.6, k: 0.34 }); Fx.list.splice(Fx.list.indexOf(D), 1); Fx.list.unshift(D); }          // (2026-12-13: under the sea wall, which stands behind the fighters now)
      if (ride && due('n43fl', ride.L) && typeof HeroFx !== 'undefined') HeroFx.flashes.push({ t0: ride.L, life: 0.08, col: '#e8fff8', a: 0.35 });
    }
    // The Sea Goes Out: the court darkens as it bellows, and the light comes back as the water leaves
    if (id === 'sbEbb' && due('n43dim', a.t0 + 1.9)) { const L = a.blows[a.blows.length - 1]; Fx.kind('sb2Dim', { t0: a.t0 + 1.9, life: (L ? L.L : a.t0 + 4.9) - a.t0 - 1.9 + 0.4, k: 0.26 }); }
  };
}

// ---------------------------------------------------------------- (2026-12-13) whoever it hits stays in sight
// The user: "is it all visible now". The bursts and splashes its blows throw up on a fighter are drawn behind them (Fx hitBehind), and
// the light of them is softer: on this pale floor it washed the fighter out to white.
{
  const ax2 = ART.shellbeast.actFx, ON = new Set(['burst', 'sbBurst', 'sbSplash', 'sb2Crown', 'sb2Slap', 'sb2Jaws', 'sb2Club', 'sparks']);
  ART.shellbeast.actFx = function (V, a, t, due, dir) {
    const was = new Set(Fx.list), lit = new Set(V.lights);
    ax2.call(this, V, a, t, due, dir);
    const tv = [...new Set(a.blows.map(b => b.tgt || a.target))].map(u => V.of(u)).filter(Boolean);
    const near = (x, y) => tv.filter(v => Math.abs(v.x - x) < 28 && v.y - y > -8 && v.y - y < 50).sort((p, q) => Math.abs(p.x - x) - Math.abs(q.x - x))[0];
    for (const e of Fx.list) if (!was.has(e) && ON.has(e.type)) { const v = e.type === 'sb2Club' ? V.of(a.target) : near(e.x, e.y); if (v) e.hitBehind = v.u; }
    for (const l of V.lights) if (!lit.has(l) && l.x != null && near(l.x, l.y)) l.a *= 0.35;
  };
}

// ---------------------------------------------------------------- (2026-12-26) the camera on the topple and on getting up
// It comes in on the beast as its foot goes, looks up with it while it hangs there, and drops with it; back out before anyone acts. The bellow the same.
{
  const cc0 = ART.shellbeast.cineCam;
  ART.shellbeast.cineCam = function (V, a, t, c) {
    if (cc0) { const r = cc0.call(this, V, a, t, c); if (r) c = r; }
    const v = V.of(a.actor); if (!v || (a.id !== 'sbFall' && a.id !== 'sbRight')) return c;
    const go = (k, x, y, z) => (k <= 0 ? c : { x: lerp(c.x, x, k), y: lerp(c.y, y, k), z: lerp(c.z, z, k) }), sm = (x, a0, a1) => smooth(clamp((x - a0) / (a1 - a0), 0, 1));
    const calm = Settings.motion === 'reduced';          // (reduced motion: one slow move to a still picture with everyone in it, held to the end. It stayed on the party, and half the fall was off the side)
    if (a.id === 'sbFall') {
      const s = t - a.t0, f = SB2_FALL; if (calm) return go(sm(s, 0, 0.7) * (1 - sm(s, f.end - 0.4, f.end)), v.x - 40, v.y - 70, 1.35);
      const up = sm(s, 0.4, f.hang) * (1 - sm(s, f.hang + 0.2, f.hit));
      return go(sm(s, 0, 0.45) * (1 - sm(s, f.hit2, f.end)), v.x - 24, v.y - 52 - 44 * up, 1.55 - 0.13 * up);          // (up and back at the top of it, so its head stays out of the soft edge of the picture)
    }
    const s = t - a.t0, f = SB2_RISE, r = sm(s, f.slam, f.roar); if (calm) return go(sm(s, 0, 0.9) * (1 - sm(s, f.end - 0.8, f.end)), v.x - 40, v.y - 70, 1.35);
    return go(sm(s, 0, 0.6) * (1 - sm(s, f.end - 0.65, f.end)), v.x - 26 - 14 * r, v.y - 46, 1.55 + 0.17 * r);
  };
}

// ---------------------------------------------------------------- what the engine says: the tide changing, dry plates, a plate grown back
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e);
    const u = e.unit, v = u && this.of(u);
    // (filming: &sblog=1 writes what it does into the page, for tools that read the page back)
    if (typeof location !== 'undefined' && location.search.includes('sblog') && (e.type === 'act' || e.type.startsWith('sb'))) {
      let L = document.getElementById('sblog'); if (!L) { L = document.createElement('pre'); L.id = 'sblog'; document.body.appendChild(L); }
      const B = this.F.units.find(w => w.kind === 'shellbeast');
      L.textContent += (+e.t || 0).toFixed(2) + ' ' + e.type + ' ' + (e.act ? e.act.actor.kind + ':' + e.act.id : '') + ' tide ' + (B && B.mem.tide) + ' stance ' + (B && B.stance) + ' kit ' + (KITS.shellbeast.tide ? 'new' : 'old') + String.fromCharCode(10);
    }
    if (e.type === 'sbTide' && v) {
      const up = e.tide > (this.sb2 && this.sb2.lvl != null ? this.sb2.lvl : 1); if (this.sb2) this.sb2.lvl = e.tide;
      this.num(u, null, 0, ['LOW TIDE', 'MID TIDE', 'HIGH TIDE'][e.tide], up ? 'haste' : 'slow', e.t + 0.1);
      if (e.why === 'boil') { Sfx.play('sbHiss', 0); for (let i = 0; i < 3; i++) Fx.kind('sbBurst', { x: v.x - 30 + i * 30, y: v.y - 4, fy: v.y, r: 14, t0: e.t + i * 0.08, life: 0.8, seed: 140 + i }); }
      else Sfx.play('splash', 0.05);
    }
    // the blow that took it below half: plates crack off it, the stones jump under its hind feet, and it is up on them
    if (e.type === 'sbReel' && v) {
      const H = e.t + 0.04; Sfx.play('sbHeave', 0.04); Sfx.play('sbShellHit', 0.02); this.shake = { t0: H, amp: 6, len: 0.35 }; this.punch = { t0: H, amp: 0.07, x: v.x - 16, y: v.y - 34 };
      Fx.kind('sbChips', { x: v.x - 14, y: v.y, h: 48, n: 14, t0: H, life: 2, seed: 331 }); Fx.kind('sb2Stones', { x: v.x + 30, y: v.y + 3, n: 9, k: 0.5, t0: H + 0.05, life: 1.2, seed: 332 });
    }
    if (e.type === 'sbDry' && v) { this.num(u, null, 0, 'DRY SHELL: +1 PLATE', 'slow', e.t + 0.25); Sfx.play('sbShellHit', 0.2); Fx.kind('sbChips', { x: v.x + 4, y: v.y, h: 46, n: 9, t0: e.t + 0.22, life: 2.2, seed: 77 }); }
    if (e.type === 'sbRegrow' && v) { this.num(u, null, 0, 'PLATE GROWS BACK', 'haste', e.t + 0.1); Sfx.play('sbPlates', 0); Fx.kind('sbSplash', { x: v.x - 10, y: v.y - 40, fy: v.y, r: 30, t0: e.t, life: 1, seed: 150 }); }
    return r;
  };
}

// ---------------------------------------------------------------- its sounds
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // a wave rolling in: a deep rushing swell that breaks into hiss
  sbWave(S, t) {
    S.noise(t, 0.9, { filter: 'lowpass', f0: 300, f1: 900, q: 1, gain: 0.26, attack: 0.35 });
    S.noise(t + 0.45, 0.7, { filter: 'bandpass', f0: 2400, f1: 1200, q: 1, gain: 0.14, attack: 0.05 });
    S.thump(t + 0.4, { f0: 70, f1: 35, dur: 0.5, gain: 0.25 });
  },
  // the sea going out: a long draining suck, rising, and the hiss of water over stone
  sbDrain(S, t) {
    S.noise(t, 2.4, { filter: 'bandpass', f0: 400, f1: 1600, q: 2, gain: 0.18, attack: 0.8 });
    S.noise(t + 0.6, 1.8, { filter: 'highpass', f0: 3000, f1: 2000, q: 1, gain: 0.08, attack: 0.4 });
    S.tone(t + 0.2, 1.6, { type: 'sine', f0: 60, f1: 40, gain: 0.14, attack: 0.5 });
  },
});

// ---------------------------------------------------------------- its entrance: up out of the water
// Something huge moves under the water: a dark shape spreads, lit teal from under, bubbles break, the water bulges and
// rings run out. Then its back breaks the surface in a crown of water, it heaves up out of the sea with water pouring
// off its plates (nothing of it is drawn below the waterline: v.clipY), bellows, and shakes the water off its head.
const SB2_ARR = { rise: 1.15, up: 0.95 };          // when it breaks the surface, how long it takes to stand
FX_FLOOR.add('sb2Under');
Object.assign(FX_KINDS, {
  // the shape under the water: dark, wide, its glow growing, bubbles breaking over it
  sb2Under(q, e, u, dt) {
    const k = smooth(clamp(dt / 1.0, 0, 1)), out = clamp((dt - 1.4) / 0.8, 0, 1), rx = 30 + 60 * k, ry = rx * 0.22, tk = Math.floor(dt * 12) / 12;
    if (out >= 1) return;
    for (let dy = -ry; dy <= ry; dy++) for (let dx = -rx; dx <= rx; dx += 2) {
      const d = (dx / rx) ** 2 + (dy / ry) ** 2 + 0.35 * hash2((e.x + dx) >> 2, (e.y + dy) >> 1, 9); if (d > 1) continue;
      const glow = d < 0.35 * k && hash2(dx >> 1, dy + Math.floor(tk * 4), 11) > 0.4;
      sb2Q(q, (glow ? 0.5 : d < 0.6 ? 0.75 : 0.5) * (1 - out)); q.fillStyle = glow ? SBW[3] : SBW[0]; q.fillRect(e.x + dx, e.y + dy, 2, 1);
    }
    // bubbles breaking: little rings opening and gone
    for (let i = 0; i < 18; i++) {
      const T = (dt * 2.2 + hash2(i, 1, 13)) % 1, n = Math.floor(dt * 2.2 + hash2(i, 1, 13));
      const bx = e.x + (hash2(i, n, 14) - 0.5) * rx * 1.6, by = e.y + (hash2(i, n, 15) - 0.5) * ry * 1.6, br = 1 + T * 4;
      if (k < 0.2 || T > 0.8) continue;
      for (let j = 0; j < 8; j++) { const ag = j / 8 * TAU; sb2Q(q, (1 - T) * (1 - out)); sb2Px(q, bx + Math.cos(ag) * br, by + Math.sin(ag) * br * 0.4, T < 0.3 ? SBW[6] : SBW[5]); }
    }
    sb2Q(q, 1);
  },
  // the waterline round it as it rises: a ring of churned foam where its body meets the sea (in front of it)
  sb2Line(q, e, u, dt) {
    const fade = 1 - clamp((u - 0.75) / 0.25, 0, 1), rx = e.rx, ry = rx * 0.2, tk = Math.floor(dt * 12) / 12;
    for (let i = 0, n = Math.ceil(rx * 5); i < n; i++) {
      const ag = i / n * TAU, sn = Math.sin(ag); if (sn < 0) continue;          // the near half: in front of its body
      const wob = 1 + 0.08 * Math.sin(ag * 5 + tk * 7), h = hash2(i >> 1, Math.floor(tk * 8), 17); if (h < 0.25) continue;
      const x = e.x + Math.cos(ag) * rx * wob, y = e.y + sn * ry * wob;
      sb2Q(q, fade * (h > 0.7 ? 1 : 0.75)); q.fillStyle = h > 0.6 ? SBW[6] : SBW[5]; q.fillRect(Math.round(x), Math.round(y - (h > 0.85 ? 1 : 0)), h > 0.5 ? 2 : 1, 1);
    }
    sb2Q(q, 1);
  },
  // the sea pouring off it: streams sliding off its plates and falling to the water
  sb2Pour(q, e, u, dt) {
    const n = Math.round(28 * (1 - u * 0.8));
    for (let i = 0; i < n; i++) {
      const h1 = hash2(i, 1, e.seed), per = 0.5 + 0.4 * hash2(i, 2, e.seed), T = ((dt + h1 * per) % per) / per;
      const x = e.x + (hash2(i, 3, e.seed) - 0.5) * e.w + (h1 - 0.5) * 6 * T, top = e.y - e.h * (0.45 + 0.55 * hash2(i, 4, e.seed));
      const y = top + (e.y - top) * T * T, len = 2 + Math.round(6 * T);
      if (y > e.y) continue;
      sb2Q(q, (1 - u) * (T < 0.2 ? 0.5 : 0.75)); q.fillStyle = i % 4 ? SBW[5] : SBW[6]; q.fillRect(Math.round(x), Math.round(y - len), 1, len);
    }
    sb2Q(q, 1);
  },
});
ARRIVE.shellbeast = {
  len: 3.2, star: true, cam: { dx: -10, dy: -50, z: 0.85 },
  keys: [[0, 'sfUnder'], [SB2_ARR.rise, 'sfUnder', 0.1], [SB2_ARR.rise + SB2_ARR.up, 'sfRise', SB2_ARR.up, 'out'], [2.45, 'Uroar', 0.35], [2.8, 'sfShake', 0.25], [3.0, 'sfShake2', 0.2], [3.2, 'idle', 0.2, 'out']],
  at(v, s) {
    const k = clamp((s - SB2_ARR.rise) / SB2_ARR.up, 0, 1), rise = 1 - Math.pow(1 - k, 2.4);
    v.clipY = v.u.y + 1;
    return { dy: Math.round(78 * (1 - rise)), alpha: s < SB2_ARR.rise ? 0 : 1 };
  },
  cues: [
    [0, (V, v, t) => {
      Fx.kind('sb2Under', { x: v.u.x + 4, y: v.u.y - 4, t0: t, life: 2.2 });
      Sfx.play('sbWave', 0.1); V.lights.push({ x: v.u.x, y: v.u.y - 4, r: 90, col: [70, 240, 195], a: 0.3, t0: t, life: 1.3, grow: true });
    }],
    [0.45, (V, v, t) => Fx.kind('sb2Ripple', { x: v.u.x, y: v.u.y - 2, r0: 30, sp: 90, n: 2, t0: t, life: 1.1, seed: 191 })],
    [0.85, (V, v, t) => { Fx.kind('sb2Ripple', { x: v.u.x, y: v.u.y - 2, r0: 40, sp: 110, n: 3, t0: t, life: 1.2, seed: 193 }); V.shake = { t0: t, amp: 1 }; Sfx.play('sbHeave', 0); }],
    [SB2_ARR.rise, (V, v, t) => {
      const x = v.u.x, y = v.u.y;
      Sfx.play('splash', 0); Sfx.play('sbSlam', 0.05); V.shake = { t0: t, amp: 4 };
      Fx.kind('sb2Crown', { x: x - 4, y: y + 2, r: 2.6, t0: t, life: 1.6, seed: 201 });
      Fx.kind('sb2Crown', { x: x - 54, y: y + 4, r: 1.3, dir: -0.4, t0: t + 0.08, life: 1.3, seed: 203 });
      Fx.kind('sb2Crown', { x: x + 46, y: y, r: 1.2, dir: 0.4, t0: t + 0.14, life: 1.3, seed: 205 });
      Fx.kind('sb2Ripple', { x, y: y + 2, r0: 70, sp: 160, n: 3, t0: t, life: 1.4, seed: 207 });
      Fx.kind('sb2Line', { x: x + 4, y: y + 1, rx: 84, t0: t, life: 1.8 });
      Fx.kind('sb2Pour', { x: x + 2, y: y, w: 150, h: 70, t0: t + 0.25, life: 2.0, seed: 209 });
      V.lights.push({ x, y: y - 20, r: 120, col: [120, 255, 220], a: 0.35, t0: t, life: 0.35 });
    }],
    [2.45, (V, v, t) => { Sfx.play('sbRoar', 0); V.shake = { t0: t, amp: 3 }; Fx.kind('sb2Ripple', { x: v.u.x - 40, y: v.u.y + 2, r0: 20, sp: 200, n: 3, t0: t, life: 1, seed: 211 }); }],
    [2.8, (V, v, t) => { for (const [dx, d, sd] of [[-78, -1, 213], [-64, 1, 215]]) Fx.kind('sb2Crown', { x: v.u.x + dx, y: v.u.y - 36, r: 0.7, dir: d * 0.9, t0: t, life: 0.8, seed: sd }); Sfx.play('splash', 0.02); }],
  ],
};

// ---------------------------------------------------------------- its fall: the plates go dark, the water closes over it
// It sags, lifts its head once more with a last low call, its plates go dark one at a time (a puff of water off each),
// and it sinks; the water closes over it and the light under it goes out. 3.6 s, then a moment on the empty water.
FALL.shellbeast = {
  len: 3.6, lie: 0.3,
  keys: [[0, 'fdSag', 0.3], [0.7, 'fdLast', 0.5, 'out'], [1.3, 'fdSag', 0.6], [2.2, 'fdDown', 0.8], [3.6, 'fdDown']],
  at(v, s, p) {
    // the light under its shell dies with each plate
    p.hot = Math.max(0, (p.hot || 0) - s * 0.3); p.flare = 0;
    // (2026-12-26) beaten while it lies on its back, it dies there: the legs stretch out stiff and shaking, then fold; the head drops back
    if (sb2Lies(v.fallFrom)) {
      const st = smooth(clamp(s / 0.4, 0, 1)), lim = smooth(clamp((s - 0.9) / 1.0, 0, 1)), sh = 0.16 * st * (1 - lim);
      Object.assign(p, SB_POSES.capsized, { hot: p.hot, over: 158 + 9 * Math.sin(s * 5) * Math.exp(-1.7 * s), limb: lerp(1, -0.55, lim), head: lerp(-32, 36, lim), neck: lerp(0.5, 0, lim), jaw: lerp(1.35, 0.5, lim), hyaw: -8 * lim });
      [0.4, -0.3, -0.3, 0.4].forEach((k, i) => { p['k' + i] = lerp(k, k * -1.2, lim) + sh * Math.sin(s * 23 + i * 2); });
    }
    const sink = smooth(clamp((s - 2.0) / 1.5, 0, 1));
    return { dy: Math.round(34 * sink), alpha: 1 - clamp((s - 3.1) / 0.5, 0, 1) };
  },
  cues: [
    [0, (V, v, t) => {
      const sink = T => clamp((T - t - 1.9) / 1.5, 0, 1);
      Fx.kind('sb2PoolBack', { v, rx: 100, sink, t0: t, life: 4.3 });
      Fx.kind('sb2Pool', { v, rx: 100, sink, t0: t, life: 4.3, keep: true });
      Sfx.play('sbHeave', 0);
    }],
    [0.8, (V, v, t) => Sfx.play('sbRoar', 0)],
    ...[0, 1, 2, 3].map(i => [1.4 + i * 0.22, (V, v, t) => { Sfx.play('sbPlates', 0); Fx.kind('sbSplash', { x: v.x + [-30, -6, 18, 40][i], y: v.y - 46 + i * 3, fy: v.y, r: 12, t0: t, life: 0.6, seed: 220 + i }); }]),
    [2.2, (V, v, t) => { Sfx.play('sbWave', 0); V.shake = { t0: t, amp: 2 }; }],
    [3.3, (V, v, t) => { Sfx.play('splash', 0); Fx.kind('sbBurst', { x: v.x, y: v.y - 6, fy: v.y, r: 30, t0: t, life: 1, seed: 230 }); }],
  ],
};
