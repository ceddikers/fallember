'use strict';
// THE MASTER'S SECOND FORM (plan 53, 2026-12-15). The user, on his moves: "i want him to go roshi on them in his second form":
// at half health the old man stops holding back and his body swells into a huge, muscled fighter. The idea is the old
// martial-arts master who is secretly enormous; the look is his own: the same head as in town (pixel for pixel), the dark
// wrap torn off and tied round his waist, the gold sash, the wooden sword, now small in his hand.
// (Redrawn the same day, the user: "he looks dumb ... make him look more naturally muscular and cool but a bit funny".
// The first try was a stack of round blobs with short legs and baggy trousers. Now: a real V from wide shoulders to a narrow
// waist, a thick neck and traps that carry the head, a chest, abs and arms that are muscles and not balloons, long legs
// in fitted trousers. The joke is kept small: the old man's tiny head and long moustache on top of all that, a tuft of
// grey chest hair, and the scraps of his top hanging from the sash.)
//
// His town body is a fixed pixel map, so this one is built from shaded shapes instead (as the Road Ogre is), which lets it
// swell smoothly: bg, 0 to 1, is how far it has grown. Under 0.2 it draws his town body (ART.master.draw), so the change can
// start from exactly what the player knows; the switch happens under a burst of steam.
// Facing right (+x forward), feet at y 0; the stage mirrors him toward the party (fl).

const MBIG = {
  // the hand-typed torso's letters: o the edge, d m l h H the skin from shadow to the brightest light (shadows toward plum)
  pal: { o: '#3a1824', d: '#5e2c2c', m: '#8c4e38', l: '#b87650', h: '#d89a68', H: '#f0c48e', g: '#8a8692', G: '#d8d6e0' },
  ramps: {
    skin: ['#5e2c2c', '#8c4e38', '#b87650', '#d89a68'],
    skinB: ['#4a2228', '#74402e', '#9a6242', '#b87650'],          // the far arm, a step darker
    cloth: ['#0a0c0c', '#202828', '#34403e', '#56625e'],
    sash: ['#3a2810', '#8a5a1a', '#c88c2e', '#f0c860'],
    wood: ['#4a2e1a', '#8a6034', '#c4925a', '#e8c088'],
    grip: ['#3a3236', '#7a6e70', '#b0a4a4', '#d8d0cc'],
    shoe: ['#0c0a0a', '#221c1a', '#463c38', '#6a5e58'],
    wrap: ['#141618', '#2c3032', '#44484a', '#5c6062'],          // the cloth strips round his shins, a shade off the trousers
  },
};
// (2026-12-15, the user: "can you put some care into it and rebuild that") His chest and belly are typed by hand, pixel by
// pixel, as the sprite library draws people (GUIDE.md section 3): the traps sloping up from the shoulders under his ears,
// the collarbones, two chest plates rounding up into the armpits, the sternum, three pairs of abs, the serratus' fingers on
// the near side, the far side a step into shadow. Never scaled. 28 wide, 24 tall (it was 34 by 27; the user: "the chest feels a bit too
// big/not proportioned right"); the neck's top is row 0, cols 10-17.
const MBIG_TORSO = [
  '..........olhhlmdo..........',
  '.........olhhhllmdo.........',
  '.......oohhlhdlhlldmhoo.....',
  '....oohhhhllmdlhlldmlllhoo..',
  '..oohhhhlllmmdhhdmllllhhhoo.',
  '.ohhlhhhhhhhlmddmlhhhhhhhlho',
  '.omdddddddddmddmddddddddddlo',
  '.omhHhhhllllmddHHhhhhhllllmo',
  '.omhhhhllllllmdhhhhhhlllllmo',
  '.omdlhllllllmmdhhhhllllllmdo',
  '.ommddllllmmmddllllllllmddlo',
  '.ommmmdddddmdddddddddddllllo',
  '..odlllllllhldhHhlhldlmmmo..',
  '..odllllllllldhhllldllmmmo..',
  '...odllllldmdddllmhldlmmo...',
  '...odmmmmmddddddddldllmmo...',
  '....odmmmmlhldhHhlhldlmo....',
  '....odmmmmllldhhlldllllo....',
  '.....odmmmdmdddllmdlllo.....',
  '.....odmmmdddddddddlllo.....',
  '......odmmlhldhHhldllo......',
  '......odmmllldhhlldllo......',
  '.......odmdmdddllmdlo.......',
  '.......odmddddlllmdlo.......',
];
// A pose of the second form: the elbows and hands relative to their shoulders (x forward, y down), front arm f, back arm b;
// fist 0 an open hand; sword 0 when it is through his sash across his back (all through this form: he fights with his hands). The rest (dip, pa, pl, look, ff, fb, drop, slx, jy, adv) as his town body's. big 1 draws this body, 0 his own.
// These live in MASTER_POSES beside his town poses, every pose carrying every channel, so the fight can ease from one to
// the other; the change itself happens under steam (master-fx.js mtSteam).
const MB_DEF = { tw: 0, big: 0, bk: 0, fl: 1,          // (fl 1: mirrored toward the party, as mtrP has it; 0 turns him round)
  fEx: 2, fEy: 11, fHx: -4, fHy: 21, bEx: 1, bEy: 11, bHx: 22, bHy: 21, sword: 1, fist: 1 };
