'use strict';
// NIGHT HUNT (v0.72.0; remade v0.74.0, rebuilt v0.74.1), the archer and the healer: their pair move (plan 28). It plays
// as a scene in the Nightwood (painted here), through js/pairscene.js, with effects of its own here, every one drawn
// for this move.
// v0.74.0, the user: "it needs to be more than just shooting arrows ... the archer's bow getting charged up with light
// energy and shooting a giant beam of light". The dark stays (the user: "the idea of the darkness is pretty cool").
// v0.74.1, the user: the beam "was just an idea, i want them to do a bunch of other cool stuff during it too", and "i
// dont know why the archer is in melee range": she stays far back in the dark and shoots. The user picked every idea:
// a special arrow out of her quiver at the start, the healer's aura on her, sniping in a lighthouse sweep, a ricochet
// through the trees, mirror motes, bell-lit arrows in a spiral, the comet throw, and a cage of arrows.
// The WOW moment: the light poured into her bow grows it into a bow of light taller than the trees; she draws it on
// one knee and lets go a beam as wide as a door that burns a road through the dark and through every one of them.
//
//   the pose       the healer lifts her lantern. The archer reaches back into her quiver and pulls out one arrow
//                  that isn't like the others, its head glowing, and holds it up. The healer pours a little of her
//                  light over her: an aura of green and amber round her, there the whole time after.
//   dark           everything goes black but the lantern's light and the archer's aura, far back in the dark.
//   lighthouse     the healer holds the lantern high and its light turns like a lighthouse from one of them to the
//                  next; each time it finds one, a shot out of the dark, a line of light back to the archer. Marked.
//   ricochet       one arrow off a tree, through the first, off a tree, through the next, and on, a green zigzag.
//   mirror motes   the healer scatters motes of light into the air between them; the archer's two arrows bounce mote
//                  to mote and come at them from where they aren't looking.
//   bell-lit       a volley up into the dark; the healer rings her bell and each arrow turns into light and splits
//                  in three; they come down on them as one turning spiral.
//   the throw      the healer whirls her light over her head and flings it through all of them, a ball of it with a
//                  long ribbon behind; the archer shoots into it and it bursts. It comes back to the lantern.
//   the gift       the archer kneels in front of her, bow up. The lantern's light pours into the bow; its limbs grow
//                  out of light, taller than the trees. She draws. A breath where everything goes still.
//   the beam       she lets go. White, then black. A beam of light across the whole field, through every one of them;
//                  it pushes her back on her knee, the healer bracing behind her. Every mark bursts.
//   the cage       she lobs arrows into the ground all round them; the healer's light runs up out of each and joins
//                  them into a cage of light, and it snaps shut on them. and it snaps shut on them.
//   the finale     (v0.74.2, the user: "there should be one more thing to climax after the cage"; picked all four)
//                  the cage crushes into one burning knot over them. The healer puts her hand on the archer's bow
//                  ("Together.") and they draw the special arrow; it goes through the knot and carries it up over the
//                  trees, where it blooms into a great green moon. The bell; a pillar of moonlight down on them
//                  (Blind). The healer throws her light up into the moon and it turns into a rising sun: daylight
//                  floods the forest.
//   after          the light comes back to the forest slowly, the mist glowing; back to back, the lantern lit again.

const NH = {
  pose: 4.1, reach: 4.3, show: 4.55, buff: 4.85, dark: 5.45,
  turn: 5.6, snipe: [5.88, 6.24, 6.6],
  rico: 6.98, ricoHit: [7.14, 7.3, 7.46],
  scatter: 7.72, moteShot: 8.02, moteHit: 8.3,
  volley: 8.6, toll: 8.82, spiral: [9.05, 9.17, 9.29],
  whirl: 9.45, fling: 9.95, meet: 10.33, comeback: 10.8,
  walk: 10.45, kneel: 10.95, pour: 11.05, grow: 11.35, surge: 12.2, draw: 12.35, full: 13.05, hush: 13.4,
  loose: 13.7, rays: [13.75, 13.95, 14.15, 14.35, 14.55, 14.75], thin: 14.75, break: 15.0,
  cage: 15.2, posts: [15.3, 15.38, 15.46, 15.54, 15.62, 15.7], link: 15.95, pop: 16.35,
  two: 16.6, shot: 17.15, moon: 17.5, toll2: 17.78, pillar: 17.95, throw: 18.3, dawn: 18.62,
  after: 19.15, light: 18.65, home: 20.75, finish: 21.95,
};
const NH_GREEN = ['#0e2414', '#1f5a26', '#3fae3a', '#9ae878', '#f0ffe0'];          // hers
const NH_AMBER = ['#3a1a06', '#c06a10', '#f0a830', '#ffe9a8', '#ffffff'];          // the lantern's
const NH_KNEEL = [262, 288];          // where the archer kneels to take the light (the healer behind her)
const NH_BACK = [130, 286];           // where she shoots from in the dark

MOVES.nightHunt = (function () {
  const B = [];
  // the archer's whole track rides on the first blow (times from its moment)
  const track = [
    // the special arrow: reached for over her shoulder, held up
    [NH.reach - 0.08, 'nhReach', 0.12], [NH.show, 'nhShow', 0.1, 'out'], [NH.buff + 0.35, 'ready', 0.2],
    // the lighthouse: a shot each time the light finds one
    ...NH.snipe.flatMap(s => [[s - 0.2, 'draw', 0.06], [s - 0.1, 'full', 0.05], [s - 0.04, 'loose', 0.03, 'in'], [s + 0.08, 'looseF', 0.08, 'out']]),
    // the ricochet
    [NH.rico - 0.25, 'draw', 0.08], [NH.rico - 0.12, 'full', 0.06], [NH.rico, 'loose', 0.03, 'in'], [NH.rico + 0.12, 'looseF', 0.1, 'out'],
    // two into the motes
    [NH.moteShot - 0.15, 'full', 0.06], [NH.moteShot, 'loose', 0.03, 'in'], [NH.moteShot + 0.04, 'full', 0.03], [NH.moteShot + 0.08, 'loose', 0.03, 'in'], [NH.moteShot + 0.2, 'looseF', 0.1, 'out'],
    // the volley up
    [NH.volley - 0.25, 'drawUp', 0.08], [NH.volley - 0.12, 'fullUp', 0.06], [NH.volley, 'looseUp', 0.03, 'in'], [NH.volley + 0.14, 'looseUpF', 0.12, 'out'], [NH.volley + 0.45, 'ready', 0.2],
    // into the thrown light
    [NH.meet - 0.32, 'draw', 0.08], [NH.meet - 0.16, 'full', 0.06], [NH.meet - 0.04, 'loose', 0.03, 'in'], [NH.meet + 0.1, 'looseF', 0.1, 'out'],
    // the gift and the beam
    [NH.kneel - 0.1, 'nhKnee', 0.25], [NH.draw, 'nhKnDraw', 0.5], [NH.full, 'nhKnFull', 0.3], [NH.loose, 'nhKnLoose', 0.03, 'in'], [NH.loose + 0.25, 'nhKnPush', 0.2],
    [NH.break, 'knLooseF', 0.2],
    // the cage: three lobs, two arrows each
    [NH.cage - 0.05, 'drawUp', 0.08], ...[0, 2, 4].flatMap(i => [[NH.posts[i] - 0.17, 'fullUp', 0.04], [NH.posts[i] - 0.13, 'looseUp', 0.02, 'in']]),
    [NH.posts[5] + 0.05, 'looseUpF', 0.1, 'out'], [NH.link - 0.1, 'ready', 0.2], [NH.pop - 0.05, 'braced', 0.05, 'in'],
    // one bow, two hands: the special arrow drawn with the healer's hand on the bow; into the knot
    [NH.two - 0.05, 'draw', 0.15], [NH.two + 0.3, 'full', 0.15], [NH.shot, 'loose', 0.03, 'in'], [NH.shot + 0.15, 'looseF', 0.1, 'out'],
    [NH.shot + 0.5, 'drawUp', 0.25], [NH.dawn + 0.1, 'braced', 0.08, 'in'], [NH.dawn + 0.45, 'ready', 0.25],
    [NH.after, 'nhB2B', 0.3], [NH.home - 0.1, 'ready', 0.2],
  ];
  B.push({ at: NH.snipe[0], input: 'auto', beat: true, wt: 0, nhTrack: true, keys: track.map(k => [+(k[0] - NH.snipe[0]).toFixed(3), ...k.slice(1)]) });
  // the lighthouse: one of them each time the light finds one (each marked)
  NH.snipe.forEach((at, j) => B.push({ at, input: 'auto', hop: j, wt: 3, str: 0.4, mag: 0.35, nhSnipe: j, keys: [] }));
  // the ricochet: one after another
  NH.ricoHit.forEach((at, j) => B.push({ at, input: 'auto', hop: j, wt: 2, str: 0.35, mag: 0.3, nhRico: j, keys: [] }));
  // off the motes, into all of them
  B.push({ at: NH.moteHit, input: 'auto', hop: 0, all: true, wt: 4, str: 0.4, mag: 0.4, el: 'light', nhMote: true, keys: [] });
  // the bell-lit spiral, in three waves
  NH.spiral.forEach((at, j) => B.push({ at, input: 'auto', partner: j === 1, hop: 0, all: true, wt: 2, str: 0.3, mag: 0.25, el: 'light', nhSpiral: j, keys: [] }));
  // the healer's light flung through all of them; her arrow into it, and it bursts
  B.push({ at: NH.meet - 0.1, input: 'auto', partner: true, hop: 0, all: true, wt: 4, str: 0.4, mag: 0.4, el: 'light', nhComet: true, keys: [] });
  B.push({ at: NH.meet + 0.03, input: 'auto', hop: 0, all: true, wt: 5, str: 0.5, mag: 0.5, el: 'light', nhFlare: true, keys: [] });
  // the beam: on all of them, again and again while it pours (the first the hardest)
  NH.rays.forEach((at, j) => B.push({ at, input: 'auto', hop: 0, all: true, wt: j ? 2 : 8, str: j ? 0.32 : 0.7, mag: j ? 0.28 : 0.6, el: 'light', nhRay: j, keys: [] }));
  // the cage snapping shut into a knot; the moon's pillar down on them (blinded); the dawn
  B.push({ at: NH.pop, input: 'auto', partner: true, hop: 0, all: true, wt: 4, mag: 0.4, str: 0.4, el: 'light', nhKnot: true, keys: [] });
  B.push({ at: NH.pillar, input: 'auto', partner: true, hop: 0, all: true, wt: 9, mag: 1.0, str: 0.5, el: 'light', inflict: { id: 'blind', n: 1 }, nhPop: true, keys: [] });
  B.push({ at: NH.dawn, input: 'auto', hop: 0, all: true, wt: 6, mag: 0.8, str: 0.5, el: 'light', reap: 1, nhDawn: true, keys: [] });
  return {
    name: 'Night Hunt', who: 'archer', reach: 56, cost: 0, delay: 1.6, kind: 'ult', noCut: true, charged: true, hops: true,
    hint: 'With Celestia. Deals massive damage across all enemies. Press the keys while you both charge up.',
    note: "It can Blind every enemy for 1 turn. Uses up all Marks: the last hit deals +100% damage for each. Once per fight. Uses both full ultimate rings and Celestia's turn. Both must be in the front three.",
    lead: [[0.14, 'ready', 0.12], [1.5, 'idle', 0.01], [2.0, 'ready', 0.3], [NH.pose - 0.1, 'nock', 0.12], [NH.reach - 0.2, 'ready', 0.1]],
    blows: B,
    tail: [[NH.finish - NH.dawn - 0.6, 'idle', 0.3]], end: 0.9,
    pair: { who: 'healer', area: 'nightwood', beatLand: true, portAt: 1.05, bannerOut: 1.0, finish: NH.finish,
      place: { actor: [204, 284], partner: [240, 292] },
      lines: [[2.5, 'archer', 'Give me your light.', 0.8], [3.3, 'healer', 'All of it?', 0.7], [NH.pour + 0.45, 'archer', 'All of it.', 0.75], [NH.two - 0.15, 'healer', 'Together.', 0.6]],
      title: [NH.pose + 0.05, [['NIGHT', 'archer'], ['HUNT', 'healer']], 1.0],
      slow: [[NH.show, 0.4, 0.3], [NH.meet - 0.02, 0.3, 0.3], [NH.hush, 0.28, 0.45], [NH.loose - 0.02, 0.34, 0.35], [NH.pop - 0.02, 0.3, 0.2], [NH.shot - 0.02, 0.3, 0.3], [NH.pillar - 0.02, 0.22, 0.3], [NH.dawn - 0.02, 0.3, 0.4]],
      cutins: [[NH.surge - 0.25, 'healer', 0.45, { y: 236, side: -1 }], [NH.full - 0.15, 'archer', 0.45, { y: 236, side: 1 }]],
      shots: [
        [1.6, 'wide', 1.1, 0, 0.03],
        [2.4, 'pair', 2.0, 0.5, 0.04],
        [NH.pose - 0.1, 'pair', 2.4, 0.15, 0.03],
        [NH.reach - 0.05, 'actor', 2.6, 0.25, 0.02, { dy: -14 }],          // the special arrow
        [NH.buff - 0.05, 'pair', 2.1, 0.3, 0.03, { dy: -8 }],          // the aura
        [NH.dark + 0.05, 'wide', 1.2, 0.3, 0.02, { dx: 10 }],          // the lighthouse, the shots out of the dark
        [NH.rico - 0.1, 'wide', 1.05, 0.2, 0.02, { dx: 30, dy: -20 }],          // through the trees
        [NH.scatter - 0.1, 'wide', 1.15, 0.2, 0.02, { dx: 20, dy: -10 }],          // the motes
        [NH.volley - 0.15, 'actorUp', 1.6, 0.2, 0.03],          // the volley up
        [NH.toll - 0.05, 'foes', 1.15, 0.2, 0.02, { dy: -50 }],          // the spiral down
        [NH.whirl - 0.1, 'partner', 1.9, 0.25, 0.03, { dy: -12 }],          // her light whirled over her head
        [NH.fling - 0.02, 'wide', 1.1, 0.3, 0.02, { dx: 40, dy: -10 }],          // flung through them
        [NH.walk + 0.35, 'pair', 1.8, 0.4, 0.02, { dx: 20 }],          // into the light
        [NH.grow - 0.05, 'actor', 1.55, 0.4, 0.03, { dy: -18 }],          // the bow growing: all of it in the frame
        [NH.draw, 'actor', 2.1, 0.7, 0.05, { dx: -6, dy: -10 }],          // in on her as she draws
        [NH.hush, 'actor', 2.8, 0.12, 0.02, { dx: -4, dy: -4 }],          // the breath
        [NH.loose - 0.01, 'wide', 1.05, 0.05, 0.015, { dx: 40 }],          // the beam, all the way across
        [NH.rays[3], 'foes', 1.3, 0.45, 0.02],
        [NH.break + 0.05, 'wide', 1.1, 0.3, 0.02, { dx: 30 }],          // the arrows lobbed round them
        [NH.link - 0.05, 'foes', 1.3, 0.3, 0.02, { dy: -10 }],          // the cage
        [NH.two - 0.2, 'pair', 2.1, 0.3, 0.03, { dy: -10 }],          // one bow, two hands
        [NH.shot - 0.02, 'wide', 1.0, 0.35, 0.02, { dx: 30, dy: -70 }],          // up with the knot; the moon
        [NH.pillar - 0.06, 'foes', 1.1, 0.12, 0.03, { dy: -40 }],          // its pillar down on them
        [NH.throw - 0.05, 'wide', 0.95, 0.4, 0.02, { dx: 20, dy: -60 }],          // the dawn
        [NH.after + 0.4, 'pair', 2.4, 0.6, 0.03],
        [NH.home - 0.1, 'pair', 1.8, 0.5],
      ],
      frames: [
        [NH.snipe[0], 'speed', 0.2, { at: 'foes', col: '#e0ffd0', a: 0.25 }],
        [NH.spiral[0], 'speed', 0.3, { at: 'foes', col: '#fff4d0', a: 0.4 }],
        [NH.meet, 'speed', 0.35, { at: 'foes', col: '#ffe0a0', a: 0.45 }],
        [NH.loose, 'impact', 0.08, { at: 'foes' }], [NH.loose + 0.08, 'speed', 0.7, { at: 'foes', col: '#fff4d0', a: 0.5 }],
        [NH.pop, 'speed', 0.3, { at: 'foes', col: '#ffe0a0', a: 0.35 }],
        [NH.pillar, 'impact', 0.07, { at: 'foes' }], [NH.pillar + 0.07, 'speed', 0.5, { at: 'foes', col: '#e0ffd0' }],
        [NH.dawn + 0.02, 'speed', 0.8, { at: 'foes', col: '#fff0c0', a: 0.5 }],
      ],
      path(A) {
        const H = A.home.actor, M = A.home.partner, K = NH_KNEEL, ar = [[0, H[0], H[1], 'cut', 0, false]];
        // she backs off into the dark, and shoots from there the whole hunt
        ar.push([NH.buff + 0.25, H[0], H[1], 'cut', 0, false], [NH.dark + 0.1, NH_BACK[0], NH_BACK[1], 'out', 0, false]);
        // into the light, in front of the healer, and down on one knee
        ar.push([NH.walk, NH_BACK[0], NH_BACK[1], 'cut', 0, false], [NH.kneel, K[0], K[1], 'io', 0, false]);
        // the beam's kick: pushed back along the floor on her knee
        ar.push([NH.loose, K[0], K[1], 'cut', 0, false], [NH.loose + 0.35, K[0] - 16, K[1], 'out', 0, false]);
        // after: back to back with her, the lantern up between them; then home
        ar.push([NH.after, K[0] - 16, K[1], 'cut', 0, false], [NH.after + 0.3, 212, 290, 'out', 0, true]);
        ar.push([NH.home, 212, 290, 'cut', 0, true], [NH.home + 0.45, H[0], H[1], 'io', 0, false]);
        // the healer: a step back behind where the archer will kneel; braced against the beam with her; home
        const pr = [[0, M[0], M[1], 'cut', 0, false], [NH.walk + 0.1, M[0], M[1], 'cut', 0, false], [NH.kneel, 228, 294, 'io', 0, false],
          [NH.loose + 0.04, 228, 294, 'cut', 0, false], [NH.loose + 0.4, 218, 294, 'out', 0, false],
          [NH.two - 0.3, 218, 294, 'cut', 0, false], [NH.two - 0.05, 236, 293, 'out', 0, false],
          [NH.after, 236, 293, 'cut', 0, false], [NH.after + 0.3, 230, 292, 'out', 0, false], [NH.home, 230, 292, 'cut', 0, false], [NH.home + 0.45, M[0], M[1], 'io', 0, false]];
        return { actor: ar, partner: pr };
      },
      // the healer's own track
      keys: [
        [0.2, 'ready', 0.14], [1.5, 'idle', 0.01], [2.0, 'ready', 0.3], [NH.pose - 0.15, 'raiseUp', 0.12], [NH.pose, 'raise', 0.06, 'in'], [NH.pose + 0.4, 'raiseF', 0.2],
        // her light poured over the archer
        [NH.buff - 0.12, 'raiseUp', 0.1], [NH.buff, 'flareOut', 0.06, 'in'], [NH.buff + 0.45, 'ready', 0.25],
        // the lighthouse: held high, turning
        [NH.turn - 0.1, 'raiseUp', 0.1], [NH.turn, 'raise', 0.06], [NH.snipe[2] + 0.25, 'ready', 0.2],
        // the motes scattered
        [NH.scatter - 0.12, 'raiseUp', 0.08], [NH.scatter, 'flareOut', 0.05, 'in'], [NH.scatter + 0.4, 'ready', 0.2],
        // the bell
        [NH.toll - 0.2, 'tollUp', 0.1], [NH.toll, 'toll', 0.04, 'in'], [NH.toll + 0.22, 'tollF', 0.12, 'out'],
        // the whirl over her head and the throw; caught back
        [NH.whirl - 0.12, 'raiseUp', 0.1], [NH.whirl, 'raise', 0.05], [NH.fling - 0.03, 'flareOut', 0.05, 'in'], [NH.fling + 0.2, 'point', 0.15],
        [NH.comeback - 0.05, 'raise', 0.06, 'in'], [NH.comeback + 0.12, 'ready', 0.1],
        // the gift
        [NH.pour - 0.1, 'flareOut', 0.15], [NH.surge - 0.18, 'raiseUp', 0.1], [NH.surge, 'raise', 0.05, 'in'], [NH.surge + 0.3, 'flareOut', 0.2],
        [NH.loose + 0.02, 'braced', 0.05, 'in'], [NH.break, 'ready', 0.3],
        // the cage lit and shut
        [NH.link - 0.15, 'raiseUp', 0.1], [NH.link, 'raise', 0.05, 'in'], [NH.pop - 0.03, 'flareOut', 0.04, 'in'],
        // her hand on the archer's bow; the bell for the pillar; her light thrown up into the moon
        [NH.two - 0.1, 'point', 0.15], [NH.shot + 0.2, 'ready', 0.2],
        [NH.toll2 - 0.2, 'tollUp', 0.1], [NH.toll2, 'toll', 0.04, 'in'], [NH.toll2 + 0.2, 'tollF', 0.1, 'out'],
        [NH.throw - 0.18, 'raiseUp', 0.12], [NH.throw, 'raise', 0.04, 'in'], [NH.dawn + 0.1, 'raiseF', 0.25],
        [NH.after + 0.2, 'raiseUp', 0.3], [NH.home - 0.1, 'ready', 0.2], [NH.finish - 0.5, 'idle', 0.3],
      ],
      fx: (V, a, t, due) => NightFx.act(V, a, t, due),
      land: (V, e) => NightFx.land(V, e),
    },
  };
})();
PAIR_MOVES['archer+healer'] = 'nightHunt';
// hers: reaching back into her quiver; the special arrow held up in front of her; on one knee with the bow straight
// up and no arrow (taking the light); drawing it; full and leaning back into it; the loose, flung back; held against
// the beam's push; back to back after, turned away
if (typeof ARCH_POSES !== 'undefined') {
  const P = ARCH_POSES;
  P.nhReach = castPose(Object.assign({}, P.idle, { lean: -1, tip: -3, rEx: -4, rEy: -30, rHx: -7, rHy: -36 }));
  P.nhShow = castPose(Object.assign({}, P.idle, { lean: 1, tip: -5, drop: 1, rEx: 3, rEy: -27, rHx: 7, rHy: -33 }));
  P.nhKnee = castPose(archAim(10, -22, -4, 0, { ff: 8, fb: -8, drop: 6, lean: 0, wk: 0, rEx: -6, rEy: -17, rHx: -3, rHy: -13, glow: 0.3 }));
  P.nhKnDraw = castPose(archAim(10, -21, 0, 0.55, { ff: 8, fb: -8, drop: 7, lean: -1, glow: 0.6 }));
  P.nhKnFull = castPose(archAim(11, -21, 0, 1, { ff: 9, fb: -9, drop: 7, lean: -3, tip: -5, glow: 1 }));
  P.nhKnLoose = castPose({ ff: 9, fb: -10, drop: 7, lean: -4, tip: -8, lEx: 7, lEy: -23, lHx: 12, lHy: -21, wa: 0, pull: 0, wk: 0, rEx: -9, rEy: -23, rHx: -13, rHy: -26, glow: 1 });
  P.nhKnPush = castPose(Object.assign({}, P.nhKnLoose, { lean: -2, tip: -5, rEx: -8, rEy: -21, rHx: -11, rHy: -23 }));
  P.nhB2B = castPose(Object.assign({}, P.ready, { lean: -1, drop: 1 }));
}

