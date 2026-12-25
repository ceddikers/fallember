'use strict';
// THE FROZEN BEARER, rebuilt (plan 22, 2026-12-07): how its new fight looks. The moves and rules are in
// js/foes/bearer2-moves.js; the body (the knight in black plate) is js/foes/bearer.js, unchanged but for two hooks
// (FB.more, FB.after) and a bigger box when it's a giant or tipped over.
//
// What this adds:
//  - the giant (phase 1): the ice grown over him, drawn round his body at half again his size (p.gs, p.giant), a
//    blade of ice grown over his sword, icicles out of the crown and shoulders (p.crown, p.crN for Frost Crown);
//  - his reflection under the ice (phase 1): the man himself, mirrored under the floor, doing what the giant does,
//    until Reflection Cut, when it goes on its own (Fx.drawFloor wrapped, so it's under everyone);
//  - the world under the ice (from The Mere Gives Way): dark teal water, light down through the ice ceiling with the
//    giant's empty crust frozen in it, bubbles, silt (View.drawSlowBack wrapped; Stage.drawFront left out); warm and
//    boiling from The Ember Wakes; when he's beaten the light comes back down and the Mere comes back;
//  - the ember in his chest (p.ember), and his blade on fire in the last phase (p.lit, js/foes/bearer.js's fbBlade);
//  - every move's own path (FB2_PLACE), effects (FB2_FX) and sounds;
//  - the pressure rings under the ice: each blow pushes a ring of water ahead of it that closes on its fighter and
//    reaches them as it lands;
//  - the ice coffins (art fbcoffin: a block of clear ice over the fighter inside, drawn see-through).

// ---------------------------------------------------------------- poses
// (new channels: giant 0..1 the crust drawn on, crown 0..1 the icicles grown out of the shoulders, ember 0..1)
for (const k of ['crown']) { FB_BASE[k] = 0; for (const n in FB_POSES) if (FB_POSES[n][k] == null) FB_POSES[n][k] = 0; }
const FB2_REST1 = Object.assign({}, FB_POSES.idle);
// under the water: lean, light on his feet, off the floor, in a fencer's high guard (the hilt by his temple, the
// point at them)
const FB2_REST2 = fbPose({ lean: 3, tw: -22, head: 6, gx: 3, gy: -15, sw: -14, crouch: 1.5, fF: 4, fN: -2, up: 7, yaw: 18 });
{
  const P = FB_POSES, g = fbG, f = fbPose, W = o => fbPose(Object.assign({}, FB2_REST2, o));
  Object.assign(P, {
    // ---- Glacier Fall (redone 2026-12-07, the user: "he can fall over and stuff but make it look cooler"): two heavy
    // strides, the ice sword hauled up over his head in both hands, and the whole giant falls forward INTO the swing,
    // the blade driven down into the mere at them; he lands on one knee, leaning on it, not flat on the floor
    gfStep1: g({ adv: 0.4, go: 1, lean: 10, crouch: 2 }),
    gfStep2: g({ adv: 1, go: 1, lean: 8, crouch: 2 }),
    gfRear: f({ adv: 1, lean: -16, crouch: 1.5, bx: -3, tw: -16, head: -10, gx: 2, gy: -20, sw: 112, fF: 3, tilt: -7, cold: 0.6 }),
    gfRearH: f({ adv: 1, lean: -25, crouch: 2.5, bx: -5, tw: -26, head: -18, gx: -1, gy: -22, sw: 134, fF: 5, fN: -2, tilt: -13, cold: 0.9 }),
    gfHaul: f({ adv: 1, lean: 15, crouch: 6.5, bx: 1, tw: 6, head: 12, gx: 12, gy: 15, sw: 24, fF: 4, tilt: 3, cold: 0.3 }),
    gfTip: f({ adv: 1, lean: 2, crouch: 1, bx: -1, tw: -10, head: 0, gx: 3, gy: -21, sw: 104, fF: 4, tilt: 8, cold: 1 }),
    gfTopple: f({ adv: 1, lean: 14, crouch: 2, bx: 1, tw: 4, head: 8, gx: 12, gy: -6, sw: 46, fF: 6, tilt: 26, cold: 1 }),
    gfDown: f({ adv: 1, lean: 24, crouch: 7, bx: 3, tw: 14, head: 14, gx: 16, gy: 9, sw: 30, fF: 7, kneel: 1, tilt: 40, cold: 1 }),
    gfDownF: f({ adv: 1, lean: 26, crouch: 8, bx: 3.5, tw: 16, head: 16, gx: 16, gy: 21, sw: -18, fF: 7, kneel: 1, tilt: 43, cold: 0.7 }),
    gfPush: f({ adv: 1, lean: 22, crouch: 8, bx: 2, tw: 8, head: 4, gx: 14, gy: 20, sw: -24, fF: 6, kneel: 1, tilt: 28, cold: 0.5 }),
    gfKneel: f({ adv: 1, lean: 16, crouch: 7, bx: 1, tw: 2, head: 2, gx: 13, gy: 18, sw: -40, fF: 5, kneel: 1, tilt: 10 }),
    gfUp: g({ adv: 1, crouch: 3, lean: 10 }),
    // ---- Mere Breaker: the near knee lifted high, and stamped down through the ice
    bkSet: g({ lean: 4, crouch: 3 }),
    bkLift: f({ lean: -9, crouch: -0.5, tw: -14, head: -4, gx: 6, gy: -12, sw: 104, lN: 15, fN: 6, cold: 0.5 }),
    bkLiftH: f({ lean: -12, crouch: -1, up: 2, tw: -16, head: -6, gx: 5, gy: -14, sw: 108, lN: 18, fN: 7, cold: 0.9 }),
    bkStamp: f({ lean: 20, crouch: 8, tw: 8, head: 12, gx: 14, gy: 14, sw: 20, lN: 0, fN: 6, cold: 1 }),
    bkStampF: f({ lean: 22, crouch: 9, tw: 10, head: 14, gx: 14, gy: 15, sw: 16, lN: 0, fN: 6, cold: 0.6 }),
    bkWatch: g({ lean: 8, crouch: 3, head: 14, hyaw: -8 }),
    bkWatch2: g({ lean: 8, crouch: 3, head: 14, hyaw: 8 }),
    // ---- Reflection Cut: it looks down at the ice; the sword lifted high; the chop (the feint) into the ice
    mrLook: g({ head: 16, lean: 8 }),
    mrDip: g({ head: 18, lean: 15, crouch: 6.5, bx: 1, tw: 8, gx: 12, gy: 15, sw: 26 }),
    mrRaise: Object.assign({}, P.clLift),
    mrHigh: Object.assign({}, P.clHigh),
    mrChop: Object.assign({}, P.clDown),
    mrChopF: Object.assign({}, P.clDownF),
    mrPull: Object.assign({}, P.clPull),
    // ---- Frost Crown: the icicles grow out of its shoulders as it spreads its arms and roars; thrown one at a time
    crSet: g({ crouch: 2.5, lean: 2, crown: 0.15 }),
    crSpread: f({ lean: -8, tw: -6, head: -8, gx: 4, gy: 14, sw: -70, crouch: 1, crown: 1, sep: 0.7 }),
    crRoar: f({ lean: -21, tw: -6, head: -32, bx: -2, gx: 4, gy: 14, sw: -74, crouch: -1, up: 1, crown: 1, sep: 1 }),
    crWind1: f({ lean: -13, tw: -38, head: -10, bx: -3, gx: 2, gy: 10, sw: -90, crouch: 3.5, crown: 1, sep: 1 }),
    crFling1: f({ lean: 16, tw: 30, head: 6, bx: 3, gx: 10, gy: 12, sw: -40, crouch: 3, crown: 1, sep: 1, fF: 2 }),
    crWind2: f({ lean: -11, tw: 28, head: -8, bx: -2.5, gx: 8, gy: 12, sw: -50, crouch: 3.5, crown: 1, sep: 1 }),
    crFling2: f({ lean: 17, tw: -27, head: 7, bx: 3, gx: 4, gy: 11, sw: -100, crouch: 3, crown: 1, sep: 1, fF: 2 }),
    // ---- Coffin: a long breath in, the chest up; the frost breathed out along the floor
    cfLook: g({ head: 4 }),
    cfInhale: f({ lean: -12, tw: -10, head: -16, gx: 6, gy: 6, sw: 50, crouch: 0, breath: 2, cold: 0.6 }),
    cfBow: f({ lean: 16, tw: 4, head: 20, bx: 1.5, gx: 9, gy: 13, sw: 34, crouch: 6, breath: -1 }),
    cfInhaleH: f({ lean: -20, tw: -14, head: -30, bx: -3, gx: 5, gy: 4, sw: 56, crouch: -1, up: 1.5, breath: 2.4, cold: 0.8 }),
    cfBreathe: f({ lean: 16, tw: 2, head: 16, gx: 9, gy: 12, sw: 28, crouch: 4, breath: -1, cold: 0.8 }),
    cfBreatheF: f({ lean: 18, tw: 4, head: 18, gx: 9, gy: 13, sw: 26, crouch: 4.5, breath: -1.4, cold: 0.6 }),
    // ---- The Mere Gives Way: the sword raised point down in both hands, held high, driven into the ice; on one knee
    gvSet: g({ lean: 2, crouch: 2.5, head: 10 }),
    gvRaise: f({ lean: -6, crouch: 0, tw: -4, head: -8, gx: 7, gy: -24, sw: -90, cold: 0.6 }),
    gvHigh: f({ lean: -9, crouch: -1, up: 1, tw: -4, head: -12, gx: 7, gy: -27, sw: -90, cold: 1 }),
    gvDrive: f({ lean: 24, crouch: 9, tw: 2, head: 12, gx: 15, gy: 15, sw: -90, cold: 1 }),
    gvKneel: f({ lean: 22, crouch: 10, tw: 2, head: 14, gx: 15, gy: 16, sw: -90, kneel: 1, cold: 0.6 }),
    gvKneelH: f({ lean: 20, crouch: 10, tw: 2, head: 6, gx: 15, gy: 16, sw: -90, kneel: 1, cold: 0.3 }),
    gvRise: W({ lean: 10, crouch: 4 }),
    // ---- The Last Form: home with his back to them, blade lowered and turned out, as the cuts go up behind him
    fmAway: W({ yaw: 180, lean: 2, crouch: 2, tw: 8, head: 4, gx: 10, gy: 14, sw: -150, fF: 2 }),
    fmAwayF: W({ yaw: 180, lean: 0, crouch: 1.5, tw: 6, head: 10, gx: 10, gy: 15, sw: -152, fF: 2 }),
    // ---- under the ice: his rest, and turning to swim home
    idle2: W({}),
    // (redone 2026-12-07) face down and head first toward home, the blade laid back along his side, kicking (the kick
    // itself is added under the water to any flat pose)
    swimHome: W({ yaw: 180, tilt: 88, lean: 0, head: -18, tw: -6, gx: 6, gy: 12, sw: -94, fN: -4, fF: -2, up: 4 }),
    luTurn: W({ yaw: 180, tilt: 30, lean: 6, head: -8, gx: 6, gy: 8, sw: -120 }),
    // ---- Silt Lunge: down into a crouch on the floor, the blade trailing; a kick, and flat through the water like a
    // spear, both hands driving the point ahead of him; drifting to a stop past them
    luSet: W({ crouch: 4, lean: 10 }),
    luCrouch: f({ lean: 30, crouch: 10, tw: -14, head: -6, gx: -2, gy: 12, sw: 172, fF: 6, fN: -4, up: 0 }),
    luCrouchH: f({ lean: 41, crouch: 14, bx: -4, tw: -27, head: -14, gx: -5, gy: 13, sw: 174, fF: 6, fN: -4, up: 0 }),
    luKick: f({ lean: 10, crouch: 2, tw: -6, head: -6, gx: 4, gy: -16, sw: 92, fN: -8, fF: 2, up: 4, tilt: 40 }),
    luFly: f({ lean: 0, crouch: -1, tw: 0, head: -10, gx: 6, gy: -24, sw: 90, fN: -6, fF: -4, lN: 2, up: 4, tilt: 82 }),
    luThrust: f({ lean: 0, crouch: -1, tw: 6, head: -10, gx: 7, gy: -27, sw: 90, fN: -7, fF: -5, lN: 2, up: 4, tilt: 84 }),
    luDrift: f({ lean: 4, crouch: 0, tw: 0, head: -6, gx: 6, gy: -20, sw: 86, fN: -4, fF: -2, up: 5, tilt: 70 }),
    luSlow: W({ tilt: 24, lean: 6, gx: 6, gy: -12, sw: 40 }),
    // ---- flat cuts in the water (The Last Form's dash through)
    rpCoil: f({ lean: 0, tw: -36, head: -6, gx: -2, gy: -12, sw: 140, fN: -5, fF: -3, up: 6, tilt: 64 }),
    rpCut: f({ lean: 6, tw: 30, head: -2, gx: 16, gy: 8, sw: -24, fN: -4, fF: -2, up: 6, tilt: 58 }),
    // ---- Dead Calm: still, the point lowered; out of the water beside one of them with a cut, then the other way
    clmSet: W({ head: 10 }),
    clmStill: W({ head: 12, gx: 8, gy: 8, sw: -70, tw: -6, lean: 6 }),
    clmCoil: f({ lean: -4, tw: -30, head: 2, gx: 0, gy: -14, sw: 140, crouch: 2, fF: 4, up: 5 }),
    clmCut: f({ lean: 14, tw: 24, head: 10, gx: 16, gy: 10, sw: -20, crouch: 3, fF: 5, up: 5 }),
    clmCutF: f({ lean: 18, tw: 28, head: 12, gx: 13, gy: 16, sw: -26, crouch: 4, fF: 5, up: 5 }),
    clmCoil2: f({ lean: 14, tw: 20, head: 8, gx: 6, gy: 14, sw: -150, crouch: 4, fF: 4, up: 5 }),
    clmCut2: f({ lean: -6, tw: -10, head: -4, gx: 10, gy: -10, sw: 70, crouch: 1, fF: 5, up: 5 }),
    clmCut2F: f({ lean: -9, tw: -14, head: -6, gx: 8, gy: -14, sw: 88, crouch: 1, fF: 5, up: 5 }),
    // ---- Anchor: a kick up through the water, turned over at the top, head down; and down onto one of them
    anSet: W({ crouch: 3 }),
    anKick: W({ crouch: 7, lean: 8, gy: -8, sw: 90 }),
    anRise: f({ lean: -4, tw: -6, head: -10, gx: 6, gy: -22, sw: 90, fN: -3, lN: 6, up: 6, tilt: -10 }),
    anTurn: f({ lean: 4, tw: -4, head: -4, gx: 6, gy: -20, sw: 90, fN: -2, lN: 4, up: 6, tilt: 150 }),
    anHang: f({ lean: 6, tw: -4, head: -2, gx: 6, gy: -22, sw: 90, fN: -2, lN: 4, up: 6, tilt: 178 }),
    anDive: f({ lean: 2, tw: 0, head: -6, gx: 7, gy: -27, sw: 90, fN: -1, fF: -1, up: 6, tilt: 180 }),
    anLand: f({ lean: 6, tw: 4, head: -2, gx: 7, gy: -24, sw: 90, fN: -1, fF: -1, crouch: 3, up: 6, tilt: 180 }),
    anLandF: f({ lean: 10, tw: 4, head: 0, gx: 7, gy: -22, sw: 90, fN: -1, fF: -1, crouch: 4, up: 6, tilt: 180 }),
    anPull: W({ tilt: 200, gy: -10, sw: 110 }),
    // ---- The Ember Wakes: still; his free hand to his chest; the flare; the steam pushed out with the blade
    wkStill: W({ head: 10, gx: 8, gy: 6, sw: -60 }),
    wkHand: W({ head: 18, lean: 8, gx: 8, gy: 10, sw: -74, sep: 0.75, tw: -4 }),
    wkHandH: W({ head: 20, lean: 10, gx: 8, gy: 11, sw: -76, sep: 0.75, tw: -4 }),
    wkFlare: W({ head: -32, lean: -24, gx: 6, gy: 11, sw: -80, sep: 1, tw: -12, breath: 2, crouch: -1, up: 11, bx: -2 }),
    wkFlareH: W({ head: -22, lean: -17, up: 9, gx: 6, gy: 12, sw: -80, sep: 1, tw: -8, breath: 1.5 }),
    wkPush: W({ head: 6, lean: 12, gx: 16, gy: 4, sw: 10, sep: 0.4, tw: 26, crouch: 3 }),
    wkPush2: W({ head: 6, lean: 10, gx: 2, gy: 12, sw: -150, sep: 0.4, tw: -26, crouch: 3 }),
    // ---- Steam Cut: the point dragged along the floor and ripped up (the steam rises off it); hidden in the steam
    // with the blade back; out of it with a burning cut and a backhand
    stLow: W({ lean: 10, crouch: 3, gx: 6, gy: 10, sw: -50, up: 2 }),
    stDrag: f({ lean: 20, crouch: 7, tw: 6, head: 12, gx: 12, gy: 22, sw: -30, fF: 5, up: 1 }),
    stUp: f({ lean: -6, crouch: 1, tw: 10, head: -4, gx: 10, gy: -14, sw: 88, fF: 5, up: 2 }),
    stHide: f({ lean: 6, crouch: 3, tw: -26, head: 6, gx: -2, gy: -2, sw: 160, fF: 3, up: 3 }),
    stWalk: f({ adv: 0.85, go: 1, lean: 12, crouch: 3, tw: -26, head: 6, gx: -2, gy: -2, sw: 162, up: 2 }),
    stCoil: f({ adv: 1, lean: -6, crouch: 3, tw: -36, head: 2, gx: -4, gy: -10, sw: 150, fF: 4, up: 2 }),
    stCut: f({ adv: 1, lean: 16, crouch: 4, tw: 22, head: 10, gx: 16, gy: 12, sw: -20, fF: 6, up: 2 }),
    stCutF: f({ adv: 1, lean: 19, crouch: 5, tw: 26, head: 12, gx: 13, gy: 17, sw: -26, fF: 6, up: 2 }),
    stBackG: f({ adv: 1, lean: 16, crouch: 5, tw: 34, head: 10, gx: 8, gy: 16, sw: -160, fF: 6, up: 2 }),
    stBack: f({ adv: 1, lean: -6, crouch: 2, tw: -22, head: -2, gx: 12, gy: -6, sw: 42, fF: 6, up: 2 }),
    stBackF: f({ adv: 1, lean: -9, crouch: 1.5, tw: -28, head: -4, gx: 9, gy: -12, sw: 70, fF: 6, up: 2 }),
    // ---- Thaw: the ember held; the flare; looking up at the shards as they come; low, and across them all
    thHold: W({ head: 18, lean: 8, gx: 8, gy: 10, sw: -74, sep: 0.75 }),
    thFlare: W({ head: -34, lean: -25, bx: -2, gx: 6, gy: 11, sw: -82, sep: 1, tw: -12, breath: 2.5, crouch: -1.5, up: 12 }),
    thGather: W({ head: 6, lean: 12, crouch: 6, bx: 1, tw: 12, gx: 8, gy: 10, sw: -24, fF: 5, up: 3 }),
    thLook: W({ head: -10, lean: -4, gx: 4, gy: -14, sw: -10 }),
    thLook2: W({ head: -12, lean: -6, gx: 4, gy: -15, sw: -6, hyaw: 10 }),
    thCoil: f({ lean: 28, crouch: 9, tw: -24, head: -4, gx: -2, gy: 12, sw: 170, fF: 6, fN: -4, up: 1 }),
    thRun: f({ lean: 4, tw: -24, head: -8, gx: -2, gy: 6, sw: 170, fN: -5, fF: -3, up: 5, tilt: 70 }),
    thCut0: f({ lean: 8, tw: 30, head: -2, gx: 16, gy: 6, sw: -22, fN: -4, fF: -2, up: 5, tilt: 58 }),
    thCut1: f({ lean: 6, tw: -28, head: -4, gx: 6, gy: -10, sw: 120, fN: -4, fF: -2, up: 5, tilt: 62 }),
    thCutF: f({ lean: 10, tw: 30, head: 0, gx: 14, gy: 10, sw: -26, fN: -2, up: 5, tilt: 40 }),
    // ---- the reflection's own: gliding under the ice, and the point thrust down at its feet (up through the floor)
    rfGlide: f({ lean: 26, crouch: 2, tw: -16, head: -4, gx: 2, gy: 10, sw: 170, fN: -4, fF: 4 }),
    rfCoil: f({ lean: -4, crouch: 4, tw: -8, head: 6, gx: 6, gy: -16, sw: -90 }),
    rfThrust: f({ lean: 10, crouch: 6, tw: 0, head: 12, gx: 12, gy: 18, sw: -90 }),
    // ---- (v0.89.1, plan 43: nothing held dead still) the beats between the beats. Glacier Fall: the floor throws him back
    // up a little before his weight settles on the knee
    gfJolt: f({ adv: 1, lean: 15, crouch: 4.5, bx: 1, tw: 6, head: 2, gx: 15, gy: 14, sw: 20, fF: 7, kneel: 1, tilt: 33, cold: 0.9 }),
    // Mere Breaker: thrown back up off the stamp; then each time the ice goes up he heaves it on with both arms and his back
    bkJolt: f({ lean: 10, crouch: 4, bx: -1.5, tw: 2, head: 2, gx: 12, gy: 7, sw: 34, lN: 3, fN: 6, cold: 0.8 }),
    bkDraw: f({ lean: -2, crouch: 4.5, bx: -3, tw: -24, head: 2, gx: 3, gy: 7, sw: 62, fF: 4, cold: 0.5 }),
    bkPush: f({ lean: 24, crouch: 7, bx: 3.5, tw: 20, head: 12, gx: 17, gy: 9, sw: 8, fF: 6, cold: 1 }),
    bkPushF: f({ lean: 20, crouch: 6, bx: 3, tw: 15, head: 9, gx: 15, gy: 12, sw: 2, fF: 6, cold: 0.7 }),
    bkDraw2: f({ lean: 8, crouch: 6.5, bx: -2, tw: 26, head: 12, gx: 8, gy: 17, sw: -32, fF: 4, cold: 0.5 }),
    bkPush2: f({ lean: 6, crouch: 2, bx: 3, tw: -16, head: -2, gx: 15, gy: -7, sw: 66, fF: 5, cold: 1 }),
    bkPush2F: f({ lean: 4, crouch: 2.5, bx: 2, tw: -20, head: 0, gx: 12, gy: -10, sw: 78, fF: 5, cold: 0.7 }),
    // Reflection Cut: the sword stuck fast in the ice; he wrenches at it
    mrStrain: Object.assign({}, P.clHigh, { lean: -11, crouch: 1.5, bx: -3, tw: -24, head: -9, gx: 1, gy: -17, sw: 106 }),
    mrJolt: Object.assign({}, P.clDownF, { lean: 21, crouch: 5.5, bx: 0.5, tw: 10, head: 4, gx: 15, gy: 16, sw: -4 }),
    mrTug2: Object.assign({}, P.clDownF, { lean: 8, crouch: 4.5, bx: -4, tw: -6, head: -4, gx: 13, gy: 13, sw: -26, fF: 8 }),
    mrTug: Object.assign({}, P.clDownF, { lean: 14, crouch: 6, bx: -2.5, tw: 2, head: 2, gx: 14, gy: 17, sw: -24 }),
    // Frost Crown: he folds down over it and bursts up into the roar; each icicle torn off a shoulder and thrown with the whole back
    crGather: f({ lean: 13, tw: 8, head: 20, bx: 1, gx: 7, gy: 16, sw: -66, crouch: 6, crown: 1, sep: 0.5 }),
    crFling1F: f({ lean: 20, tw: 36, head: 12, bx: 3.5, gx: 8, gy: 16, sw: -46, crouch: 5, crown: 1, sep: 0.9, fF: 4 }),
    crFling2F: f({ lean: 21, tw: -32, head: 13, bx: 3, gx: 2, gy: 14, sw: -110, crouch: 5, crown: 1, sep: 0.9, fF: 4 }),
    // Coffin: the breath swept slowly across, then squeezed out to the last
    cfBreatheL: f({ lean: 21, tw: -9, head: 20, hyaw: 12, bx: 2, gx: 8, gy: 13, sw: 30, crouch: 5, breath: -1.2, cold: 0.8 }),
    cfBreatheE: f({ lean: 27, tw: 8, head: 25, hyaw: -10, bx: 3.5, gx: 8, gy: 16, sw: 20, crouch: 7.5, breath: -2.2, cold: 0.5 }),
    // on one knee over the driven sword: he wrenches it one way and the other, and the ice cracks; looks up for what is
    // coming down, and ducks under it. Boiling Point: hauls it half out, and rams it home for each of them
    gvTwist1: f({ lean: 30, crouch: 11.5, tw: -24, head: 18, bx: 2, gx: 15, gy: 17, sw: -98, kneel: 1, cold: 0.9 }),
    gvTwist2: f({ lean: 9, crouch: 7.5, tw: 24, head: 2, bx: -1.5, gx: 15, gy: 14, sw: -82, kneel: 1, cold: 0.9 }),
    gvLook: f({ lean: 11, crouch: 8, tw: -8, head: -16, bx: -1, gx: 14, gy: 13, sw: -88, kneel: 1, cold: 0.3 }),
    gvBrace: f({ lean: 28, crouch: 12, tw: 8, head: 22, bx: 2, gx: 15, gy: 17, sw: -92, kneel: 1, cold: 0.6 }),
    gvHaul: f({ lean: 6, crouch: 6.5, tw: -12, head: -8, bx: -2, gx: 12, gy: 4, sw: -88, kneel: 1, cold: 0.4 }),
    gvPress: f({ lean: 30, crouch: 12, tw: 8, head: 20, bx: 3, gx: 15, gy: 19, sw: -90, kneel: 1, cold: 1 }),
    // Anchor: the jolt of it up through his arms
    anJolt: f({ lean: -4, tw: -6, head: 8, gx: 8, gy: -18, sw: 92, fN: 2, fF: -3, lN: 3, crouch: -1, up: 12, tilt: 186 }),
    // The Ember Wakes: it beats under his hand, and each beat folds him over it; then the steam thrown off each arm
    wkBeat: W({ head: 26, lean: 18, crouch: 5, bx: 1, gx: 7, gy: 13, sw: -82, sep: 0.8, tw: 6 }),
    wkBeat2: W({ head: 32, lean: 25, crouch: 8, bx: 2, gx: 6, gy: 15, sw: -88, sep: 0.85, tw: 10 }),
    wkSway: W({ head: -6, lean: -8, gx: 4, gy: 14, sw: -96, sep: 0.8, tw: -24, breath: 2, crouch: 3, bx: -3, up: 5 }),
    wkCoil: W({ head: 2, lean: -8, gx: 0, gy: 2, sw: 60, sep: 0.5, tw: -30, crouch: 4, bx: -3 }),
    wkPushF: W({ head: 10, lean: 18, gx: 15, gy: 10, sw: -6, sep: 0.4, tw: 32, crouch: 5, bx: 3 }),
    wkCoil2: W({ head: 6, lean: 14, gx: 10, gy: 12, sw: -40, sep: 0.5, tw: 34, crouch: 5, bx: 1 }),
    wkPush2F: W({ head: 2, lean: 4, gx: 0, gy: 8, sw: -166, sep: 0.4, tw: -33, crouch: 4, bx: -2 }),
    // The Last Form: the heat of it hits his back; he leans into it and does not look round
    // (he used to turn upside down over them and unwind the same way: now a dive over, knees up, and a high leap, arched back)
    fmVault: f({ lean: 18, crouch: 4, tw: -30, head: -8, gx: 2, gy: 6, sw: 168, fN: 5, fF: 2, lN: 13, lF: 10, up: 7, tilt: 46 }),
    fmOver: f({ lean: -18, crouch: 3, tw: -20, head: -12, bx: -2, gx: 1, gy: -20, sw: 126, fN: -4, fF: -2, lN: 9, lF: 12, up: 8, tilt: -14 }),
    fmBlast: W({ yaw: 180, lean: 13, crouch: 5, tw: 12, head: 16, bx: 3, gx: 9, gy: 17, sw: -164, fF: 4 }),
    // Thaw: he brings the ceiling down on them himself: the blade thrown up for each shard, and hauled down with it
    thCall: W({ head: -20, lean: -13, crouch: -1, bx: -2, tw: -20, gx: 3, gy: -22, sw: 76 }),
    thBring: W({ head: 8, lean: 14, crouch: 4.5, bx: 2.5, tw: 16, gx: 15, gy: 4, sw: 2, fF: 6 }),
    thCall2: W({ head: -18, lean: -9, crouch: -0.5, bx: -1, tw: 16, gx: 10, gy: -20, sw: 112, sep: 0.5 }),
    thBring2: W({ head: 10, lean: 10, crouch: 5, bx: 1.5, tw: -20, gx: 5, gy: 10, sw: -128, sep: 0.6, fF: 5 }),
    thCall3: W({ head: -26, lean: -19, crouch: -1.5, bx: -3, tw: -8, gx: 4, gy: -26, sw: 92, up: 11 }),
    thBring3: W({ head: 16, lean: 22, crouch: 8, bx: 4, tw: 10, gx: 16, gy: 14, sw: -30, fF: 7, up: 3 }),
  });
}