for (const k in MASTER_POSES) MASTER_POSES[k] = Object.assign({}, MB_DEF, MASTER_POSES[k]);
const mbP = o => Object.assign(mtrP({}), MB_DEF, { big: 1, pl: 24, sword: 0, ff: 3, fb: -3 }, o);
const MB_GUARD = { fEx: 6, fEy: 9, fHx: 10, fHy: -3, bEx: 8, bEy: 9, bHx: 15, bHy: -4, ff: 6, fb: -6, drop: 2 };
Object.assign(MASTER_POSES, {
  // the moment before the change: the sword set in the boards, the chest filling (his town body)
  puffT: Object.assign({}, MASTER_POSES.lower, { dip: -2, big: 0 }),
  // fists on his hips, elbows out, very pleased with himself: his rest in this form
  bHips: mbP({ fEx: 7, fEy: 9, fHx: -3, fHy: 19, bEx: -7, bEy: 9, bHx: 3, bHy: 19, ff: 5, fb: -5 }),
  // the change: arms forced out from his sides, the chest up
  bGrow: mbP({ fEx: 8, fEy: 8, fHx: 8, fHy: 17, bEx: -8, bEy: 8, bHx: -8, bHy: 17, drop: 3, dip: -1 }),
  // both arms up and bent, fists shut; and gathered low in front of him first
  bFlex: mbP({ fEx: 9, fEy: -1, fHx: 8, fHy: -11, bEx: -9, bEy: -1, bHx: -8, bHy: -11, ff: 5, fb: -5, drop: 1 }),
  bFlexIn: mbP({ fEx: 5, fEy: 10, fHx: -3, fHy: 14, bEx: 9, bEy: 10, bHx: 17, bHy: 14, ff: 4, fb: -4, drop: 4, dip: 2 }),
  // one fist on his hip, the other hand smoothing his moustache (what he does in town)
  bStroke: mbP({ fEx: 3, fEy: 4, fHx: -9, fHy: -6, bEx: -7, bEy: 9, bHx: 3, bHy: 19, look: 2, fist: 0, ff: 4, fb: -4 }),
  // fists up, the near one forward: the guard he walks in
  bGuard: mbP(MB_GUARD),
  bStepA: mbP(Object.assign({}, MB_GUARD, { ff: 8, fb: -4, drop: 1 })),
  bStepB: mbP(Object.assign({}, MB_GUARD, { ff: -1, fb: 5, drop: 2 })),
  // Basics: the near fist out straight, and back; the far one cocked at his ear, then thrown across, his weight behind it
  bJab: mbP(Object.assign({}, MB_GUARD, { fEx: 10, fEy: 1, fHx: 20, fHy: -2, ff: 9, fb: -6 })),
  bCock: mbP(Object.assign({}, MB_GUARD, { bEx: 2, bEy: 6, bHx: 6, bHy: -6, ff: 6, fb: -7, drop: 3, dip: 1 })),
  bPunch: mbP({ fEx: 3, fEy: 9, fHx: 3, fHy: 1, bEx: 16, bEy: 3, bHx: 31, bHy: -1, ff: 11, fb: -7, drop: 3, dip: 2 }),
  // Footwork: an open hand drawn back high, then the slap, across
  bSlapBack: mbP(Object.assign({}, MB_GUARD, { fEx: -3, fEy: -2, fHx: -4, fHy: -13, fist: 0, ff: 5, fb: -4 })),
  bSlap: mbP(Object.assign({}, MB_GUARD, { fEx: 10, fEy: 3, fHx: 20, fHy: 5, fist: 0, ff: 7, fb: -4 })),
  // Who's tired?: the arm out straight, one finger on them; then both palms pulled in and pushed out, the whole of him behind them
  bPoint: mbP({ fEx: 10, fEy: 0, fHx: 20, fHy: -2, bEx: -7, bEy: 9, bHx: 3, bHy: 19, fist: 0, look: 1, ff: 4, fb: -4 }),
  bPushIn: mbP({ fEx: 2, fEy: 10, fHx: 4, fHy: 4, bEx: 10, bEy: 10, bHx: 16, bHy: 5, fist: 0, ff: 5, fb: -7, drop: 3, dip: 1 }),
  bPush: mbP({ fEx: 10, fEy: 8, fHx: 21, fHy: 16, bEx: 16, bEy: 8, bHx: 32, bHy: 16, fist: 0, ff: 12, fb: -7, drop: 3, dip: 2 }),
  // (the party is half his height: every blow comes down to their chests, about 26 px off the floor)
  // (2026-12-15, the user: "the animations arent great ... more animation on the punches") every blow now has a load, the blow
  // itself driven past where it lands (the body twisted into it, tw), a held moment on contact, and a recoil back to guard
  bJabLoad: mbP(Object.assign({}, MB_GUARD, { fEx: 4, fEy: 10, fHx: 6, fHy: 0, tw: -2, ff: 6, fb: -7, drop: 3, dip: 1 })),
  bJabHit: mbP(Object.assign({}, MB_GUARD, { fEx: 11, fEy: 7, fHx: 22, fHy: 17, tw: 4, ff: 10, fb: -5, drop: 2 })),
  bJabBack: mbP(Object.assign({}, MB_GUARD, { fEx: 8, fEy: 7, fHx: 15, fHy: 7, tw: 1, ff: 8, fb: -6 })),
  bCock2: mbP(Object.assign({}, MB_GUARD, { bEx: -1, bEy: 6, bHx: 2, bHy: -7, fEx: 9, fEy: 6, fHx: 15, fHy: -1, tw: -5, ff: 5, fb: -8, drop: 5, dip: 2 })),
  bPunchHit: mbP({ fEx: 0, fEy: 9, fHx: -1, fHy: 2, bEx: 18, bEy: 9, bHx: 34, bHy: 18, tw: 6, ff: 13, fb: -5, drop: 3, dip: 3 }),
  bPunchThru: mbP({ fEx: 1, fEy: 9, fHx: 0, fHy: 3, bEx: 17, bEy: 10, bHx: 31, bHy: 21, tw: 4, ff: 12, fb: -5, drop: 4, dip: 3 }),
  bSlapLoad: mbP(Object.assign({}, MB_GUARD, { fEx: -5, fEy: -4, fHx: -7, fHy: -16, fist: 0, tw: -3, ff: 4, fb: -6, drop: 2, dip: -1 })),
  bSlapHit: mbP(Object.assign({}, MB_GUARD, { fEx: 10, fEy: 6, fHx: 21, fHy: 16, fist: 0, tw: 4, ff: 8, fb: -4, drop: 2 })),
  bSlapThru: mbP(Object.assign({}, MB_GUARD, { fEx: 6, fEy: 10, fHx: 4, fHy: 21, fist: 0, tw: 2, ff: 8, fb: -4, drop: 3, dip: 1 })),
  bPushHit: mbP({ fEx: 11, fEy: 8, fHx: 23, fHy: 18, bEx: 17, bEy: 8, bHx: 35, bHy: 18, fist: 0, tw: 5, ff: 14, fb: -5, drop: 3, dip: 2 }),
  // Flex: two pumps, the second bigger
  bFlex2: mbP({ fEx: 10, fEy: -2, fHx: 9, fHy: -13, bEx: -10, bEy: -2, bHx: -9, bHy: -13, ff: 6, fb: -6, drop: 0, dip: -2 }),
  bFlexIn2: mbP({ fEx: 6, fEy: 10, fHx: -2, fHy: 15, bEx: 8, bEy: 10, bHx: 16, bHy: 15, ff: 5, fb: -5, drop: 5, dip: 3 }),
  // (2026-12-15, the user: "i think he could be way cooler, just change the moves overall to be more cool") the second kit:
  // Hundred Fists: low and forward for the dash in, a second fist that comes from the far side, and the uppercut from the floor
  bDash: mbP({ fEx: -3, fEy: 9, fHx: -8, fHy: 15, bEx: 2, bEy: 10, bHx: 10, bHy: 16, tw: 3, ff: 12, fb: -10, drop: 5, dip: 4 }),
  bCross: mbP(Object.assign({}, MB_GUARD, { fEx: 3, fEy: 8, fHx: 4, fHy: 0, bEx: 17, bEy: 8, bHx: 33, bHy: 16, tw: 5, ff: 10, fb: -6, drop: 3, dip: 1 })),
  bUpLoad: mbP({ fEx: 6, fEy: 8, fHx: 12, fHy: -2, bEx: 4, bEy: 12, bHx: 10, bHy: 26, tw: -3, ff: 9, fb: -8, drop: 7, dip: 4 }),
  bUpper: mbP({ fEx: 2, fEy: 9, fHx: 2, fHy: 2, bEx: 17, bEy: -5, bHx: 22, bHy: -24, tw: 5, ff: 11, fb: -4, drop: 0, dip: -3, jy: 8 }),
  // Earth Splitter: crouched to spring, up out of sight with both fists over his head, coming down, and the hammer on the floor
  bCrouch: mbP({ fEx: -2, fEy: 10, fHx: -8, fHy: 18, bEx: 4, bEy: 10, bHx: 12, bHy: 20, ff: 5, fb: -6, drop: 9, dip: 5 }),
  bAirUp: mbP({ fEx: 4, fEy: -10, fHx: 7, fHy: -22, bEx: 8, bEy: -10, bHx: 16, bHy: -22, ff: -1, fb: 3, jy: 150, dip: -2 }),
  bAirTop: mbP({ fEx: 4, fEy: -10, fHx: 7, fHy: -22, bEx: 8, bEy: -10, bHx: 16, bHy: -22, ff: 2, fb: -2, jy: 300, dip: -2 }),
  bDrop: mbP({ fEx: 6, fEy: -9, fHx: 9, fHy: -21, bEx: 10, bEy: -9, bHx: 18, bHy: -21, ff: 4, fb: -4, jy: 40, dip: -1 }),
  bSlam: mbP({ fEx: 9, fEy: 11, fHx: 13, fHy: 33, bEx: 14, bEy: 11, bHx: 23, bHy: 33, ff: 8, fb: -8, drop: 9, dip: 6 }),
  // Who's tired?: the shoulder down for the charge, the hit, and the skid out past them
  bCharge: mbP({ fEx: -1, fEy: 10, fHx: 4, fHy: 7, bEx: 9, bEy: 8, bHx: 15, bHy: 5, tw: 5, ff: 11, fb: -9, drop: 4, dip: 4 }),
  bSkid: mbP({ fEx: 9, fEy: 4, fHx: 18, fHy: 8, bEx: -8, bEy: 4, bHx: -16, bHy: 6, tw: -2, ff: 4, fb: -12, drop: 6, dip: 2 }),
  // Whirlwind: four drawings turning him round with both arms out (the front one forward, then both across, then the front
  // one back, then both behind), cycled fast; the wind-up with his arms wrapped round himself; the dizzy wobble after
  bSpinLoad: mbP({ fEx: -6, fEy: 6, fHx: -12, fHy: 4, bEx: -2, bEy: 8, bHx: -8, bHy: 8, tw: -5, ff: 7, fb: -7, drop: 6, dip: 3 }),
  bSpinA: mbP({ fEx: 10, fEy: 1, fHx: 21, fHy: 0, bEx: -10, bEy: 1, bHx: -21, bHy: 0, tw: 6, ff: 6, fb: -6, drop: 4 }),
  bSpinB: mbP({ fEx: 10, fEy: 1, fHx: 20, fHy: 1, bEx: 11, bEy: 1, bHx: 22, bHy: 1, tw: 0, ff: 4, fb: -4, drop: 4 }),
  bSpinC: mbP({ fEx: -10, fEy: 1, fHx: -21, fHy: 0, bEx: 10, bEy: 1, bHx: 21, bHy: 0, tw: -6, ff: 6, fb: -6, drop: 4 }),
  bSpinD: mbP({ fEx: -9, fEy: 1, fHx: -20, fHy: 1, bEx: -9, bEy: 1, bHx: -20, bHy: 1, tw: 0, ff: 4, fb: -4, drop: 4 }),
  bDizzyA: mbP({ fEx: 9, fEy: 6, fHx: 14, fHy: 12, bEx: -9, bEy: 6, bHx: -14, bHy: 12, tw: 4, ff: 2, fb: -6, drop: 2, dip: 2 }),
  bDizzyB: mbP({ fEx: 9, fEy: 6, fHx: 14, fHy: 12, bEx: -9, bEy: 6, bHx: -14, bHy: 12, tw: -4, ff: 6, fb: -2, drop: 2, dip: 2 }),
  // Big Shout: the breath in, chest up and leaning back with his fists drawn up by his ribs; the shout, leaning into it with
  // his arms flung down and out
  bShoutIn: mbP({ fEx: -6, fEy: 5, fHx: -3, fHy: 1, bEx: -9, bEy: 5, bHx: -6, bHy: 1, tw: -2, ff: 3, fb: -3, dip: -3 }),
  bShout: mbP({ fEx: 9, fEy: 7, fHx: 18, fHy: 15, bEx: -9, bEy: 7, bHx: -18, bHy: 15, tw: 2, ff: 8, fb: -8, drop: 5, dip: 2, fist: 0 }),
  // Too Slow: the hand up for the chop (open, edge first), the chop down on the back of the neck, through; then from the
  // front again, the palm drawn back to the hip and thrust out flat at their chest
  bChopUp: mbP({ fEx: 5, fEy: -8, fHx: 2, fHy: -21, bEx: -6, bEy: 8, bHx: -2, bHy: 15, tw: -3, ff: 5, fb: -5, dip: -1, fist: 0 }),
  bChop: mbP({ fEx: 11, fEy: 2, fHx: 22, fHy: 8, bEx: -8, bEy: 8, bHx: -4, bHy: 15, tw: 4, ff: 7, fb: -6, drop: 4, dip: 2, fist: 0 }),
  bChopThru: mbP({ fEx: 10, fEy: 7, fHx: 16, fHy: 18, bEx: -8, bEy: 8, bHx: -4, bHy: 15, tw: 3, ff: 7, fb: -6, drop: 5, dip: 3, fist: 0 }),
  bPalmLoad: mbP({ fEx: -5, fEy: 9, fHx: -4, fHy: 13, bEx: 8, bEy: 8, bHx: 14, bHy: -2, tw: -4, ff: 8, fb: -8, drop: 5, dip: 2, fist: 0 }),
  bPalm: mbP({ fEx: 12, fEy: 3, fHx: 25, fHy: 6, bEx: 2, bEy: 10, bHx: 4, bHy: 14, tw: 6, ff: 11, fb: -8, drop: 5, dip: 1, fist: 0 }),
  // Catch!: the stamp (crouched, his weight coming down), the slab over his head in both hands, leaning back to throw, the throw
  bStamp: mbP({ fEx: 8, fEy: 8, fHx: 14, fHy: 16, bEx: -8, bEy: 8, bHx: -12, bHy: 16, tw: 1, ff: 9, fb: -6, drop: 8, dip: 5 }),
  bLift: mbP({ fEx: 6, fEy: -8, fHx: 5, fHy: -22, bEx: -4, bEy: -8, bHx: -2, bHy: -22, ff: 7, fb: -7, drop: 3 }),
  bLiftWob: mbP({ fEx: 6, fEy: -8, fHx: 5, fHy: -22, bEx: -4, bEy: -8, bHx: -2, bHy: -22, tw: 3, ff: 9, fb: -5, drop: 4, dip: 1 }),
  bLiftBack: mbP({ fEx: 2, fEy: -8, fHx: -4, fHy: -21, bEx: -8, bEy: -8, bHx: -10, bHy: -20, tw: -4, ff: 9, fb: -9, drop: 2, dip: -3 }),
  bThrow: mbP({ fEx: 11, fEy: 2, fHx: 22, fHy: 8, bEx: 12, bEy: 2, bHx: 23, bHy: 9, tw: 5, ff: 11, fb: -8, drop: 6, dip: 3, fist: 0 }),
  // Air Fist: wide and low, a fist drawn to the hip, then thrown at the air at arm's length; the same with the other hand
  bAirLoad: mbP({ fEx: -2, fEy: 10, fHx: -6, fHy: 14, bEx: 8, bEy: 8, bHx: 14, bHy: -2, tw: -4, ff: 9, fb: -9, drop: 6, dip: 2 }),
  bAirPunch: mbP({ fEx: 12, fEy: 1, fHx: 24, fHy: 0, bEx: 2, bEy: 10, bHx: 4, bHy: 14, tw: 5, ff: 11, fb: -8, drop: 5, dip: 1 }),
  bAirLoad2: mbP({ fEx: 8, fEy: 8, fHx: 14, fHy: -2, bEx: -1, bEy: 10, bHx: 2, bHy: 14, tw: -3, ff: 9, fb: -9, drop: 6, dip: 2 }),
  bAirPunch2: mbP({ fEx: 3, fEy: 10, fHx: 4, fHy: 12, bEx: 18, bEy: 1, bHx: 34, bHy: 0, tw: 6, ff: 11, fb: -8, drop: 5, dip: 1 }),
  // spent: the breath let out, shoulders down, arms hanging (before he shrinks back)
  bSag: mbP({ fEx: 1, fEy: 11, fHx: 3, fHy: 21, bEx: 1, bEy: 11, bHx: 21, bHy: 21, dip: 3, drop: 2, ff: 2, fb: -2 }),
  bHurt: mbP({ fEx: 2, fEy: 10, fHx: -2, fHy: 18, bEx: -2, bEy: 10, bHx: 4, bHy: 18, dip: -1, look: 2, ff: 1, fb: -5 }),
});
{
  const P = MASTER_POSES, at = (k, adv) => Object.assign({}, P[k], { adv });
  for (const k of ['bJab', 'bCock', 'bPunch', 'bSlapBack', 'bSlap', 'bPushIn', 'bPush', 'bJabLoad', 'bJabHit', 'bJabBack', 'bCock2', 'bPunchHit', 'bPunchThru', 'bSlapLoad', 'bSlapHit', 'bSlapThru', 'bPushHit', 'bCross', 'bUpLoad', 'bUpper', 'bDrop', 'bSlam']) P[k].adv = 1;
  P.bAirUp.adv = 0.45; P.bAirTop.adv = 1;
  // Too Slow: behind them (bk 1, turned round to face them, fl 0), and in front again
  Object.assign(P, { bChopUpB: Object.assign(at('bChopUp', 1), { bk: 1, fl: 0 }), bChopB: Object.assign(at('bChop', 1), { bk: 1, fl: 0 }), bChopThruB: Object.assign(at('bChopThru', 1), { bk: 1, fl: 0 }),
    bPalmLoadF: at('bPalmLoad', 1), bPalmF: at('bPalm', 1), bGuardB: Object.assign(at('bGuard', 1), { bk: 1, fl: 0 }) });
  for (const k of ['bSpinA', 'bSpinB', 'bSpinC', 'bSpinD']) for (let a = 0; a <= 100; a += 10) P[k + a] = at(k, a / 100);
  Object.assign(P, { bDashF: at('bDash', 1), bChargeF: at('bCharge', 1), bSkidF: at('bSkid', 1.4), bCrouchF: at('bCrouch', 1) });
  Object.assign(P, { bGuardF: at('bGuard', 1), bPointF: at('bPoint', 1), bHipsF: at('bHips', 1), bStepAF: at('bStepA', 1), bStepBF: at('bStepB', 1) });
}
// which body is out: his own, or this one. The rest pose, where he is hit and how tall he stands follow it. Set when the change
// is done (master-moves.js), back at The First Form's end, and always to his own when a fight is made.
const MB_ART = { own: null, big: { rest: 'bHips', tall: 72, hitY: 40, hitX: 6, front: 10, mass: 1.4, stride: 18, face: { x: 2, y: -64 }, ghosts: true, ghostTint: '#f6e2c4' } };
function mtBigArt(on) {
  const A = ART.master; if (!MB_ART.own) MB_ART.own = { rest: A.rest, tall: A.tall, hitY: A.hitY, hitX: A.hitX, front: A.front, mass: A.mass, stride: A.stride, face: A.face, ghosts: !!A.ghosts, ghostTint: A.ghostTint };
  Object.assign(A, on ? MB_ART.big : MB_ART.own);
  MASTER_POSES.home = MASTER_POSES[A.rest];
}
{ const mf0 = makeFight; makeFight = function () { mtBigArt(false); return mf0.apply(this, arguments); }; }
function mbigDraw(p, st, o = {}) {
  const tc = castRamps(MBIG), R = MBIG.R, K = KEEPER_MASTER, ch = keeperChars(K);
  const lift = Math.round(p.jy || 0) - Math.round(p.drop), sx = Math.round(p.slx || 0);
  // the torso's top-left: its waist (row 26) sits on the sash at y -31
  // tw: the twist of a punch. The chest goes with the blow (forward) or winds back, and the near shoulder twice as far as the far one
  const tw = Math.round(p.tw || 0), ox = sx - 14 + tw, oy = -55 - lift - Math.round(p.dip || 0);
  const at = (c, r) => ({ x: ox + c, y: oy + r });
  prBegin(-70, -110, 70, 20);
  const sB = at(3 - Math.round(tw * 0.4), 7), sF = at(25 + Math.round(tw * 0.6), 7 + (tw > 2 ? 1 : 0));
  // an arm: a round deltoid over the shoulder, the upper arm with its biceps, a forearm thick at the elbow, the fist
  const arm = (S, ex, ey, hx, hy, Rr, front, fist) => {
    const E = { x: S.x + ex, y: S.y + ey }, Hd = { x: S.x + hx, y: S.y + hy };
    const dx = E.x - S.x, dy = E.y - S.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, sd = nx * (front ? 1 : -1) < 0 ? -1 : 1;
    prPart(); prCap(S, E, 3.7, 2.7, Rr);
    prPart(); prEll({ x: lerp(S.x, E.x, 0.5) + nx * 1.3 * sd, y: lerp(S.y, E.y, 0.5) + ny * 1.1 * sd }, 2.9, 2.5, Rr);
    prPart(); prCap(E, { x: lerp(E.x, Hd.x, 0.4), y: lerp(E.y, Hd.y, 0.4) }, 2.7, 2.9, Rr); prCap({ x: lerp(E.x, Hd.x, 0.4), y: lerp(E.y, Hd.y, 0.4) }, Hd, 2.9, 2.0, Rr);
    prPart(); prEll({ x: S.x, y: S.y - 1 }, 4.3, 4, Rr);
    prPart(); fist ? prEll(Hd, 2.7, 2.5, Rr) : prEll(Hd, 2.1, 2.8, Rr);
    if (front && fist) prDot({ x: Hd.x - 1, y: Hd.y }, Rr.d);          // (the knuckles' line)
    return Hd;
  };
  // a leg: fitted dark trousers, a thick thigh, the shin bound in cloth strips, a flat shoe
  const leg = (hx, fx, Rr, far) => {
    const hp = { x: sx + hx, y: -30 - lift }, an = { x: sx + hx + fx, y: -3 - Math.round(p.jy || 0) }, kn = { x: lerp(hp.x, an.x, 0.5) + 1.5, y: lerp(hp.y, an.y, 0.48) };
    prPart(); prCap(hp, kn, 5.6, 4.2, Rr);
    prPart(); prCap(kn, an, 4.2, 3.2, Rr);
    for (let k = 0; k < 2; k++) { const y = an.y - 2 - k * 4; prPart(); prCap({ x: lerp(kn.x, an.x, (y - kn.y) / (an.y - kn.y || 1)) - 3.5, y }, { x: lerp(kn.x, an.x, (y - kn.y) / (an.y - kn.y || 1)) + 3.5, y: y - 1 }, 0.7, 0.7, R.wrap); }
    prPart(); prEll({ x: an.x + 2, y: an.y + 2 }, 4.4, 1.8, R.shoe);
  };
  arm(sB, p.bEx, p.bEy, p.bHx, p.bHy, R.skinB, false, true);
  // with his hands free, the sword goes through the sash across his back: the grip out low behind him, the point over his
  // near shoulder (it went in under the steam). Drawn first, so the body covers the middle of it.
  if (p.sword < 0.5) {
    const w0 = { x: sx - 15, y: oy + 33 }, w1 = { x: sx + 13, y: oy - 4 };
    prPart(); prCap(w0, w1, 1.1, 0.8, R.wood);
    prPart(); prCap(w0, { x: lerp(w0.x, w1.x, 0.12), y: lerp(w0.y, w1.y, 0.12) }, 1.2, 1.2, R.grip);
    prPart(); prEll({ x: lerp(w0.x, w1.x, 0.14), y: lerp(w0.y, w1.y, 0.14) }, 1.6, 1.6, R.wood);
  }
  leg(-4, p.fb, R.cloth, true);
  prPart(); prArt(MBIG_TORSO, tc, ox, oy);
  leg(4, p.ff, R.cloth, false);
  // the waist: his torn top knotted round it, the scraps hanging; the gold sash over it, its knot and tail on the near hip
  const wy = oy + 24;
  prPart(); prEll({ x: sx + 0.5, y: wy + 1 }, 8, 3, R.cloth);
  prPart(); prPoly([{ x: sx - 8, y: wy }, { x: sx - 4, y: wy + 1 }, { x: sx - 5, y: wy + 9 }, { x: sx - 9, y: wy + 7 }], R.cloth, 0.4);
  prPart(); prPoly([{ x: sx + 4, y: wy + 1 }, { x: sx + 9, y: wy }, { x: sx + 10, y: wy + 7 }, { x: sx + 7, y: wy + 9 }], R.cloth, 0.4);
  prPart(); prCap({ x: sx - 8, y: wy - 1 }, { x: sx + 8, y: wy - 1 }, 1.6, 1.6, R.sash);
  prPart(); prEll({ x: sx + 6, y: wy }, 2, 2.2, R.sash); prPart(); prCap({ x: sx + 6, y: wy + 1 }, { x: sx + 7.5, y: wy + 6 }, 1, 0.7, R.sash);
  // his head, as in town: sunk between the traps, the beard over the collarbones. Small on him, which is the joke.
  const look = MASTER_LOOK[Math.round(clamp(p.look, 0, 2))], hv = K.head[look] || K.head.SE;
  prPart(); prArt(hv, ch, ox + 6 + (look === 'E' ? 1 : look === 'S' ? -1 : 0), oy - 13);
  // the near arm and the sword
  const h = arm(sF, p.fEx, p.fEy, p.fHx, p.fHy, R.skin, true, p.fist > 0.5);
  if (p.sword > 0.5) {
    const a = p.pa, L = p.pl, tip = { x: h.x + Math.cos(a) * L, y: h.y - Math.sin(a) * L }, butt = { x: h.x - Math.cos(a) * 3, y: h.y + Math.sin(a) * 3 };
    prPart(); prCap(butt, tip, 1.1, 0.8, R.wood);
    prPart(); prCap(butt, { x: h.x + Math.cos(a) * 3, y: h.y - Math.sin(a) * 3 }, 1.1, 1.1, R.grip);
    prPart(); prEll({ x: h.x + Math.cos(a) * 3.8, y: h.y - Math.sin(a) * 3.8 }, 1.6, 1.6, R.wood);
    prPart(); prEll(h, 2.7, 2.5, R.skin);
  }
  return sprKeep(st, true, o.tint, '#ffd6a8');
}
// his one body in a fight draws whichever the pose says
{ const d0 = ART.master.draw; ART.master.draw = function (p, st, o) { return p.big >= 0.5 ? mbigDraw(p, st, o) : d0.call(this, p, st, o); }; }
ART.master.hurt = (h, p) => p.big >= 0.5 ? { dip: p.dip - 1, look: 2 } : { dip: p.dip - 1, look: 2 };
// (for the look page, tools/master.html: the second form on its own)
ART.masterBig = Object.assign({}, ART.master, { rest: 'bHips', poses: MASTER_POSES }, MB_ART.big);
KITS.masterBig = { name: 'The Master', art: 'masterBig', boss: true, hp: 30000, stats: { str: 62, mag: 30, def: 26, res: 26, spd: 34 }, stagger: 70, moves: ['mtBasics'], ai: () => 'mtBasics' };