const NightFx = {
  k: 0, pools: [],
  scene() { const S = typeof PairScene !== 'undefined' ? PairScene.S : null; return S && S.ported ? S : null; },
  at(u, T) { return (typeof PairScene !== 'undefined' && PairScene.posAt(u, T)) || { x: u.x, y: u.y, up: 0 }; },
  foes(V, S) { return (S ? S.foes : V.F.living('enemy')).filter(u => !u.down && !(typeof PairScene !== 'undefined' && PairScene.hides(u))); },
  foeOf(S, a, k) { return S && S.foes.length ? S.foes[((k % S.foes.length) + S.foes.length) % S.foes.length] : a.target; },
  hitOf(V, u) { const A = V.artOf(u), v = V.of(u); return { x: u.x - (A.hitX || 5), y: u.y - (A.hitY || 25) + ((v && v.lift) || 0) }; },
  // how lit a point is (0 dark .. 1 in the light)
  lit(x, y) {
    let f = 0;
    for (const p of this.pools) { const d = Math.hypot((x - p.x) / p.rx, (y - p.y) / p.ry); if (d < 1) f = Math.max(f, (1 - d) * 1.8 * (p.a || 1)); }
    return clamp(1 - this.k + this.k * f, 0, 1);
  },
  // her bow as it is drawn this frame, on the stage: the grip, the nock, the arrowhead, which way it aims (u) and
  // which way its limbs run (n)
  bow(V, a) {
    const v = V.of(a.actor);
    if (!v || !v.p || typeof archRig !== 'function') return null;
    const G = archRig(v.p), B = G.bow, f = v.flip ? -1 : 1, W = p => ({ x: v.x + p.x * f, y: v.y + (v.lift || 0) + p.y });
    return { g: W(G.handL), nock: W(B.nockAt), head: W(B.head), hand: W(G.hand), u: { x: B.u.x * f, y: B.u.y }, n: { x: B.n.x * f, y: B.n.y }, pull: B.pull, v };
  },
  // where her arrows leave the bow at T (from where she stands then): straight ahead, or up
  muzzle(a, T, up) { const o = this.at(a.actor, T); return up ? { x: o.x + 8, y: o.y - 32 - o.up } : { x: o.x + 13, y: o.y - 21 - o.up }; },
  // (v0.74.1) the thrown light's path: s from 0 to 7 along its points (a smooth curve through all of them)
  comet(C, s) {
    const W = C.W, n = W.length - 1, i = clamp(Math.floor(s), 0, n - 1), f = clamp(s - i, 0, 1), P = j => W[clamp(j, 0, n)];
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2), f2 = f * f, f3 = f2 * f;
    const cr = (a0, a1, a2, a3) => 0.5 * (2 * a1 + (-a0 + a2) * f + (2 * a0 - 5 * a1 + 4 * a2 - a3) * f2 + (-a0 + 3 * a1 - 3 * a2 + a3) * f3);
    return { x: cr(p0[0], p1[0], p2[0], p3[0]), y: cr(p0[1], p1[1], p2[1], p3[1]) };
  },
  cometS(C, dt) { return dt < C.out ? 2.5 * (dt / C.out) : 2.5 + 4.5 * smooth(clamp((dt - C.out) / (C.life - C.out), 0, 1)); },
  // (v0.74.1) a point along a timed path [{ x, y, T }, ...]
  along(pts, T) {
    if (T <= pts[0].T) return { x: pts[0].x, y: pts[0].y, i: 0 };
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i], q = pts[i + 1];
      if (T <= q.T) { const k = (T - p.T) / Math.max(1e-4, q.T - p.T); return { x: lerp(p.x, q.x, k), y: lerp(p.y, q.y, k), i }; }
    }
    const L = pts[pts.length - 1]; return { x: L.x, y: L.y, i: pts.length - 1, end: true };
  },
  bowOf(V, a) { const v = V.of(a.actor); return v ? V.bladeAt(v) : { x: a.actor.x + 10, y: a.actor.y - 24 }; },
  lampOf(V, a) { const v = V.of(a.partner); return v ? V.bladeAt(v) : { x: a.partner.x + 12, y: a.partner.y - 30 }; },
  act(V, a, t, due) {
    const T0 = a.t0, S = this.scene(), A = S ? PairScene.api(S) : null, hv = V.of(a.partner);
    const live = b => b && !(a.done && a.blows.indexOf(b) >= a.bi);
    const at = k => T0 + NH[k];
    const es = this.foes(V, S), cs = () => (es.length ? es.map(u => this.hitOf(V, u)) : [{ x: 460, y: 260 }]);
    // ---- the pose: the lantern lifted, a ring of its light out round her
    if (due('nh-pose', at('pose'))) {
      const T = at('pose');
      Sfx.play('rvGlint', T - t); Sfx.play('csLock', T - t + 0.1);
      Fx.kind('nhLampRing', { a, t0: T, life: 0.7, R: 70, seed: 3 });
      V.lights.push({ follow: hv, r: 90, col: [255, 200, 120], a: 0.3, t0: T, life: 0.8 });
    }
    // ---- (v0.74.1) the special arrow out of her quiver, held up; the healer's light poured over her, her aura
    if (due('nh-reach', at('reach'))) {
      const T = at('reach');
      Sfx.play('windA', T - t); Sfx.play('csLock', at('show') - t); Sfx.play('rvGlint', at('show') - t + 0.02);
      Fx.kind('nhSpecial', { over: true, a, t0: T, show: at('show'), life: NH.buff + 0.35 - NH.reach, seed: 170 });
    }
    if (due('nh-buff', at('buff'))) {
      const T = at('buff');
      Sfx.play('ignite', T - t + 0.1); Sfx.play('rvGlint', T - t + 0.25); Sfx.play('gWind', T - t);
      Fx.kind('nhGift', { over: true, a, t0: T, life: 0.5, seed: 171 });
      Fx.kind('nhAura', { over: true, a, T0, t0: T + 0.2, life: NH.finish - NH.buff, seed: 172 });
      V.lights.push({ follow: V.of(a.actor), r: 110, col: [190, 255, 170], a: 0.35, t0: T + 0.2, life: 0.6 });
    }
    // ---- dark: everything goes black but her light; her lamp's own glow over it all
    if (due('nh-dark', at('dark'))) {
      const T = at('dark');
      Sfx.play('gust', T - t); Sfx.play('gWind', T - t);
      a.nhDark = Fx.kind('nhDark', { over: true, a, T0, t0: T, life: NH.finish - NH.dark + 0.5, aims: [], flash: [], holds: [], seed: 5 });
      Fx.kind('nhLamp', { over: true, a, T0, t0: T, life: NH.finish - NH.dark + 0.5, seed: 6 });
      Fx.kind('nhMist', { over: true, t0: T, life: NH.finish - NH.dark, T0, seed: 8 });
      // her aura: a faint glow of her in the dark, so she is seen (just) where she shoots from
      a.nhDark.holds.push(T2 => { const o = this.at(a.actor, T2); return T2 > at('walk') ? null : { x: o.x, y: o.y - 18 - o.up, rx: 20, ry: 28, a: 0.5, warm: 0 }; });
    }
    const D = a.nhDark;
    // ---- the lighthouse: the lantern held high, its light turning onto each in turn; a shot out of the dark at each
    if (D && due('nh-turn', at('turn'))) {
      const T = at('turn');
      NH.snipe.forEach((s, j) => D.aims.push({ T: T0 + s - 0.22, u: this.foeOf(S, a, j) }));
      D.aims.push({ T: T0 + NH.snipe[2] + 0.3, u: null });
      Fx.kind('nhHouse', { over: true, a, t0: T, life: NH.snipe[2] + 0.45 - NH.turn, seed: 173 });
      Sfx.play('windA', T - t); Sfx.play('csLock', T - t);
    }
    NH.snipe.forEach((s, j) => {
      if (!due('nh-sn' + j, T0 + s - 0.04)) return;
      const T = T0 + s - 0.04, m = this.muzzle(a, T), u = this.foeOf(S, a, j);
      Sfx.play('twang', T - t); Sfx.play('crack', T - t + 0.04);
      Fx.kind('nhMuzzle', { over: true, x: m.x, y: m.y, t0: T, life: 0.22, dir: 1, seed: 180 + j });
      Fx.kind('nhSnipe', { over: true, u, x0: m.x, y0: m.y, t0: T, fly: 0.04, life: 0.7, seed: 183 + j });
      if (D) D.flash.push({ T, x: m.x, y: m.y, rx: 30, ry: 26, life: 0.25 });
    });
    // ---- the ricochet: off a trunk, through one, off a trunk, through the next
    if (due('nh-rico', at('rico') - 0.02)) {
      const T = at('rico') - 0.02, m = this.muzzle(a, T), pts = [{ x: m.x, y: m.y, T }];
      const near = NW_TREES.filter(r => r[2] < 0.75);
      NH.ricoHit.forEach((h, j) => {
        const u = this.foeOf(S, a, j), c = this.hitOf(V, u), p = pts[pts.length - 1], mx = (p.x + c.x) / 2;
        const tr = near.reduce((b, r) => (Math.abs(r[0] - mx) < Math.abs(b[0] - mx) ? r : b), near[0]);
        pts.push({ x: tr[0] + (p.x < c.x ? 1 : -1) * tr[1] * 0.3, y: 150 + 40 * hash2(j, 1, 190), T: (p.T + T0 + h) / 2, b: true });
        pts.push({ x: c.x, y: c.y, T: T0 + h, hit: true });
      });
      const L = pts[pts.length - 1]; pts.push({ x: L.x + 140, y: L.y - 90, T: L.T + 0.12 });
      Sfx.play('twang', T - t); Sfx.play('windB', T - t + 0.02);
      for (const p of pts) if (p.b) Sfx.play('csLock', p.T - t);
      Fx.kind('nhBounce', { over: true, pts, t0: T, life: L.T + 0.4 - T, seed: 191 });
    }
    // ---- the mirror motes: scattered into the air; her two arrows off them, three each, into them
    if (due('nh-scatter', at('scatter'))) {
      const T = at('scatter'), lp = this.lampOf(V, a), C = cs(), xa = Math.min(...C.map(c => c.x)), m = [];
      for (let i = 0; i < 8; i++) m.push({ x: lerp(190, xa - 30, (i + 0.5) / 8) + (hash2(i, 1, 200) - 0.5) * 20, y: (i % 2 ? 160 : 222) + (hash2(i, 2, 200) - 0.5) * 30 });
      a.nhMotes = m;
      a.nhMoteFx = Fx.kind('nhMotes', { over: true, a, m, from: lp, t0: T, used: [], life: NH.moteHit - NH.scatter + 0.4, seed: 201 });
      Sfx.play('rvGlint', T - t); Sfx.play('windA', T - t + 0.05);
      if (D) D.holds.push(T2 => (T2 < T + 0.2 || T2 > at('moteHit') + 0.2 ? null : { x: (190 + xa) / 2, y: 195, rx: (xa - 190) / 2 + 20, ry: 60, a: 0.35, warm: 0.6 }));
    }
    [0, 1].forEach(k => {
      if (!due('nh-ms' + k, at('moteShot') + k * 0.08 - 0.02)) return;
      const T = at('moteShot') + k * 0.08 - 0.02, mo = a.nhMotes || [], M = this.muzzle(a, T), u = this.foeOf(S, a, k ? -1 : 0), c = this.hitOf(V, u);
      const idx = k ? [1, 4, 7] : [0, 3, 6], dt3 = (at('moteHit') - T) / 4, pts = [{ x: M.x, y: M.y, T }];
      idx.forEach((i, n) => { if (mo[i]) { pts.push({ x: mo[i].x, y: mo[i].y, T: T + dt3 * (n + 1), b: true, mote: i }); if (a.nhMoteFx) a.nhMoteFx.used.push({ i, T: T + dt3 * (n + 1) }); } });
      pts.push({ x: c.x, y: c.y, T: at('moteHit'), hit: true });
      Sfx.play('twang', T - t);
      for (const p of pts) if (p.b) Sfx.play('rvGlint', p.T - t);
      Fx.kind('nhBounce', { over: true, pts, amber: true, t0: T, life: at('moteHit') + 0.3 - T, seed: 205 + k });
    });
    // ---- bell-lit: a volley up into the dark; the bell; each one light, split in three, down on them in a spiral
    if (due('nh-volley', at('volley') - 0.02)) {
      const T = at('volley') - 0.02, M = this.muzzle(a, T, true), C = cs(), mx = C.reduce((s, c) => s + c.x, 0) / C.length, tops = [];
      for (let i = 0; i < 5; i++) tops.push({ x: mx - 100 + i * 50, y: 50 + 20 * hash2(i, 1, 210) });
      a.nhTops = tops;
      Sfx.play('twang', T - t); Sfx.play('windB', T - t + 0.02);
      tops.forEach((p, i) => Fx.kind('nhStreak', { over: true, day: true, x0: M.x, y0: M.y, x1: p.x, y1: p.y, t0: T + i * 0.012, fly: at('toll') - T - i * 0.012, life: at('toll') - T, seed: 211 + i }));
    }
    if (due('nh-toll', at('toll'))) {
      const T = at('toll'), C = cs(), mx = C.reduce((s, c) => s + c.x, 0) / C.length;
      Sfx.play('bellHit', T - t, 3); Sfx.play('bellHit', T - t + 0.06, 5); Sfx.play('rvGlint', T - t + 0.04);
      NH.spiral.forEach(s => Sfx.play('windA', T0 + s - t - 0.05));
      Fx.kind('nhLampRing', { over: true, a, t0: T, life: 0.5, R: 80, seed: 215 });
      Fx.kind('nhSpiral', { over: true, a, tops: a.nhTops || [], cx: mx, t0: T, life: NH.spiral[2] - NH.toll + 0.25, seed: 216 });
      if (D) D.holds.push(T2 => (T2 < T || T2 > T0 + NH.spiral[2] + 0.25 ? null : { x: mx, y: 170, rx: 140, ry: 110, a: 0.4, warm: 0.5 }));
    }
    // ---- the throw: her light whirled over her head, flung through all of them in a long burning arc; the archer's
    // arrow into it as it comes through, and it bursts; then back into the lantern
    if (due('nh-whirl', at('whirl'))) {
      const T = at('whirl');
      Sfx.play('windA', T - t); Sfx.play('windB', T - t + 0.18); Sfx.play('windA', T - t + 0.34); Sfx.play('ignite', at('fling') - t);
      Fx.kind('nhWhirl', { over: true, a, t0: T, life: NH.fling - NH.whirl + 0.02, seed: 160 });
    }
    if (due('nh-fling', at('fling'))) {
      const T = at('fling'), lp = this.lampOf(V, a), C = cs();
      const xa = Math.min(...C.map(c => c.x)), xb = Math.max(...C.map(c => c.x)), hy = C.reduce((s, c) => s + c.y, 0) / C.length;
      // through them low, from the near side to the far, then up and back over the top
      const W = [[lp.x, lp.y], [lp.x + 50, lp.y - 70], [xa - 50, hy - 6], [xb + 50, hy + 4], [xb + 80, hy - 70], [(lp.x + xb) / 2, hy - 140], [lp.x + 30, lp.y - 50], [lp.x, lp.y]];
      a.nhCo = Fx.kind('nhComet', { over: true, a, W, t0: T, out: NH.meet - NH.fling + 0.08, life: NH.comeback - NH.fling, seed: 161 });
      Sfx.play('gust', T - t); Sfx.play('windC', T - t + 0.1);
      V.lights.push({ follow: hv, r: 120, col: [255, 200, 120], a: 0.3, t0: T, life: 0.3 });
      if (D) D.holds.push(T2 => { const Cc = a.nhCo; if (!Cc || !Cc.hx || T2 < T || T2 > at('comeback')) return null; return { x: Cc.hx, y: Cc.hy, rx: 64, ry: 56, a: 1, warm: 1 }; });
    }
    if (due('nh-meet', at('meet') - 0.12)) {
      const T = at('meet') - 0.12, M = this.muzzle(a, T), Cc = a.nhCo, cp = Cc ? NightFx.comet(Cc, 2.5) : { x: 420, y: 250 };
      Sfx.play('twang', T - t); Sfx.play('crack', at('meet') - t); Sfx.play('ultBoom', at('meet') - t + 0.02); Sfx.play('bellHit', at('meet') - t + 0.03, 4);
      Fx.kind('nhStreak', { over: true, day: true, x0: M.x, y0: M.y, x1: cp.x, y1: cp.y, t0: T, fly: 0.12, life: 0.16, seed: 162 });
      Fx.kind('nhFlare', { over: true, a, t0: at('meet'), life: 0.7, seed: 163 });
      HeroFx.flashes.push({ t0: at('meet'), life: 0.05, col: '#fff2c8', a: 0.18 });
      V.lights.push({ x: cp.x, y: cp.y, r: 340, col: [255, 225, 160], a: 0.45, t0: at('meet'), life: 0.5 });
      V.shake = { t0: at('meet'), amp: 6 };
      if (D) D.flash.push({ T: at('meet'), x: cp.x, y: cp.y, rx: 200, ry: 120, life: 0.7 });
    }
    if (due('nh-back', at('comeback'))) { Sfx.play('csLock', at('comeback') - t); Fx.kind('nhLampRing', { over: true, a, t0: at('comeback'), life: 0.45, R: 50, seed: 164 }); }
    // ---- the gift: the light poured out of the lantern into her bow; the bow of light; the runes under her
    if (due('nh-pour', at('pour'))) {
      const T = at('pour');
      Sfx.play('csLock', T - t); Sfx.play('gWind', T - t + 0.1); Sfx.play('rvGlint', at('grow') - t); Sfx.play('ignite', at('surge') - t);
      Fx.kind('nhPour', { over: true, a, T0, t0: T, life: NH.hush - NH.pour + 0.15, seed: 40 });
      Fx.kind('nhBigBow', { over: true, a, T0, t0: at('grow'), life: NH.break - NH.grow + 0.3, seed: 41 });
      Fx.kind('nhSigil', { a, T0, t0: at('grow') - 0.1, life: NH.loose - NH.grow + 0.6, seed: 42 });
      Fx.kind('nhPull', { over: true, a, T0, t0: at('draw'), life: NH.loose - NH.draw, seed: 43 });
      // the dark gives way round her as the bow fills
      if (D) D.holds.push(T2 => {
        if (T2 < at('grow') || T2 > at('loose') + 0.2) return null;
        const g = this.bow(V, a), k = smooth(clamp((T2 - at('grow')) / (NH.hush - NH.grow), 0, 1));
        return g ? { x: g.g.x, y: g.g.y, rx: 40 + 60 * k, ry: 40 + 50 * k, a: 0.7 + 0.3 * k, warm: 0.6 } : null;
      });
    }
    // the breath before: the sound drops away, one ring closing on the arrowhead
    if (due('nh-hush', at('hush'))) {
      const T = at('hush');
      Sfx.play('csLock', T - t); Sfx.play('lance', at('loose') - t - 0.06);
      Fx.kind('nhHush', { over: true, a, t0: T, life: NH.loose - NH.hush + 0.02, seed: 44 });
    }
    // ---- the beam
    if (due('nh-loose', at('loose') - 0.02)) {
      const T = at('loose') - 0.02;
      Sfx.play('ultBoom', T - t); Sfx.play('windC', T - t); Sfx.play('crack', T - t + 0.02); Sfx.play('gust', T - t + 0.1); Sfx.play('ultBoom', T0 + NH.rays[3] - t);
      a.nhRay = Fx.kind('nhRay', { over: true, a, T0, t0: T, life: NH.break - NH.loose + 0.25, seed: 50 });
      Fx.kind('nhRoad', { a, T0, t0: T, life: NH.after - NH.loose + 0.6, seed: 51 });
      HeroFx.flashes.push({ t0: T, life: 0.05, col: '#ffffff', a: 0.4 });
      V.lights.push({ x: AW / 2 + 60, y: 250, r: 420, col: [255, 244, 210], a: 0.4, t0: T, life: NH.break - NH.loose });
      V.shake = { t0: T, amp: 7 };
      // the dark burned off along it
      if (D) D.holds.push(T2 => {
        const R = a.nhRay; if (!R || !R.ax || T2 < T || T2 > at('break') + 0.6) return null;
        const k = T2 < at('thin') ? 1 : 1 - smooth(clamp((T2 - at('thin')) / 0.8, 0, 1));
        return { x: (R.ax + AW + 80) / 2, y: R.ay, rx: (AW + 80 - R.ax) / 2 + 40, ry: 34 + 26 * k, a: k, warm: 0.5 };
      });
    }
    a.blows.forEach(b => {
      const d = b.def; if (d.nhRay == null || d.nhRay === 0 || !live(b) || !due('nh-r' + b.i, b.L - 0.02)) return;
      V.shake = { t0: b.L, amp: 3 };
    });
    // ---- the cage: arrows lobbed into the ground all round them; the healer's light up out of each, joined, shut
    // The first arrow leaves 30 ms before the cage appears. Prepare its
    // destination and landing time on launch, keeping the visual start at T.
    if (due('nh-cage', Math.min(at('cage'), T0 + NH.posts[0] - 0.13))) {
      const T = at('cage'), C = cs(), xa = Math.min(...C.map(c => c.x)), xb = Math.max(...C.map(c => c.x)), gy = Math.max(...es.map(u => u.y), 290);
      const cx = (xa + xb) / 2, rx = (xb - xa) / 2 + 52, posts = [];
      NH.posts.forEach((p, i) => { const an = Math.PI + i / NH.posts.length * TAU + 0.3; posts.push({ x: cx + Math.cos(an) * rx, y: gy + Math.sin(an) * 14, T: T0 + p + 0.06 }); });
      a.nhCage = Fx.kind('nhCage', { over: true, a, posts, cx, cy: gy - 34, link: at('link'), pop: at('pop'), t0: T, life: NH.pop - NH.cage + 0.45, seed: 220 });
      if (D) D.holds.push(T2 => (T2 < at('link') || T2 > at('pop') + 0.3 ? null : { x: cx, y: gy - 30, rx: rx + 20, ry: 60, a: 0.8, warm: 0.8 }));
    }
    NH.posts.forEach((p, i) => {
      if (!due('nh-post' + i, T0 + p - 0.13)) return;
      const T = T0 + p - 0.13, Cg = a.nhCage, q = Cg ? Cg.posts[i] : { x: 440, y: 290, T: T0 + p + 0.06 }, M = this.muzzle(a, T, true);
      if (i % 2 === 0) Sfx.play('twang', T - t);
      Sfx.play('crack', q.T - t);
      Fx.kind('nhLob', { over: true, x0: M.x, y0: M.y, x1: q.x, y1: q.y, t0: T, fly: q.T - T, life: q.T - T, seed: 225 + i });
    });
    if (due('nh-link', at('link'))) { const T = at('link'); Sfx.play('csLock', T - t); Sfx.play('rvGlint', T - t + 0.05); Sfx.play('gWind', T - t + 0.1); }
    // ---- (v0.74.2) the finale. The cage crushed into one burning knot over them
    if (due('nh-pop', at('pop') - 0.02)) {
      const T = at('pop') - 0.02, Cg = a.nhCage, cx = Cg ? Cg.cx : 450, cy = Cg ? Cg.cy - 10 : 240;
      Sfx.play('crack', T - t); Sfx.play('lance', T - t + 0.05); Sfx.play('bellHit', T - t + 0.04, 3);
      V.shake = { t0: T, amp: 5 };
      a.nhSky = { x: cx, y: 86 };
      a.nhKnot = Fx.kind('nhKnot', { over: true, a, x: cx, y: cy, mx: cx, my: 86, hit: at('shot') + 0.07, moon: at('moon'), t0: T, life: NH.moon - NH.pop + 0.05, seed: 230 });
      if (D) D.holds.push(T2 => { const K = a.nhKnot; return !K || K.hx == null || T2 < T || T2 > at('moon') ? null : { x: K.hx, y: K.hy, rx: 60, ry: 56, a: 0.9, warm: 1 }; });
    }
    // one bow, two hands: the special arrow's head lit as they draw it; loosed into the knot
    if (due('nh-two', at('two'))) {
      const T = at('two');
      Sfx.play('csLock', T - t); Sfx.play('gWind', T - t + 0.1); Sfx.play('rvGlint', T - t + 0.35);
      Fx.kind('nhTwo', { over: true, a, t0: T, life: NH.shot - NH.two, seed: 231 });
      if (D) D.holds.push(T2 => { const o = this.at(a.actor, T2); return T2 < T || T2 > at('shot') + 0.2 ? null : { x: o.x - 4, y: o.y - 22, rx: 46, ry: 40, a: 0.9, warm: 0.8 }; });
    }
    if (due('nh-shot', at('shot') - 0.02)) {
      const T = at('shot') - 0.02, M = this.muzzle(a, T), K = a.nhKnot;
      Sfx.play('twang', T - t); Sfx.play('windC', T - t + 0.02); Sfx.play('crack', at('shot') + 0.07 - t); Sfx.play('gust', at('shot') + 0.1 - t);
      Fx.kind('nhStreak', { over: true, day: true, x0: M.x, y0: M.y, x1: K ? K.x : 450, y1: K ? K.y : 240, t0: T, fly: 0.09, life: 0.12, seed: 232 });
      HeroFx.flashes.push({ t0: at('shot') + 0.07, life: 0.04, col: '#f0ffe0', a: 0.15 });
    }
    // the moon: the knot blooms into a great green moon over the trees; the bell; its pillar down on them
    if (due('nh-moon', at('moon'))) {
      const T = at('moon'), m = a.nhSky || { x: 450, y: 64 }, gy = a.nhCage ? a.nhCage.cy + 34 : 290;
      Sfx.play('ultBoom', T - t); Sfx.play('rvGlint', T - t + 0.05); Sfx.play('ignite', T - t + 0.1);
      a.nhMoon = Fx.kind('nhMoon', { over: true, a, x: m.x, y: m.y, gy, T0, t0: T, life: NH.dawn - NH.moon + 1.2, seed: 233 });
      V.lights.push({ x: m.x, y: m.y, r: 360, col: [190, 255, 190], a: 0.35, t0: T, life: NH.dawn - NH.moon });
      if (D) D.holds.push(T2 => (T2 < T || T2 > at('dawn') + 0.3 ? null : { x: m.x, y: m.y, rx: 110, ry: 80, a: 1, warm: 0.2 }));
    }
    if (due('nh-toll2', at('toll2'))) { const T = at('toll2'); Sfx.play('bellHit', T - t, 2); Sfx.play('bellHit', T - t + 0.05, 4); Sfx.play('csLock', T - t + 0.1); Fx.kind('nhLampRing', { over: true, a, t0: T, life: 0.5, R: 90, seed: 234 }); }
    if (due('nh-pillar', at('pillar') - 0.02)) {
      const T = at('pillar') - 0.02, m = a.nhSky || { x: 450, y: 64 };
      Sfx.play('crack', T - t); Sfx.play('ultBoom', T - t + 0.02); Sfx.play('lance', T - t + 0.03); Sfx.play('gust', T - t + 0.08);
      HeroFx.flashes.push({ t0: T + 0.02, life: 0.05, col: '#e8ffe0', a: 0.2 });
      V.lights.push({ x: m.x, y: 250, r: 380, col: [210, 255, 200], a: 0.5, t0: T, life: 0.6 });
      V.shake = { t0: T, amp: 9 };
      for (const u of es) Fx.kind('nhStar', { over: true, u, t0: T + 0.02 + (u.id % 3) * 0.03, life: 0.6, seed: 80 + u.id });
      if (D) D.holds.push(T2 => (T2 < T || T2 > T + 0.7 ? null : { x: m.x, y: 200, rx: 90, ry: 140, a: 1 - (T2 - T) / 0.7, warm: 0.2 }));
    }
    // the dawn: her light thrown up into the moon; it turns into a rising sun, and daylight pours over everything
    if (due('nh-throw', at('throw'))) {
      const T = at('throw'), lp = this.lampOf(V, a), m = a.nhSky || { x: 450, y: 64 };
      Sfx.play('windB', T - t); Sfx.play('ignite', T - t + 0.05);
      Fx.kind('nhUp', { over: true, x0: lp.x, y0: lp.y, x1: m.x, y1: m.y, t0: T, fly: NH.dawn - NH.throw, life: NH.dawn - NH.throw, seed: 235 });
    }
    if (due('nh-dawn', at('dawn') - 0.02)) {
      const T = at('dawn') - 0.02, m = a.nhSky || { x: 450, y: 64 };
      Sfx.play('ultBoom', T - t); Sfx.play('bellHit', T - t + 0.03, 1); Sfx.play('bellHit', T - t + 0.1, 5); Sfx.play('gWind', T - t + 0.1);
      Fx.kind('nhDawn', { x: m.x, y: m.y, t0: T, life: NH.finish - NH.dawn, seed: 236 });
      HeroFx.flashes.push({ t0: T + 0.02, life: 0.12, col: '#fff0c8', a: 0.35 });
      V.lights.push({ x: m.x, y: m.y + 60, r: 700, col: [255, 230, 170], a: 0.5, t0: T, life: 1.8 });
      V.shake = { t0: T, amp: 6 };
      if (D) { D.out = T; D.outDur = 0.5; }
    }
  },
  land(V, e) {
    const a = e.act, d = e.blow.def, g = e.grade, hit = g === 'clean' || g === 'good', T = e.t, b = e.blow;
    const u = a.target, c = this.hitOf(V, u), D = a.nhDark;
    if (!hit) return;
    const all = [u, ...(e.splash || []).map(s => s.unit)].filter(Boolean);
    // a shot out of the dark: in, and a mark of light set on them (it glows until the beam bursts it)
    if (d.nhSnipe != null) {
      Fx.kind('nhHit', { over: true, x: c.x, y: c.y, ang: 0, t0: T, life: 0.3, seed: 110 + b.i });
      a.nhMarks = a.nhMarks || [];
      if (!a.nhMarks.includes(u)) { a.nhMarks.push(u); Fx.kind('nhMarkOn', { over: true, a, u, pop: a.t0 + NH.rays[0], t0: T, life: NH.rays[0] - (T - a.t0) + 0.5, seed: 90 + u.id }); }
      if (D) D.flash.push({ T, x: c.x, y: c.y, rx: 30, ry: 30, life: 0.25 });
      return;
    }
    if (d.nhRico != null) { Fx.kind('nhHit', { over: true, x: c.x, y: c.y, ang: d.nhRico % 2 ? 200 : -20, t0: T, life: 0.3, seed: 115 + b.i }); if (D) D.flash.push({ T, x: c.x, y: c.y, rx: 34, ry: 34, life: 0.25 }); return; }
    if (d.nhMote) { for (const w of all) { const cw = this.hitOf(V, w); Fx.kind('nhHit', { over: true, x: cw.x, y: cw.y, ang: 60, t0: T, life: 0.3, burn: true, seed: 118 + w.id }); } return; }
    if (d.nhSpiral != null) { for (const w of all) { const cw = this.hitOf(V, w); Fx.kind('nhHit', { over: true, x: cw.x + (hash2(b.i, w.id, 3) - 0.5) * 16, y: cw.y + (hash2(b.i, w.id, 4) - 0.5) * 16, ang: 90, t0: T, life: 0.28, burn: true, seed: 121 + b.i + w.id }); } return; }
    // (v0.74.2) the knot, the pillar, the dawn
    if (d.nhKnot) { for (const w of all) { const cw = this.hitOf(V, w); Fx.kind('nhHit', { over: true, x: cw.x, y: cw.y, ang: 90, t0: T, life: 0.3, burn: true, seed: 140 + w.id }); } return; }
    if (d.nhDawn) { for (const w of all) Fx.kind('nhSear', { over: true, a, u: w, t0: T + (w.id % 3) * 0.03, life: 0.4, big: true, seed: 150 + w.id }); return; }
    // the thrown light through them; its burst
    if (d.nhComet) { for (const w of all) { const cw = this.hitOf(V, w); Fx.kind('nhHit', { over: true, x: cw.x, y: cw.y, ang: 0, t0: T + (w.x - 300) / 2000, life: 0.3, burn: true, seed: 125 + w.id }); } return; }
    if (d.nhFlare) { for (const w of all) Fx.kind('nhStar', { over: true, u: w, t0: T + (w.id % 3) * 0.03, life: 0.45, seed: 130 + w.id }); return; }
    // the beam on them: a white burst, light streaming off them back along it; the first bursts their mark
    if (d.nhRay != null) { for (const w of all) Fx.kind('nhSear', { over: true, a, u: w, t0: T, life: 0.22, big: d.nhRay === 0, seed: 100 + b.i + w.id }); return; }
  },
};