// ---------------------------------------------------------------- where the fight is, for the eye
// 1 the giant on the ice, 2 under it, 3 the ember awake. Its own moments (the floor dropping, the crust breaking off,
// the ember lighting) come from the set pieces' plans, so the look changes when it's seen to, not when the rules do.
const FB2 = { gs: 1.45 };
const fb2Kit = u => !!(u && KITS[u.kind] && KITS[u.kind].coffins);
function fb2Look(u, t) {
  const m = u.mem || {}, G = m.under, W = m.waked;
  const giant = m.phase >= 2 ? 0 : G && t >= G.shed ? 1 - clamp((t - G.shed) / 0.25, 0, 1) : 1;
  const under = m.phase >= 2 ? 1 : G && t >= G.drop ? 1 : 0;
  const ember = m.phase >= 3 && !W ? 1 : W ? clamp((t - W.hand) / 1.0, 0, 1) * 0.6 + (t >= W.flare ? 0.4 : 0) : 0;
  const lit = m.phase >= 3 && !W ? 1 : W && t >= W.flare ? clamp((t - W.flare) / 0.5, 0, 1) : 0;
  return { giant, under, ember, lit, hot: m.phase >= 3 || (W && t >= W.flare) ? 1 : 0 };
}
function fb2Bearer(V) { return V.F && V.F.units.find(q => q.kind === 'bearer' && fb2Kit(q)); }
// the rest poses follow the phase: the giant's guard on the ice, the man's high guard under it
let fb2RestNow = 1;
function fb2Rest(n) {
  if (n === fb2RestNow) return;
  fb2RestNow = n;
  for (const k of ['idle', 'home', 'homeTurn']) Object.assign(FB_POSES[k], n === 1 ? FB2_REST1 : FB2_REST2);
}

// ---------------------------------------------------------------- the giant, and the ember (drawn on his body)
// (FB.more: with the rest of the body, before the flush; FB.after: on top, with the details)
FB.more = function ({ M, P, PH, J, p, spike }) {
  const gi = clamp(p.giant || 0, 0, 1);
  const { B, H, sword } = J;
  if (gi > 0.5) {
    // (redrawn after "he could look less stupid": no puffy masses; a thin crust over his own shape, broken into shards and
    // spines, so it reads as a man grown over with ice, not a snowman)
    const sh = (q, dir, l, r) => M.horn(P(q), dir, dir, l, r, 'ice', 2, 2.4);
    // the legs: a thin sheath, shards jutting forward off the knees and shins, icicles off the calves
    for (const L of [J.legs.N, J.legs.F]) {
      M.mass(P(L.knee), P(L.ank), 3.6, 4.2, 'ice', 1.1);
      M.mass(P(L.heel), P(L.toe), 2.6, 2.4, 'ice', 1.0);
      sh(fb3(L.knee.x + 2, L.knee.y, L.knee.d), { x: 0.8, y: 0, u: 0.6 }, 9, 2.2);
      sh(fb3(L.knee.x + 1, L.knee.y + 6, L.knee.d), { x: 0.9, y: 0, u: 0.2 }, 6, 1.6);
      for (let i = 0; i < 2; i++) spike(fb3(L.knee.x - 3, L.knee.y + 4 + i * 4, L.knee.d + 2), 3 + hash2(i, 7, 901) * 3, 0.9);
    }
    // a fringe of icicles off the belt instead of a skirt
    for (const [x, l, r] of [[-5, 9, 1.6], [-2, 13, 1.9], [1.5, 11, 1.8], [4.5, 14, 2], [7, 8, 1.4]]) sh(B(x, 1, 0), { x: x * 0.03, y: 0, u: -1 }, l, r);
    // the back grown into spines of glacier, swept back and up
    for (const [y, l, r] of [[-6, 10, 2.2], [-11, 16, 2.6], [-16, 20, 2.8], [-21, 14, 2.2]]) sh(B(-6, y, 0), { x: -0.75, y: 0, u: 0.7 }, l, r);
    // the forearms crusted, a spur off each elbow
    for (const A of [J.aN, J.aF]) { M.mass(P(A.k), P(A.e), 2.8, 2.8, 'ice', 1.2); sh(A.e, { x: -0.7, y: 0, u: -0.3 }, 7, 1.6); }
    // the helm: thin icicles swept back off it, like a crown blown flat by the wind
    for (const [x, y, l, r] of [[-4, -10, 16, 1.4], [-1, -11, 20, 1.5], [2, -11, 15, 1.3], [-6, -8, 11, 1.2], [5, -10, 9, 1.1]]) M.horn(PH(H(x, y, 0)), { x: -1, y: 0, u: 0.45 }, { x: -1, y: 0, u: 0.55 }, l, r, 'ice', 2, 2.6);
    // the sword grown over with ice: a longer, broader blade of it (p.bare: the scene that takes it away, js/scenes-b.js)
    if (!p.bare) {
      const { G, u } = sword, n = { x: -u.y, y: u.x }, d = G.d + 1.2;
      const at = (k, w) => fb3(G.x + u.x * k + n.x * w, G.y + u.y * k + n.y * w, d);
      const g0 = FB_HILT.guard, L = FB_BLADE + 14;
      M.poly([P(at(g0 + 2, 3.8)), P(at(g0 + L * 0.7, 3.6)), P(at(g0 + L, 0.6)), P(at(g0 + L * 0.86, -3.4)), P(at(g0 + 4, -3.6))], 'ice', { b: 0.12 });
      for (let i = 0; i < 5; i++) spike(at(g0 + 8 + i * 10, -3.4), 2 + hash2(i, 3, 902) * 3, 0.9);
    }
  }
  // Frost Crown: icicles grown out of both shoulders, longer as it spreads its arms; the ones thrown are gone
  const cr = clamp(p.crown || 0, 0, 1);
  if (cr > 0.05) {
    const left = p.crN == null ? 3 : p.crN;
    const rows = [[J.sN, 1, -0.6, 0], [J.sF, -1, 0.5, 1], [J.sN, 1, 0.2, 2]];
    rows.forEach(([s, sd, a, i]) => { if (i < 3 - left) return; M.horn(P(fb3(s.x - 1, s.y - 5, s.d + sd * 2)), { x: a * 0.6, y: 0, u: 1 }, { x: a, y: 0, u: 1 }, 10 + 26 * cr, 2 + 1.8 * cr, 'ice', 2, 2.8); });
  }
};
FB.after = function ({ M, P, J, p }) {
  // the ember in his chest: a gold coal under the breastplate's ridge, its light through the seams
  const e = clamp(p.ember || 0, 0, 1);
  if (e > 0.05) {
    const c = J.B(5.6, -12.4, 3.5), hot = FB.core.hot;
    for (const [dx, dy, k] of [[0, 0, 2], [1, 0, 2], [0, 1, 1], [-1, 0, 1], [0, -1, 1], [1, 1, 0], [-1, 1, 0]]) M.dot(P(fb3(c.x + dx * 0.9, c.y + dy * 0.9, c.d)), hot[e > 0.7 ? k : Math.max(0, k - 1)], 3);
    M.glow(P(c), 5 + 9 * e, 0.25 + 0.35 * e, '#ffb050');
  }
};