if (typeof FX_KINDS !== 'undefined') Object.assign(FX_KINDS, {
  // ---- (v0.72.0) Night Hunt's own
  // the dark over everything: black, with what her light reaches cut out of it in soft steps (the lantern's pool and
  // the floor under it, the beam she swings onto one of them, the flash of each arrow, her held-out light), the wound's
  // red let through the branches; warm in what it lights. Slowly gone at the end.
  nhDark(q, e, u, dt, t) {
    const T = e.t0 + dt, V = View, a = e.a, hv = V.of(a.partner);
    let k = smooth(clamp(dt / 0.35, 0, 1));
    if (e.out) k *= 1 - smooth(clamp((T - e.out) / (e.outDur || 1.4), 0, 1));
    NightFx.k = k;
    const pools = NightFx.pools = [];
    if (hv) {
      const lp = V.bladeAt(hv), fl = 1 + 0.04 * Math.sin(t * 13) * Math.sin(t * 7.3);
      pools.push({ x: lp.x, y: lp.y + 6, rx: 54 * fl, ry: 50 * fl, a: 1, warm: 1 });
      pools.push({ x: lp.x, y: hv.y + 1, rx: 64 * fl, ry: 16, a: 0.9, warm: 1 });
    }
    // the beam onto the one she aims at: eased from the last to the next
    const aims = e.aims.filter(m => m.T <= T);
    if (aims.length && hv) {
      const cur = aims[aims.length - 1], prv = aims.length > 1 ? aims[aims.length - 2] : null, sw = smooth(clamp((T - cur.T) / 0.16, 0, 1));
      const posOf = m => { if (!m || !m.u) return null; const c = NightFx.hitOf(V, m.u), A = V.artOf(m.u); return { x: c.x, y: c.y, rx: Math.min(60, (A.w || 40) * 0.6 + 16), ry: Math.min(64, (A.tall || 40) * 0.6 + 16), G: m.u.y }; };
      const P1 = posOf(cur), P0 = posOf(prv);
      let P = P1 && P0 ? { x: lerp(P0.x, P1.x, sw), y: lerp(P0.y, P1.y, sw), rx: lerp(P0.rx, P1.rx, sw), ry: lerp(P0.ry, P1.ry, sw), G: lerp(P0.G, P1.G, sw), a: 1 } : P1 ? Object.assign({ a: sw }, P1) : P0 ? Object.assign({ a: 1 - sw }, P0) : null;
      if (P && P.a > 0.02) {
        pools.push({ x: P.x, y: P.y, rx: P.rx, ry: P.ry, a: P.a, warm: 1 });
        pools.push({ x: P.x, y: P.G + 1, rx: P.rx * 1.1, ry: 14, a: P.a * 0.8, warm: 1 });
        e.beam = { x0: V.bladeAt(hv).x, y0: V.bladeAt(hv).y, x1: P.x, y1: P.y, w: P.ry * 0.7, a: P.a };
      } else e.beam = null;
    } else e.beam = null;
    for (const f of e.flash) if (T >= f.T && T < f.T + f.life) pools.push({ x: f.x, y: f.y, rx: f.rx, ry: f.ry, a: 1 - (T - f.T) / f.life, warm: 0.4 });
    for (const h of e.holds || []) { const p = h(T); if (p && p.a > 0.01) pools.push(p); }          // (v0.74.0) the bow filling, the beam, what is left of it
    if (k <= 0.01) return;
    // the dark, in an art-sized canvas of its own, cut away where the light is
    const PAD = 80, W = AW + PAD * 2, H = AH + PAD * 2;
    if (!NightFx.cv || NightFx.cv.width !== W) { NightFx.cv = document.createElement('canvas'); NightFx.cv.width = W; NightFx.cv.height = H; }
    const c = NightFx.cv.getContext('2d');
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, W, H);
    c.fillStyle = '#04030a'; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'destination-out';
    const ell = (x, y, rx, ry, al) => { c.globalAlpha = clamp(al, 0, 1); c.beginPath(); c.ellipse(Math.round(x + PAD), Math.round(y + PAD), Math.max(1, rx), Math.max(1, ry), 0, 0, TAU); c.fill(); };
    const steps = (p, n, al) => { for (let s = 0; s < n; s++) { const f = 1 - s / n * 0.62; ell(p.x, p.y, p.rx * f, p.ry * f, al * p.a); } };
    c.fillStyle = '#000';
    for (const p of pools) steps(p, 5, 0.32);
    // the beam: a wedge of her light out to them, faint
    if (e.beam && e.beam.a > 0.02) {
      const B = e.beam, ang = Math.atan2(B.y1 - B.y0, B.x1 - B.x0), nx = -Math.sin(ang), ny = Math.cos(ang);
      for (let s = 0; s < 3; s++) {
        const w = B.w * (1 - s * 0.3); c.globalAlpha = 0.16 * B.a; c.beginPath();
        c.moveTo(B.x0 + PAD, B.y0 + PAD); c.lineTo(B.x1 + nx * w + PAD, B.y1 + ny * w + PAD); c.lineTo(B.x1 - nx * w + PAD, B.y1 - ny * w + PAD); c.closePath(); c.fill();
      }
    }
    // the wound's red, through the branches
    ell(NW.wound[0], NW.wound[1], 120, 80, 0.22); ell(NW.wound[0], NW.wound[1], 70, 46, 0.25); ell(NW.wound[0], NW.wound[1], 34, 26, 0.3);
    q.save(); q.imageSmoothingEnabled = false; q.globalAlpha = 0.95 * k; q.drawImage(NightFx.cv, -PAD, -PAD); q.restore();
    // warm in the light: the lantern's amber over what it lights, in steps
    q.save(); q.globalCompositeOperation = 'lighter';
    for (const p of pools) {
      if (!p.warm) continue;
      for (let s = 0; s < 3; s++) { const f = 1 - s * 0.3; q.globalAlpha = 0.05 * p.a * p.warm * k; q.fillStyle = s === 2 ? '#ffd890' : '#c87830'; q.beginPath(); q.ellipse(Math.round(p.x), Math.round(p.y), p.rx * f, p.ry * f, 0, 0, TAU); q.fill(); }
    }
    q.restore();
  },
  // her lantern's own light over the dark: a soft halo in steps, flickering, a few motes of light turning round it
  nhLamp(q, e, u, dt, t) {
    const hv = View.of(e.a.partner); if (!hv) return;
    const lp = View.bladeAt(hv), k = Math.max(0.35, NightFx.k), fl = 0.85 + 0.15 * Math.sin(t * 11) * Math.sin(t * 6.1);
    q.save(); q.globalCompositeOperation = 'lighter';
    for (let s = 0; s < 4; s++) { q.globalAlpha = 0.07 * fl * k; q.fillStyle = s > 2 ? '#fff4d0' : '#f0a830'; q.beginPath(); q.arc(Math.round(lp.x), Math.round(lp.y), 4 + s * s * 2.2, 0, TAU); q.fill(); }
    q.restore();
    q.fillStyle = '#ffffff'; q.fillRect(Math.round(lp.x), Math.round(lp.y), 1, 1);
    for (let i = 0; i < 6; i++) { const an = t * 1.6 + i * TAU / 6, r = 9 + 3 * Math.sin(t * 2 + i); q.globalAlpha = 0.6 * k; q.fillStyle = i % 2 ? '#ffe9a8' : '#f0a830'; q.fillRect(Math.round(lp.x + Math.cos(an) * r), Math.round(lp.y + Math.sin(an) * r * 0.6), 1, 1); }
    q.globalAlpha = 1;
  },
  // a ring of her light thrown out from the lantern
  nhLampRing(q, e, u) {
    const hv = View.of(e.a.partner); if (!hv) return;
    const lp = View.bladeAt(hv), R = e.R * easeOut(u);
    for (let i = 0; i < 90; i++) { if (hash2(i, 1, e.seed) < u * 0.9) continue; const an = i / 90 * TAU; q.fillStyle = i % 3 ? '#ffe9a8' : '#ffffff'; q.fillRect(Math.round(lp.x + Math.cos(an) * R), Math.round(lp.y + Math.sin(an) * R * 0.55), 1, 1); }
    for (let i = 0; i < 12; i++) { const an = i / 12 * TAU + 0.2, r0 = R * 0.4, r1 = R * 0.85; for (let r = r0; r < r1; r += 1.5) { q.globalAlpha = (1 - u) * 0.7; q.fillStyle = '#f0a830'; q.fillRect(Math.round(lp.x + Math.cos(an) * r), Math.round(lp.y + Math.sin(an) * r * 0.55), 1, 1); } }
    q.globalAlpha = 1;
  },
  // mist on the forest floor, lit where the light is (and glowing as the light comes back at the end)
  nhMist(q, e, u, dt, t) {
    const T = e.t0 + dt, glow = smooth(clamp((T - (e.T0 + NH.light)) / 1.2, 0, 1));
    for (let i = 0; i < 70; i++) {
      const x = ((hash2(i, 1, e.seed) * (AW + 80) + t * (6 + 6 * hash2(i, 2, e.seed))) % (AW + 80)) - 40, y = 262 + hash2(i, 3, e.seed) * 70, w = 14 + 22 * hash2(i, 4, e.seed);
      const l = Math.max(NightFx.lit(x, y), glow * 0.8);
      if (l < 0.05) continue;
      q.globalAlpha = (0.18 + 0.2 * glow) * l; q.fillStyle = glow > 0.3 ? '#ffe2b0' : '#c8d0e8';
      q.fillRect(Math.round(x - w / 2), Math.round(y), Math.round(w), 1); q.fillRect(Math.round(x - w / 3), Math.round(y - 1), Math.round(w * 0.66), 1);
    }
    q.globalAlpha = 1;
  },
  // an arrow out of the dark: lit only where it crosses the light (a faint green streak elsewhere); at noon, all of it.
  // Flies to the one it's for (u), or to x1, y1
  nhStreak(q, e, u, dt, t) {
    const k = clamp(dt / e.fly, 0, 1); if (k >= 1 && dt > e.fly + (e.dash ? e.life - e.fly : 0.12)) return;
    let x1 = e.x1, y1 = e.y1;
    if (e.u) { const c = NightFx.hitOf(View, e.u); x1 = c.x; y1 = c.y + (e.oy || 0); }
    const kk = Math.min(1, k), hx = lerp(e.x0, x1, kk), hy = lerp(e.y0, y1, kk) - Math.sin(kk * Math.PI) * (e.day ? 0 : 6), dx = x1 - e.x0, dy = y1 - e.y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    // the trail: where it has been, green, lit where the light is
    const tr = e.dash ? kk * L : Math.min(70, kk * L), fade = k >= 1 ? 1 - (dt - e.fly) / (e.dash ? e.life - e.fly : 0.12) : 1;
    if (e.dash) {
      // (v0.74.1) where she went in the dark: a thin zigzag of green, lit where the light is, gone slowly
      if (fade <= 0) return;
      const nx = -uy, ny = ux;
      for (let s = 0; s < tr; s += 1) { const z = Math.sin(s * 0.35 + e.seed) * 3 * (1 - s / (L + 1)), x = e.x0 + ux * s + nx * z, y = e.y0 + uy * s + ny * z, l = NightFx.lit(x, y); q.globalAlpha = fade * (0.3 + 0.7 * l) * (0.4 + 0.6 * s / (tr + 1)); q.fillStyle = s > tr - 6 ? NH_GREEN[4] : s % 2 ? NH_GREEN[3] : NH_GREEN[2]; q.fillRect(Math.round(x), Math.round(y), 1, 1); }
      q.globalAlpha = 1; return;
    }
    for (let s = 0; s < tr; s++) {
      const x = hx - ux * s, y = hy - uy * s, l = e.day ? 1 : NightFx.lit(x, y);
      q.globalAlpha = fade * (0.25 + 0.75 * l) * (1 - s / tr); q.fillStyle = l > 0.5 && s < 8 ? NH_GREEN[4] : s % 2 ? NH_GREEN[3] : NH_GREEN[2];
      q.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
    q.globalAlpha = 1;
    if (k >= 1) return;
    // the arrow itself, where it is lit
    const l = e.day ? 1 : NightFx.lit(hx, hy);
    if (l < 0.15) return;
    q.globalAlpha = l;
    for (let s = 0; s < 11; s++) { q.fillStyle = s < 2 ? '#ffffff' : s > 8 ? NH_GREEN[3] : '#c8a070'; q.fillRect(Math.round(hx - ux * s), Math.round(hy - uy * s), 1, 1); }
    q.fillStyle = NH_GREEN[3]; q.fillRect(Math.round(hx - ux * 10 - uy * 2), Math.round(hy - uy * 10 + ux * 2), 1, 1); q.fillRect(Math.round(hx - ux * 10 + uy * 2), Math.round(hy - uy * 10 - ux * 2), 1, 1);
    q.globalAlpha = 1;
  },
  // her loose in the dark: a flare of green off the bow, a half ring thrown forward
  nhMuzzle(q, e, u) {
    const R = 4 + 14 * easeOut(u);
    for (let i = 0; i < 24; i++) { if (hash2(i, 1, e.seed) < u) continue; const an = (i / 24 - 0.5) * Math.PI; q.fillStyle = i % 3 ? NH_GREEN[3] : '#ffffff'; q.fillRect(Math.round(e.x + Math.cos(an) * R * e.dir), Math.round(e.y + Math.sin(an) * R), 1, 1); }
    const r = Math.round(5 * (1 - u)); q.fillStyle = '#ffffff'; for (let j = -r; j <= r; j++) { q.fillRect(Math.round(e.x + j), Math.round(e.y), 1, 1); q.fillRect(Math.round(e.x), Math.round(e.y + j), 1, 1); }
  },
  // an arrow going in: a star of green needles with an amber heart, splinters flung back the way it came
  nhHit(q, e, u) {
    const r = (e.burn ? 20 : 12) * (1 - easeIn(u)), C = e.burn ? NH_AMBER : NH_GREEN, an = e.ang * D2R;
    for (let j = -Math.round(r); j <= Math.round(r); j++) {
      const f = 1 - Math.abs(j) / Math.max(1, r); q.fillStyle = f > 0.6 ? '#ffffff' : f > 0.3 ? C[3] : C[2];
      q.fillRect(Math.round(e.x + j), Math.round(e.y), 1, 1); q.fillRect(Math.round(e.x), Math.round(e.y + j), 1, 1);
    }
    q.fillStyle = '#ffe9a8'; q.fillRect(Math.round(e.x) - 1, Math.round(e.y) - 1, 3, 3);
    for (let i = 0; i < 7; i++) {
      const a2 = an + Math.PI + (hash2(i, 1, e.seed) - 0.5) * 1.6, d = 4 + u * (18 + 14 * hash2(i, 2, e.seed));
      q.globalAlpha = 1 - u; q.fillStyle = i % 2 ? '#c8a070' : C[3];
      q.fillRect(Math.round(e.x + Math.cos(a2) * d), Math.round(e.y + Math.sin(a2) * d + u * u * 20), 2, 1);
    }
    q.globalAlpha = 1;
  },
  // a ring thrown out (col: tones)
  nhRing(q, e, u) {
    const R = e.R * easeOut(u), ry = e.ry || 0.8;
    for (let i = 0; i < 70; i++) { if (hash2(i, 1, e.seed) < u * 0.9) continue; const an = i / 70 * TAU; q.fillStyle = i % 3 ? e.col[3] : '#ffffff'; q.fillRect(Math.round(e.x + Math.cos(an) * R), Math.round(e.y + Math.sin(an) * R * ry), 1, 1); }
  },
  // a mark of light left on one of them: a small green diamond turning over their middle, four ticks round it,
  // pulsing; the beam's first touch bursts it
  nhMarkOn(q, e, u, dt, t) {
    const v = View.of(e.u); if (!v || (e.u.down && dt < 0.1)) return;
    const c = NightFx.hitOf(View, e.u), pop = e.pop - e.t0, d = dt - pop;
    if (d >= 0) {
      if (d > 0.35) return;
      const k = d / 0.35, R = 4 + 26 * easeOut(k);
      for (let i = 0; i < 40; i++) { const an = i / 40 * TAU; q.globalAlpha = 1 - k; q.fillStyle = i % 2 ? NH_GREEN[4] : '#ffffff'; q.fillRect(Math.round(c.x + Math.cos(an) * R), Math.round(c.y + Math.sin(an) * R), 1, 1); }
      q.globalAlpha = 1; return;
    }
    const inn = easeOut(clamp(dt / 0.15, 0, 1)), p = 0.75 + 0.25 * Math.sin(t * 9 + e.seed), R = Math.round((4 + 2 * p) * inn), sp = t * 2.2 + e.seed;
    for (let s = -R; s <= R; s++) {
      const w = R - Math.abs(s);
      q.globalAlpha = 0.9; q.fillStyle = NH_GREEN[3];
      q.fillRect(Math.round(c.x + s), Math.round(c.y - w), 1, 1); q.fillRect(Math.round(c.x + s), Math.round(c.y + w), 1, 1);
    }
    q.fillStyle = '#ffffff'; q.fillRect(Math.round(c.x), Math.round(c.y), 1, 1);
    for (let j = 0; j < 4; j++) { const an = sp + j * TAU / 4, r = R + 4; q.globalAlpha = 0.8 * inn; q.fillStyle = NH_GREEN[4]; q.fillRect(Math.round(c.x + Math.cos(an) * r), Math.round(c.y + Math.sin(an) * r), 1, 1); q.fillRect(Math.round(c.x + Math.cos(an) * (r + 1)), Math.round(c.y + Math.sin(an) * (r + 1)), 1, 1); }
    q.globalAlpha = 1;
  },
  // the lantern's light poured into her bow: a stream from the lantern to the grip, two strands twisting round each
  // other, motes running along it; thicker and whiter once the healer lifts the lantern and pours again
  nhPour(q, e, u, dt, t) {
    const V = View, a = e.a, B = NightFx.bow(V, a), hv = V.of(a.partner); if (!B || !hv) return;
    const T = e.t0 + dt, lp = V.bladeAt(hv), g = B.g, surge = smooth(clamp((T - (e.T0 + NH.surge)) / 0.2, 0, 1));
    const k = smooth(clamp(dt / 0.3, 0, 1)) * (1 - smooth(clamp((T - (e.T0 + NH.hush)) / 0.12, 0, 1)));
    if (k <= 0) return;
    const cx = (lp.x + g.x) / 2, cy = Math.min(lp.y, g.y) - 16 - 6 * surge;
    const P = s => ({ x: (1 - s) * (1 - s) * lp.x + 2 * (1 - s) * s * cx + s * s * g.x, y: (1 - s) * (1 - s) * lp.y + 2 * (1 - s) * s * cy + s * s * g.y });
    // the soft body of it
    q.save(); q.globalCompositeOperation = 'lighter';
    for (let w = 0; w < 2; w++) { q.globalAlpha = (0.08 + 0.06 * surge) * k; q.strokeStyle = w ? '#fff4d0' : '#f0a830'; q.lineWidth = (w ? 3 : 8) * (1 + surge * 0.6); q.beginPath(); for (let i = 0; i <= 24; i++) { const p = P(i / 24); i ? q.lineTo(p.x, p.y) : q.moveTo(p.x, p.y); } q.stroke(); }
    q.restore();
    // the two strands
    const amp = 3.5 + 2.5 * surge;
    for (let st = 0; st < 2; st++) for (let i = 0; i <= 60; i++) {
      const s = i / 60, p = P(s), p2 = P(Math.min(1, s + 0.02)), nx = -(p2.y - p.y), ny = p2.x - p.x, L = Math.hypot(nx, ny) || 1;
      const ph = s * TAU * 2.5 - t * 14 + st * Math.PI, o = Math.sin(ph) * amp * Math.sin(Math.PI * s), front = Math.cos(ph) > 0;
      q.globalAlpha = k * (front ? 1 : 0.45); q.fillStyle = front ? (st ? '#ffffff' : NH_AMBER[3]) : NH_AMBER[2];
      q.fillRect(Math.round(p.x + nx / L * o), Math.round(p.y + ny / L * o), 1, 1);
    }
    // motes running along it into the bow
    for (let i = 0; i < 14; i++) {
      const s = (t * (1.4 + surge) + hash2(i, 1, e.seed)) % 1, p = P(s), j = (hash2(i, 2, e.seed) - 0.5) * 6;
      q.globalAlpha = k * Math.sin(Math.PI * s); q.fillStyle = i % 3 ? '#fff4d0' : '#ffffff'; q.fillRect(Math.round(p.x), Math.round(p.y + j), 1, 1);
    }
    q.globalAlpha = 1;
  },
  // the bow of light: limbs of light growing out of her own bow, longer than she is tall, following her bow as she
  // draws; a string of white from its tips to her hand; an arrow of light growing along it as she pulls; after the
  // loose it flares and thins away
  nhBigBow(q, e, u, dt, t) {
    const V = View, a = e.a, B = NightFx.bow(V, a); if (!B) return;
    const T = e.t0 + dt, lo = e.T0 + NH.loose, g = easeOut(clamp(dt / 0.75, 0, 1));
    const gone = T > e.T0 + NH.break ? clamp((T - (e.T0 + NH.break)) / 0.3, 0, 1) : 0, fl = T >= lo ? Math.max(0, 1 - (T - lo) / 0.25) : 0;
    const A0 = (1 - gone) * (T >= lo ? 0.75 + 0.25 * fl : 1);
    if (A0 <= 0) return;
    const L = 12 + 50 * g, pull = T >= lo ? 0 : B.pull;
    const kOf = r => -(0.1 + 0.14 * pull) * L * Math.sin(Math.PI * r * 0.85) + 0.16 * (1 - pull * 0.6) * L * r * r * r;
    const at = s => { const r = Math.abs(s) / L, k = kOf(r); return { x: B.g.x + B.u.x * k + B.n.x * s, y: B.g.y + B.u.y * k + B.n.y * s }; };
    const limb = [];
    for (let s = -L; s <= L; s += 1) limb.push(at(s));
    // its glow
    q.save(); q.globalCompositeOperation = 'lighter';
    for (let w = 0; w < 3; w++) { q.globalAlpha = (0.07 + 0.05 * fl) * A0; q.strokeStyle = w === 2 ? '#ffffff' : w ? '#ffe9a8' : '#9ae878'; q.lineWidth = [9, 5, 2.5][w]; q.beginPath(); limb.forEach((p, i) => (i ? q.lineTo(p.x, p.y) : q.moveTo(p.x, p.y))); q.stroke(); }
    q.restore();
    // the limbs: white at the core, gold, green at the very edge; brighter toward the grip
    limb.forEach((p, i) => {
      const r = Math.abs(i - L) / L;
      q.globalAlpha = A0; q.fillStyle = r < 0.15 ? '#ffffff' : '#fff4d0'; q.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
      q.fillStyle = r > 0.8 ? NH_GREEN[3] : NH_AMBER[3]; q.fillRect(Math.round(p.x - B.u.x), Math.round(p.y - B.u.y), 1, 1);
      if (r < 0.9 && i % 2) { q.globalAlpha = A0 * 0.5; q.fillStyle = NH_GREEN[3]; q.fillRect(Math.round(p.x + B.u.x), Math.round(p.y + B.u.y), 1, 1); }
    });
    // the tips: plumes of light trailing back off each, like feathers
    const tA = at(-L), tB = at(L);
    for (const [tp, sg] of [[tA, -1], [tB, 1]]) for (let f = 0; f < 5; f++) {
      const len = 6 + f * 3, an = Math.atan2(-B.u.y, -B.u.x) + sg * (0.5 + f * 0.18) + Math.sin(t * 6 + f) * 0.05;
      for (let s = 0; s < len; s++) { q.globalAlpha = A0 * (1 - s / len) * 0.8; q.fillStyle = s < 2 ? '#ffffff' : f % 2 ? NH_AMBER[3] : NH_GREEN[3]; q.fillRect(Math.round(tp.x + Math.cos(an) * s + B.n.x * sg * s * 0.4), Math.round(tp.y + Math.sin(an) * s + B.n.y * sg * s * 0.4), 1, 1); }
    }
    // light falling off the limbs
    for (let i = 0; i < 16; i++) {
      const s = (hash2(i, 1, e.seed) - 0.5) * 2 * L, p = at(s), f = (t * 0.8 + hash2(i, 2, e.seed)) % 1;
      q.globalAlpha = A0 * (1 - f); q.fillStyle = i % 2 ? '#ffe9a8' : NH_GREEN[3]; q.fillRect(Math.round(p.x - B.u.x * f * 8), Math.round(p.y + f * 14), 1, 1);
    }
    // the string, from each tip to her hand (to the grip once she has let go, shaking)
    const nk = T >= lo ? { x: B.g.x - B.u.x * (2 + 6 * fl * Math.sin((T - lo) * 90)), y: B.g.y - B.u.y * 2 } : B.nock;
    for (const tp of [tA, tB]) { const n = Math.ceil(Math.hypot(nk.x - tp.x, nk.y - tp.y)); for (let s = 0; s <= n; s++) { q.globalAlpha = A0 * 0.9; q.fillStyle = '#ffffff'; q.fillRect(Math.round(lerp(tp.x, nk.x, s / n)), Math.round(lerp(tp.y, nk.y, s / n)), 1, 1); } }
    // the arrow of light along it, growing as she pulls
    if (T < lo && pull > 0.15) {
      const La = 16 + 58 * Math.pow(pull, 1.4), w = pull > 0.8 ? 2 : 1;
      for (let s = 0; s < La; s++) {
        const x = nk.x + B.u.x * s, y = nk.y + B.u.y * s, head = s > La - 6;
        for (let m = -w + 1; m < w; m++) { q.globalAlpha = 1; q.fillStyle = head || m === 0 ? '#ffffff' : '#fff4d0'; q.fillRect(Math.round(x + B.n.x * m), Math.round(y + B.n.y * m), 1, 1); }
        if (s % 3 === 0) { q.globalAlpha = 0.6; q.fillStyle = NH_GREEN[3]; q.fillRect(Math.round(x + B.n.x * w), Math.round(y + B.n.y * w), 1, 1); q.fillRect(Math.round(x - B.n.x * w), Math.round(y - B.n.y * w), 1, 1); }
      }
      // its head: a star
      const hx = nk.x + B.u.x * La, hy = nk.y + B.u.y * La, r = Math.round(3 + 5 * pull + Math.sin(t * 20) * 1.2);
      q.globalAlpha = 1; q.fillStyle = '#ffffff';
      for (let j = -r; j <= r; j++) { q.fillRect(Math.round(hx + j), Math.round(hy), 1, 1); q.fillRect(Math.round(hx), Math.round(hy + j * 0.7), 1, 1); }
      q.save(); q.globalCompositeOperation = 'lighter';
      for (let s = 0; s < 4; s++) { q.globalAlpha = 0.04 + 0.03 * pull; q.fillStyle = s > 2 ? '#ffffff' : '#fff0c0'; q.beginPath(); q.arc(hx, hy, (6 + 9 * pull) * (1 - s * 0.22), 0, TAU); q.fill(); }
      q.restore();
    }
    q.globalAlpha = 1;
  },
  // the runes under her as the bow fills: two rings on the floor, turning opposite ways, gold and green, marks
  // between them lighting one by one; thrown out flat as a ring when she lets go
  nhSigil(q, e, u, dt, t) {
    const v = View.of(e.a.actor); if (!v) return;
    const T = e.t0 + dt, lo = e.T0 + NH.loose, g = easeOut(clamp(dt / 0.5, 0, 1)), x = v.x - 2, y = v.y + 1;
    if (T >= lo) {
      const k = clamp((T - lo) / 0.5, 0, 1), R = 34 + 120 * easeOut(k);
      for (let i = 0; i < 120; i++) { if (hash2(i, 1, e.seed) < k) continue; const an = i / 120 * TAU; q.fillStyle = i % 3 ? NH_AMBER[3] : '#ffffff'; q.fillRect(Math.round(x + Math.cos(an) * R), Math.round(y + Math.sin(an) * R * 0.28), 1, 1); }
      return;
    }
    const lit = clamp((T - (e.T0 + NH.grow)) / (NH.hush - NH.grow), 0, 1);
    for (const [R, sp, C] of [[34 * g, 0.5, NH_AMBER], [25 * g, -0.8, NH_GREEN]]) for (let i = 0; i < 90; i++) {
      if (i % 2) continue;
      const an = i / 90 * TAU + t * sp; q.globalAlpha = 0.75; q.fillStyle = i % 6 ? C[3] : '#ffffff'; q.fillRect(Math.round(x + Math.cos(an) * R), Math.round(y + Math.sin(an) * R * 0.3), 1, 1);
    }
    for (let j = 0; j < 12; j++) {
      const an = j / 12 * TAU - t * 0.3, on = j / 12 < lit, r0 = 26 * g, r1 = 33 * g;
      for (let r = r0; r <= r1; r += 1) { q.globalAlpha = on ? 1 : 0.3; q.fillStyle = on ? (j % 2 ? '#ffffff' : NH_AMBER[3]) : NH_AMBER[1]; q.fillRect(Math.round(x + Math.cos(an) * r), Math.round(y + Math.sin(an) * r * 0.3), 1, 1); }
    }
    q.globalAlpha = 1;
  },
  // the whole forest's light pulled in toward her arrow as she draws: streaks and leaves drawn in from all round
  nhPull(q, e, u, dt, t) {
    const B = NightFx.bow(View, e.a); if (!B) return;
    const T = e.t0 + dt, k = clamp(dt / (e.life || 1), 0, 1), tx = B.g.x + B.u.x * 30, ty = B.g.y + B.u.y * 30;
    for (let i = 0; i < 40; i++) {
      const per = 0.45 + hash2(i, 1, e.seed) * 0.4, f = ((T * (1 + k) / per) + hash2(i, 2, e.seed)) % 1, an = hash2(i, 3, e.seed) * TAU, R = 160 * (1 - easeIn(f)) + 6;
      const x = tx + Math.cos(an) * R, y = ty + Math.sin(an) * R * 0.6, leaf = i % 5 === 0;
      const ux = Math.cos(an), uy = Math.sin(an) * 0.6, len = leaf ? 2 : 3 + Math.round(6 * f);
      for (let s = 0; s < len; s++) { q.globalAlpha = (0.3 + 0.6 * f) * (1 - s / len); q.fillStyle = leaf ? (s ? '#7a5a28' : '#c89a48') : s < 2 ? '#ffffff' : i % 2 ? NH_AMBER[3] : NH_GREEN[3]; q.fillRect(Math.round(x + ux * s), Math.round(y + uy * s), 1, 1); }
    }
    q.globalAlpha = 1;
  },
  // the breath before she lets go: one ring of light closing on the arrowhead, a hush of dark round it
  nhHush(q, e, u, dt, t) {
    const B = NightFx.bow(View, e.a); if (!B) return;
    const La = 16 + 58 * Math.pow(B.pull, 1.4), hx = B.nock.x + B.u.x * La, hy = B.nock.y + B.u.y * La, R = 70 * (1 - easeIn(u)) + 3;
    for (let i = 0; i < 80; i++) { const an = i / 80 * TAU; q.globalAlpha = 0.4 + 0.6 * u; q.fillStyle = i % 4 ? NH_AMBER[3] : '#ffffff'; q.fillRect(Math.round(hx + Math.cos(an) * R), Math.round(hy + Math.sin(an) * R * 0.85), 1, 1); }
    // the star at the tip, longer as it closes
    const L = Math.round(6 + 26 * u);
    for (let j = -L; j <= L; j++) { q.globalAlpha = 1 - Math.abs(j) / (L + 1); q.fillStyle = '#ffffff'; q.fillRect(Math.round(hx + j), Math.round(hy), 1, 1); if (Math.abs(j) < L * 0.5) q.fillRect(Math.round(hx), Math.round(hy + j), 1, 1); }
    q.globalAlpha = 1;
  },
  // THE BEAM: out of her bow and across the whole field. A white core with a gold body and a green edge, its edges
  // boiling; two ribbons of light twisting along it; rings of light shooting down it; sparks streaming off it. It is
  // widest the moment it leaves, swells on every hit, and thins to a thread before it breaks.
  nhRay(q, e, u, dt, t) {
    const V = View, a = e.a, B = NightFx.bow(V, a); if (!B) return;
    const T = e.t0 + dt, x0 = B.g.x + B.u.x * 10, y0 = Math.round(B.g.y);
    e.ax = x0; e.ay = y0;
    const thin = smooth(clamp((T - (e.T0 + NH.thin)) / (NH.break - NH.thin), 0, 1)), endT = T - (e.T0 + NH.break);
    if (endT > 0.25) return;
    let W = 15 + 14 * Math.max(0, 1 - dt / 0.12);
    for (const r of NH.rays) { const d = T - (e.T0 + r); if (d >= 0 && d < 0.15) W += 5 * (1 - d / 0.15); }
    W *= 1 - 0.9 * thin;
    if (endT > 0) W *= 1 - endT / 0.25;
    const x1 = lerp(x0, AW + 90, easeOut(clamp(dt / 0.07, 0, 1)));
    // its glow
    q.save(); q.globalCompositeOperation = 'lighter';
    for (const [m, al, c] of [[3.4, 0.07, '#f0a830'], [2.2, 0.1, '#fff0c0'], [1.4, 0.12, '#ffffff']]) { q.globalAlpha = al; q.fillStyle = c; q.fillRect(x0, y0 - W * m, x1 - x0, W * m * 2); }
    q.restore();
    // the body, column by column
    for (let x = Math.floor(x0); x < x1; x++) {
      const s = x - x0, grow = Math.min(1, 0.45 + s / 24), h = W * grow * (1 + 0.16 * (flbNoise(x * 0.06 - t * 26, 0, e.seed) - 0.5) * 2);
      if (h < 0.5) { q.fillStyle = '#ffffff'; q.fillRect(x, y0, 1, 1); continue; }
      const H1 = Math.round(h), H2 = Math.round(h * 0.72), H3 = Math.round(h * 0.42);
      q.fillStyle = (x + Math.floor(t * 30)) % 7 ? NH_GREEN[3] : NH_GREEN[4]; q.fillRect(x, y0 - H1, 1, H1 * 2 + 1);
      q.fillStyle = NH_AMBER[3]; q.fillRect(x, y0 - H2, 1, H2 * 2 + 1);
      q.fillStyle = '#ffffff'; q.fillRect(x, y0 - H3, 1, H3 * 2 + 1);
    }
    // two ribbons twisting along it
    if (W > 2) for (let st = 0; st < 2; st++) for (let x = Math.floor(x0) + 6; x < x1; x++) {
      const ph = x * 0.07 - t * 38 + st * Math.PI, y = y0 + Math.sin(ph) * W * 1.25, front = Math.cos(ph) > 0;
      q.globalAlpha = front ? 0.95 : 0.4; q.fillStyle = st ? '#ffffff' : NH_GREEN[4]; q.fillRect(x, Math.round(y), 1, 1);
    }
    // rings shooting down it
    if (W > 3) for (let i = 0; i < 6; i++) {
      const rx = x0 + ((dt * 900 + i * 110) % (x1 - x0 + 1)), ry = W * 1.9;
      for (let j = 0; j < 24; j++) { const an = j / 24 * TAU; q.globalAlpha = 0.75; q.fillStyle = j % 3 ? NH_AMBER[3] : '#ffffff'; q.fillRect(Math.round(rx + Math.cos(an) * 3), Math.round(y0 + Math.sin(an) * ry), 1, 1); }
    }
    // sparks streaming off its edges
    for (let i = 0; i < 40; i++) {
      const f = (dt * 3 + hash2(i, 1, e.seed)) % 1, x = x0 + f * (x1 - x0), sd = hash2(i, 2, e.seed) < 0.5 ? -1 : 1, y = y0 + sd * (W + 2 + f * 18 * hash2(i, 3, e.seed));
      q.globalAlpha = (1 - f) * Math.min(1, W / 6); q.fillStyle = i % 3 ? NH_AMBER[3] : '#ffffff'; q.fillRect(Math.round(x), Math.round(y), 3, 1);
    }
    // the flare at the bow
    const fr = Math.round(W * 1.6 + 6);
    q.globalAlpha = 1; q.fillStyle = '#ffffff';
    for (let j = -fr; j <= fr; j++) q.fillRect(Math.round(x0), y0 + j, 1, 1);
    for (let j = -Math.round(fr * 1.6); j < 0; j++) { q.globalAlpha = 1 + j / (fr * 1.6); q.fillRect(Math.round(x0) + j, y0, 1, 1); }
    q.globalAlpha = 1;
  },
  // the floor under the beam: lit gold the length of the field while it pours, and a line of burning embers left in the
  // moss after it, going out slowly
  nhRoad(q, e, u, dt, t) {
    const R = e.a.nhRay; if (!R || !R.ax) return;
    const T = e.t0 + dt, gy = R.ay + 30, on = T < e.T0 + NH.break ? 1 : Math.max(0, 1 - (T - (e.T0 + NH.break)) / 0.3);
    if (on > 0) { q.save(); q.globalCompositeOperation = 'lighter'; for (let s = 0; s < 3; s++) { q.globalAlpha = 0.07 * on; q.fillStyle = s === 2 ? '#fff4d0' : '#f0a830'; q.beginPath(); q.ellipse((R.ax + AW) / 2 + 40, gy, (AW - R.ax) / 2 + 60 - s * 30, 18 - s * 5, 0, 0, TAU); q.fill(); } q.restore(); }
    const left = 1 - clamp((T - (e.T0 + NH.break)) / 1.6, 0, 1);
    for (let x = Math.round(R.ax) + 10; x < AW + 20; x += 2) {
      const n = flbNoise(x * 0.08, 3, e.seed); if (n < 0.45) continue;
      q.globalAlpha = left * (0.4 + 0.6 * Math.sin(t * 7 + x * 0.3) * 0.5 + 0.3); q.fillStyle = n > 0.7 ? '#ffe9a8' : '#f08a28'; q.fillRect(x, Math.round(gy + (n - 0.5) * 6), 1, 1);
    }
    q.globalAlpha = 1;
  },
  // the beam on one of them: a flash of white over them, and light streaming off them on along the beam
  nhSear(q, e, u, dt, t) {
    const v = View.of(e.u); if (!v) return;
    const A = View.artOf(e.u), R = e.a && e.a.nhRay, c0 = NightFx.hitOf(View, e.u), h = Math.min(40, (A.tall || 40) * 0.5), w = Math.min(40, (A.w || 40) * 0.5) * (e.big ? 1.3 : 1);
    // (where the beam crosses them: their middle, kept to the beam's own height)
    const c = { x: c0.x, y: R && R.ay ? clamp(c0.y, R.ay - 24, R.ay + 24) : c0.y };
    q.save(); q.globalCompositeOperation = 'lighter';
    for (let s = 0; s < 4; s++) { const f = 1 - s * 0.24; q.globalAlpha = (e.big ? 0.1 : 0.06) * (1 - u); q.fillStyle = s > 2 ? '#ffffff' : '#fff0c0'; q.beginPath(); q.ellipse(c.x, c.y, w * f, h * f, 0, 0, TAU); q.fill(); }
    q.restore();
    for (let i = 0; i < (e.big ? 16 : 8); i++) { const y = c.y + (hash2(i, 1, e.seed) - 0.5) * h * 1.6, x = c.x + u * (40 + 60 * hash2(i, 2, e.seed)), L = 6 + 10 * hash2(i, 3, e.seed); q.globalAlpha = 1 - u; q.fillStyle = i % 2 ? '#ffffff' : NH_AMBER[3]; q.fillRect(Math.round(x), Math.round(y), Math.round(L), 1); }
    q.globalAlpha = 1;
  },
  // her light whirled over her head: a ball of it going round faster and faster, a ring of its own trail behind it
  nhWhirl(q, e, u, dt, t) {
    const hv = View.of(e.a.partner); if (!hv) return;
    const lp = View.bladeAt(hv), cx = lp.x, cy = lp.y - 12, R = 10 + 10 * smooth(Math.min(1, dt / 0.2)), ang = d => 5 * d + 26 * d * d;
    q.save(); q.globalCompositeOperation = 'lighter';
    for (let s = 0; s < 3; s++) { q.globalAlpha = 0.06 * smooth(Math.min(1, dt / 0.2)); q.fillStyle = '#f0a830'; q.beginPath(); q.ellipse(cx, cy, R * (1.4 - s * 0.25), R * 0.5 * (1.4 - s * 0.25), 0, 0, TAU); q.fill(); }
    q.restore();
    const N = 26;
    for (let j = N; j >= 0; j--) {
      const d = Math.max(0, dt - j * 0.009), an = ang(d), x = cx + Math.cos(an) * R, y = cy + Math.sin(an) * R * 0.45, r = 3.2 * (1 - j / N) + 0.6;
      q.globalAlpha = 1 - j / (N + 1); q.fillStyle = j < 2 ? '#ffffff' : j < 8 ? NH_AMBER[3] : NH_AMBER[2];
      q.beginPath(); q.arc(Math.round(x), Math.round(y), r, 0, TAU); q.fill();
    }
    q.globalAlpha = 1;
  },
  // the thrown light: a ball of the lantern's light with a long ribbon of it behind, through all of them low and back
  // over the top to her hand; it lights what it passes (NightFx.holds)
  nhComet(q, e, u, dt, t) {
    const F = NightFx, s = F.cometS(e, dt), h = F.comet(e, s); e.hx = h.x; e.hy = h.y;
    q.save(); q.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 4; k++) { q.globalAlpha = 0.07; q.fillStyle = k > 2 ? '#fff4d0' : '#f0a830'; q.beginPath(); q.arc(h.x, h.y, 6 + k * k * 4, 0, TAU); q.fill(); }
    q.restore();
    const N = 46, step = 0.035;
    for (let j = N; j >= 0; j--) {
      const sj = s - j * step; if (sj < 0) continue;
      const p = F.comet(e, sj), f = 1 - j / N, w = 0.8 + 4.6 * f * f, fl = 0.85 + 0.15 * flbNoise(j * 0.4 - t * 14, Math.floor(t * 30), e.seed);
      q.globalAlpha = f * fl; q.fillStyle = j < 2 ? '#ffffff' : j < 10 ? NH_AMBER[3] : j % 2 ? NH_AMBER[2] : NH_AMBER[1];
      q.beginPath(); q.arc(Math.round(p.x), Math.round(p.y), w, 0, TAU); q.fill();
    }
    q.fillStyle = '#ffffff'; q.beginPath(); q.arc(Math.round(h.x), Math.round(h.y), 2.5, 0, TAU); q.fill();
    q.globalAlpha = 1;
  },
  // her arrow into the thrown light: it bursts into a flower of it, curled petals of amber thrown out round a white
  // heart, and green needles straight out between them, a ring going wide
  nhFlare(q, e, u, dt, t) {
    const C = e.a.nhCo; if (!C) return;
    const c = NightFx.comet(C, 2.5), fade = 1 - easeIn(u), L = 70 * easeOut(Math.min(1, dt / 0.25));
    q.save(); q.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 4; k++) { q.globalAlpha = 0.1 * fade; q.fillStyle = k > 2 ? '#ffffff' : '#ffd890'; q.beginPath(); q.ellipse(c.x, c.y, (10 + k * 12) * (1 + u), (8 + k * 9) * (1 + u), 0, 0, TAU); q.fill(); }
    q.restore();
    for (let i = 0; i < 12; i++) {
      const a0 = i / 12 * TAU + hash2(i, 1, e.seed) * 0.3, Li = L * (0.7 + 0.3 * hash2(i, 2, e.seed));
      for (let s = 2; s < Li; s += 0.8) { const f = s / Li, an = a0 + f * 0.9, w = Math.max(0.5, 2.6 * (1 - f) * Math.sin(Math.min(1, f * 4) * Math.PI / 2)); q.globalAlpha = fade * (1 - f * 0.7); q.fillStyle = f < 0.2 ? '#ffffff' : f < 0.55 ? NH_AMBER[3] : NH_AMBER[2]; q.fillRect(Math.round(c.x + Math.cos(an) * s - w / 2), Math.round(c.y + Math.sin(an) * s * 0.8 - w / 2), Math.max(1, Math.round(w)), Math.max(1, Math.round(w))); }
    }
    for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + 0.2, Li = L * 1.1; for (let s = 4; s < Li; s += 1) { q.globalAlpha = fade * (1 - s / Li); q.fillStyle = s < 10 ? '#ffffff' : NH_GREEN[3]; q.fillRect(Math.round(c.x + Math.cos(an) * s), Math.round(c.y + Math.sin(an) * s * 0.8), 1, 1); } }
    const R = 10 + 110 * easeOut(u);
    for (let i = 0; i < 80; i++) { if (hash2(i, 3, e.seed) < u) continue; const an = i / 80 * TAU; q.globalAlpha = 1 - u; q.fillStyle = i % 3 ? NH_AMBER[3] : '#ffffff'; q.fillRect(Math.round(c.x + Math.cos(an) * R), Math.round(c.y + Math.sin(an) * R * 0.6), 1, 1); }
    q.globalAlpha = 1;
  },
  // ---- (v0.74.1) the rebuilt hunt's own
  // the special arrow, in her right hand from the quiver up: a black shaft, a long leaf of a head glowing green-white,
  // a slow pulse along it; when she holds it up, a long glint off the head and a ring
  nhSpecial(q, e, u, dt, t) {
    const V = View, B = NightFx.bow(V, e.a); if (!B) return;
    const T = e.t0 + dt, h = B.hand, fade = Math.min(1, (e.life - dt) / 0.15), sh = T >= e.show ? 1 : 0.6;
    const x = Math.round(h.x), y0 = Math.round(h.y + 6), L = 20;
    for (let s = 0; s < L; s++) { q.globalAlpha = fade; q.fillStyle = s < 3 ? NH_GREEN[3] : s % 4 === 0 ? NH_GREEN[3] : '#d8c8a0'; q.fillRect(x, y0 - s, 1, 1); }
    q.fillStyle = NH_GREEN[3]; q.fillRect(x - 1, y0 - 1, 1, 2); q.fillRect(x + 1, y0 - 1, 1, 2);
    const hy = y0 - L, pul = 0.7 + 0.3 * Math.sin(t * 9);
    q.save(); q.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 3; k++) { q.globalAlpha = 0.12 * fade * sh * pul; q.fillStyle = k === 2 ? '#ffffff' : NH_GREEN[3]; q.beginPath(); q.arc(x, hy - 2, 3 + k * 3, 0, TAU); q.fill(); }
    q.restore();
    for (let s = 0; s < 6; s++) { const w = s < 2 ? 0 : s < 5 ? 1 : 0; q.globalAlpha = fade; q.fillStyle = s < 2 ? '#ffffff' : NH_GREEN[4]; q.fillRect(x - w, hy - 5 + s, 1 + w * 2, 1); }
    const run = ((t * 1.6) % 1) * L; q.globalAlpha = 0.8 * fade * sh; q.fillStyle = NH_GREEN[4]; q.fillRect(x, Math.round(y0 - run), 1, 2);
    // the glint as she holds it up
    const g = T - e.show;
    if (g >= 0 && g < 0.4) {
      const k = g / 0.4, R = Math.round(16 * (1 - easeIn(k)));
      for (let j = -R; j <= R; j++) { const f = 1 - Math.abs(j) / (R + 1); q.globalAlpha = f; q.fillStyle = f > 0.6 ? '#ffffff' : NH_GREEN[4]; q.fillRect(x + j, hy - 3, 1, 1); if (Math.abs(j) < R * 0.6) q.fillRect(x, hy - 3 + j, 1, 1); }
      const RR = 4 + 18 * easeOut(k);
      for (let i = 0; i < 30; i++) { const an = i / 30 * TAU; q.globalAlpha = 1 - k; q.fillStyle = i % 2 ? NH_GREEN[3] : '#ffffff'; q.fillRect(Math.round(x + Math.cos(an) * RR), Math.round(hy - 3 + Math.sin(an) * RR), 1, 1); }
    }
    q.globalAlpha = 1;
  },
  // the healer's light poured over the archer: a soft arc of motes from the lantern that wraps round her and sinks in
  nhGift(q, e, u, dt, t) {
    const V = View, hv = V.of(e.a.partner), av = V.of(e.a.actor); if (!hv || !av) return;
    const lp = V.bladeAt(hv), tx = av.x, ty = av.y + (av.lift || 0) - 18;
    for (let i = 0; i < 26; i++) {
      const d = clamp((u * 1.4 - i / 26 * 0.4), 0, 1); if (d <= 0 || d >= 1) continue;
      const side = i % 2 ? 1 : -1, cx = (lp.x + tx) / 2, cy = Math.min(lp.y, ty) - 26, s = smooth(d);
      let x = (1 - s) * (1 - s) * lp.x + 2 * (1 - s) * s * cx + s * s * tx, y = (1 - s) * (1 - s) * lp.y + 2 * (1 - s) * s * cy + s * s * ty;
      if (s > 0.7) { const w = (s - 0.7) / 0.3, an = w * TAU * side + i; x = tx + Math.cos(an) * 12 * (1 - w); y = ty + Math.sin(an) * 20 * (1 - w); }
      q.globalAlpha = 0.9 * Math.sin(d * Math.PI); q.fillStyle = i % 3 ? NH_AMBER[3] : '#ffffff'; q.fillRect(Math.round(x), Math.round(y), 1, 1); q.fillRect(Math.round(x), Math.round(y) + 1, 1, 1);
    }
    q.globalAlpha = 1;
  },
  // her aura: a glow the shape of her, green near her and amber at its rim, and thin wisps of it rising off her
  // shoulders and bow; breathing slowly; brighter for a moment as it comes on
  nhAura(q, e, u, dt, t) {
    const V = View, av = V.of(e.a.actor); if (!av) return;
    const T = e.t0 + dt, on = smooth(clamp(dt / 0.25, 0, 1)) * (1 - smooth(clamp((T - (e.T0 + NH.after)) / 0.8, 0, 1))), surge = dt < 0.5 ? 1 + (0.5 - dt) * 2 : 1;
    if (on <= 0.01) return;
    const cx = av.x, cy = av.y + (av.lift || 0) - 18, br = (0.8 + 0.2 * Math.sin(t * 3.1)) * on * surge;
    q.save(); q.globalCompositeOperation = 'lighter';
    for (let s = 0; s < 4; s++) { const f = 1 - s * 0.2; q.globalAlpha = 0.05 * br; q.fillStyle = s < 2 ? NH_AMBER[2] : NH_GREEN[3]; q.beginPath(); q.ellipse(Math.round(cx), Math.round(cy), 13 * f, 24 * f, 0, 0, TAU); q.fill(); }
    q.restore();
    for (let i = 0; i < 16; i++) {
      const ph = (t * (0.9 + 0.5 * hash2(i, 1, e.seed)) + hash2(i, 2, e.seed)) % 1, x0 = cx + (hash2(i, 3, e.seed) - 0.5) * 20, y = cy + 20 - ph * 50, sw = Math.sin(ph * 6 + i) * 2 * ph, L = 2 + Math.round(4 * (1 - ph));
      q.globalAlpha = br * (1 - ph) * 0.8; q.fillStyle = ph < 0.3 ? NH_GREEN[4] : ph < 0.6 ? NH_GREEN[3] : NH_AMBER[3];
      q.fillRect(Math.round(x0 + sw), Math.round(y), 1, L);
    }
    q.globalAlpha = 1;
  },
  // the lantern as a lighthouse: a long bright cone out of it onto the one it has found and past, and a turning star
  // of light on the lantern itself
  nhHouse(q, e, u, dt, t) {
    const V = View, hv = V.of(e.a.partner), D = e.a.nhDark; if (!hv) return;
    const lp = V.bladeAt(hv), on = smooth(clamp(dt / 0.15, 0, 1)) * Math.min(1, (e.life - dt) / 0.2);
    const B = D && D.beam;
    if (B && B.a > 0.02) {
      const ang = Math.atan2(B.y1 - lp.y, B.x1 - lp.x), L = Math.hypot(B.x1 - lp.x, B.y1 - lp.y) + 120, nx = -Math.sin(ang), ny = Math.cos(ang), ux = Math.cos(ang), uy = Math.sin(ang);
      q.save(); q.globalCompositeOperation = 'lighter';
      const SEG = 10;
      for (let s = 0; s < 3; s++) for (let g = 0; g < SEG; g++) {
        const f0 = g / SEG, f1 = (g + 1) / SEG, W0 = 2 + (40 - s * 9) * f0, W1 = 2 + (40 - s * 9) * f1;
        const ax = lp.x + ux * L * f0, ay = lp.y + uy * L * f0, bx = lp.x + ux * L * f1, by = lp.y + uy * L * f1;
        q.globalAlpha = 0.05 * on * B.a * (f1 < 0.7 ? 1 : (1 - f1) / 0.3 + 0.05); q.fillStyle = s > 1 ? '#fff4d0' : '#f0a830';
        q.beginPath(); q.moveTo(ax + nx * W0, ay + ny * W0); q.lineTo(bx + nx * W1, by + ny * W1); q.lineTo(bx - nx * W1, by - ny * W1); q.lineTo(ax - nx * W0, ay - ny * W0); q.closePath(); q.fill();
      }
      q.restore();
      // the cone's edges, thin bright lines of it
      for (let s = 0; s < L; s += 2) { const w = 2 + 40 * s / L; for (const sg of [-1, 1]) { q.globalAlpha = 0.25 * on * B.a * Math.pow(1 - s / L, 1.5); q.fillStyle = NH_AMBER[3]; q.fillRect(Math.round(lp.x + ux * s + nx * w * sg), Math.round(lp.y + uy * s + ny * w * sg), 1, 1); } }
    }
    const R = 8 + 3 * Math.sin(t * 7), sp = t * 3;
    for (let j = 0; j < 4; j++) { const an = sp + j * Math.PI / 2, Lr = j % 2 ? R : R * 1.6; for (let s = 1; s < Lr; s++) { q.globalAlpha = on * (1 - s / Lr); q.fillStyle = s < 3 ? '#ffffff' : NH_AMBER[3]; q.fillRect(Math.round(lp.x + Math.cos(an) * s), Math.round(lp.y + Math.sin(an) * s), 1, 1); } }
    q.globalAlpha = 1;
  },
  // a shot out of the dark: a dead-straight line of light from her bow to the one it hit, white at the heart, green
  // either side, left hanging a moment and fading from her end
  nhSnipe(q, e, u, dt, t) {
    const v = View.of(e.u); if (!v) return;
    const c = NightFx.hitOf(View, e.u), dx = c.x - e.x0, dy = c.y - e.y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const k = clamp(dt / e.fly, 0, 1), len = L * k, gone = clamp((dt - e.fly) / (e.life - e.fly), 0, 1);
    for (let s = 0; s < len; s += 1) {
      const f = s / L; if (f < gone) continue;
      const a0 = (1 - gone) * (0.4 + 0.6 * f), x = e.x0 + ux * s, y = e.y0 + uy * s;
      q.globalAlpha = a0; q.fillStyle = '#ffffff'; q.fillRect(Math.round(x), Math.round(y), 1, 1);
      q.globalAlpha = a0 * 0.6; q.fillStyle = NH_GREEN[3]; q.fillRect(Math.round(x + nx), Math.round(y + ny), 1, 1); q.fillRect(Math.round(x - nx), Math.round(y - ny), 1, 1);
    }
    q.globalAlpha = 1;
  },
  // an arrow that bounces: along its timed points (pts), a white head with a trail that bends where it bent; a burst
  // of sparks where it bounced (b) — green off the trees, amber off her motes
  nhBounce(q, e, u, dt, t) {
    const F = NightFx, T = e.t0 + dt, C = e.amber ? NH_AMBER : NH_GREEN, end = e.pts[e.pts.length - 1].T;
    if (T < end) {
      const h = F.along(e.pts, T), N = 24;
      for (let j = N; j >= 0; j--) { const p = F.along(e.pts, T - j * 0.005); q.globalAlpha = 1 - j / (N + 1); q.fillStyle = j < 2 ? '#ffffff' : j < 8 ? C[4] : j % 2 ? C[3] : C[2]; q.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); if (j < 6) q.fillRect(Math.round(p.x), Math.round(p.y) + 1, 1, 1); }
      q.save(); q.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 3; k++) { q.globalAlpha = 0.08; q.fillStyle = C[3]; q.beginPath(); q.arc(h.x, h.y, 2 + k * 3, 0, TAU); q.fill(); }
      q.restore();
    }
    for (const p of e.pts) {
      if (!p.b) continue; const b = T - p.T; if (b < 0 || b > 0.3) continue;
      const k = b / 0.3, R = 2 + 12 * easeOut(k);
      for (let i = 0; i < 16; i++) { const an = i / 16 * TAU + e.seed; q.globalAlpha = 1 - k; q.fillStyle = i % 3 ? C[3] : '#ffffff'; q.fillRect(Math.round(p.x + Math.cos(an) * R), Math.round(p.y + Math.sin(an) * R), 1, 1); }
      const r = Math.round(5 * (1 - k)); q.globalAlpha = 1 - k; q.fillStyle = '#ffffff'; for (let j = -r; j <= r; j++) { q.fillRect(Math.round(p.x + j), Math.round(p.y), 1, 1); q.fillRect(Math.round(p.x), Math.round(p.y + j), 1, 1); }
    }
    q.globalAlpha = 1;
  },
  // her motes: thrown out of the lantern to hang in the air between them, each a small soft light bobbing; each
  // flares when an arrow bounces off it, then is gone
  nhMotes(q, e, u, dt, t) {
    const T = e.t0 + dt, fadeAll = Math.min(1, (e.life - dt) / 0.25);
    e.m.forEach((m, i) => {
      const go = clamp((dt - i * 0.02) / 0.25, 0, 1); if (go <= 0) return;
      const s = easeOut(go), x = lerp(e.from.x, m.x, s), y = lerp(e.from.y, m.y, s) - Math.sin(s * Math.PI) * 20 + Math.sin(t * 3 + i) * 2 * s;
      const us = e.used.find(w => w.i === i), b = us ? T - us.T : -1; if (b > 0.3) return;
      const fl = b >= 0 ? 1 + 2 * (1 - b / 0.3) : 1, al = (b >= 0 ? 1 - b / 0.3 : 1) * fadeAll;
      q.save(); q.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 3; k++) { q.globalAlpha = 0.09 * al * fl; q.fillStyle = k === 2 ? '#ffffff' : NH_AMBER[2]; q.beginPath(); q.arc(x, y, (2 + k * 2.5) * fl, 0, TAU); q.fill(); }
      q.restore();
      q.globalAlpha = al; q.fillStyle = '#ffffff'; q.fillRect(Math.round(x), Math.round(y), 1, 1); q.fillStyle = NH_AMBER[3]; q.fillRect(Math.round(x) - 1, Math.round(y), 1, 1); q.fillRect(Math.round(x) + 1, Math.round(y), 1, 1); q.fillRect(Math.round(x), Math.round(y) - 1, 1, 1); q.fillRect(Math.round(x), Math.round(y) + 1, 1, 1);
      if (go < 1) for (let j = 1; j < 8; j++) { const sj = easeOut(Math.max(0, go - j * 0.04)), tx = lerp(e.from.x, m.x, sj), ty = lerp(e.from.y, m.y, sj) - Math.sin(sj * Math.PI) * 20; q.globalAlpha = (1 - j / 8) * 0.7; q.fillStyle = NH_AMBER[2]; q.fillRect(Math.round(tx), Math.round(ty), 1, 1); }
    });
    q.globalAlpha = 1;
  },
  // bell-lit: at the bell each arrow up there turns to light and splits in three (a flash, three sparks apart); then
  // fifteen arrows of light coming down on them in one turning spiral, a wave at a time
  nhSpiral(q, e, u, dt, t) {
    const S = NightFx.scene(), es = S ? S.foes.filter(w => !w.down) : [];
    const T = e.t0 + dt, hy = es.length ? es.reduce((s, w) => s + NightFx.hitOf(View, w).y, 0) / es.length : 260;
    for (const p of e.tops) {
      if (dt > 0.25) break;
      const k = dt / 0.25, R = 3 + 14 * easeOut(k);
      for (let i = 0; i < 20; i++) { const an = i / 20 * TAU; q.globalAlpha = 1 - k; q.fillStyle = i % 2 ? NH_AMBER[3] : '#ffffff'; q.fillRect(Math.round(p.x + Math.cos(an) * R), Math.round(p.y + Math.sin(an) * R), 1, 1); }
    }
    const pos = (i, TT) => {
      const w = Math.floor(i / 5), land = e.a.t0 + NH.spiral[w], st = e.t0 + 0.06, k = clamp((TT - st) / (land - st), 0, 1);
      const top = e.tops[i % 5] || { x: e.cx, y: 60 }, an = (i % 5) / 5 * TAU + (i % 3) * 0.7 + k * 3.2, R = (1 - k) * (40 + 30 * (i % 3)) + 8;
      const x = lerp(top.x + ((i % 3) - 1) * 10, e.cx, easeIn(k) * 0.6) + Math.cos(an) * R * (1 - k * 0.3), y = lerp(top.y, hy + ((i % 3) - 1) * 10, easeIn(k)) + Math.sin(an) * R * 0.25;
      return { x, y, k };
    };
    for (let i = 0; i < 15; i++) {
      const p = pos(i, T); if (p.k >= 1 || T < e.t0 + 0.06) continue;
      const pr = pos(i, T - 0.03), dx = p.x - pr.x, dy = p.y - pr.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
      q.save(); q.globalCompositeOperation = 'lighter';
      for (let k2 = 0; k2 < 3; k2++) { q.globalAlpha = 0.08; q.fillStyle = NH_AMBER[2]; q.beginPath(); q.arc(p.x, p.y, 3 + k2 * 3, 0, TAU); q.fill(); }
      q.restore();
      for (let s = 0; s < 22; s++) { q.globalAlpha = 1 - s / 22; q.fillStyle = s < 3 ? '#ffffff' : s < 9 ? NH_AMBER[3] : NH_AMBER[2]; const x = Math.round(p.x - ux * s * 1.3), y = Math.round(p.y - uy * s * 1.3); q.fillRect(x, y, 1, 1); if (s < 10) q.fillRect(x + 1, y, 1, 1); }
    }
    q.globalAlpha = 1;
  },
  // an arrow lobbed high: up and over, turning as it falls, into the ground
  nhLob(q, e, u, dt, t) {
    const k = clamp(dt / e.fly, 0, 1); if (k >= 1) return;
    const P = s => ({ x: lerp(e.x0, e.x1, s), y: lerp(e.y0, e.y1, s) - Math.sin(s * Math.PI) * 90 });
    const h = P(k), b = P(Math.max(0, k - 0.04)), dx = h.x - b.x, dy = h.y - b.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    for (let j = 1; j < 14; j++) { const p = P(Math.max(0, k - j * 0.02)); q.globalAlpha = (1 - j / 14) * 0.7; q.fillStyle = j % 2 ? NH_GREEN[3] : NH_GREEN[2]; q.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); }
    for (let s = 0; s < 10; s++) { q.globalAlpha = 1; q.fillStyle = s < 2 ? '#ffffff' : s > 7 ? NH_GREEN[3] : '#c8a070'; q.fillRect(Math.round(h.x - ux * s), Math.round(h.y - uy * s), 1, 1); }
    q.globalAlpha = 1;
  },
  // the cage: her arrows standing in the ground round them, glowing green; the healer's light running up out of each,
  // joined post to post at the foot and the top and crossed over them; at the snap, all of it pulled in on them at once
  nhCage(q, e, u, dt, t) {
    const T = e.t0 + dt, P = e.posts, Ht = 72, up = clamp((T - e.link) / 0.15, 0, 1), join = clamp((T - e.link - 0.12) / 0.15, 0, 1), sn = T >= e.pop ? clamp((T - e.pop) / 0.1, 0, 1) : 0;
    const gone = T >= e.pop ? clamp((T - e.pop - 0.08) / 0.3, 0, 1) : 0; if (gone >= 1) return;
    const pull = p => ({ x: lerp(p.x, e.cx, easeIn(sn) * 0.85), y: lerp(p.y, e.cy, easeIn(sn) * 0.85) });
    const line = (A, B, al, col) => {
      const L = Math.hypot(B.x - A.x, B.y - A.y), nx = -(B.y - A.y) / (L || 1), ny = (B.x - A.x) / (L || 1);
      for (let s = 0; s < L; s += 1) {
        const f = s / L, fl = 0.7 + 0.3 * hash2(Math.floor(s / 3), Math.floor(t * 20), e.seed), x = lerp(A.x, B.x, f), y = lerp(A.y, B.y, f);
        q.globalAlpha = al * fl; q.fillStyle = hash2(Math.floor(s), Math.floor(t * 30), e.seed) > 0.85 ? '#ffffff' : col; q.fillRect(Math.round(x), Math.round(y), 1, 1);
        q.globalAlpha = al * fl * 0.35; q.fillStyle = NH_AMBER[2]; q.fillRect(Math.round(x + nx), Math.round(y + ny), 1, 1); q.fillRect(Math.round(x - nx), Math.round(y - ny), 1, 1);
      }
    };
    // the arrows in the ground
    for (const p of P) {
      if (T < p.T) continue; const b = T - p.T, x = Math.round(p.x), y = Math.round(p.y);
      if (b < 0.2) { const R = 2 + 10 * easeOut(b / 0.2); for (let i = 0; i < 14; i++) { const an = i / 14 * TAU; q.globalAlpha = 1 - b / 0.2; q.fillStyle = NH_GREEN[3]; q.fillRect(Math.round(x + Math.cos(an) * R), Math.round(y + Math.sin(an) * R * 0.3), 1, 1); } }
      q.globalAlpha = 1 - gone;
      for (let s = 0; s < 10; s++) { q.fillStyle = s > 7 ? NH_GREEN[3] : '#8a6a48'; q.fillRect(x - Math.round(s * 0.3), y - s, 1, 1); }
      q.save(); q.globalCompositeOperation = 'lighter'; q.globalAlpha = 0.1 * (1 - gone); q.fillStyle = NH_GREEN[3]; q.beginPath(); q.ellipse(x, y, 6, 3, 0, 0, TAU); q.fill(); q.restore();
    }
    if (up <= 0) { q.globalAlpha = 1; return; }
    const al = 1 - gone, bot = P.map(p => pull({ x: p.x, y: p.y - 4 })), top = P.map(p => pull({ x: p.x, y: p.y - 4 - Ht * up }));
    q.save(); q.globalCompositeOperation = 'lighter';
    for (let s = 0; s < 3; s++) { q.globalAlpha = 0.05 * al * (1 + sn * 2); q.fillStyle = s === 2 ? '#fff4d0' : '#f0a830'; q.beginPath(); q.ellipse(e.cx, e.cy, (Math.abs(P[0].x - e.cx) + 10) * (1 - s * 0.25) * (1 - sn * 0.7), (Ht / 2 + 10) * (1 - s * 0.25), 0, 0, TAU); q.fill(); }
    q.restore();
    for (let i = 0; i < P.length; i++) line(bot[i], top[i], al, NH_AMBER[3]);
    if (join > 0) {
      for (let i = 0; i < P.length; i++) {
        const j = (i + 1) % P.length, k2 = (i + 2) % P.length;
        const part = (A, B) => ({ x: lerp(A.x, B.x, join), y: lerp(A.y, B.y, join) });
        line(top[i], part(top[i], top[j]), al, NH_AMBER[3]); line(bot[i], part(bot[i], bot[j]), al * 0.7, NH_AMBER[2]);
        line(bot[i], part(bot[i], top[k2]), al * 0.5, NH_AMBER[2]);
      }
    }
    // the snap: a white flash ring closing on them
    if (sn > 0) { const R = 80 * (1 - sn) + 6; for (let i = 0; i < 50; i++) { const an = i / 50 * TAU; q.globalAlpha = al; q.fillStyle = i % 2 ? NH_AMBER[3] : '#ffffff'; q.fillRect(Math.round(e.cx + Math.cos(an) * R), Math.round(e.cy + Math.sin(an) * R * 0.5), 1, 1); } }
    q.globalAlpha = 1;
  },
  // ---- (v0.74.2) the finale's own
  // the knot: the cage crushed into one burning point over them, strands of it still winding round it; when their
  // arrow goes through it, it is carried straight up over the trees with a twisting trail of green and amber
  nhKnot(q, e, u, dt, t) {
    const T = e.t0 + dt, up = T >= e.hit ? easeIn(clamp((T - e.hit) / (e.moon - e.hit), 0, 1)) : 0;
    const pos = TT => { const k = TT >= e.hit ? easeIn(clamp((TT - e.hit) / (e.moon - e.hit), 0, 1)) : 0; return { x: lerp(e.x, e.mx, k), y: lerp(e.y + Math.sin(TT * 5) * 2, e.my, k) }; };
    const p = pos(T); e.hx = p.x; e.hy = p.y;
    if (up > 0) for (let j = 1; j < 30; j++) { const TT = T - j * 0.008; if (TT < e.hit) break; const pp = pos(TT); for (const sg of [-1, 1]) { const w = Math.sin(TT * 40 + sg) * 3 * sg; q.globalAlpha = 1 - j / 30; q.fillStyle = sg > 0 ? NH_GREEN[3] : NH_AMBER[3]; q.fillRect(Math.round(pp.x + w), Math.round(pp.y), 1, 2); } }
    q.save(); q.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 4; k++) { q.globalAlpha = 0.08 * (1 + up); q.fillStyle = k > 2 ? '#ffffff' : NH_AMBER[2]; q.beginPath(); q.arc(p.x, p.y, 4 + k * k * 2.5, 0, TAU); q.fill(); }
    q.restore();
    const gather = smooth(clamp(dt / 0.25, 0, 1));
    for (let s = 0; s < 3; s++) for (let i = 0; i < 40; i++) {
      const f = i / 40, an = f * TAU * 1.2 + t * (6 + s * 2) + s * 2.1, r = (30 * (1 - gather) + 6 + 3 * s) * (1 - f * 0.4);
      q.globalAlpha = (1 - f) * (1 - up * 0.7); q.fillStyle = i < 4 ? '#ffffff' : s === 1 ? NH_GREEN[3] : NH_AMBER[3];
      q.fillRect(Math.round(p.x + Math.cos(an) * r), Math.round(p.y + Math.sin(an) * r * 0.7), 1, 1);
    }
    q.globalAlpha = 1; q.fillStyle = '#ffffff'; q.beginPath(); q.arc(Math.round(p.x), Math.round(p.y), 2.5, 0, TAU); q.fill();
  },
  // one bow, two hands: the arrow on the string lit as they draw it together, a strand of her amber and one of the
  // archer's green wound round it, the head swelling white
  nhTwo(q, e, u, dt, t) {
    const B = NightFx.bow(View, e.a); if (!B) return;
    const g = smooth(clamp(dt / (e.life * 0.8), 0, 1)), A = B.nock, H = B.head, L = Math.hypot(H.x - A.x, H.y - A.y) || 1, ux = (H.x - A.x) / L, uy = (H.y - A.y) / L;
    q.save(); q.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 4; k++) { q.globalAlpha = 0.07 + 0.05 * g; q.fillStyle = k > 2 ? '#ffffff' : k % 2 ? NH_GREEN[3] : NH_AMBER[2]; q.beginPath(); q.arc(H.x, H.y, (3 + k * 3) * (0.6 + g), 0, TAU); q.fill(); }
    q.restore();
    for (let s = 0; s < L + 4; s++) for (const sg of [-1, 1]) {
      const w = Math.sin(s * 0.5 - t * 18 + (sg > 0 ? 0 : Math.PI)) * 2.5 * g;
      q.globalAlpha = 0.9 * g; q.fillStyle = sg > 0 ? NH_GREEN[3] : NH_AMBER[3]; q.fillRect(Math.round(A.x + ux * s - uy * w), Math.round(A.y + uy * s + ux * w), 1, 1);
    }
    const r = Math.round(3 + 6 * g * (0.8 + 0.2 * Math.sin(t * 20)));
    q.globalAlpha = 1; q.fillStyle = '#ffffff'; for (let j = -r; j <= r; j++) { q.fillRect(Math.round(H.x + j), Math.round(H.y), 1, 1); q.fillRect(Math.round(H.x), Math.round(H.y + j * 0.6), 1, 1); }
    q.globalAlpha = 1;
  },
  // the moon: a great pale green moon blooming over the trees out of the knot, a ring of her runes turning round it;
  // at the bell, a pillar of its light straight down onto them, the ground flaring under it; gone into the dawn
  nhMoon(q, e, u, dt, t) {
    const T = e.t0 + dt, b = easeOut(clamp(dt / 0.35, 0, 1)), dawn = e.T0 + NH.dawn, out = T > dawn ? clamp((T - dawn) / 0.25, 0, 1) : 0;
    if (out >= 1) return;
    const R = 44 * b, A = 1 - out, x = e.x, y = e.y;
    q.save(); q.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 5; k++) { q.globalAlpha = 0.06 * A; q.fillStyle = k > 3 ? '#ffffff' : NH_GREEN[3]; q.beginPath(); q.arc(x, y, R + 4 + (4 - k) * 12, 0, TAU); q.fill(); }
    q.restore();
    q.globalAlpha = A; q.fillStyle = '#d8f4c8'; q.beginPath(); q.arc(Math.round(x), Math.round(y), R, 0, TAU); q.fill();
    q.fillStyle = '#b8e0a8'; for (let i = 0; i < 7; i++) { const an = hash2(i, 1, e.seed) * TAU, r = R * 0.6 * hash2(i, 2, e.seed), rr = R * (0.08 + 0.12 * hash2(i, 3, e.seed)); q.beginPath(); q.arc(Math.round(x + Math.cos(an) * r), Math.round(y + Math.sin(an) * r), rr, 0, TAU); q.fill(); }
    q.fillStyle = '#ffffff'; q.globalAlpha = A * 0.7; q.beginPath(); q.arc(Math.round(x - R * 0.25), Math.round(y - R * 0.25), R * 0.35, 0, TAU); q.fill();
    for (let i = 0; i < 80; i++) { const an = i / 80 * TAU, rr = R + 7; q.globalAlpha = A * b * (i % 5 === 0 ? 1 : 0.5); q.fillStyle = i % 5 === 0 ? '#ffffff' : NH_GREEN[4]; q.fillRect(Math.round(x + Math.cos(an) * rr), Math.round(y + Math.sin(an) * rr), 1, 1); }
    for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + t * 0.6, rr = R + 14; q.globalAlpha = A * b; q.fillStyle = NH_AMBER[3]; q.fillRect(Math.round(x + Math.cos(an) * rr) - 1, Math.round(y + Math.sin(an) * rr) - 1, 3, 3); }
    if (dt < 0.35) { const k = dt / 0.35, RR = 10 + 120 * easeOut(k); for (let i = 0; i < 70; i++) { const an = i / 70 * TAU; q.globalAlpha = 1 - k; q.fillStyle = i % 2 ? NH_GREEN[4] : '#ffffff'; q.fillRect(Math.round(x + Math.cos(an) * RR), Math.round(y + Math.sin(an) * RR), 1, 1); } }
    // the pillar
    const pl = T - (e.T0 + NH.pillar);
    if (pl >= 0 && pl < 0.7) {
      const k = pl / 0.7, W = 26 * (pl < 0.06 ? pl / 0.06 : 1 - easeIn(k)) + 2, fr = Math.floor(t * 30);
      for (let yy = y + R * 0.6; yy < e.gy; yy++) {
        const w = W * (0.85 + 0.25 * flbNoise(yy * 0.06 - t * 30, fr, e.seed));
        q.globalAlpha = 0.55 * A; q.fillStyle = NH_GREEN[3]; q.fillRect(Math.round(x - w), Math.round(yy), Math.round(w * 2), 1);
        q.globalAlpha = 0.85 * A; q.fillStyle = '#f0ffe8'; q.fillRect(Math.round(x - w * 0.5), Math.round(yy), Math.max(1, Math.round(w)), 1);
      }
      const RR = 20 + 90 * easeOut(k);
      for (let i = 0; i < 70; i++) { const an = i / 70 * TAU; q.globalAlpha = 1 - k; q.fillStyle = i % 3 ? NH_GREEN[4] : '#ffffff'; q.fillRect(Math.round(x + Math.cos(an) * RR), Math.round(e.gy + Math.sin(an) * RR * 0.22), 1, 1); }
    }
    q.globalAlpha = 1;
  },
  // her light thrown up into the moon: a ball of the lantern's light on a high arc, a ribbon behind it
  nhUp(q, e, u, dt, t) {
    const k = clamp(dt / e.fly, 0, 1); if (k >= 1) return;
    const P = s => { const cx = (e.x0 + e.x1) / 2 - 40, cy = Math.min(e.y0, e.y1) - 30; return { x: (1 - s) * (1 - s) * e.x0 + 2 * (1 - s) * s * cx + s * s * e.x1, y: (1 - s) * (1 - s) * e.y0 + 2 * (1 - s) * s * cy + s * s * e.y1 }; };
    const s0 = easeOut(k), h = P(s0);
    for (let j = 26; j >= 0; j--) { const p = P(Math.max(0, s0 - j * 0.012)), f = 1 - j / 26; q.globalAlpha = f; q.fillStyle = j < 2 ? '#ffffff' : j < 8 ? NH_AMBER[3] : NH_AMBER[2]; q.beginPath(); q.arc(Math.round(p.x), Math.round(p.y), 0.8 + 3.2 * f * f, 0, TAU); q.fill(); }
    q.save(); q.globalCompositeOperation = 'lighter'; for (let k2 = 0; k2 < 3; k2++) { q.globalAlpha = 0.08; q.fillStyle = NH_AMBER[2]; q.beginPath(); q.arc(h.x, h.y, 5 + k2 * 5, 0, TAU); q.fill(); } q.restore();
    q.globalAlpha = 1;
  },
  // the dawn: the moon turned into a rising sun, gold and white, long rays turning out of it over the whole forest
  // and a warm wash over everything, settling to a soft glow
  nhDawn(q, e, u, dt, t) {
    const b = easeOut(clamp(dt / 0.5, 0, 1)), fade = 1 - smooth(clamp((dt - 1.2) / 1.6, 0, 1)), R = 40 + 26 * b, x = e.x, y = e.y - 10 * b;
    if (fade <= 0) return;
    q.save(); q.globalCompositeOperation = 'lighter';
    q.globalAlpha = 0.16 * (1 - b * 0.7) * fade; q.fillStyle = '#ffe8b0'; q.fillRect(-20, -20, AW + 40, AH + 40);
    for (let i = 0; i < 18; i++) {
      const an = i / 18 * TAU + t * 0.25, L = (160 + 200 * hash2(i, 1, e.seed)) * b, w = 0.08 + 0.05 * hash2(i, 2, e.seed);
      q.globalAlpha = 0.07 * fade; q.fillStyle = i % 2 ? '#fff0c0' : '#ffd890';
      q.beginPath(); q.moveTo(x, y); q.lineTo(x + Math.cos(an - w) * L, y + Math.sin(an - w) * L); q.lineTo(x + Math.cos(an + w) * L, y + Math.sin(an + w) * L); q.closePath(); q.fill();
    }
    for (let k = 0; k < 5; k++) { q.globalAlpha = 0.09 * fade; q.fillStyle = k > 3 ? '#ffffff' : '#ffc860'; q.beginPath(); q.arc(x, y, R + (4 - k) * 14, 0, TAU); q.fill(); }
    q.restore();
    q.globalAlpha = fade; q.fillStyle = '#fff4d8'; q.beginPath(); q.arc(Math.round(x), Math.round(y), R * 0.8, 0, TAU); q.fill();
    q.fillStyle = '#ffffff'; q.beginPath(); q.arc(Math.round(x), Math.round(y), R * 0.55, 0, TAU); q.fill();
    if (dt < 0.4) { const k = dt / 0.4, RR = 20 + 260 * easeOut(k); for (let i = 0; i < 120; i++) { const an = i / 120 * TAU; q.globalAlpha = 1 - k; q.fillStyle = i % 2 ? '#ffe9a8' : '#ffffff'; q.fillRect(Math.round(x + Math.cos(an) * RR), Math.round(y + Math.sin(an) * RR * 0.8), 1, 1); } }
    q.globalAlpha = 1;
  },
  // the end: each of them bursting into light, a long star and a ring
  nhStar(q, e, u, dt, t) {
    const v = View.of(e.u); if (!v) return;
    const c = NightFx.hitOf(View, e.u), L = Math.round(34 * (1 - easeIn(u))), R = 4 + 30 * easeOut(u);
    for (let j = -L; j <= L; j++) { const f = 1 - Math.abs(j) / (L + 1); q.globalAlpha = f; q.fillStyle = f > 0.6 ? '#ffffff' : NH_AMBER[3]; q.fillRect(Math.round(c.x + j), Math.round(c.y), 1, 1); if (Math.abs(j) < L * 0.6) q.fillRect(Math.round(c.x), Math.round(c.y + j), 1, 1); }
    for (let i = 0; i < 40; i++) { if (hash2(i, 1, e.seed) < u) continue; const an = i / 40 * TAU; q.globalAlpha = 1 - u; q.fillStyle = i % 2 ? NH_AMBER[3] : '#ffffff'; q.fillRect(Math.round(c.x + Math.cos(an) * R), Math.round(c.y + Math.sin(an) * R * 0.8), 1, 1); }
    q.globalAlpha = 1;
  },
});