// ---------------------------------------------------------------- per move: where he is
const FB2_PLACE = {}, FB2_AFTER = {}, FB2_FX = {};
// piecewise through keys [[t, x, y, lift]], eased in and out on each leg
function fb2Path(K, t) {
  if (t <= K[0][0]) return { x: K[0][1], y: K[0][2], l: K[0][3] || 0, vx: 0 };
  for (let i = 0; i + 1 < K.length; i++) {
    const A = K[i], B = K[i + 1];
    if (t < B[0]) { const r = smooth((t - A[0]) / (B[0] - A[0])); return { x: lerp(A[1], B[1], r), y: lerp(A[2], B[2], r), l: lerp(A[3] || 0, B[3] || 0, r), vx: B[1] - A[1] }; }
  }
  const Z = K[K.length - 1]; return { x: Z[1], y: Z[2], l: Z[3] || 0, vx: 0 };
}
const fb2Set = (v, P) => { v.x = Math.round(P.x); v.y = Math.round(P.y); v.lift = (v.lift || 0) - Math.round(P.l); v.fb2Placed = true; };
// Silt Lunge
FB2_PLACE.fgLunge = function (V, a, t, v, p) {
  const L = a.fbLunge; if (!L) return;
  const back = a.blows[0].L + 1.1, home = a.blows[0].L + 2.2;
  // (2026-12-22: at the hit the front half of the sword is in him, and he goes on through him; he used to be past him a quarter of a second before it landed)
  const d = Math.sign(L.x0 - L.x1) || 1, x0 = L.x0 + d * 30, to = L.x1 + (L.x2 > L.x1 ? -150 : 150), on = L.hit + 0.42;
  fb2Set(v, fb2Path([[L.t0 - 0.75, L.x0, L.y0, 0], [L.t0, x0, L.y0, 0], [L.hit, to, L.y1, 14], [L.t2, L.x2, L.y1, 16], [back, L.x2, L.y1, 18], [home, L.x0, L.y0, 6]], t));
  // (the first leg is fast and flat: no easing in on the way to them)
  if (t > L.t0 && t < L.hit) { const r = (t - L.t0) / (L.hit - L.t0); v.x = Math.round(lerp(x0, to, r * r)); }          // (he draws back as he crouches, 2026-12-22)
  else if (t >= L.hit && t < L.t2) v.x = Math.round(lerp(to, L.x2, (k => k * (2 - k))(Math.min(1, (t - L.hit) / (on - L.hit)))));
};
// Dead Calm: gone into the still water, out beside them, gone again; back at his place at the end
FB2_PLACE.fgCalm = function (V, a, t, v, p) {
  const C = a.fbCalm; if (!C) return;
  const out = (i) => { const q = C.who[i], side = i ? -1 : 1; return { x: q.x + side * 30, y: q.y + 2 }; };
  let al = 1;
  if (t > C.gone) al = 1 - clamp((t - C.gone) / 0.3, 0, 1);
  for (let i = 0; i < 2; i++) {
    const L = C.at[i], s0 = L - 0.28, s1 = L + 0.4;
    if (t >= s0 - 0.05 && t < s1 + 0.25) {
      const P = out(i); v.x = P.x; v.y = P.y; v.fb2Placed = true;
      al = t < s0 ? 0 : t < s1 ? clamp((t - s0) / 0.08, 0, 1) : 1 - clamp((t - s1) / 0.2, 0, 1);
      if (i === 1) v.flip = true;
    }
  }
  if (t >= C.back) al = clamp((t - C.back) / 0.35, 0, 1);
  v.alpha = Math.round(al * 4) / 4;
};
// Anchor: up and over to above them, turned head down; down point first
FB2_PLACE.fgAnchor = function (V, a, t, v, p) {
  const A = a.fbAnchor; if (!A) return;
  const top = 112, land = 70, back = A.hit + 1.0, home = A.hit + 2.0;
  const K = [[A.rise, A.x0, A.y0, 0], [A.top, lerp(A.x0, A.x1, 0.7), A.y1, top + 10], [A.dive, A.x1 + 4, A.y1, top], [A.hit, A.x1 + 4, A.y1, land], [A.hit + 0.6, A.x1 + 4, A.y1, land + 6], [back, A.x1 + 30, A.y1, 30], [home, A.x0, A.y0, 6]];
  const P = fb2Path(K, t);
  // (the drop itself is a fall, faster all the way down)
  if (t >= A.dive && t < A.hit) { const r = (t - A.dive) / (A.hit - A.dive); P.l = lerp(top, land, r * r); P.x = A.x1 + 4; P.y = A.y1; }
  if (t > A.rise && t < home) fb2Set(v, P);
};
// Thaw's crossing: from his place across all of them, a cut through each as he passes
FB2_PLACE.fgThaw = function (V, a, t, v, p) {
  const T = a.fbThaw; if (!T || !T.xs.length) return;
  const K = [[T.cross0 - 0.35, T.home, a.actor.y, 0], [T.cross0, T.home - 20, a.actor.y, 8]];
  T.xs.forEach((q, i) => K.push([T.at[i], q.x + 4, q.y, 8]));
  const last = T.xs[T.xs.length - 1];
  K.push([T.end + 0.4, last.x - 70, last.y, 8], [T.end + 1.2, last.x - 76, last.y, 10], [T.end + 2.4, T.home, a.actor.y, 4]);
  if (t > T.cross0 - 0.35 && t < T.end + 2.4) fb2Set(v, fb2Path(K, t));
  if (t > T.end + 0.9 && t < T.end + 2.2) v.flip = true;
};
FB2_PLACE.fgLunge.swim = true;
// The Last Form: in flat and fast; in front of them, a vault over them to their far side, up above them, a dash through
// them, and one glide home (his back to them for the blast)
FB2_PLACE.fgForm = function (V, a, t, v, p) {
  const P = a.fbForm, B = a.blows; if (!P || B.length < 5) return;
  const tv = fb2Tv(V, a.target), L = B.map(b => b.L), x0 = P.x0, y0 = P.y0;
  // (v0.89.1, plan 43: if the one he is round falls, he swings over to the next in a third of a second; he was there at once)
  const N = P.on || (P.on = { u: a.target, x: tv.x, y: a.target.y, t: -9 });
  if (N.u !== a.target) { const k = smooth(clamp((t - N.t) / 0.34, 0, 1)); P.on = { u: a.target, t, x: 0, y: 0, fx: N.fx == null ? N.x : lerp(N.fx, N.x, k), fy: N.fy == null ? N.y : lerp(N.fy, N.y, k) }; }
  const M = P.on, mk = smooth(clamp((t - M.t) / 0.34, 0, 1)); M.x = tv.x; M.y = a.target.y;
  const tx = M.fx == null ? M.x : lerp(M.fx, M.x, mk), ty = M.fy == null ? M.y : lerp(M.fy, M.y, mk);
  const K = [[L[0] - 0.5, x0, y0, 0], [L[0] - 0.06, tx + 30, ty, 4], [L[0] + 0.2, tx + 33, ty, 4],
    [L[1] - 0.33, tx + 2, ty, 46], [L[1] - 0.08, tx - 32, ty, 6], [L[1] + 0.2, tx - 35, ty, 6],
    [L[2] - 0.3, tx - 8, ty, 50], [L[2], tx + 2, ty, 20], [L[2] + 0.12, tx + 4, ty, 16],
    [L[3] - 0.04, tx + 14, ty, 4], [L[3] + 0.15, tx + 52, ty, 4], [L[4] - 0.3, x0, y0, 2], [L[4] + 3, x0, y0, 0]];
  if (t < L[0] - 0.5 || t > L[4] + 2) return;
  const at = fb2Path(K, t);
  // (the dash in is flat out, not eased: like the lunge)
  if (t > L[0] - 0.5 && t < L[0] - 0.06) { const r = (t - (L[0] - 0.5)) / 0.44; at.x = lerp(x0, tx + 30, r * r * (2 - r)); }
  fb2Set(v, at);
  // facing: toward them from the right, then from their far side after the vault; the dash through goes right
  v.flip = (t > L[1] - 0.25 && t < L[2] - 0.32) || (t > L[3] - 0.08 && t < L[3] + 0.2);
};

// ---------------------------------------------------------------- the reflection (phase 1), under the floor
let fb2RefSt = { }, fb2RefKey = '';
function fb2ReflectionOf(V, u, v, t) {
  const a = V.F.act, mine = a && a.actor === u && a.id === 'fgMirror' ? a : null;
  if (mine) fb2Tgts(mine);
  // most of the time: the man inside, doing what the giant does
  let p = Object.assign({}, v.p || FB_POSES.idle), x = v.x, y = v.y;
  if (mine) {
    // Reflection Cut: it goes off on its own under the ice to the one it's after, and its point comes up under them
    const B = mine.blows, b = B.find(bb => t < bb.L + 0.5) || B[B.length - 1], tv = V.of(b.tgt) || b.tgt, i = B.indexOf(b);
    const from = i ? (V.of(B[i - 1].tgt) || B[i - 1].tgt).x + 10 : u.x, s0 = (i ? B[i - 1].L + 0.2 : mine.t0 + 0.6), s1 = b.L - 0.45;
    if (t >= s0) {
      const r = clamp((t - s0) / Math.max(0.1, s1 - s0), 0, 1);
      x = lerp(from, tv.x + 6, smooth(r)); y = lerp(i ? B[i - 1].tgt.y : u.y, b.tgt.y, smooth(r));
      // (v0.89.1, plan 43: eased from each to the next, not swapped; the thrust still reaches them as it lands)
      p = Object.assign({}, poseAt([{ t: b.L - 0.16, pose: 'rfCoil', in: 0.28, ease: 'out' }, { t: b.L, pose: 'rfThrust', in: 0.09, ease: 'in' }, { t: b.L + 0.42, pose: 'rfCoil', in: 0.28 }], FB_POSES, 'rfGlide', t));
    }
  }
  p.gs = 1; p.giant = 0; p.crown = 0; p.pl = 0; p.lit = 0; p.ember = 0; p.tilt = 0;
  return { p, x, y };
}
function fb2DrawReflection(q, V, t) {
  const u = fb2Bearer(V); if (!u) return;
  const v = V.of(u); if (!v || !v.p) return;
  const L = fb2Look(u, t);
  if (L.under || L.giant < 0.5) return;
  const R = fb2ReflectionOf(V, u, v, t);
  const key = Object.values(R.p).map(n => Math.round(n * 4)).join();
  if (key !== fb2RefKey) { fb2RefKey = key; ART.bearerFB.draw(R.p, fb2RefSt, { tint: { color: '#3a7ab8', a: 0.5 } }); }
  const st = fb2RefSt; if (!st.w) return;
  const M = q.getTransform(), K = 0.62, a0 = q.globalAlpha;
  q.save();
  q.globalAlpha = (u.down ? 0.3 : 0.6) * v.alpha;
  // the ice ripples it: each row of it moved a little, in whole pixels
  for (let r = 0; r < st.h; r++) {
    const yy = st.oy + r, dx = Math.round(Math.sin(r * 0.45 + t * 3.1) * (r > -st.oy * 0.5 ? 1.2 : 0.6));
    const sy = Math.round(R.y + 1 - (yy) * K);
    q.setTransform(1, 0, 0, 1, M.e, M.f);
    q.drawImage(st.c, 0, r, st.w, 1, Math.round(R.x + st.ox + dx), sy, st.w, 1);
  }
  q.restore(); q.globalAlpha = a0;
}

// ---------------------------------------------------------------- the floor: cracks spreading (The Mere Gives Way)
function fb2DrawCracks(q, V, t) {
  const a = V.F.act; if (!a || a.id !== 'fgGive' || !a.fbGive) return;
  const G = a.fbGive; if (t < G.crack || t > G.drop + 0.1) return;
  const k = clamp((t - G.crack) / (G.drop - 0.1 - G.crack), 0, 1), av = V.of(a.actor), x0 = av.x - 22, y0 = a.actor.y + 2;
  for (let i = 0; i < 14; i++) {
    const an = Math.PI * (0.55 + 0.9 * hash2(i, 1, 911)) * (i % 2 ? 1 : -1) + (i % 3 ? Math.PI : 0), len = (60 + 260 * hash2(i, 2, 911)) * easeOut(clamp(k * 1.4 - i * 0.03, 0, 1));
    let x = x0, y = y0, d = an;
    for (let s = 0; s < len; s += 3) {
      d += (hash2(i, s, 912) - 0.5) * 0.7;
      const nx = x + Math.cos(d) * 3, ny = y + Math.sin(d) * 3 * 0.32;
      fbLinePx(q, [x, y], [nx, ny], s < 8 ? '#ffffff' : hash2(i, s, 913) < 0.3 ? '#dcf2ff' : '#1a2d48', 999);
      if (hash2(i, s, 914) < 0.06 && s > 20) { const b = d + (hash2(i, s, 915) < 0.5 ? 0.9 : -0.9); fbLinePx(q, [nx, ny], [nx + Math.cos(b) * 10, ny + Math.sin(b) * 3], '#1a2d48', 999); }
      x = nx; y = ny;
    }
  }
  // the floor shivers white along the cracks just before it goes
  if (t > G.drop - 0.25) { q.globalAlpha = 0.25 * clamp((t - (G.drop - 0.25)) / 0.25, 0, 1); q.fillStyle = '#dcf2ff'; q.fillRect(-20, FIGHT_Y - 70, AW + 40, 120); q.globalAlpha = 1; }
}
{
  const dfl = Fx.drawFloor;
  Fx.drawFloor = function (q, t) {
    if (typeof View !== 'undefined' && View.F && fb2Bearer(View)) { fb2DrawReflection(q, View, t); fb2DrawCracks(q, View, t); }
    return dfl.call(this, q, t);
  };
}

// ---------------------------------------------------------------- the world under the ice
// Drawn in art pixels behind the fighters. ceil: where the ice ceiling's underside is; the floor of silt below.
const FB2_W = { ceil: 96, floor: FIGHT_Y - 74 };
const FB2_SEA = ['#2a7480', '#246a78', '#1f606e', '#1a5664', '#164c5a', '#134250', '#103846', '#0d2f3c', '#0b2733', '#09202b', '#071a24', '#06151e'];
const FB2_HOTSEA = ['#8a6a4a', '#7a6046', '#6a5644', '#5a5042', '#4a4a44', '#3a4446', '#2e3e44', '#24363e', '#1c2e36', '#16262e', '#122028', '#0e1a22'];
function fb2Sea(q, t, hot) {
  const X0 = -LPAD / APX, X1 = AW + LPAD / APX, Y0 = -LPAD / APX, Y1 = AH + LPAD / APX, C = FB2_W.ceil, fy = FB2_W.floor;
  const SEA = hot ? FB2_HOTSEA : FB2_SEA;
  // the water: bands of colour, lightest up under the ice
  for (let i = 0; i < 12; i++) { const y0 = Math.round(C + (fy + 10 - C) * i / 12), y1 = Math.round(C + (fy + 10 - C) * (i + 1) / 12); q.fillStyle = SEA[i]; q.fillRect(X0, i ? y0 : Y0, X1 - X0, y1 - (i ? y0 : Y0)); }
  q.fillStyle = SEA[11]; q.fillRect(X0, fy + 10, X1 - X0, Y1 - fy - 10);
  // far off: a ridge of dark rock along the bottom, and old pillars standing in the silt, half sunk
  q.fillStyle = hot ? '#2a2a2c' : '#0c2a34';
  for (let x = Math.floor(X0); x < X1; x += 2) { const h = 14 + 16 * (0.5 + 0.5 * Math.sin(x * 0.013 + 1)) + 8 * hash2(Math.floor(x / 8), 1, 929); q.fillRect(x, Math.round(fy - h), 2, Math.round(h) + 2); }
  for (const [px, ph, tilt] of [[110, 62, -3], [168, 40, 0], [560, 70, 4], [610, 34, -2]]) {
    for (let r = 0; r < ph; r++) { const x = Math.round(px + tilt * r / ph); q.fillStyle = hot ? '#3a3230' : '#0f3440'; q.fillRect(x - 6, fy - r, 12, 1); q.fillStyle = hot ? '#6a5040' : '#2a5a66'; q.fillRect(x - 6, fy - r, 2, 1); }
    q.fillStyle = hot ? '#3a3230' : '#0f3440'; q.fillRect(Math.round(px + tilt) - 8, fy - ph - 3, 16, 3);
  }
  // light down through the ice: slanting shafts, swaying
  q.save(); q.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 8; i++) {
    const x = 10 + i * 84 + Math.sin(t * 0.4 + i) * 12, w = 12 + 14 * hash2(i, 1, 921), al = 0.09 + 0.05 * Math.sin(t * 0.7 + i * 2);
    q.globalAlpha = Math.max(0.03, al); q.fillStyle = hot ? '#ffb060' : '#a8f0ff';
    q.beginPath(); q.moveTo(x, C); q.lineTo(x + w, C); q.lineTo(x + w + 60, fy + 50); q.lineTo(x + 44, fy + 50); q.closePath(); q.fill();
  }
  q.restore();
  // the ice ceiling: thick, its face streaked, lit along its jagged underside, great icicles hanging off it
  for (let x = Math.floor(X0); x < X1; x += 2) {
    const d = C + Math.round(4 * Math.sin(x * 0.05) + 6 * hash2(Math.floor(x / 6), 1, 922) + (hash2(Math.floor(x / 2), 2, 922) < 0.1 ? 5 : 0));
    q.fillStyle = hot ? '#d8b088' : '#6aa4c8'; q.fillRect(x, Y0, 2, d - Y0);
    if (hash2(Math.floor(x / 2), 5, 922) < 0.3) { q.fillStyle = hot ? '#f0d0a8' : '#9accea'; q.fillRect(x, Y0, 1, d - Y0 - 4); }
    q.fillStyle = hot ? '#fff0d0' : '#dcf6ff'; q.fillRect(x, d - 3, 2, 2);
    q.fillStyle = hot ? '#a07040' : '#2a5a82'; q.fillRect(x, d - 1, 2, 1);
  }
  for (let i = 0; i < 11; i++) {
    const x = 20 + i * 58 + hash2(i, 6, 922) * 30, L = 10 + 26 * hash2(i, 7, 922), w = 3 + 3 * hash2(i, 8, 922);
    for (let r = 0; r < L; r++) { const ww = Math.max(0, Math.round(w * (1 - r / L))); q.fillStyle = hot ? '#e8c898' : '#86c0e0'; q.fillRect(Math.round(x - ww), C + r, ww * 2 + 1, 1); q.fillStyle = hot ? '#fff6e0' : '#e8f8ff'; q.fillRect(Math.round(x - ww), C + r, 1, 1); }
  }
  // the giant's crust, frozen into the ceiling where it broke off him: his shape, upside down and empty, the helm's
  // crest of crystals pointing down at them
  {
    const cx = 452, top = C - 4, k = 1.5;
    const shell = [[-26, 0], [-32, 14], [-24, 30], [-30, 44], [-18, 58], [-10, 50], [-6, 66], [0, 78], [6, 66], [10, 52], [20, 62], [28, 44], [24, 28], [32, 12], [26, 0]];
    const S = pts => pts.map(([x, y]) => [cx + x * k, top + y * k]);
    fbPolyPx(q, S(shell), hot ? '#c8a070' : '#86b8e0', 999);
    fbPolyPx(q, S(shell.map(([x, y]) => [x * 0.62, y * 0.82])), hot ? '#5a3a24' : '#16304a', 999);
    for (let i = 0; i < shell.length - 1; i++) { const A = S([shell[i], shell[i + 1]]); fbLinePx(q, A[0], A[1], hot ? '#fff0d0' : '#e8f8ff', 999); }
    for (const [x, y, l] of [[-4, 74, 12], [0, 78, 18], [4, 74, 12], [-22, 56, 9], [20, 60, 9]]) { const A = S([[x, y], [x, y + l]]); fbLinePx(q, A[0], A[1], hot ? '#ffe8c0' : '#c8ecff', 999); fbLinePx(q, [A[0][0] + 1, A[0][1]], [A[1][0] + 1, A[1][1] - 3], hot ? '#a07040' : '#3a6a92', 999); }
  }
  // the bottom: silt in rows closing toward the far line, and the light off the ice moving over it
  for (let i = 0; i < 9; i++) { const y = Math.round(fy + (Y1 - fy) * (i / 8) ** 1.8); q.fillStyle = hot ? (i % 2 ? '#2e2a26' : '#36302a') : (i % 2 ? '#123a40' : '#153f46'); q.fillRect(X0, y, X1 - X0, Y1 - y); }
  q.fillStyle = hot ? '#8a6a4a' : '#3a7a7a'; q.fillRect(X0, fy, X1 - X0, 1);
  for (let i = 0; i < 160; i++) { const x = hash2(i, 1, 925) * AW, y = fy + 2 + (hash2(i, 2, 925) ** 1.6) * (Y1 - fy); q.fillStyle = hash2(i, 3, 925) < 0.5 ? (hot ? '#4a3a2e' : '#1e5258') : (hot ? '#6a5442' : '#3a6e6a'); q.fillRect(Math.round(x), Math.round(y), 1, 1); }
  q.save(); q.globalCompositeOperation = 'lighter'; q.globalAlpha = 0.22; q.fillStyle = hot ? '#ffc070' : '#8ae8f0';
  for (let y = fy + 3; y < Y1; y += 3) { const sp = 0.6 + (y - fy) / 120; for (let x = Math.floor(X0); x < X1; x += 2) { const v = Math.sin(x * 0.11 / sp + t * 1.3 + y * 0.3) + Math.sin(x * 0.07 / sp - t * 0.9 + y * 0.21); if (v > 1.45) q.fillRect(x, y, 2, 1); } }
  q.restore();
  // rocks on the bottom, dark, lit along their tops
  for (let i = 0; i < 8; i++) {
    const x = 30 + i * 84 + hash2(i, 5, 926) * 30, y = fy + 6 + hash2(i, 6, 926) * 18, w = 8 + hash2(i, 7, 926) * 14, h = 4 + hash2(i, 8, 926) * 6;
    q.fillStyle = hot ? '#1a1614' : '#061418'; q.fillRect(Math.round(x), Math.round(y - h), Math.round(w), Math.round(h));
    q.fillStyle = hot ? '#8a6a48' : '#3a8a8a'; q.fillRect(Math.round(x + 1), Math.round(y - h), Math.round(w - 2), 1);
  }
  // bubbles, rising and wobbling (a lot more, boiling, once the ember's awake); silt drifting
  const nb = hot ? 120 : 50;
  for (let i = 0; i < nb; i++) {
    const sp = (hot ? 55 : 18) + 30 * hash2(i, 1, 927), x0 = hash2(i, 2, 927) * AW, span = fy + 30 - C;
    const y = fy + 30 - ((t * sp + hash2(i, 3, 927) * span) % span), x = x0 + Math.sin(t * 2 + i) * 2, big = hash2(i, 4, 927) < 0.25;
    q.globalAlpha = big ? 0.9 : 0.6; q.fillStyle = hot ? '#fff0d0' : '#d8f8ff';
    if (big) { q.fillRect(Math.round(x), Math.round(y) - 1, 2, 1); q.fillRect(Math.round(x) - 1, Math.round(y), 1, 2); q.fillRect(Math.round(x) + 2, Math.round(y), 1, 2); q.fillRect(Math.round(x), Math.round(y) + 2, 2, 1); }
    else q.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  q.globalAlpha = 0.45;
  for (let i = 0; i < 60; i++) { const x = (hash2(i, 1, 928) * AW + t * (4 + 6 * hash2(i, 2, 928))) % AW, y = C + 20 + hash2(i, 3, 928) * (fy - C + 20) + Math.sin(t + i) * 3; q.fillStyle = hot ? '#c8a070' : '#7ababa'; q.fillRect(Math.round(x), Math.round(y), 1, 1); }
  q.globalAlpha = 1;
}
let fb2SnapCv = null, fb2SnapCg = null;
{
  const sb0 = View.drawSlowBack;
  View.drawSlowBack = function (g, t) {
    const u = fb2Bearer(this); if (!u) return sb0.call(this, g, t);
    const L = fb2Look(u, t), G = u.mem.under, v = this.of(u);
    // beaten: the light comes back down and the Mere with it
    const gone = fb2Gone(this, u, t);          // (plan 30: after its own fall)
    const dropping = G && t >= G.drop && t < G.under;
    if (!L.under && !(G && t < G.drop)) return sb0.call(this, g, t);
    const c = g.canvas;
    // (keep the Mere as it is drawn, while it's still there to fall away)
    if (G && t < G.drop + 0.02) {
      if (!fb2SnapCv) { fb2SnapCv = document.createElement('canvas'); fb2SnapCg = fb2SnapCv.getContext('2d'); }
      if (fb2SnapCv.width !== c.width || fb2SnapCv.height !== c.height) { fb2SnapCv.width = c.width; fb2SnapCv.height = c.height; }
      fb2SnapCg.setTransform(1, 0, 0, 1, 0, 0); fb2SnapCg.drawImage(c, 0, 0);
    }
    if (L.under && gone < 1) {
      g.save(); g.globalAlpha = 1 - gone;
      fb2Sea(g, t, L.hot);
      g.restore();
      if (dropping && fb2SnapCv) {
        // the Mere goes up and away as they all go down through it: the floor in broken slabs, the sky last
        const k = clamp((t - G.drop) / (G.under - G.drop), 0, 1), up = easeIn(k) * c.height;
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
        const n = 10, bw = Math.ceil(c.width / n);
        for (let i = 0; i < n; i++) {
          const d = hash2(i, 1, 931) * 0.25, kk = clamp((k - d) / (1 - d), 0, 1), yy = -easeIn(kk) * c.height * (1.1 + hash2(i, 2, 931) * 0.3);
          g.drawImage(fb2SnapCv, i * bw, 0, bw, c.height, i * bw, Math.round(yy), bw, c.height);
        }
        g.globalAlpha = 0.6 * (1 - clamp(k * 3, 0, 1)); g.fillStyle = '#e8f8ff'; g.fillRect(0, 0, c.width, c.height);
        g.restore();
        void up;
      }
    }
    sb0.call(this, g, t);
  };
  // the near things of the stage stay above the ice
  const df0 = Stage.drawFront;
  Stage.drawFront = function (g) {
    const V = View, u = typeof App !== 'undefined' && App.screen === 'fight' && V.F ? fb2Bearer(V) : null;
    if (u) { const t = V.F.t, L = fb2Look(u, t), v = V.of(u), gone = fb2Gone(V, u, V.F.t); if (L.under && gone < 0.5) return; }
    return df0.call(this, g);
  };
  // over everything under the ice: a cold tint and the light moving over them
  const im0 = View.drawImpact;
  View.drawImpact = function (g, t) {
    im0.call(this, g, t);
    const u = fb2Bearer(this); if (!u) return;
    const L = fb2Look(u, t), v = this.of(u), gone = fb2Gone(this, u, t);
    if (!L.under || gone >= 1) return;
    g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.16 * (1 - gone); g.fillStyle = L.hot ? '#e8b888' : '#7ac8d0';
    g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2); g.restore();
  };
}