// ================================================================ The Nightwood (archer + healer: Night Hunt)
// An old forest at night under the wound. One idea: everything is trunks and dark, and the light is the wound's red,
// coming down through a gap in the branches and catching one edge of every trunk. Black trunks near, grey-blue ones
// far back in the mist; branches meet overhead; the floor is moss and roots and fallen leaves, a path down the middle
// where they stand, mist lying along it.
const NW = { wound: [474, 50], ground: 214 };
function nwSky(x, y) {
  let c = mixRGB([6, 6, 16], [30, 14, 30], clamp(y / 210, 0, 1));
  const d = Math.hypot((x - NW.wound[0]) / 1.3, y - NW.wound[1]);
  if (d < 150) c = mixRGB(c, [120, 30, 44], 0.5 * Math.pow(1 - d / 150, 2));
  if (hash2(x, y, 1901) > 0.998 && y < 120) c = [200, 180, 200];
  return c;
}
// a tree: [x, width at its foot, how far back (0 near .. 1 far), lean]
const NW_TREES = [
  [12, 30, 0, -0.02], [612, 34, 0, 0.03],
  [62, 16, 0.35, 0.01], [150, 9, 0.7, 0], [196, 6, 0.9, 0.02], [345, 14, 0.45, -0.02], [394, 7, 0.85, 0], [452, 10, 0.65, 0.01], [532, 8, 0.8, -0.01], [578, 15, 0.4, 0.02], [276, 5, 1, 0], [100, 5, 0.95, 0],
];
FIELDS.nightwood = {
  name: 'The Nightwood', sun: { x: NW.wound[0], y: NW.wound[1] }, sunCol: [255, 110, 120], amb: [0.6, 0.52, 0.66], lanterns: [],
  lights: [
    { x: NW.wound[0], y: NW.wound[1] + 20, r: 260, col: [255, 90, 100], a: 0.1 },
    { x: 320, y: 300, r: 260, ry: 0.3, col: [150, 160, 210], a: 0.05 },
  ],
  pools: [], feet: [],
  paint(S) {
    const c = fieldCanvas(), G = NW.ground;
    for (let y = -c.M; y < G; y++) for (let x = -c.M; x < AW + c.M; x++) pf2Px(c, x, y, nwSky(x, y), 5);
    fieldWound(c, NW.wound[0], NW.wound[1], 0.9, '#5a1424');
    // the far wood: rows of thin grey trunks going back into the mist
    for (let i = 0; i < 46; i++) {
      const tx = hash2(i, 1, 1921) * (AW + 40) - 20, far = 0.75 + 0.25 * hash2(i, 2, 1921), w = 2 + Math.round((1 - far) * 10 * hash2(i, 3, 1921) + 1), foot = G + 2 + (1 - far) * 20;
      const col = mixRGB([30, 28, 48], [54, 50, 78], (far - 0.75) * 4);
      for (let y = -c.M; y < foot; y++) for (let x = Math.round(tx - w / 2); x <= Math.round(tx + w / 2); x++) {
        let cc = col; if (x === Math.round(tx + w / 2)) cc = mixRGB(cc, [110, 40, 60], 0.4);
        cc = mixRGB(cc, [62, 58, 86], 0.5 * clamp((y - (G - 70)) / 70, 0, 1));
        pf2Px(c, x, y, cc, 3);
      }
    }
    // mist lying among them, soft
    for (let y = G - 50; y < G + 10; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const k = Math.pow(Math.max(0, 1 - Math.abs(y - (G - 16)) / 34), 1.5) * (0.55 + 0.45 * flbNoise(x * 0.015, y * 0.05, 1922));
      if (k > 0.05) { const cc = mixRGB(nwSky(x, y), [72, 70, 100], k * 0.8); pf2Px(c, x, y, cc, 4); }
    }
    // the floor: leaf litter and moss, darker to the sides; a worn path down the middle where they stand; pebbles
    for (let y = G; y < AH + c.M; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const dep = (y - G) / (AH - G), big = flbNoise(x * 0.012, y * 0.04, 1903), fine = hash2(x >> 1, y, 1904), path = Math.max(0, 1 - Math.abs(y - 288) / 30) * (0.8 + 0.2 * flbNoise(x * 0.03, 0, 1909));
      let col = mixRGB([44, 50, 46], [18, 22, 24], Math.pow(dep, 0.5));
      col = mixRGB(col, big > 0.55 ? [30, 48, 34] : [58, 42, 36], 0.35);          // moss here, old leaves there
      col = mixRGB(col, [70, 66, 62], 0.5 * path);
      if (fine < 0.08) col = mixRGB(col, [120, 70, 44], 0.35);          // a leaf
      else if (fine < 0.12) col = mixRGB(col, [16, 14, 18], 0.5);
      if (path > 0.3 && hash2(x, y, 1910) < 0.006) col = [96, 92, 96];
      const rd = Math.hypot((x - NW.wound[0]) / 3, y - 200); if (rd < 140) col = mixRGB(col, [120, 40, 50], 0.14 * (1 - rd / 140));
      if (y - G < 1.5) col = [60, 58, 80];
      pf2Px(c, x, y, col, 6);
    }
    // the trees, far ones first: grooved bark, their right edges lit red by the wound, moss at their feet, roots
    const order = NW_TREES.map((T, i) => i).sort((a, b) => NW_TREES[b][2] - NW_TREES[a][2]);
    for (const i of order) {
      const [tx, w, far, lean] = NW_TREES[i], foot = G + 4 + (1 - far) * 70, top = -c.M, base = mixRGB([22, 20, 30], [52, 52, 76], far), lit = mixRGB([170, 50, 64], [100, 64, 96], far);
      for (let y = top; y < foot; y++) {
        const cx = tx + lean * (foot - y), flare = y > foot - 14 ? (y - foot + 14) / 14 * 0.9 : 0, half = w / 2 * (1 + flare);
        for (let x = Math.floor(cx - half); x <= Math.ceil(cx + half); x++) {
          const f = (x - (cx - half)) / (2 * half), groove = flbNoise((x - cx) * 0.45 + i * 7, y * 0.015, 1905 + i), knot = hash2(Math.floor((x - cx) / 3), Math.floor(y / 11), 1906 + i) < 0.02;
          let col = mixRGB(base, [6, 6, 12], 0.35 + 0.35 * f * 0.5);
          if (groove > 0.62) col = mixRGB(col, [4, 4, 8], 0.55);
          else if (groove < 0.3) col = mixRGB(col, mixRGB(base, [90, 86, 110], 0.4), 0.35);
          if (knot) col = mixRGB(col, [2, 2, 4], 0.7);
          if (f > 0.78) col = mixRGB(col, lit, (f - 0.78) / 0.22 * 0.85 * (groove > 0.62 ? 0.5 : 1));
          if (f < 0.12) col = mixRGB(col, [2, 2, 6], 0.6);
          if (y > foot - 10 && flbNoise(x * 0.3, y * 0.3, 1912) > 0.5) col = mixRGB(col, [40, 70, 44], 0.5);          // moss
          if (far > 0.6) col = mixRGB(col, [62, 58, 86], 0.35 * clamp((y - (G - 60)) / 60, 0, 1));
          pf2Px(c, x, y, col, 3);
        }
      }
      if (far < 0.7) for (const s of [-1, 1]) for (let r = 0; r < 2; r++) {
        const L = w * (0.8 + 0.4 * hash2(i, s + r * 3, 1913));
        for (let j = 0; j < L; j++) { const x = tx + s * (w / 2 + j), y = foot - 3 + j * (0.2 + r * 0.25) + Math.sin(j * 0.4) * 0.8; pf2Px(c, x, y, mixRGB(base, [4, 4, 8], 0.3), 3); pf2Px(c, x, y - 1, j < L * 0.6 && s > 0 ? mixRGB(base, lit, 0.4) : base, 3); }
      }
      // pale mushrooms at its foot, faintly glowing
      if (far < 0.7) for (let m = 0; m < 3; m++) { const mx = Math.round(tx + (hash2(i, m, 1914) - 0.5) * w * 1.6), my = Math.round(foot + 1 + hash2(m, i, 1914) * 3); pf2Px(c, mx, my, [150, 200, 210], 2); pf2Px(c, mx - 1, my - 1, [190, 240, 240], 2); pf2Px(c, mx, my - 1, [220, 255, 250], 2); pf2Px(c, mx + 1, my - 1, [160, 220, 225], 2); }
    }
    // ferns along the front and round the trees' feet
    for (let i = 0; i < 40; i++) {
      const fx = Math.round(hash2(i, 1, 1915) * (AW + 20) - 10), fy = Math.round(i < 26 ? AH - 4 - hash2(i, 2, 1915) * 30 : G + 10 + hash2(i, 2, 1915) * 30);
      if (fy > 262 && fy < 312 && fx > 150 && fx < 620) continue;          // not where they stand
      for (let f = 0; f < 5; f++) {
        const an = -Math.PI / 2 + (f - 2) * 0.45, L = 8 + 6 * hash2(i, f, 1916);
        for (let s = 0; s < L; s++) { const k = s / L, x = fx + Math.cos(an) * s + (f - 2) * k * k * 3, y = fy + Math.sin(an) * s + k * k * 4; pf2Px(c, x, y, k > 0.8 ? [40, 60, 40] : [22, 36, 26], 3); if (s % 2 && k < 0.9) { pf2Px(c, x - 1, y + 1, [26, 44, 30], 3); pf2Px(c, x + 1, y + 1, [30, 50, 34], 3); } }
      }
    }
    // branches overhead: from the trunks, reaching across, leaves in clumps; gaps let the wound through
    const branch = (x0, y0, x1, y1, w, col) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let s = 0; s <= n; s++) { const k = s / n, x = lerp(x0, x1, k), y = lerp(y0, y1, k) + Math.sin(k * Math.PI) * -6, ww = Math.max(1, w * (1 - k * 0.7)); for (let m = -ww; m <= ww; m++) pf2Px(c, x, y + m, m < -ww + 1 ? mixRGB(col, [140, 44, 58], 0.4) : col, 3); } };
    branch(20, 172, 118, 170, 3, [12, 12, 20]);          // her branch on the left (she stands on it)
    branch(345, 141, 296, 139, 2.5, [26, 26, 40]);          // and the one in the middle
    branch(345, 141, 380, 128, 2, [26, 26, 40]);
    for (const [x0, y0, x1, y1, w] of [[12, 40, 160, 10, 4], [12, 90, 120, 70, 3], [612, 30, 470, 6, 4], [612, 80, 520, 60, 3], [62, 60, 200, 30, 2], [578, 110, 500, 90, 2]]) branch(x0, y0, x1, y1, w, [8, 8, 14]);
    for (let i = 0; i < 300; i++) {
      const x = hash2(i, 1, 1907) * (AW + 40) - 20, y = hash2(i, 2, 1907) * 70 - 10, r = 3 + hash2(i, 3, 1907) * 7;
      if (Math.hypot(x - NW.wound[0], (y - NW.wound[1]) * 1.4) < 44) continue;          // the gap
      for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) if (xx * xx + yy * yy < r * r && hash2(x + xx, y + yy, 1908) < 0.75) pf2Px(c, x + xx, y + yy, yy > r * 0.4 && Math.abs(x - NW.wound[0]) < 160 ? [60, 18, 28] : [6, 6, 12], 2);
    }
    S.bg = c.done(); S.front = pf2Empty(c);
  },
};
FIELD_ANIM.nightwood = {
  back(q, t) {
    // fireflies among the far trees
    for (let i = 0; i < 18; i++) {
      const x = hash2(i, 1, 1911) * AW + Math.sin(t * 0.5 + i) * 20, y = 170 + hash2(i, 2, 1911) * 60 + Math.sin(t * 0.8 + i * 2) * 8, on = Math.sin(t * 1.5 + i * 2.1);
      if (on < 0.3) continue; q.globalAlpha = on; q.fillStyle = i % 3 ? '#c8f080' : '#ffe9a8'; q.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
    q.globalAlpha = 1;
  },
  front(q, t) {
    faSlide(q, faBand('nwMist', 1100, 10, '#9aa0c0', 0.25, 51), 270, 8, t, 0.3);
    faSlide(q, faBand('nwMist2', 1000, 8, '#6a6a90', 0.3, 53), 300, -6, t, 0.3);
    // (the night's dark, and what shows through it: js/fx.js Fx.drawOver)
    if (typeof Fx !== 'undefined' && Fx.drawOver) Fx.drawOver(q);
  },
  glow(g, t) {
    faBlob(g, NW.wound[0], NW.wound[1], 90, [255, 90, 100], 0.12 + 0.03 * Math.sin(t * 0.9));
  },
};