// ---------------------------------------------------------------- its look each frame
{
  const st0 = ART.bearerFB.state;
  ART.bearerFB.state = function (v, p, t, a) {
    const u = v.u;
    if (!fb2Kit(u)) { fb2Rest(1); return st0.call(this, v, p, t, a); }
    const L = fb2Look(u, t);
    fb2Rest(L.giant > 0.5 ? 1 : 2);
    v.fb2Placed = false;
    const mine = a && a.actor === u && FB2_MOVE_IDS.has(a.id) ? a : null;
    if (mine) fb2Tgts(mine);
    if (mine && FB2_PLACE[a.id]) FB2_PLACE[a.id](View, mine, t, v, p);
    st0.call(this, v, p, t, a);
    p.gs = lerp(1, FB2.gs, L.giant); p.giant = L.giant; p.pl = L.giant > 0.5 ? 3 : 0;
    p.ember = Math.max(p.ember || 0, L.ember);
    if (L.lit > 0 && !u.down) { p.lit = Math.round(L.lit * 10) / 10; p.ft = Math.floor(t * 12); Fx.kind('fbBlade', { v, t0: t, life: 1 / 30 }); }
    // (plan 30) its own fall: the blade burns a moment more, the ember goes out as the fall says
    v.fbFallLit = !!(u.down && p.flLit > 0);
    if (v.fbFallLit) { p.lit = 1; p.ft = Math.floor(t * 12); Fx.kind('fbBlade', { v, t0: t, life: 1 / 30 }); }
    if (u.down && p.flEmber != null) p.ember = p.flEmber;
    // under the water he never quite settles: a slow rise and fall
    if (L.under && !u.down) p.up = (p.up || 0) + 1.5 * Math.sin(t * 1.4);
    // (2026-12-07, the user: "make the swimming look less stupid") swimming flat, he swims: the legs kick in turn, the
    // body rolls with the stroke and the head with it, instead of being carried along like a plank
    if (L.under && !u.down && Math.abs(p.tilt || 0) > 35) {
      const k = clamp((Math.abs(p.tilt) - 35) / 25, 0, 1), w = t * 11;
      p.fN = (p.fN || 0) + k * 4 * Math.sin(w); p.fF = (p.fF || 0) + k * 4 * Math.sin(w + Math.PI);
      p.lN = (p.lN || 0) + k * (2 + 2 * Math.sin(w + 1.2)); p.lF = (p.lF || 0) + k * (2 + 2 * Math.sin(w + 1.2 + Math.PI));
      p.lean = (p.lean || 0) + k * 4 * Math.sin(w * 0.5); p.head = (p.head || 0) + k * 3 * Math.sin(w * 0.5 + 0.8); p.tw = (p.tw || 0) + k * 5 * Math.sin(w * 0.5 + 0.4);
    }
    // Frost Crown: how many icicles are still on him
    if (mine && a.id === 'fgCrown') p.crN = 3 - a.blows.filter(b => t >= b.L - 0.02 && b.def.fbIcicle != null).length;
    // Reflection Cut: the giant's chop comes when the plan says (the feint), whatever the blows are doing
    if (mine && a.id === 'fgMirror' && a.fbFeint != null) fb2Feint(a, t, p);
    if (mine && FB2_AFTER[a.id]) FB2_AFTER[a.id](View, mine, t, v, p);
  };
  // its light: the ember, and the cold under the ice
  const gl0 = ART.bearerFB.glowOf;
  ART.bearerFB.glowOf = function (v, t, out) {
    if (gl0) gl0.call(this, v, t, out);
    if (!fb2Kit(v.u)) return;
    const Lk = fb2Look(v.u, t);
    if (Lk.under) { out.push({ x: AW / 2 - 60, y: FIGHT_Y - 120, r: 420, col: Lk.hot ? [255, 200, 140] : [140, 230, 245], a: Lk.hot ? 0.16 : 0.32 }); if (!Lk.hot) out.push({ x: v.x, y: v.y - 40, r: 90, col: [150, 230, 250], a: 0.2 }); }
    if (v.u.down && !(v.p && v.p.flEmber > 0)) return;          // (plan 30: its ember lights the water until it goes out)
    const e = v.p ? v.p.ember || 0 : 0;
    if (e > 0.05) out.push({ x: v.x - 5, y: v.y + (v.lift || 0) - 40, r: 24 + 36 * e, col: [255, 170, 80], a: 0.1 + 0.16 * e });
  };
}
function fb2Mix(p, P, w) { for (const k in P) if (typeof P[k] === 'number') p[k] = lerp(p[k] == null ? 0 : p[k], P[k], w); }
function fb2Feint(a, t, p) {
  const f = a.fbFeint, last = a.blows[a.blows.length - 1].L;
  // (v0.89.1, plan 43) played as keys of its own from the moment the sword is up: it used to change from the wind-up to the
  // chop within one frame, and to drop and lift again when the one below struck first. He strains under the raised sword,
  // coils, chops (f, as before), is jolted back off the ice, and then the sword is stuck: he sinks back and wrenches at
  // it, again and again, while the one below moves
  const s0 = a.t0 + 1.5, end = last + 0.3; if (t < s0 || t > last + 1.0) return;
  if (!a.fbFeintK) {
    const K = a.fbFeintK = [], add = (k, pose, dur, ease) => K.push({ t: k, pose, in: dur, ease });
    for (let k = s0 + 0.36, n = 0; k < f - 0.4; k += 0.36) add(k, n++ % 2 ? 'mrHigh' : 'mrStrain', 0.36);
    add(f - 0.14, 'clCoil', 0.24, 'out'); add(f, 'mrChop', 0.12, 'in'); add(f + 0.12, 'mrJolt', 0.12, 'out'); add(f + 0.34, 'mrChopF', 0.22);
    for (let k = f + 0.36, n = 0; k + 0.36 < end; k += 0.62, n++) { add(k + 0.32, n ? 'mrTug2' : 'mrTug', 0.32); add(k + 0.58, 'mrChopF', 0.22, 'in'); }
  }
  const q = poseAt(a.fbFeintK, FB_POSES, 'mrHigh', t);
  fb2Mix(p, q, t > end ? 1 - smooth((t - end) / 0.7) : 1);
}

// ---------------------------------------------------------------- effects
const FB2_ICE = ['#ffffff', '#dcf2ff', '#86b8e0', '#3a5e84'], FB2_STEAM = ['#ffffff', '#e8e4dc', '#b8b0a8'], FB2_FIRE = ['#fff0b0', '#ffa03a', '#c8401a'];
const FB2_WATER = ['#e0fbff', '#7ad8f0', '#2a8aa8'];
// an icicle in flight, point first
FX_KINDS.fb2Icicle = function (q, e, u, dt, t) {
  const r = clamp(dt / e.life, 0, 1), x = lerp(e.x0, e.x1, r), y = lerp(e.y0, e.y1, r) - Math.sin(r * Math.PI) * e.arc;
  const ang = Math.atan2(e.y1 - e.y0 - Math.cos(r * Math.PI) * e.arc * Math.PI, e.x1 - e.x0), L = e.L || 28, c = Math.cos(ang), s = Math.sin(ang);
  for (let i = 0; i < L; i++) { const w = Math.max(0, Math.round((i / L) * (e.w || 4))); for (let j = -w; j <= w; j++) fxPx(q, Math.round(x - c * i - s * j), Math.round(y - s * i + c * j), i < 3 ? FB2_ICE[0] : j === -w ? FB2_ICE[1] : j === w ? FB2_ICE[3] : FB2_ICE[2]); }
  // the cold trail behind it
  for (let i = 0; i < 10; i++) for (const o of [-1, 1]) fxPx(q, Math.round(x - c * (L + 3 + i * 3) - s * o * (i % 2)), Math.round(y - s * (L + 3 + i * 3) + c * o * (i % 2)), FB2_ICE[i < 4 ? 1 : 2]);
};
// the ice heaving up along the floor from x0 to x1 over dur: blades of ice, each up fast, held, and sinking back
FX_KINDS.fb2Heave = function (q, e, u, dt) {
  const span = e.x1 - e.x0, L = Math.abs(span), dir = Math.sign(span) || 1;
  for (let x = 4, i = 0; x < L; i++) {
    const w = 5 + Math.floor(hash2(i, e.seed, 1) * 6), gap = Math.floor(hash2(i, e.seed, 2) * 5), k = x / L, age = dt - k * e.dur;
    const cx = Math.round(e.x0 + dir * (x + w / 2)), y0 = Math.round(e.y + (hash2(i, e.seed, 5) - 0.5) * 6);
    x += w + gap;
    if (age < 0) continue;
    const H = (10 + 16 * hash2(i, e.seed, 4)) * (e.big || 1), up = age < 0.05 ? easeOut(age / 0.05) : age < 0.25 ? 1 : 1 - smooth((age - 0.25) / 0.3), h = Math.round(H * up);
    if (h <= 0) continue;
    const lean = dir * (2 + hash2(i, e.seed, 6) * 4);
    for (let r = 0; r < h; r++) {
      const f = r / Math.max(1, h), ww = Math.max(1, Math.round(w * (1 - f) * 0.9)), mx = cx + lean * f, x0 = Math.round(mx - ww / 2), y = y0 - r;
      for (let c = 0; c < ww; c++) fxPx(q, x0 + c, y, r === h - 1 ? FB2_ICE[0] : c === 0 ? FB2_ICE[1] : c === ww - 1 ? FB2_ICE[3] : FB2_ICE[2]);
    }
    if (age < 0.1) for (let j = 0; j < 3; j++) fxPx(q, cx + Math.round((hash2(i, j, 7) - 0.5) * 14 * age * 10), y0 - h - Math.round(age * 80 * hash2(i, j, 8)), FB2_ICE[0]);
  }
};
// the reflection's blade come up through the ice under them: a spike of ice out of the floor, shattering
FX_KINDS.fb2Spike = function (q, e, u, dt) {
  // First a tooth of ice breaks the surface, then the full spike drives up.
  const rise = e.rise || 0.06, k = clamp(dt / rise, 0, 1);
  const grow = e.rise ? (k < 0.7 ? k * 0.2 : 0.14 + 0.86 * easeOut((k - 0.7) / 0.3)) : easeOut(k);
  const H = Math.round(e.h * grow), brk = dt > rise + 0.24;
  if (!brk) for (let r = 0; r < H; r++) {
    const w = Math.max(1, Math.round(4 * (1 - r / e.h))), y = e.y - r;
    for (let c = -w; c <= w; c++) fxPx(q, e.x + c + Math.round(r * 0.15), y, r === H - 1 ? FB2_ICE[0] : c === -w ? FB2_ICE[1] : c === w ? FB2_ICE[3] : FB2_ICE[2]);
  } else {
    const a = dt - rise - 0.24;
    for (let i = 0; i < 10; i++) { const vx = (hash2(i, 1, e.seed) - 0.5) * 80, vy = -40 - 60 * hash2(i, 2, e.seed), x = e.x + vx * a, y = e.y - e.h * hash2(i, 3, e.seed) + vy * a + 260 * a * a; if (y < e.y) fxPx(q, Math.round(x), Math.round(y), FB2_ICE[i % 3]); }
  }
};
// the white breath along the floor: a stream of frost from his visor to them, curling. One body: a dark-blue
// underside, pale puffs over it and a bright head, drawn over the floor light so it reads on the lit stones
FX_KINDS.fb2Breath = function (q, e, u, dt, t) {
  // (v0.89.1, plan 43: it was a line of loose dots.) A rolling river of cold from his visor, opening round them
  const L = Math.hypot(e.x1 - e.x0, e.y1 - e.y0), off = smooth(clamp((dt - e.life + 0.4) / 0.4, 0, 1));
  efRiver(q, e, e.x0, e.y0, e.x1, e.y1, (L + 12) * smooth(clamp(dt / e.reach, 0, 1)), 2.5, 15, t, [FB2_ICE[0], FB2_ICE[1], FB2_ICE[2], FB2_ICE[3]], e.seed, off);
};
// a great slab of the ice ceiling coming down on one of them
FX_KINDS.fb2Fall = function (q, e, u, dt) {
  if (dt < e.hit - e.t0) { const r = dt / (e.hit - e.t0), y = lerp(e.y0, e.y1, r * r); fbBlock(q, FB_SLAB, e.x, Math.round(y), e.ang + r * 0.4, e.k, 999); return; }
  const a = dt - (e.hit - e.t0);
  for (let i = 0; i < 5; i++) {
    const h = j => hash2(i, j, e.seed), vx = (h(1) - 0.5) * 70, vy = -(40 + 50 * h(2)), fy = e.y1 + 26 + Math.round(h(3) * 6);
    let x = e.x + vx * a, y = e.y1 + vy * a + 300 * a * a; if (y > fy) { y = fy; }
    if (a > 0.9 && (i + Math.floor(a * 12)) % 2) continue;
    fbBlock(q, FB_CHUNK, Math.round(x), Math.round(y), i + a * (y >= fy ? 0 : 6), 1 + h(4) * 0.6, 999);
  }
};
// ice breaking on someone: long splinters thrown up and over
FX_KINDS.fb2Smash = (q, e, u, dt) => efJets(q, e.x, e.y, dt, ['#1c4a78', '#6cc0ee', '#f4fcff'], e.seed, { n: e.n, v: e.v, g: e.g, wide: 0.95, w: e.w, r0: 8, fall: 4 });
// a burst of steam: one body, rising and spreading
FX_KINDS.fb2Steam = function (q, e, u, dt) {
  // (v0.89.1, plan 43: it was a cloud of loose squares.) e.n sets its size, e.spread how far it throws out sideways
  const n = e.n || 60, all = (e.spread || 0) > 4, w = Math.min(76, 9 + n * 0.3) * (all ? 1.3 : 1), h = Math.min(62, 14 + n * 0.34);
  efSmoke(q, e, e.x, e.y + 14, w, h, u, dt, e.hot ? ['#fff4dc', '#f0c08a', '#b08468', '#6a5450'] : ['#ffffff', '#dcecf2', '#a4bccc', '#64809a'], e.seed, { n: all ? 12 : 6, low: all });
};
// a wall of steam standing up off the floor (Steam Cut): he goes into it
FX_KINDS.fb2Wall = function (q, e, u, dt) {
  // (v0.89.1, plan 43: one standing body of steam, rolling as it climbs; it was loose squares)
  const k = dt < 0.5 ? dt / 0.5 * 0.4 : u > 0.75 ? 0.4 + (u - 0.75) / 0.25 * 0.6 : 0.4;
  efSmoke(q, e, e.x, e.y, 25, 66, k, dt, ['#ffffff', '#e4e2de', '#b4b0b0', '#7c7c88'], e.seed, { n: 6 });
};
// a long splinter of ice lit gold: point at (x, y), the rest of it back along `an` (radians); one face in the light, one in its own shade, a bright
// ridge between them. far: further off, dimmer
function fb2Splint(q, x, y, an, L, w, far) {
  const c = Math.cos(an), s = Math.sin(an), C = far ? ['#c89048', '#8a5a2c', '#5a3820'] : ['#fff4d0', '#ffc860', '#b0601c'];
  for (let i = 0; i < L; i++) { const h = Math.min(i * 0.42, (L - i) * 0.7, w / 2); for (let j = -Math.ceil(h); j <= Math.ceil(h); j++) { if (Math.abs(j) > h + 0.4) continue; fxPx(q, Math.round(x - c * i - s * j), Math.round(y - s * i + c * j), i < 3 && !far ? '#ffffff' : j === 0 ? C[0] : j < 0 ? C[1] : C[2]); } }
}
// a shard of the ceiling lit gold, falling (Thaw): it glints a moment before it lands
FX_KINDS.fb2Gold = function (q, e, u, dt) {
  // (2026-12-10) aimed at whoever its blow strikes now: if the one it fell toward went down first, it turns to the next
  if (e.b && e.b.tgt && dt <= e.hit - e.t0 + 0.02) { const tv = fb2Tv(View, e.b.tgt); e.x1 = tv.x + (e.jx || 0); e.y1 = tv.y - 26; }
  const fall = e.hit - e.t0;
  if (dt < fall) {
    const r = dt / fall, x = lerp(e.x0, e.x1, r), y = lerp(e.y0, e.y1, r * r), L = 38;
    const ang = Math.atan2(e.y1 - e.y0, e.x1 - e.x0), c = Math.cos(ang), s = Math.sin(ang);
    // the streak it leaves in the water, then the shard itself: a long gold-lit blade of ice, point first
    for (let i = 0; i < 26; i++) if (i % 3 !== 2) fxPx(q, Math.round(x - c * (L + i * 2)), Math.round(y - s * (L + i * 2)), i < 10 ? '#ffc060' : '#c08040');
    fb2Splint(q, x, y, ang, L, 6, 0);
    // the glint, 0.3 s before it lands
    if (dt > fall - 0.32 && dt < fall - 0.2) { for (let k = -8; k <= 8; k++) { fxPx(q, Math.round(x) + k, Math.round(y), '#ffffff'); fxPx(q, Math.round(x), Math.round(y) + k, '#ffffff'); } }
    return;
  }
  const a = dt - fall;
  // (it breaks on them: its own pieces, turning over as they go)
  if (a < 0.6) for (let i = 0; i < 13; i++) { const z = j => hash2(i, j, e.seed), vx = (z(1) - 0.5) * 210, vy = -40 - 130 * z(2), x = e.x1 + vx * a, y = e.y1 + vy * a + 420 * a * a, l = (5 + 9 * z(3)) * (1 - a / 0.6); if (l > 2) fb2Splint(q, x, y, z(4) * 6 + a * (z(5) - 0.5) * 24, l, 2.4, i % 3 ? 0 : 1); }
};
// the ceiling breaking: a gold crack runs along it, then shards all over the screen fall slowly, lit from below (only the
// aimed ones, fb2Gold, hit anyone)
FX_KINDS.fb2Rain = function (q, e, u, dt) {
  const C = FB2_W.ceil;
  if (dt < 0.5) { const k = dt / 0.5; for (let x = 0; x < AW * k; x += 2) { const y = C + 2 + Math.round(3 * Math.sin(x * 0.09) + 2 * hash2(x >> 3, 1, 961)); fxPx(q, x, y, '#ffffff'); fxPx(q, x + 1, y, '#ffd080'); if (hash2(x >> 2, 2, 961) < 0.15) for (let j = 1; j < 6; j++) fxPx(q, x + (j & 1), y - j, '#ffc060'); } }
  for (let i = 0; i < 140; i++) {
    const h = j => hash2(i, j, e.seed), st = 0.3 + h(1) * 2.2, a = dt - st; if (a < 0) continue;
    const x = h(2) * AW + Math.sin(a * 2 + i) * 4, y = C + 4 + a * (40 + 70 * h(3)) + a * a * 20; if (y > FIGHT_Y + 40) continue;
    const big = h(4) < 0.3, L = big ? 7 : 3, far = h(5) < 0.5;
    for (let k = 0; k < L; k++) fxPx(q, Math.round(x + k * 0.3), Math.round(y - k), k === 0 ? '#ffffff' : far ? '#a07040' : '#ffc860');
    if (((a * 6 + i) % 3) < 0.25) fxPx(q, Math.round(x) - 1, Math.round(y), '#ffffff');
  }
};
// (2026-12-23: "a thousand shards" was nine drops and some dust) and the big pieces of it, all over the road behind the party and in front of them, coming
// down the whole time: each breaks where it lands
FX_KINDS.fb2Slabs = function (q, e, u, dt) {
  for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, e.seed), st = 0.15 + (i + h(1)) / e.n * (e.life - 1.3), a = dt - st; if (a < 0) continue;
    const fy = 236 + 108 * h(2), x = h(3) * AW, far = fy < 262, L = far ? 13 + 7 * h(4) : 20 + 20 * h(4), T = 0.62 + 0.2 * h(5), an = Math.PI / 2 + (h(6) - 0.5) * 0.36, w = L * 0.19;
    if (a < T) { const y = lerp(FB2_W.ceil - 10, fy, Math.pow(a / T, 1.7)); for (let k = 0; k < L; k += 3) fxPx(q, Math.round(x - Math.cos(an) * (L + k)), Math.round(y - Math.sin(an) * (L + k)), far ? '#7a5030' : '#c08040'); fb2Splint(q, x, y, an, L, w, far ? 1 : 0); continue; }
    const b = a - T; if (b > 0.55) continue; if (b < 0.08) { q.fillStyle = far ? '#c89048' : '#fff4d0'; q.fillRect(Math.round(x) - 7, Math.round(fy), 15, 1); q.fillRect(Math.round(x) - 3, Math.round(fy) - 1, 7, 1); }
    for (let k = 0; k < (far ? 4 : 7); k++) { const z = j => hash2(i * 9 + k, j, e.seed + 3), X = x + (z(1) - 0.5) * 150 * b, Y = Math.min(fy, fy - (50 + 80 * z(2)) * b + 380 * b * b), l = (4 + 6 * z(3)) * (1 - b / 0.55); if (l > 1.6) fb2Splint(q, X, Y, z(4) * 6 + b * (z(5) - 0.5) * 22, l, 2, far ? 1 : 0); }
  }
}; FX_FLOOR.add('fb2Slabs');
// a ring of water closing on someone: the cue under the ice (it reaches them as the blow lands)
const fb2Ring = (x, y, L, lead = 0.9) => {
  for (const [d, r0] of [[0, 70], [0.12, 54]]) Fx.ring({ x, y, t0: L - lead + d, r0, r1: 4, ry: 0.32, life: lead - d, tones: FB2_WATER });
};
// the shards of the giant's crust thrown up into the ceiling as it breaks off him
FX_KINDS.fb2Shed = function (q, e, u, dt) {
  for (let i = 0; i < 16; i++) {
    const h = j => hash2(i, j, e.seed), vx = (h(1) - 0.5) * 120, vy = -(140 + 120 * h(2)), x = e.x + (h(3) - 0.5) * 40 + vx * dt, y = e.y - h(4) * 70 + vy * dt;
    if (y < FB2_W.ceil + 4) continue;
    fbBlock(q, FB_CHUNK, Math.round(x), Math.round(y), i + dt * 5 * (i % 2 ? 1 : -1), 1.2 + h(5) * 1.2, 999);
  }
};
// (the breath is drawn over the floor light, not under it: it vanished on the lit stones)

// the per-move effects, each set off once at its moment (due)
const fb2Tv = (V, u) => V.of(u) || u;
// (a move with one target leaves its blows' tgt unset: they're all for a.target)
const fb2Tgts = a => { for (const b of a.blows) if (!b.tgt) b.tgt = a.target; };
const fb2Hit = (V, b, o = {}) => {
  const tv = fb2Tv(V, b.tgt), cx = tv.x, cy = tv.y - 24;
  Fx.sparks({ x: cx, y: cy, dx: -1, dy: -0.4, n: o.n || 12, speed: 150, t0: b.L, tones: o.tones || [FB2_ICE[0], FB2_ICE[1], FB2_ICE[2]] });
  Fx.kind('fbChips', { x: cx, y: cy, dir: -1, n: o.chips || 10, floorY: tv.y + 2, seed: (b.i || 0) * 13 + 5, t0: b.L, life: 1.2 });
  if (o.light !== false) View.lights.push({ x: cx, y: cy, r: o.r || 50, col: o.col || [150, 205, 255], a: 0.15, t0: b.L, life: 0.25 });
};
// the giant's shadow running out across the floor toward where he'll land (the cue, as he tips)
FX_KINDS.fb2Shadow = function (q, e, u) {
  const k = smooth(Math.min(1, u * 1.15)), x1 = lerp(e.x0, e.x1, k), w = Math.abs(x1 - e.x0) + 20, cx = (x1 + e.x0) / 2;
  q.save(); q.globalAlpha = 0.35 * Math.min(1, u * 3) * (u > 0.9 ? (1 - u) * 10 : 1); q.fillStyle = '#061420';
  for (let j = -6; j <= 6; j++) { const ww = Math.round(w / 2 * Math.sqrt(1 - (j / 6.5) ** 2)); q.fillRect(Math.round(cx - ww), e.y + j, ww * 2, 1); }
  q.restore();
};
FX_FLOOR.add('fb2Shadow');
// a crown of ice spires bursting up round where he lands, then breaking off and falling
FX_KINDS.fb2Spires = function (q, e, u, dt) {
  for (let i = 0; i < 11; i++) {
    const h = j => hash2(i, j, e.seed), an = (i / 11) * Math.PI * 2 + h(1) * 0.4, R = 18 + 22 * h(2), x = e.x + Math.cos(an) * R, y = e.y + Math.sin(an) * R * 0.3;
    const L = (22 + 36 * h(3)) * (1 - Math.abs(Math.cos(an)) * 0.3), grow = Math.min(1, dt / 0.08), lean = Math.cos(an) * 0.45;
    if (dt < 0.55) {
      const H = L * grow;
      for (let r = 0; r < H; r++) { const w = Math.max(0, Math.round((1 - r / L) * (3 + 2 * h(4)))); for (let c = -w; c <= w; c++) fxPx(q, Math.round(x + c + lean * r), Math.round(y - r), r > H - 3 ? FB2_ICE[0] : c === -w ? FB2_ICE[1] : c === w ? FB2_ICE[3] : FB2_ICE[2]); }
    } else {
      const a = dt - 0.55;
      for (let k = 0; k < 4; k++) { const vx = (h(5 + k) - 0.5) * 70 + lean * 40, vy = -40 - 50 * h(9 + k), px = x + lean * L * k / 4 + vx * a, py = y - L * k / 4 + vy * a + 300 * a * a; if (py < e.y + 4) { fxPx(q, Math.round(px), Math.round(py), FB2_ICE[k % 3]); fxPx(q, Math.round(px) + 1, Math.round(py), FB2_ICE[1]); } }
    }
  }
};
// the cold arc the ice sword's tip leaves through the air as he falls into the swing (follows the drawn tip)
// (v0.89.1, plan 43) Now every swing has it, worked out from his own sword as he swings: the long edge of the blade leaves a
// crescent of cold (or of fire, once the ember wakes), white along the outside, thinning behind it. a: the action;
// t0..t1: the part of the swing it follows
function fb2BladeAt(v, p, f) {
  const P = Object.assign({}, p, { gs: (v.p && v.p.gs) || 1 }), s = fbJoints(P).sword, S = FB.S * P.gs, tl = (P.tilt || 0) * D2R, x = lerp(s.guard.x, s.tip.x, f), y = lerp(s.guard.y, s.tip.y, f);
  return { x: -(x * Math.cos(tl) - y * Math.sin(tl)) * S, y: (x * Math.sin(tl) + y * Math.cos(tl)) * S };
}
FX_KINDS.fb2Arc = function (q, e, u, dt, t) {
  const v = View.of(e.act.actor), K = actionKeys(e.act); if (!v || !v.p || (v.alpha != null && v.alpha < 0.3 && t < e.t1)) return;
  const at = View.dispTime ? View.dispTime(e.act, t) : t, out = clamp((t - e.t1) / Math.max(0.01, e.t0 + e.life - e.t1), 0, 1), from = lerp(e.t0, e.t1, out * 0.94), to = Math.max(from, Math.min(at, e.t1));
  // (where it is really drawn, against where its keys put it: the weight of the swing carries it a little behind)
  const B = v.st && v.st.fbBlade, now = fb2BladeAt(v, poseAt(K, FB_POSES, 'idle', at), 1), mir = B && Math.abs(B.b.x + now.x) < Math.abs(B.b.x - now.x) ? -1 : 1;
  if (t < e.t1 || !e.o) e.o = { x: v.x, y: v.y - (v.lift || 0) * 0, dx: B ? clamp(B.b.x - now.x * mir, -24, 24) : 0, dy: B ? clamp(B.b.y - now.y, -24, 24) : 0 };
  const o = e.o, T = e.hot ? ['#8a2410', '#f0702a', '#ffc860', '#fff6d8'] : ['#2c5c8c', '#6ab4e0', '#c4ecff', '#ffffff'];
  // (one broad blade, one broad crescent: the sheet of air between its point and its middle, torn on the inside)
  const O = [], I = [];
  for (let i = 0; i <= 64; i++) { const p = poseAt(K, FB_POSES, 'idle', lerp(from, to, i / 64)), off = { x: o.x + o.dx * i / 64, y: o.y + o.dy * i / 64 }; for (const [l, f] of [[O, 1], [I, 0.5]]) { const P = fb2BladeAt(v, p, f); l.push({ x: off.x + P.x * mir, y: off.y + P.y }); } }
  if (O.some(P => Math.hypot(O[0].x - P.x, O[0].y - P.y) > 8)) efBlade(q, O, I, T, 51, { out, w: 0.85 });
};
// A cut where it landed: a fat crescent of cold water (or of fire), hanging there for e.life, wearing thin from both ends
FX_KINDS.fb2Slash = function (q, e, u, dt) {
  const op = clamp(dt / 0.06, 0, 1), pts = [], thin = u < 0.5 ? 1 : 1 - smooth((u - 0.5) / 0.5) * 0.85, T = e.hot ? ['#a83214', '#f0702a', '#ffd070', '#ffffff'] : ['#2a6a98', '#62bce4', '#cdf2ff', '#ffffff'];
  for (let i = 0; i <= 16; i++) { const a = lerp(e.a0, e.a1, op * i / 16) * D2R; pts.push({ x: e.x + Math.cos(a) * e.r * -(e.dir || -1), y: e.y - Math.sin(a) * e.r * 0.92 }); }
  efStreak(q, pts, k => (e.w || 6) * 0.95 * thin * Math.pow(Math.sin(clamp(k, 0.02, 0.98) * Math.PI), 1.2) * (1 + 0.15 * Math.sin(dt * 18 + k * 9)), T);
};
// The black water under the ice thrown up through the hole his reflection's sword comes out of
FX_KINDS.fb2Splash = function (q, e, u, dt) { efSplash(q, e, e.x, e.y, dt, ['#1e4a70', '#4a9cc8', '#b4e8ff', '#ffffff'], e.seed, { r: 20, h: 34, n: 22 }); };
// Torn water streaming back off him while he flies through it: from (x0, y0), where he kicked off, to where he is
FX_KINDS.fb2Wake = function (q, e, u, dt, t) {
  const v = View.of(e.u); if (!v) return;
  if (t < e.t1 || !e.p) e.p = { x: v.x, y: v.y - 22 - (v.lift ? -v.lift : 0) };
  const x1 = e.p.x, y1 = e.p.y, L = Math.hypot(x1 - e.x0, y1 - e.y0); if (L < 12) return;
  const ux = (x1 - e.x0) / L, uy = (y1 - e.y0) / L, gone = smooth(clamp((t - e.t1) / (e.t0 + e.life - e.t1), 0, 1));
  for (let i = 0; i < 7; i++) {
    const h = j => hash2(i, j, e.seed), o = ((i + 0.5) / 7 * 2 - 1) * 22, a = Math.max(L * (0.15 + 0.4 * h(1)), L * gone), b = L * (0.75 + 0.2 * h(2)), pts = [];
    if (b - a < 6) continue;
    for (let k = 0; k <= 8; k++) { const d = lerp(a, b, k / 8), w = o + Math.sin(d * 0.06 + i * 2 - dt * 10) * 2.5; pts.push({ x: e.x0 + ux * d - uy * w, y: e.y0 + uy * d + ux * w }); }
    efStreak(q, pts, k => (1.4 + 1.6 * h(3)) * Math.sin(clamp(Math.pow(k, 1.6), 0.02, 0.97) * Math.PI) * (1 - gone), ['#2a6a98', '#7ad8f0', '#f0fdff']);
  }
};
// A low roll of steam along the floor from him to one of them, there as it lands
FX_KINDS.fb2Roll = function (q, e, u, dt, t) {
  const L = Math.hypot(e.x1 - e.x0, e.y1 - e.y0);
  efRiver(q, e, e.x0, e.y0, e.x1, e.y1, (L + 8) * easeIn(clamp(dt / e.reach, 0, 1)), 4, 14, t, ['#fff8ec', '#f4d2a8', '#c09a84', '#7c6868'], e.seed, smooth(clamp((dt - e.reach) / (e.life - e.reach), 0, 1)));
};
// the mere cracking open under the blow: jagged white cracks running out from where the blade went in, then glowing
// cold and fading
FX_KINDS.fb2Crack = function (q, e, u, dt) {
  const grow = easeOut(clamp(dt / 0.14, 0, 1));
  for (let i = 0; i < 11; i++) {
    const h = j => hash2(i, j, e.seed), an = (i / 11) * Math.PI * 2 + h(1) * 0.5, L = (40 + 90 * h(2)) * grow * (e.k || 1);
    let x = e.x, y = e.y, a = an;
    for (let r = 0; r < L; r++) {
      if (r % 6 === 5) a += (hash2(i, r, e.seed) - 0.5) * 0.9;
      x += Math.cos(a); y += Math.sin(a) * 0.32;
      const c = u < 0.3 ? '#ffffff' : u < 0.6 ? FB2_ICE[0] : FB2_ICE[1];
      if (u > 0.75 && (r + i) % 2) continue;
      fxPx(q, Math.round(x), Math.round(y), c); if (r < L * 0.5) fxPx(q, Math.round(x), Math.round(y) + 1, FB2_ICE[2]);
      // short side cracks
      if (hash2(i, r, e.seed + 1) < 0.04) for (let s2 = 0; s2 < 8 * grow; s2++) fxPx(q, Math.round(x + s2 * Math.cos(a + 1.1)), Math.round(y + s2 * Math.sin(a + 1.1) * 0.32), FB2_ICE[1]);
    }
  }
};
FX_FLOOR.add('fb2Crack');
// the fall in slow motion: the world slows as he tips into the swing, all but stops on the blow, then comes back
{
  const r0 = View.rate0;
  View.rate0 = function (t) {
    const r = r0.call(this, t), a = this.F && this.F.act;
    if (!a || a.id !== 'fgFall' || !a.blows[0] || (typeof Settings !== 'undefined' && Settings.motion === 'reduced')) return r;
    const L = a.blows[0].L;
    const k = t < L - 0.4 || t > L + 0.4 ? 1 : t < L - 0.25 ? lerp(1, 0.32, smooth((t - (L - 0.4)) / 0.15)) : t < L ? 0.32 : lerp(0.45, 1, smooth((t - L) / 0.4));
    return r * k;
  };
}
FB2_FX.fgFall = function (V, a, t, due, dir) {
  const b = a.blows[0]; if (!b) return;
  if (due('creak', a.t0 + 1.3)) Sfx.play('fgGroan', a.t0 + 1.3 - t);
  if (due('tip', b.L - 0.62)) { Sfx.play('fgCrack', b.L - 0.62 - t); Fx.kind('fb2Arc', { act: a, t0: b.L - 0.5, t1: b.L + 0.04, life: 0.95 }); }
  if (due('slow', b.L - 0.4)) Sfx.play('slowmo', b.L - 0.4 - t);
  // (made grander, 2026-12-07): his shadow falls across them before he does, the ice sheds off his back as he goes
  // over, and where he lands a crown of ice spires bursts up out of the mere and shatters
  if (due('shadow', b.L - 0.9)) { const tv = fb2Tv(V, b.tgt), sv = V.of(a.actor); Fx.kind('fb2Shadow', { x0: sv.x, x1: tv.x, y: b.tgt.y, t0: b.L - 0.9, life: 1.0 }); }
  if (due('shed', b.L - 0.5)) { const sv = V.of(a.actor); Fx.kind('fbChips', { x: sv.x + 10, y: a.actor.y - 80, dir: 1, n: 14, floorY: a.actor.y + 2, seed: 301, t0: b.L - 0.5, life: 1.3 }); Fx.kind('fbChips', { x: sv.x, y: a.actor.y - 60, dir: -1, n: 16, floorY: a.actor.y + 2, seed: 302, t0: b.L - 0.45, life: 1.2 }); }
  if (due('hit', b.L)) {
    const tv = fb2Tv(V, b.tgt);
    Fx.kind('fb2Spires', { x: tv.x, y: b.tgt.y + 2, t0: b.L, life: 1.1, seed: 311 });
    Fx.kind('fb2Crack', { x: tv.x + 8, y: b.tgt.y + 2, t0: b.L, life: 1.6, seed: 317, k: 1.2 });
    V.lights.push({ x: tv.x, y: tv.y - 20, r: 150, col: [150, 205, 255], a: 0.2, t0: b.L, life: 0.4 });     // (low: the full light hid the spires)
    fb2Hit(V, b, { n: 24, chips: 18, r: 90 });
    Fx.ring({ x: tv.x, y: tv.y, t0: b.L, r0: 8, r1: 90, ry: 0.3, life: 0.5, tones: FB2_ICE });
    Fx.kind('fb2Heave', { x0: tv.x + 30, x1: tv.x - 60, y: tv.y + 4, dur: 0.2, t0: b.L, life: 0.8, big: 0.8 });
    Fx.dust({ x: tv.x, y: tv.y, dir: -1, n: 9, t0: b.L }); Fx.dust({ x: tv.x, y: tv.y, dir: 1, n: 9, t0: b.L });
    V.shake = { t0: b.L, amp: 7, down: true, len: 0.45 };
  }
  if (due('push', b.L + 0.7)) { Sfx.play('fgCrack', b.L + 0.7 - t); const sv = V.of(a.actor); Fx.kind('fbChips', { x: sv.x - 40, y: a.actor.y - 20, dir: 1, n: 14, floorY: a.actor.y + 2, seed: 77, t0: b.L + 0.7, life: 1.2 }); }
};
FB2_FX.fgBreak = function (V, a, t, due, dir) {
  const av = fb2Tv(V, a.actor), stamp = a.t0 + 1.56;
  if (due('stamp', stamp)) { Sfx.play('fgCrash', stamp - t); V.shake = { t0: stamp, amp: 8, down: true, len: 0.4 }; Fx.kind('fb2Crack', { x: av.x - 14, y: a.actor.y + 2, t0: stamp, life: 1.4, seed: 323, k: 0.9 }); V.lights.push({ x: av.x - 14, y: a.actor.y - 10, r: 110, col: [200, 240, 255], a: 0.45, t0: stamp, life: 0.35 }); Fx.kind('fb2Spires', { x: av.x - 14, y: a.actor.y + 2, t0: stamp, life: 1.1, seed: 321 }); Fx.ring({ x: av.x - 14, y: a.actor.y, t0: stamp, r0: 6, r1: 50, ry: 0.3, life: 0.4, tones: FB2_ICE }); }
  // the wave: from his foot to the first, then on to each of them in turn, each leg reaching them as their blow lands
  let x = av.x - 20, t0 = stamp + 0.05;
  a.blows.forEach((b, i) => {
    const tv = fb2Tv(V, b.tgt);
    if (due('w' + i, t0)) { Fx.kind('fb2Heave', { x0: x, x1: tv.x - 4, y: b.tgt.y + 2, dur: b.L - t0, t0, life: b.L - t0 + 0.7, seed: 30 + i, big: 1.7 }); Sfx.play('fgRumble', t0 - t); }
    if (due('h' + i, b.L)) { fb2Hit(V, b, { n: 16, chips: 14 }); Fx.kind('fb2Spike', { x: tv.x, y: b.tgt.y + 1, h: 64, t0: b.L, life: 0.9, seed: 40 + i }); Fx.kind('fb2Crack', { x: tv.x, y: b.tgt.y + 2, t0: b.L, life: 1.0, seed: 330 + i, k: 0.45 }); V.shake = { t0: b.L, amp: 3, down: true, len: 0.2 }; }
    x = tv.x - 4; t0 = b.L;
  });
};
FB2_FX.fgMirror = function (V, a, t, due, dir) {
  const av = fb2Tv(V, a.actor);
  if (a.fbFeint != null && due('feint', a.fbFeint)) {
    // the giant's chop into the ice: loud, and nothing comes of it
    Sfx.play('fgCrash', a.fbFeint - t); V.shake = { t0: a.fbFeint, amp: 3, len: 0.2 };
    Fx.kind('fbChips', { x: av.x - 50, y: a.actor.y - 6, dir: -1, n: 12, floorY: a.actor.y + 2, seed: 91, t0: a.fbFeint, life: 1.0 });
  }
  a.blows.forEach((b, i) => {
    const tv = fb2Tv(V, b.tgt);
    // the ripple on the ice where it'll come up: the tell
    if (due('rip' + i, b.L - 0.9)) { Fx.ring({ x: tv.x, y: b.tgt.y + 1, t0: b.L - 0.9, r0: 4, r1: 34, ry: 0.28, life: 0.45, tones: FB2_WATER }); Fx.ring({ x: tv.x, y: b.tgt.y + 1, t0: b.L - 0.55, r0: 4, r1: 30, ry: 0.28, life: 0.45, tones: FB2_WATER }); Sfx.play('fgUnder', b.L - 0.9 - t); }
    if (due('up' + i, b.L - 0.32)) Fx.kind('fb2Spike', { x: tv.x + 4, y: b.tgt.y + 1, h: 46, t0: b.L - 0.32, rise: 0.39, life: 1.2, seed: 50 + i });
    if (due('h' + i, b.L)) { fb2Hit(V, b, { n: 16 }); Fx.kind('fb2Slash', { x: tv.x, y: tv.y - 22, dir: -1, t0: b.L - 0.02, a0: -110, a1: 90, r: 34, w: 8, life: 0.36 }); Fx.kind('fb2Splash', { x: tv.x + 2, y: b.tgt.y + 1, t0: b.L - 0.03, life: 0.6, seed: 54 + i }); }
  });
};
FB2_FX.fgCrown = function (V, a, t, due, dir) {
  const av = fb2Tv(V, a.actor);
  if (due('grow', a.t0 + 1.2)) Sfx.play('fgFreeze', a.t0 + 1.2 - t);
  if (due('roar', a.t0 + 1.9)) Sfx.play('fbRoar', a.t0 + 1.9 - t);
  a.blows.forEach((b, i) => {
    const tv = fb2Tv(V, b.tgt), throwAt = b.L - 0.42;
    if (due('t' + i, throwAt)) { Fx.kind('fb2Icicle', { x0: av.x - 10 + (i % 2 ? 22 : -18), y0: a.actor.y - 108, x1: tv.x + 4, y1: tv.y - 26, arc: 40, t0: throwAt, life: 0.42, L: 46, w: 7 }); Sfx.play('fbWhoosh', throwAt - t); }
    if (due('h' + i, b.L)) { fb2Hit(V, b, { n: 20, chips: 22, r: 70 }); Fx.ring({ x: tv.x, y: tv.y - 24, t0: b.L, r0: 4, r1: 36, life: 0.3, tones: FB2_ICE }); Fx.kind('fb2Spires', { x: tv.x, y: b.tgt.y + 2, t0: b.L, life: 0.9, seed: 340 + i }); V.shake = { t0: b.L, amp: 3, len: 0.18 }; }
  });
};
FB2_FX.fgCoffin = function (V, a, t, due, dir) {
  const b = a.blows[0]; if (!b) return;
  const av = fb2Tv(V, a.actor), tv = fb2Tv(V, b.tgt), L = fb2Look(a.actor, t);
  if (due('in', a.t0 + 0.5)) Sfx.play('fbBreath', a.t0 + 0.5 - t);
  if (due('out', b.L - 1.0)) {
    const sy = L.giant > 0.5 ? a.actor.y - 82 : a.actor.y - 52;
    Fx.kind('fb2Breath', { x0: av.x - 18, y0: sy, x1: tv.x, y1: tv.y - 14, reach: 1.0, t0: b.L - 1.0, life: 1.5, seed: 61 });
    Sfx.play('fgFreeze', b.L - 1.0 - t);
  }
  if (due('h', b.L)) { Fx.ring({ x: tv.x, y: tv.y, t0: b.L, r0: 4, r1: 40, ry: 0.3, life: 0.4, tones: FB2_ICE }); Fx.kind('fb2Steam', { x: tv.x, y: tv.y - 10, n: 40, t0: b.L, life: 0.8, seed: 62 }); }
};
FB2_FX.fgGive = function (V, a, t, due, dir) {
  const G = a.fbGive; if (!G) return;
  const av = fb2Tv(V, a.actor);
  if (due('raise', a.t0 + 0.4)) Sfx.play('fbRoar', a.t0 + 0.6 - t);
  if (due('drive', G.drive)) { Sfx.play('fgCrash', G.drive - t); Sfx.play('fgCrack', G.drive + 0.05 - t); V.shake = { t0: G.drive, amp: 6, down: true, len: 0.5 }; V.lights.push({ x: av.x - 22, y: a.actor.y, r: 120, col: [200, 240, 255], a: 0.5, t0: G.drive, life: 0.6 }); }
  for (const k of [0.4, 0.8, 1.2]) if (due('cr' + k, G.crack + k)) { Sfx.play('fgCrack', G.crack + k - t); V.shake = { t0: G.crack + k, amp: 2 + k * 2, len: 0.25 }; }
  if (due('groan', G.crack + 0.3)) Sfx.play('fgGroan', G.crack + 0.3 - t);
  if (due('drop', G.drop)) { Sfx.play('fgShatter', G.drop - t); V.shake = { t0: G.drop, amp: 9, len: 0.8 }; }
  if (due('under', G.under - 0.2)) Sfx.play('fgSplash', G.under - 0.2 - t);
  if (due('shed', G.shed)) { Fx.kind('fb2Shed', { x: av.x, y: a.actor.y - 30, t0: G.shed, life: 1.2, seed: 71 }); Sfx.play('fgShatter', G.shed - t); V.lights.push({ x: av.x, y: a.actor.y - 50, r: 100, col: [200, 240, 255], a: 0.4, t0: G.shed, life: 0.5 }); }
  a.blows.forEach((b, i) => {
    const tv = fb2Tv(V, b.tgt), st = b.L - 0.7;
    if (due('s' + i, st)) Fx.kind('fb2Fall', { x: tv.x, y0: FB2_W.ceil - 20, y1: tv.y - 30, hit: b.L, ang: hash2(i, 1, 941) * 2, k: 1.4, t0: st, life: 0.7 + 1.2, seed: 80 + i });
    if (due('h' + i, b.L)) { fb2Hit(V, b, { n: 16, chips: 14 }); Sfx.play('fgBoom', b.L - t); V.shake = { t0: b.L, amp: 4, len: 0.25 }; }
  });
};
// under the water: every blow pushes its ring ahead of it
const fb2Rings = (V, a, t, due) => a.blows.forEach((b, i) => { const tv = fb2Tv(V, b.tgt); if (due('ring' + i, b.L - 0.9)) { fb2Ring(tv.x, b.tgt.y - 2, b.L); Sfx.play('fgPulse', b.L - 0.9 - t); } });
const fb2Cut = (V, a, b, o = {}) => {
  const tv = fb2Tv(V, b.tgt), hot = fb2Look(a.actor, b.L).hot;
  Fx.kind('fb2Slash', Object.assign({ x: tv.x, y: tv.y - 24, dir: -1, t0: b.L - 0.03, a0: 130, a1: -40, r: 30, w: 6, life: 0.3, hot: hot || o.burn }, o));     // (v0.89.1, plan 43: a fat crescent; it was a thin ring)
  fb2Hit(V, b, { n: 14, tones: hot ? FB2_FIRE : [FB2_WATER[0], FB2_WATER[1], FB2_ICE[2]], col: hot ? [255, 180, 90] : [160, 230, 255] });
  Fx.kind('fb2Steam', { x: tv.x, y: tv.y - 16, n: hot ? 40 : 18, hot, t0: b.L, life: 0.6, seed: 90 + (b.i || 0) });
};
FB2_FX.fgLunge = function (V, a, t, due, dir) {
  const b = a.blows[0], Lu = a.fbLunge; if (!b || !Lu) return;
  fb2Rings(V, a, t, due);
  if (due('kick', Lu.t0)) { Sfx.play('fgRush', Lu.t0 - t); Fx.kind('fb2Steam', { x: Lu.x0, y: Lu.y0, n: 50, spread: 3, t0: Lu.t0, life: 0.9, seed: 101 }); Fx.dust({ x: Lu.x0, y: Lu.y0, dir: 1, n: 8, t0: Lu.t0 }); }
  if (due('wake', Lu.t0 + 0.04)) Fx.kind('fb2Wake', { u: a.actor, x0: Lu.x0, y0: Lu.y0 - 22, t0: Lu.t0 + 0.04, t1: b.L + 0.2, life: b.L - Lu.t0 + 0.7, seed: 103 });
  if (due('h', b.L)) { fb2Cut(V, a, b, { a0: 60, a1: -60, r: 34, w: 7 }); V.shake = { t0: b.L, amp: 4, len: 0.25 }; }
};
FB2_FX.fgCalm = function (V, a, t, due, dir) {
  const C = a.fbCalm; if (!C) return;
  if (due('still', a.t0 + 1.0)) Sfx.play('fgStill', a.t0 + 1.0 - t);
  if (due('gone', C.gone)) { const av = fb2Tv(V, a.actor); Fx.kind('fb2Steam', { x: av.x, y: a.actor.y - 30, n: 30, t0: C.gone, life: 0.6, seed: 111 }); }
  fb2Rings(V, a, t, due);
  a.blows.forEach((b, i) => { if (due('h' + i, b.L)) fb2Cut(V, a, b, i ? { dir: 1, a0: -130, a1: 60 } : {}); });
};
FB2_FX.fgAnchor = function (V, a, t, due, dir) {
  const b = a.blows[0], A = a.fbAnchor; if (!b || !A) return;
  fb2Rings(V, a, t, due);
  if (due('kick', A.rise)) { Sfx.play('fgRush', A.rise - t); Fx.dust({ x: A.x0, y: A.y0, dir: -1, n: 8, t0: A.rise }); }
  if (due('dive', A.dive)) Sfx.play('fbWhoosh', A.dive - t);
  if (due('h', b.L)) {
    const tv = fb2Tv(V, b.tgt);
    fb2Cut(V, a, b, { a0: 90, a1: 270, r: 22 });
    Fx.ring({ x: tv.x, y: b.tgt.y, t0: b.L, r0: 8, r1: 80, ry: 0.3, life: 0.5, tones: FB2_WATER });
    Fx.dust({ x: tv.x, y: b.tgt.y, dir: -1, n: 10, t0: b.L }); Fx.dust({ x: tv.x, y: b.tgt.y, dir: 1, n: 10, t0: b.L });
    V.shake = { t0: b.L, amp: 7, down: true, len: 0.4 }; Sfx.play('fgBoom', b.L - t);
  }
};
FB2_FX.fgWake = function (V, a, t, due, dir) {
  const W = a.actor.mem.waked, av = fb2Tv(V, a.actor); if (!W) return;
  if (due('beat1', W.hand)) Sfx.play('fgHeart', W.hand - t);
  if (due('beat2', W.hand + 0.7)) Sfx.play('fgHeart', W.hand + 0.7 - t);
  if (due('flare', W.flare)) {
    Sfx.play('fgEmber', W.flare - t); V.shake = { t0: W.flare, amp: 5, len: 0.5 };
    V.lights.push({ x: av.x - 5, y: a.actor.y - 40, r: 160, col: [255, 180, 90], a: 0.7, t0: W.flare, life: 0.8 });
    Fx.kind('fb2Steam', { x: av.x, y: a.actor.y - 30, n: 120, spread: 6.2, hot: true, t0: W.flare, life: 1.4, seed: 121 });
    V.flare = { v: V.of(a.actor), t0: W.flare };
  }
  a.blows.forEach((b, i) => {
    const tv = fb2Tv(V, b.tgt);
    if (due('r' + i, b.L - 0.9)) fb2Ring(tv.x, b.tgt.y - 2, b.L);
    // (v0.89.1, plan 43: nothing used to cross the floor between his push and their hit)
    if (due('roll' + i, b.L - 0.34)) Fx.kind('fb2Roll', { x0: av.x - 26, y0: a.actor.y - 34, x1: tv.x, y1: tv.y - 16, reach: 0.34, t0: b.L - 0.34, life: 0.7, seed: 125 + i });
    if (due('h' + i, b.L)) { Fx.kind('fb2Steam', { x: tv.x, y: tv.y - 8, n: 70, hot: true, t0: b.L, life: 0.9, seed: 130 + i }); fb2Hit(V, b, { n: 10, tones: FB2_STEAM, col: [255, 220, 180] }); Sfx.play('fgSteam', b.L - t); }
  });
};
FB2_FX.fgSteam = function (V, a, t, due, dir) {
  const b0 = a.blows[0]; if (!b0) return;
  const strike = V.strikeAt(a);
  fb2Rings(V, a, t, due);
  if (due('drag', a.t0 + 0.6)) Sfx.play('fbScrape', a.t0 + 0.6 - t);
  if (due('wall', a.t0 + 1.3)) { Fx.kind('fb2Wall', { x: strike.x + 6, y: a.actor.y + 2, t0: a.t0 + 1.3, life: b0.L - a.t0 - 1.0, seed: 141 }); Sfx.play('fgSteam', a.t0 + 1.3 - t); }
  a.blows.forEach((b, i) => { if (due('h' + i, b.L)) { fb2Cut(V, a, b, i ? { a0: -140, a1: 60 } : {}); Sfx.play('fgFlare', b.L - t); } });
};
// Boiling Point: the sword into the floor, a burst of heat out from it; then under each of them in turn the floor
// boils (bubbles pouring up from under their feet from 0.9 s ahead, a ring closing), and bursts up in a column
FB2_FX.fgBoil = function (V, a, t, due, dir) {
  const av = fb2Tv(V, a.actor), drv = a.t0 + 1.45;
  if (due('drive', drv)) {
    Sfx.play('fgCrash', drv - t); V.shake = { t0: drv, amp: 5, down: true, len: 0.4 };
    Fx.ring({ x: av.x - 16, y: a.actor.y, t0: drv, r0: 6, r1: 120, ry: 0.3, life: 0.7, tones: FB2_FIRE });
    V.lights.push({ x: av.x - 16, y: a.actor.y - 10, r: 140, col: [255, 170, 80], a: 0.6, t0: drv, life: 0.6 });
    Fx.kind('fb2Steam', { x: av.x - 16, y: a.actor.y - 6, n: 80, spread: 6.2, hot: true, t0: drv, life: 1.2, seed: 181 });
  }
  a.blows.forEach((b, i) => {
    const tv = fb2Tv(V, b.tgt), st = b.L - 0.9;
    if (due('r' + i, st)) { fb2Ring(tv.x, b.tgt.y - 2, b.L); Fx.kind('fb2Bubbles', { x: tv.x, y: b.tgt.y, t0: st, life: 0.9, seed: 190 + i }); Sfx.play('fgUnder', st - t); }
    if (due('h' + i, b.L)) {
      Fx.kind('fb2Geyser', { x: tv.x, y: b.tgt.y, t0: b.L, life: 0.9, seed: 200 + i });
      Fx.kind('fb2Steam', { x: tv.x, y: tv.y - 20, n: 60, hot: true, t0: b.L, life: 1.0, seed: 210 + i });
      fb2Hit(V, b, { n: 12, tones: FB2_FIRE, col: [255, 190, 110] });
      V.lights.push({ x: tv.x, y: tv.y - 30, r: 70, col: [255, 160, 70], a: 0.22, t0: b.L, life: 0.4 });
    }
  });
};
// bubbles boiling up from under someone's feet: more and faster as it comes
FX_KINDS.fb2Bubbles = function (q, e, u, dt) {
  const n = Math.round(6 + 30 * u);
  for (let i = 0; i < n; i++) {
    const h = j => hash2(i, j, e.seed), sp = 30 + 60 * h(1), ph = h(2), y = e.y - ((dt * sp + ph * 40) % 44), x = e.x + (h(3) - 0.5) * 22 + Math.sin(dt * 8 + i) * 1.5;
    fxPx(q, Math.round(x), Math.round(y), h(4) < 0.3 ? '#fff0d0' : '#ffc070');
    if (h(5) < 0.25) { fxPx(q, Math.round(x) + 1, Math.round(y), '#ffe0a0'); fxPx(q, Math.round(x), Math.round(y) - 1, '#ffe0a0'); }
  }
};
// the column of boiling water and fire bursting up through them
FX_KINDS.fb2Geyser = function (q, e, u, dt, t) {
  // (v0.89.1, plan 43: it was a straight post.) It tears up through them, rolling, opening out at the top, and boiling
  // water is thrown off its foot in jets that fall back
  const H = 118 * easeOut(Math.min(1, dt / 0.14)), off = smooth(clamp((u - 0.45) / 0.55, 0, 1));
  efRiver(q, e, e.x, e.y, e.x, e.y - 118, H, 7, 13, t, ['#fffbe8', '#ffd468', '#f08a2c', '#a83818'], e.seed, off);
  efJets(q, e.x, e.y, dt, ['#8a2c14', '#f08a2c', '#ffe9a0'], e.seed + 3, { n: 8, v: 210, g: 800, wide: 0.9, w: 2.8, r0: 7 });
};
// The Last Form: each cut hangs burning in the water where it was made; when he steps back they all go up at once
FB2_FX.fgForm = function (V, a, t, due, dir) {
  fb2Rings(V, a, t, due);
  const det = a.blows.find(b => b.def.fbDet), D = det ? det.L : t + 1;
  a.blows.forEach((b, i) => {
    if (!due('h' + i, b.L)) return;
    if (b.def.fbDet) {
      const tv = fb2Tv(V, b.tgt);
      Fx.ring({ x: tv.x, y: tv.y - 20, t0: b.L, r0: 6, r1: 70, ry: 0.9, life: 0.5, tones: FB2_FIRE });
      Fx.kind('fb2Steam', { x: tv.x, y: tv.y - 20, n: 120, spread: 6.2, hot: true, t0: b.L, life: 1.2, seed: 231 });
      fb2Hit(V, b, { n: 24, tones: FB2_FIRE, col: [255, 200, 120] }); V.shake = { t0: b.L, amp: 7, len: 0.45 };
      V.lights.push({ x: tv.x, y: tv.y - 20, r: 160, col: [255, 160, 70], a: 0.3, t0: b.L, life: 0.5 }); Sfx.play('fgBoom', b.L - t);
      return;
    }
    const k = b.def.fbArc, arcs = [{ a0: 130, a1: -40 }, { a0: -140, a1: 60 }, { a0: 170, a1: 10 }, { a0: -100, a1: 100 }][k];
    fb2Cut(V, a, b, Object.assign({ r: 30 + k * 3, w: 6, burn: true, life: Math.max(0.3, D - b.L + 0.05) }, arcs));
    if (k === 3) { V.shake = { t0: b.L, amp: 4, len: 0.25 }; V.flare = { v: V.of(a.actor), t0: b.L }; }
  });
};
FB2_FX.fgThaw = function (V, a, t, due, dir) {
  const T = a.fbThaw; if (!T) return;
  const av = fb2Tv(V, a.actor);
  if (due('hold', a.t0 + 0.6)) Sfx.play('fgHeart', a.t0 + 0.6 - t);
  if (due('flare', T.flare)) { Sfx.play('fgEmber', T.flare - t); V.lights.push({ x: av.x - 5, y: a.actor.y - 40, r: 200, col: [255, 180, 90], a: 0.8, t0: T.flare, life: 1.0 }); V.flare = { v: V.of(a.actor), t0: T.flare }; }
  if (due('shatter', T.shatter)) { Sfx.play('fgShatter', T.shatter - t); V.shake = { t0: T.shatter, amp: 6, len: 0.6 }; Fx.kind('fb2Rain', { t0: T.shatter, life: 4.5, seed: 962 }); Fx.kind('fb2Slabs', { t0: T.shatter, life: Math.max(3, T.cross0 - T.shatter + 0.6), n: 130, seed: 971 }); V.lights.push({ x: AW / 2, y: FB2_W.ceil, r: 400, col: [255, 190, 110], a: 0.5, t0: T.shatter, life: 0.7 }); }
  a.blows.forEach((b, i) => {
    const tv = fb2Tv(V, b.tgt);
    if (b.def.fbShard != null) {
      const st = b.L - 0.8, sx = tv.x + (hash2(i, 1, 951) - 0.5) * 60;
      if (due('s' + i, st)) Fx.kind('fb2Gold', { x0: sx, y0: FB2_W.ceil + 4, x1: tv.x + (hash2(i, 2, 951) - 0.5) * 6, y1: tv.y - 26, jx: (hash2(i, 2, 951) - 0.5) * 6, b, hit: b.L, t0: st, life: 1.3, seed: 160 + i });
      if (due('g' + i, b.L - 0.3)) Sfx.play('fgGlint', b.L - 0.3 - t);
      if (due('h' + i, b.L)) { fb2Hit(V, b, { n: 8, tones: FB2_FIRE, col: [255, 190, 100], chips: 4 }); Sfx.play('fgShard', b.L - t); }
    } else {
      if (due('r' + i, b.L - 0.9)) fb2Ring(tv.x, b.tgt.y - 2, b.L);
      if (due('h' + i, b.L)) { fb2Cut(V, a, b, { r: 38, w: 8, life: 0.3 }); Sfx.play('fgFlare', b.L - t); V.shake = { t0: b.L, amp: b.def.shock ? 8 : 4, len: 0.35 }; }
    }
  });
  if (due('blow', T.end + 0.2)) { Fx.kind('fb2Steam', { x: AW / 2, y: FIGHT_Y - 30, n: 200, spread: 6.2, hot: true, t0: T.end + 0.2, life: 1.6, seed: 171 }); Sfx.play('fgSteam', T.end + 0.2 - t); }
};
{
  const af0 = ART.bearerFB.actFx;
  ART.bearerFB.actFx = function (V, a, t, due, dir) {
    if (FB2_FX[a.id]) {
      fb2Tgts(a);
      // (v0.89.1, plan 43) every cut he makes with the sword in his hands leaves its edge in the air
      // the ice he sends breaks on them: the ridge, the crown's spikes and the slabs all burst into long splinters
      if (['fgBreak', 'fgCrown', 'fgGive', 'fgAnchor'].includes(a.id)) a.blows.forEach((b, i) => {
        const g = V.of(b.tgt || a.target);
        if (!g || (a.done && i >= a.bi) || !due('n43i' + i, b.L)) return;
        const sunk = a.id === 'fgGive', last = i === a.blows.length - 1;
        Fx.kind('fb2Smash', { x: g.x, y: g.y - (sunk ? 24 : 4), v: last ? 250 : 200, g: sunk ? 160 : 420, n: last ? 11 : 8, w: last ? 4.4 : 3.4, t0: b.L, life: sunk ? 0.8 : 0.6, seed: 420 + i });
        Fx.burst({ x: g.x, y: g.y - 22, r: last ? 16 : 12, t0: b.L, tones: ['#ffffff', '#dcf2ff', '#8ccaf2', '#3f88c4', '#1e4e84', '#0c2444'] });
        if (last) V.shake = { t0: b.L, amp: 4, len: 0.3 };
      });
      if (['fgCalm', 'fgSteam', 'fgForm', 'fgThaw'].includes(a.id)) a.blows.forEach((b, i) => { if (b.def.fbShard == null && !b.def.fbDet && !(a.done && i >= a.bi) && due('n43a' + i, b.L - 0.16)) Fx.kind('fb2Arc', { act: a, t0: b.L - 0.16, t1: b.L + 0.1, life: 0.5, hot: !!fb2Look(a.actor, t).hot || a.id === 'fgForm' }); });
      return FB2_FX[a.id](V, a, t, due, dir);
    }
    return af0 ? af0.call(this, V, a, t, due, dir) : undefined;
  };
  // set pieces: in close on him as he holds the ember (The Ember Wakes, Thaw); the dark round the Thaw
  const cc0 = ART.bearerFB.cineCam;
  ART.bearerFB.cineCam = function (V, a, t, c) {
    if (typeof Settings !== 'undefined' && Settings.motion === 'reduced') return cc0 ? cc0.call(this, V, a, t, c) : null;
    const sv = V.of(a.actor);
    if (sv && (a.id === 'fgWake' || a.id === 'fgThaw')) {
      const W = a.id === 'fgWake' ? a.actor.mem.waked : a.fbThaw && { hand: a.t0 + 0.4, flare: a.fbThaw.flare };
      if (W) {
        const k = t < W.hand ? smooth(clamp((t - a.t0) / Math.max(0.1, W.hand - a.t0), 0, 1)) : t < W.flare + 0.3 ? 1 : 1 - smooth(clamp((t - W.flare - 0.3) / 0.6, 0, 1));
        if (k > 0) return { x: lerp(c.x, sv.x - 6, k), y: lerp(c.y, a.actor.y - 40, k), z: lerp(c.z, 2.2, k) };
      }
    }
    if (a.id === 'fgGive' && a.fbGive && sv) {
      const G = a.fbGive, k = t < G.drive ? smooth(clamp((t - a.t0 - 0.3) / 1.0, 0, 1)) * 0.6 : 1 - smooth(clamp((t - G.drive - 0.1) / 0.5, 0, 1));
      if (k > 0) return { x: lerp(c.x, sv.x - 10, k), y: lerp(c.y, a.actor.y - 60, k), z: lerp(c.z, 1.6, k) };
    }
    return cc0 ? cc0.call(this, V, a, t, c) : null;
  };
  const cd0 = ART.bearerFB.cineDark;
  ART.bearerFB.cineDark = function (V, a, t) {
    if (a.id === 'fgThaw' && a.fbThaw) { const T = a.fbThaw, q = t - a.t0; return 0.6 * smooth(clamp((q - 0.4) / 0.8, 0, 1)) * (1 - smooth(clamp((t - T.end - 0.3) / 0.6, 0, 1))); }
    if (a.id === 'fgCalm' && a.fbCalm) { const C = a.fbCalm; return 0.35 * smooth(clamp((t - a.t0 - 0.8) / 0.5, 0, 1)) * (1 - smooth(clamp((t - C.back) / 0.4, 0, 1))); }
    return cd0 ? cd0.call(this, V, a, t) : 0;
  };
  // where its blows land: on whoever each blow is for, wherever he's taken them
  const ca0 = View.contactAt;
  View.contactAt = function (a) {
    if (a && a.move && a.move.who === 'bearer' && FB2_MOVE_IDS.has(a.id)) { const b = a.blows[a.bi] || a.blows[a.blows.length - 1], u = b && b.tgt || a.target, A = this.artOf(u); return { x: u.x + 4, y: u.y - (A.hitY || 25) }; }
    return ca0.call(this, a);
  };
  // (no afterimages for him under the water: he's carried on paths of his own)
  let gh = ART.bearerFB.ghosts;
  Object.defineProperty(ART.bearerFB, 'ghosts', { configurable: true, get() { const A = View.F && View.F.act; return !(A && FB2_MOVE_IDS.has(A.id) && MOVES[A.id].fbPath) && gh; }, set(x) { gh = x; } });
}
const FB2_MOVE_IDS = new Set(['fgFall', 'fgBreak', 'fgMirror', 'fgCrown', 'fgCoffin', 'fgGive', 'fgLunge', 'fgCalm', 'fgAnchor', 'fgWake', 'fgSteam', 'fgThaw', 'fgBoil', 'fgForm']);

// ---------------------------------------------------------------- the coffins
// A block of clear ice standing over the fighter inside: drawn in see-through steps (whole pixels), facets lit from
// the upper left, frost along its edges, the dark of the one inside showing through. It cracks as it's struck, and
// bursts when it breaks.
ART.fbcoffin = {
  rest: 'idle', facing: 'left', poses: { idle: { s: 0 }, home: { s: 0 } }, mass: 1, ownFall: true,
  hitY: 22, hitX: 0, front: 8, wide: 14, tall: 46, face: { x: 0, y: -44 }, tagUp: 8,
  hurt: () => ({}),
  idle() {},
  state(v, p, t) {
    const u = v.u;
    v.fallT = null;
    v.alpha = !u.down ? 1 : u.mem.brokeAt != null && t - u.mem.brokeAt < 0.9 ? 1 : 0;
    if (!u.down && v.fb2Born == null) v.fb2Born = t;
    if (u.down) v.fb2Born = null;
  },
  draw(p, st) { st.w = 0; },
  drawBack(q, v, t) {
    const u = v.u, x = Math.round(v.x), y = Math.round(v.y) - 1, W = 15, H = 46;
    if (u.down) {
      // bursting: the pieces thrown out, and gone
      const a = t - (u.mem.brokeAt || t);
      for (let i = 0; i < 12; i++) { const vx = (hash2(i, 1, 961) - 0.5) * 120, vy = -40 - 80 * hash2(i, 2, 961), px = x + vx * a, py = y - H * hash2(i, 3, 961) + vy * a + 300 * a * a; if (py < y + 2) fbBlock(q, FB_CHUNK, Math.round(px), Math.round(py), i + a * 8, 0.8 + 0.4 * hash2(i, 4, 961), 999); }
      return;
    }
    const born = clamp((t - (v.fb2Born || t)) / 0.25, 0, 1), h = Math.round(H * easeOut(born)), dmg = 1 - u.hp / u.hpMax;
    const ga = q.globalAlpha;
    // the body: see-through
    q.globalAlpha = 0.5; q.fillStyle = '#a8dcf6'; q.fillRect(x - W, y - h, W * 2, h);
    q.globalAlpha = 0.35; q.fillStyle = '#ffffff'; q.fillRect(x - W, y - h, 5, h); q.fillRect(x - W, y - h, W * 2, 4);
    q.globalAlpha = 0.45; q.fillStyle = '#3a6a9a'; q.fillRect(x + W - 4, y - h, 4, h);
    q.globalAlpha = 1;
    // its edges, a facet line across it, frost along the bottom
    for (let r = 0; r < h; r++) { fxPx(q, x - W, y - r, '#dcf2ff'); fxPx(q, x + W - 1, y - r, '#2a4e72'); }
    for (let c = 0; c < W * 2; c++) { fxPx(q, x - W + c, y - h, '#ffffff'); if (hash2(c, 1, 962) < 0.6) fxPx(q, x - W + c, y - 1 - Math.floor(hash2(c, 2, 962) * 3), '#ffffff'); }
    fbLinePx(q, [x - W + 3, y - h + 10], [x + W - 6, y - h + 18], '#ffffff', 999);
    // cracks, more as it's struck
    for (let i = 0; i < Math.round(dmg * 8); i++) { let cx = x - W + 4 + hash2(i, 1, 963) * (W * 2 - 8), cy = y - h * hash2(i, 2, 963); for (let s = 0; s < 6; s++) { const nx = cx + (hash2(i, s, 964) - 0.5) * 6, ny = cy + 3; fbLinePx(q, [cx, cy], [nx, ny], '#ffffff', y); cx = nx; cy = ny; } }
    // in the cold under the ice, the one inside starts to suffer: the ice clouds over
    q.globalAlpha = ga;
  },
};

// ---------------------------------------------------------------- set pieces' own moments (from their plans)
{
  // The Ember Wakes: when the hand comes to the chest and when it flares (for the look before the rules change)
  const pl0 = MOVES.fgWake.plan;
  MOVES.fgWake.plan = function (F, a) { pl0(F, a); const t0 = fb2T0(a); a.actor.mem.waked = { hand: t0 + 1.0, flare: t0 + 2.75 }; };
}

// ---------------------------------------------------------------- sounds
Object.assign(SOUNDS, {
  // a giant of ice hitting the floor: a deep boom, the ice breaking under it
  fgCrash(S, t) { S.thump(t, { f0: 90, f1: 30, dur: 0.6, gain: 0.45 }); S.burst(t, { dur: 0.4, f: 1400, f1: 300, type: 'lowpass', gain: 0.3 }); S.debris(t + 0.02, 8, 0.25, 2500, 7000, 0.06); S.ring(t, { f: 1760, dur: 0.5, gain: 0.03, parts: [1, 2.3, 3.7], vary: 0.06 }); },
  // ice cracking: sharp, high, splitting
  fgCrack(S, t) { S.burst(t, { dur: 0.05, f: 5200, q: 1.2, gain: 0.18 }); S.scrape(t + 0.02, { dur: 0.25, f0: 3800, f1: 1400, q: 3, gain: 0.08, flutter: 90, peak: 0.1 }); S.debris(t + 0.05, 4, 0.12, 4000, 8000, 0.04); },
  // the whole frozen mere groaning: low, bending, long
  fgGroan(S, t) { S.tone(t, 1.4, { type: 'sawtooth', f0: 58, f1: 44, gain: 0.06, attack: 0.3 }); S.noise(t, 1.4, { filter: 'bandpass', f0: 260, f1: 140, q: 4, gain: 0.08, attack: 0.4 }); S.tone(t + 0.2, 1.1, { type: 'sine', f0: 820, f1: 560, gain: 0.02, attack: 0.3 }); },
  // the floor going: a great shattering
  fgShatter(S, t) { S.burst(t, { dur: 0.9, f: 3000, f1: 400, type: 'lowpass', gain: 0.35 }); S.debris(t, 18, 0.6, 2000, 9000, 0.08); S.thump(t, { f0: 70, f1: 24, dur: 0.9, gain: 0.4 }); S.ring(t, { f: 1320, dur: 1.0, gain: 0.04, parts: [1, 2.1, 3.3, 4.6], vary: 0.08 }); },
  // into the water: a muffled crash, the rush of it closing over them
  fgSplash(S, t) { S.burst(t, { dur: 1.2, f: 1200, f1: 180, type: 'lowpass', gain: 0.35 }); S.thump(t, { f0: 60, f1: 30, dur: 0.8, gain: 0.3 }); S.noise(t + 0.2, 1.4, { filter: 'lowpass', f0: 600, f1: 200, gain: 0.1, attack: 0.2 }); },
  // a muffled boom under the water
  fgBoom(S, t) { S.thump(t, { f0: 80, f1: 28, dur: 0.7, gain: 0.4 }); S.burst(t, { dur: 0.5, f: 500, f1: 120, type: 'lowpass', gain: 0.3 }); },
  // ice in the air: a short glassy whistle and the hit
  fgShard(S, t) { S.burst(t, { dur: 0.05, f: 4200, q: 1.5, gain: 0.12 }); S.ring(t, { f: 2200, dur: 0.25, gain: 0.04, parts: [1, 2.7], vary: 0.1 }); S.debris(t + 0.01, 3, 0.1, 4000, 8000, 0.04); },
  // the frost spreading: a crackling hiss
  fgFreeze(S, t) { S.noise(t, 0.8, { filter: 'highpass', f0: 3000, f1: 6000, gain: 0.08, attack: 0.1 }); S.debris(t, 10, 0.7, 5000, 9000, 0.025); S.tone(t, 0.8, { type: 'sine', f0: 1800, f1: 2600, gain: 0.015, attack: 0.3 }); },
  // under the ice, the reflection moving: a low watery pulse
  fgUnder(S, t) { S.tone(t, 0.5, { type: 'sine', f0: 120, f1: 90, gain: 0.08, attack: 0.08 }); S.noise(t, 0.5, { filter: 'lowpass', f0: 400, f1: 200, gain: 0.05, attack: 0.1 }); },
  // the point coming up through the ice
  fgUp(S, t) { S.burst(t, { dur: 0.08, f: 3800, q: 1.2, gain: 0.16 }); S.debris(t, 6, 0.2, 3000, 8000, 0.05); S.thump(t, { f0: 140, f1: 60, dur: 0.15, gain: 0.2 }); },
  // the wave heaving along the floor
  fgRumble(S, t) { S.thump(t, { f0: 70, f1: 40, dur: 0.8, gain: 0.25 }); S.debris(t, 10, 0.7, 1500, 5000, 0.04); },
  // a kick through the water: a deep whoosh, bubbles
  fgRush(S, t) { S.swish(t, { dur: 0.4, f0: 180, fp: 600, f1: 250, q: 0.9, gain: 0.25, peak: 0.4, pan: 0.3 }); S.debris(t + 0.05, 8, 0.4, 900, 2500, 0.03); },
  // the ring of water arriving: a soft low pulse, rising
  fgPulse(S, t) { S.tone(t, 0.9, { type: 'sine', f0: 70, f1: 140, gain: 0.07, attack: 0.6 }); },
  // the water going dead still: everything drops away to one thin tone
  fgStill(S, t) { S.tone(t, 1.2, { type: 'sine', f0: 660, f1: 660, gain: 0.025, attack: 0.3 }); S.noise(t, 0.4, { filter: 'lowpass', f0: 800, f1: 100, gain: 0.08, attack: 0.02 }); },
  // his heart: the ember beating
  fgHeart(S, t) { S.thump(t, { f0: 60, f1: 36, dur: 0.25, gain: 0.35 }); S.thump(t + 0.2, { f0: 52, f1: 32, dur: 0.25, gain: 0.25 }); },
  // the ember catching: a roar of flame under water, and the boil
  fgEmber(S, t) { S.burst(t, { dur: 1.2, f: 600, f1: 2400, type: 'bandpass', q: 0.7, gain: 0.3 }); S.thump(t, { f0: 90, f1: 40, dur: 0.6, gain: 0.35 }); S.debris(t + 0.1, 20, 1.0, 600, 2000, 0.04); S.ring(t, { f: 220, dur: 1.4, gain: 0.05, parts: [1, 1.5, 2] }); },
  // steam blasting out
  fgSteam(S, t) { S.noise(t, 0.6, { filter: 'highpass', f0: 2000, f1: 1200, gain: 0.16, attack: 0.02 }); S.noise(t, 0.6, { filter: 'bandpass', f0: 600, f1: 400, q: 1.5, gain: 0.06, attack: 0.05 }); },
  // the lit blade's cut: fire through the air
  fgFlare(S, t) { S.swish(t, { dur: 0.3, f0: 400, fp: 1500, f1: 600, q: 1.0, gain: 0.2, peak: 0.5, pan: 0.4 }); S.burst(t, { dur: 0.35, f: 900, f1: 2600, type: 'bandpass', q: 0.8, gain: 0.16 }); },
  // a gold shard glinting before it lands
  fgGlint(S, t) { S.ring(t, { f: 2640, dur: 0.3, gain: 0.03, parts: [1, 2.01] }); },
});

// tells the moves file its new look is here (else the old fight is used)
ART.bearerFB.fb2 = true;

// ---------------------------------------------------------------- (plan 30) its entrance and its fall
// The user, 2026-12-09: "make bosses each have a unique entrance and death/fall animation".
// THE ENTRANCE (ARRIVE.bearer, 3.0 s, from the boss's light): the giant stands frozen solid inside a pillar of the
// mere's ice, still as it has been for years; frost mist curls at its foot. The two slits of its visor light cold
// blue, and the frost runs up its blade. The ice groans; cracks run up the pillar; then it bursts outward (the WOW):
// slabs and chips thrown out across the mere, ice dust, the ground jolting, and the giant flings its arms wide in a
// silent roar, then settles into its guard.
// THE FALL (FALL.bearer, 4.2 s, in the last form: he only falls there). Struck back, the blade still burning, he goes
// down on one knee and plants the sword point first, both hands on the grip, as the old fight's down pose. The fire
// leaves the blade as one body, rising off it through the water and gone in steam. The ember in his chest flares one
// last time (a gold pulse through the water, his heartbeat) and goes out slowly. Then the cold comes back: frost climbs
// him from the floor, the frost light runs up the blade, and he kneels there frozen. The water's light comes back down
// and the Mere returns (the existing return, now timed after the fall).
{
  const f = fbPose, P = FB_POSES;
  P.arRoar = f({ lean: -14, tw: -4, head: -20, gx: 4, gy: 15, sw: -74, crouch: 0, sep: 1, cold: 1 });
  P.arRoarH = f({ lean: -12, tw: -4, head: -16, gx: 4, gy: 14, sw: -72, crouch: 0.5, sep: 1, cold: 0.8 });
  P.lfStag = f({ lean: -10, bx: -3, crouch: 2, head: -12, tw: -28, sw: 74, gx: 8, gy: 2, fN: -2 });
  P.lfKneel = f({ kneel: 1, crouch: 9.5, bx: 1, lean: 14, head: 16, tw: -6, gx: 13, gy: -7, sw: -88, fF: 3 });
  P.lfBow = f({ kneel: 1, crouch: 9.5, bx: 1, lean: 16, head: 30, tw: -6, gx: 13, gy: -7, sw: -88, fF: 3 });
  for (const n of ['arRoar', 'arRoarH', 'lfStag', 'lfKneel', 'lfBow']) for (const k of ['crown']) if (P[n][k] == null) P[n][k] = 0;
}
// when its fall is shown (felled mid-move, the move plays out first), or null
const fb2FallAt = v => (v && v.fallT != null && v.fallFromT === v.fallT ? Math.max(v.fallT, v.fallShownT) : null);
// how far the water has gone after it is beaten (0 .. 1): after its own fall, the light comes back down
function fb2Gone(V, u, t) {
  const v = V.of(u); if (!v || v.fallT == null || !u.down) return 0;
  const f0 = FALL.bearer ? fb2FallAt(v) : v.fallT;
  return f0 == null ? 0 : clamp((t - f0 - (FALL.bearer ? 3.4 : 0.8)) / 1.8, 0, 1);
}
// the pillar of ice it stands frozen in: see-through, its edges bright, cracks running up it (from e.crack), then
// burst (at e.burst) into slabs and chips thrown out and falling, and a cloud of ice dust
FX_KINDS.fb2Pillar = function (q, e, u, dt, t) {
  const x = e.x, fl = e.y, H = e.h, W = e.w;
  if (dt < e.burst) {
    const top = k => fl - H + Math.round(8 * hash2(Math.round(k * 9), 1, 971));
    for (let xx = -W; xx <= W; xx++) {
      const k = (xx + W) / (2 * W), ty = top(k) + Math.round(Math.abs(xx) / W * 10), edge = Math.abs(xx) >= W - 1;
      for (let y = ty; y <= fl; y++) {
        const hi = (xx + (fl - y) * 0.25) % 13 === 0;
        q.globalAlpha = edge ? 0.9 : hi ? 0.55 : y === ty ? 0.9 : 0.34;
        q.fillStyle = edge || y === ty ? FB2_ICE[1] : hi ? FB2_ICE[0] : FB2_ICE[2];
        q.fillRect(x + xx, y, 1, 1);
      }
    }
    // the cracks, running up from its foot and out from the middle
    const ck = clamp((dt - e.crack) / (e.burst - e.crack), 0, 1);
    if (ck > 0) for (let i = 0; i < 7; i++) {
      let cx = x + (hash2(i, 2, 972) - 0.5) * W * 1.4, cy = fl - 2 - hash2(i, 3, 972) * 20, an = -Math.PI / 2 + (hash2(i, 4, 972) - 0.5) * 1.6;
      const L = H * (0.4 + 0.6 * hash2(i, 5, 972)) * easeIn(ck);
      for (let d = 0; d < L; d++) {
        an += (hash2(i, d >> 2, 973) - 0.5) * 0.5; cx += Math.cos(an); cy += Math.sin(an);
        if (Math.abs(cx - x) > W || cy < fl - H) break;
        q.globalAlpha = 1; q.fillStyle = d > L - 3 ? FB2_ICE[1] : '#ffffff'; q.fillRect(Math.round(cx), Math.round(cy), 1, 1);
      }
    }
    q.globalAlpha = 1;
    return;
  }
  const a = dt - e.burst;
  for (let i = 0; i < 18; i++) {
    const h = j => hash2(i, j, 974), sd = h(1) < 0.5 ? -1 : 1, vx = sd * (40 + 110 * h(2)), vy = -(60 + 130 * h(3)), fy = fl + 2 + Math.round(h(4) * 10);
    let px = x + sd * W * h(5) + vx * a, py = fl - H * h(6) + vy * a + 320 * a * a;
    if (py > fy) { py = fy; px = x + sd * W * h(5) + vx * Math.min(a, 0.5); }
    if (a > 1.1 && (i + Math.floor(a * 12)) % 2) continue;
    if (a > 1.5) continue;
    fbBlock(q, i < 6 ? FB_SLAB : FB_CHUNK, Math.round(px), Math.round(py), i + (py >= fy ? 0 : a * 5 * (i % 2 ? 1 : -1)), i < 6 ? 0.8 + h(7) * 0.4 : 1 + h(7), 999);
  }
  for (let i = 0; i < 70; i++) {
    const h = j => hash2(i, j, 975), an = h(1) * TAU, sp = 30 + 90 * h(2), px = x + Math.cos(an) * sp * a, py = fl - 40 * h(3) + Math.sin(an) * sp * a * 0.5 - 10 * a;
    if (a > 0.9 * h(4) + 0.3) continue;
    q.globalAlpha = 0.6; q.fillStyle = FB2_STEAM[i % 3]; q.fillRect(Math.round(px), Math.round(py), 1, 1);
  }
  q.globalAlpha = 1;
};
// two cold blue points where the visor's slits are
FX_KINDS.fb2Eyes = function (q, e, u, dt, t) {
  const a = (dt < 0.1 ? dt / 0.1 : 1) * (1 - smooth(clamp((u - 0.7) / 0.3, 0, 1)));
  q.globalAlpha = a; q.fillStyle = '#e8fbff';
  q.fillRect(e.x, e.y, 2, 1); q.fillRect(e.x + 4, e.y, 2, 1);
  q.globalAlpha = a * 0.5; q.fillStyle = '#7ad8f0'; q.fillRect(e.x - 1, e.y - 1, 8, 3);
  q.globalAlpha = 1;
};
// the fire leaving the blade: one body of it, lifting off the blade's line, rising through the water, thinning to wisps
FX_KINDS.fb2FireOff = function (q, e, u, dt, t) {
  const k = clamp(dt / e.life, 0, 1), rise = 70 * easeIn(k), ax = e.ax, ay = e.ay - rise, bx = e.bx, by = e.by - rise * 1.15;
  const x0 = Math.floor(Math.min(ax, bx) - 16), y0 = Math.floor(Math.min(ay, by) - 46), W = Math.ceil(Math.abs(bx - ax) + 40), H = Math.ceil(Math.abs(by - ay) + 60);
  const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1, str = 1.4 * (1 - k * k);
  skBlaze(q, x0, y0, W, H, (x, y) => {
    const s = clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1), d = Math.hypot(ax + dx * s - x, ay + dy * s - y), w = (3.6 - 1.6 * s) * (1 + k);
    return d < w ? str * (1.1 - 0.4 * s) * (1 - d / w * 0.6) : 0;
  }, { len: 24, wind: -0.05, seed: 63, t });
};
// the frost coming back over him: pale needles climbing from the floor, higher as it goes, glinting
FX_KINDS.fb2Frost = function (q, e, u, dt, t) {
  const g = easeOut(clamp(dt / 1.2, 0, 1)), f = Math.floor(t * 30);
  for (let i = 0; i < 120; i++) {
    const h = j => hash2(i, j, 976), hy = h(1) * 50, wx = 22 * (1 - hy / 70);
    if (hy > g * 50) continue;
    const px = Math.round(e.x + (h(2) - 0.5) * 2 * wx), py = Math.round(e.y - hy);
    q.fillStyle = h(3) < 0.2 ? '#ffffff' : h(3) < 0.6 ? FB2_ICE[1] : FB2_ICE[2];
    q.globalAlpha = 0.85; q.fillRect(px, py, 1, 1);
    if (hy < 8) { q.fillRect(px, py - 1, 1, 1); if (h(4) < 0.4) q.fillRect(px, py - 2, 1, 1); }
    if (h(5) < 0.04 && (f + i) % 9 === 0) { q.globalAlpha = 1; q.fillStyle = '#ffffff'; q.fillRect(px - 1, py, 3, 1); q.fillRect(px, py - 1, 1, 3); }
  }
  q.globalAlpha = 1;
};

ARRIVE.bearer = {
  len: 3.0,
  keys: [[0, 'idle'], [1.5, 'idle'], [1.72, 'arRoar', 0.22, 'out'], [2.3, 'arRoarH', 0.5], [3.0, 'idle', 0.6]],
  at(v, s, p) {
    // frozen still until it breaks out; the frost light runs up the blade as it wakes
    p.cold = s < 0.55 ? 0 : s < 1.5 ? smooth((s - 0.55) / 0.5) : Math.max(p.cold || 0, 1 - smooth((s - 2.3) / 0.7));
    p.breath = 0;
    // the ice straining: a pixel's shiver as the cracks run
    const dx = s > 1.0 && s < 1.5 && Math.floor(s * 30) % 2 ? 1 : 0;
    return { dx };
  },
  cues: [
    [0, (V, v, t) => {
      Fx.kind('fb2Pillar', { x: v.u.x - 2, y: v.u.y + 1, h: 150, w: 48, crack: 0.95, burst: 1.5, t0: t, life: 3.0 });
      Fx.kind('fb2Breath', { x0: v.u.x + 30, x1: v.u.x - 50, y0: v.u.y - 2, y1: v.u.y, reach: 1.2, seed: 977, t0: t, life: 1.5 });
    }],
    [0.55, (V, v, t) => { Fx.kind('fb2Eyes', { x: v.u.x - 11, y: v.u.y - 82, t0: t, life: 1.0 }); Sfx.play('fgGlint'); V.lights.push({ x: v.u.x - 8, y: v.u.y - 82, r: 30, col: [150, 230, 250], a: 0.35, t0: t, life: 1.0 }); }],
    [0.95, () => { Sfx.play('fgGroan'); Sfx.play('fgCrack', 0.2); Sfx.play('fgCrack', 0.38); }],
    [1.5, (V, v, t) => {
      Sfx.play('fgShatter'); Sfx.play('fgCrash'); Sfx.play('fgFreeze', 0.1);
      V.shake = { t0: t, amp: 6, down: true, len: 0.5 };
      V.lights.push({ x: v.u.x, y: v.u.y - 50, r: 120, col: [210, 245, 255], a: 0.45, t0: t, life: 0.3 });
      Fx.ring({ x: v.u.x, y: v.u.y, t0: t, r0: 10, r1: 90, life: 0.5, tones: FB2_ICE.slice(0, 3) });
      Fx.dust({ x: v.u.x - 20, y: v.u.y, dir: -1, n: 8, t0: t }); Fx.dust({ x: v.u.x + 20, y: v.u.y, dir: 1, n: 8, t0: t });
    }],
    [2.9, (V, v, t) => { Sfx.play('fbStep'); Fx.dust({ x: v.u.x - 10, y: v.u.y, dir: -1, n: 5, t0: t }); }],
  ],
};

FALL.bearer = {
  len: 4.2, lie: 1.4,
  keys: [[0, 'lfStag'], [0.3, 'lfStag', 0.3, 'out'], [0.72, 'lfKneel', 0.42, 'in'], [1.0, 'lfKneel', 0.28, 'out'], [3.6, 'lfBow', 2.2]],
  at(v, s, p) {
    p.flLit = s < 1.4 ? 1 : 0;
    // the ember: one last flare, then out, slowly, a flicker at the very end
    p.flEmber = s < 1.85 ? 1 : s < 3.4 ? (1 - smooth((s - 1.85) / 1.55)) * (s > 3.0 && Math.floor(s * 15) % 3 === 0 ? 0.5 : 1) : 0;
    p.cold = s < 3.0 ? 0 : smooth((s - 3.0) / 1.0);
    return {};
  },
  cues: [
    [0, (V, v, t) => Fx.kind('fb2Steam', { x: v.x, y: v.y - 30, n: 24, spread: 2.2, seed: 981, hot: true, t0: t, life: 0.6 })],
    [0.72, (V, v, t) => { Sfx.play('fbStep'); Sfx.play('fgBoom', 0.02); V.shake = { t0: t, amp: 3, down: true, len: 0.3 }; Fx.dust({ x: v.x - 14, y: v.y, dir: -1, n: 6, t0: t }); Fx.dust({ x: v.x + 10, y: v.y, dir: 1, n: 6, t0: t }); Fx.kind('fb2Bubbles', { x: v.x, y: v.y - 6, n: 14, seed: 982, t0: t, life: 1.2 }); }],
    // the fire lifts off the blade and goes
    [1.4, (V, v, t) => {
      const B = v.st && v.st.fbBlade; if (!B) return;
      Fx.kind('fb2FireOff', { ax: v.x + B.a.x, ay: v.y + B.a.y, bx: v.x + B.b.x, by: v.y + B.b.y, t0: t, life: 1.5 });
      Sfx.play('fgSteam'); Sfx.play('fbLit', 0.02);
    }],
    [2.2, (V, v, t) => Fx.kind('fb2Steam', { x: v.x - 6, y: v.y - 60, n: 40, spread: 1.4, seed: 983, t0: t, life: 1.4 })],
    // its last heartbeat
    [1.85, (V, v, t) => {
      Sfx.play('fgHeart'); Sfx.play('fgEmber', 0.05);
      const x = v.x - 5, y = v.y - 30;
      Fx.ring({ x, y, t0: t, r0: 4, r1: 70, ry: 0.9, life: 0.7, tones: ['#fff0b0', '#ffb050', '#c8401a'] });
      Fx.ring({ x, y, t0: t + 0.22, r0: 4, r1: 46, ry: 0.9, life: 0.5, tones: ['#ffe8a0', '#e8903a', '#8a3010'] });
      V.lights.push({ x, y, r: 110, col: [255, 180, 90], a: 0.5, t0: t, life: 0.5 });
    }],
    [2.6, () => Sfx.play('fgHeart')],
    [3.0, (V, v, t) => { Fx.kind('fb2Frost', { x: v.x - 2, y: v.y, t0: t, life: 2.8 }); Sfx.play('fgFreeze'); }],
    [3.8, (V, v, t) => { Sfx.play('fgGlint'); }],
  ],
};
