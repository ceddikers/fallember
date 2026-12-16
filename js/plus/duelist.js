'use strict';
// (v0.53 plan 17) The duelist's three new moves: their data (MOVES, ARTS, LEARN), then their poses and effects (page only).
// The user, 2026-12-06: "create 3 new moves for every character for now and make the animations super cool and fun,
// and give the QTEs". The design is in docs/plan/done/17-new-moves.md.
// (v0.54 plan 17, round 2) The user: "the duelist should be tidus style for marks, auron style for proc moves". So the
// two that build Marks use his plain sweep (a needle crossing the middle, Q on each crossing, as Remise and Tierce),
// and the one that spends them a key string typed in time (as Coup, Rend and Expose). No other kinds of press.
//
//   Arabesque (level 12): his sweep, three crossings. A glide up into an arabesque, a camel spin, a split leap. A Mark
//     for each clean Q; all three clean: Haste.
//   Fleche (level 14): his sweep, one crossing. "Make the fleche look more natural": a real fencing fleche on ice. The
//     weight sinks into the back leg, the sword arm goes out first, the back leg drives and he falls forward past his
//     balance into a running glide, the arm and blade level, the body following the point; through, a glide on past
//     it, a turn on the edge, a light stop, and he blinks home. Clean: 2 Marks and its turn pushed back; gold: 3.
//   Death Spiral (level 16): a finisher. He glides out to the middle of the stage and types the string there (more keys
//     the more Marks it spends, as Coup); on the last key he spins up hard, stops dead, coils, blinks round the enemy, a
//     cut from every side, lands behind it and salutes with his back to it as every cut closes in and bursts. Spends
//     every Mark (it works with none, weaker); the whole string in time: Vulnerable.

// ---------------------------------------------------------------- the data (Node too)
// Death Spiral's passes: the gather before each blink and the follow-through after, and the line each leaves (a: its
// angle, dy: its height off the middle)
const DS_PASS = [
  { g: 'fxHi', t: 'fxLo', a: 30, dy: 0 },          // from high in front, down through to low behind
  { g: 'fxUp', t: 'fxDv', a: 84, dy: -4 },         // straight down on it from above
  { g: 'fxHiB', t: 'fxLoB', a: -34, dy: 2 },       // from high behind, down through to low in front
  { g: 'fxGb', t: 'fxTb', a: 4, dy: 7 },           // low from behind, flat through
  { g: 'dsUnG', t: 'dsUnT', a: -64, dy: 0 },       // from under it, up and out behind
  { g: 'fxG', t: 'fxT', a: -14, dy: -7 },          // low in front, flat through
];
// the string (its blow's moment: the keys open then, and everything after waits for them), the passes, the burst
const DS_STR = 0.7, DS_PASS_AT = [1.82, 1.92, 2.01, 2.09, 2.16, 2.22], DS_FIN = 2.87;

Object.assign(MOVES, {
  // Arabesque: a sweep like Remise and Tierce. A glide that rises into an arabesque with the blade brought down out in
  // front; down into a camel spin (the arabesque, turning) and out in a flat cut; a split leap and a cut as he lands.
  // A Mark for each clean Q; every Q clean: Haste.
  arabesque: {
    name: 'Arabesque', who: 'duelist', reach: 44, cost: 2, delay: 1, kind: 'press', sweep: true, markBuild: true, perfectK: 0.4,
    hint: 'Three moves at the targeted enemy. Each one leaves a Mark.',
    note: 'Up to 3 Marks. Press Q clean every time to get Haste.',
    lead: [[0.08, 'ready', 0.07], [0.3, 'abIn', 0.2, 'out']],
    blows: [
      { at: 0.78, input: 'q', wt: 4, str: 0.92, mark: 1, wind: -0.2, sfx: 'windA', glide: true,
        keys: [[-0.22, 'abG', 0.12], [0, 'abCut', 0.05, 'in'], [0.16, 'abF', 0.14, 'out']],
        slash: { a0: -140, a1: 10, r: 46, w: 7 } },
      { at: 1.46, input: 'q', wt: 4, str: 0.98, mark: 1, wind: -0.3, sfx: 'windB', spin: true, twirl: 0.36, low: true, camel: true,
        keys: [[-0.4, 'cmIn', 0.1], [-0.32, 'cmB', 0.03], [-0.24, 'cmA', 0.03], [-0.17, 'cmB', 0.02], [-0.11, 'cmA', 0.02], [-0.06, 'cmB', 0.02], [-0.045, 'cmA', 0.015], [0, 'cmCut', 0.04, 'in'], [0.16, 'cmCutF', 0.1, 'out']],
        slash: { a0: 200, a1: -10, r: 48, w: 8 } },
      { at: 2.08, input: 'q', wt: 6, str: 1.38, mark: 1, haste: { clean: 1 }, hasteAll: true, wind: -0.22, sfx: 'windC', leap: true, split: true, body: true,
        keys: [[-0.36, 'sjCr', 0.08], [-0.22, 'sjUp', 0.06, 'out'], [-0.16, 'sjAir', 0.05, 'out'], [-0.1, 'sjDv', 0.06, 'in'], [0, 'sjCut', 0.04, 'in'], [0.1, 'sjLand', 0.07, 'out']],
        slash: { a0: -115, a1: 45, r: 46, w: 9 } },
    ],
    // he rises out of the landing into one last arabesque, the blade raised, held; a glint off it; home
    tail: [[0.26, 'abEnd', 0.14, 'out'], [0.62, 'abEnd2', 0.3], [0.92, 'home', 0.26]], end: 0.96, flourish: 0.5,
    cutTail: [[0.2, 'slip', 0.1], [0.38, 'settle', 0.12], [0.62, 'home', 0.2]], cutEnd: 0.64,
  },
  // Fleche: one crossing of the sweep (its bar rides over him as he goes, as the other sweeps' do). The needle crosses as the point goes
  // in. Clean: 2 Marks and its turn pushed back; in the gold core, one more Mark (goldMore), and golden. After the stop
  // he blinks home (blink: seconds after the landing), as he does after Coup.
  fleche: {
    name: 'Fleche', who: 'duelist', reach: 44, cost: 1, delay: 0.8, kind: 'press', sweep: true, markBuild: true, perfectK: 0.45, dashAt: -2, blink: 1.16,
    hint: 'One running thrust at the targeted enemy.',
    note: "A clean press leaves 2 Marks and makes the target's next turn come later. A gold press leaves 3.",
    lead: [[0.12, 'ready', 0.12], [0.46, 'fcLoad', 0.3, 'out'], [0.66, 'fcArm', 0.18, 'out']],
    blows: [
      { at: 1.12, input: 'q', wt: 7, str: 1.76, mark: 2, goldMore: 1, push: { clean: 0.8 },          // (v0.87.3: was 0.4)
      wind: -0.14, sfx: 'windC', thrust: true, lunge: true, fleche: true,
        keys: [[-0.4, 'fcDrive', 0.06, 'in'], [-0.24, 'fcStride', 0.16, 'lin'], [-0.1, 'fcGlide', 0.14, 'lin'], [0, 'fcHit', 0.1, 'lin'],
          [0.16, 'fcThru', 0.16, 'lin'], [0.32, 'fcPast', 0.16, 'out'], [0.42, 'fcCarve', 0.1, 'out'],
          // (round 3) the turn is a real skater's turn, not a mirror flip: he carves, leaning back against the slide,
          // then pulls in and spins two quick turns, slowing as the arms open, and comes out facing it
          [0.48, 'fcSpB', 0.03], [0.52, 'fcSpA', 0.03], [0.565, 'fcSpB2', 0.035], [0.62, 'fcSpA2', 0.04], [0.69, 'fcSpOut', 0.05, 'out'],
          [0.8, 'fcStop', 0.1, 'out'], [0.98, 'fcStop2', 0.18]] },
    ],
    tail: [[0.2, 'ready', 0.12], [0.5, 'home', 0.24]], end: 1.72,
    cutTail: [[0.2, 'ready', 0.12], [0.5, 'home', 0.24]], cutEnd: 1.72,
  },
  // Death Spiral: a key string, as Coup's (string: the first blow takes the keys; everything after waits for them, or
  // comes sooner once the last is in). He types it in the middle of the stage, then spins up and stops dead; the
  // passes land by themselves; the last blow, the burst, spends every Mark and, with the whole string in, leaves it
  // Vulnerable for 2 turns.
  deathSpiral: {
    name: 'Death Spiral', who: 'duelist', reach: 44, cost: 3, delay: 1.2, kind: 'press', string: true, noCut: true, dashAt: -2, blink: 0.7,
    hint: 'He spins, and cuts the targeted enemy from every side.',
    note: 'Uses up all Marks and hits harder for each, but works with none too. Finish every key to make it Vulnerable for 2 turns.',
    lead: [[0.08, 'ready', 0.07], [0.44, 'dsGl', 0.3, 'out'], [0.66, 'dsIn', 0.16]],
    blows: [
      // the keys; the last one in, he spins up, faster and faster, arms out then pulled in, and stops dead
      { at: DS_STR, input: 'string', beat: true, wt: 0,
        keys: [[0, 'dsIn', 0.04], [0.14, 'dsA', 0.1], [0.25, 'dsB', 0.07], [0.34, 'dsA', 0.06], [0.42, 'dsB', 0.05], [0.48, 'dsTk', 0.04], [0.53, 'dsTkB', 0.03],
          [0.57, 'dsTk', 0.03], [0.61, 'dsTkB', 0.025], [0.645, 'dsTk', 0.02], [0.72, 'dsStop', 0.06, 'out']] },
      // the passes: out of the coil, a blink to each side and a cut through
      ...DS_PASS.map((p, j) => ({ at: DS_PASS_AT[j], input: 'auto', wt: 2, str: 0.12, wind: -0.04, sfx: 'whoosh', blink: true, dsCut: j,
        keys: (j ? [] : [[-0.34, 'dsCoil', 0.1, 'out']]).concat([[-0.035, p.g, 0.02], [0, p.t, 0.03, 'in']]) })),
      // he lands behind it, skids, comes up and salutes with his back to it as every cut closes in and bursts
      { at: DS_FIN, input: 'auto', wt: 10, str: 1.45, reap: 0.35, inflict: { id: 'vuln', n: 2 }, cleanOnly: true, wind: -0.3, sfx: 'windC', dsBurst: true, body: true,
        keys: [[-0.5, 'dsLand', 0.05, 'out'], [-0.34, 'dsSkid', 0.12, 'out'], [-0.14, 'dsSalG', 0.12], [0, 'dsSal', 0.05, 'in'], [0.4, 'dsSal2', 0.2]] },
    ],
    tail: [[0.2, 'ready', 0.14]], end: 0.96,
  },
});
ARTS.duelist.skills.push('arabesque', 'fleche', 'deathSpiral');
Object.assign(LEARN.duelist, { arabesque: { lv: 12 }, fleche: { lv: 14 }, deathSpiral: { lv: 16 } });

// ---------------------------------------------------------------- the poses (page only)
if (typeof DUEL_POSES !== 'undefined') {
  const P = DUEL_POSES, at = { adv: 1 }, pose = (o, from) => castPose(Object.assign({}, from || {}, o));
  // Arabesque. Gliding in low on one leg, arms out wide (abIn); the blade raised up behind his shoulder as he sinks
  // (abG); up into the arabesque, the back leg high and straight, the body tipped out along the blade brought down in
  // front (abCut), and held as he glides on, the leg higher still (abF).
  P.abIn = pose({ adv: 0.55, ff: 4, fb: -10, fby: 3, drop: 4, lean: 3, tip: 2, rEx: 6, rEy: -20, rHx: 12, rHy: -18, wa: 18, lEx: -7, lEy: -21, lHx: -14, lHy: -21, wb: 190 });
  P.abG = pose({ adv: 0.86, ff: 5, fb: -8, fby: 1, drop: 5, lean: 1, tip: -4, rEx: -3, rEy: -25, rHx: -2, rHy: -28, wa: -140, lEx: 6, lEy: -20, lHx: 11, lHy: -22, wb: -40 });
  P.abCut = pose({ bk: 0, ff: 2, fb: -16, fby: 15, drop: 2, lean: 9, tip: 6, rEx: 8, rEy: -21, rHx: 16, rHy: -21, wa: 2, lEx: -9, lEy: -22, lHx: -16, lHy: -24, wb: 196 }, at);
  P.abF = pose({ bk: 0.04, fby: 17, lean: 10, drop: 1, rHy: -20, wa: 10, lHy: -25 }, P.abCut);
  //   the camel spin: the arabesque turning on the spot, arms out (cmA, cmB mirrored); out of it in one flat cut
  P.cmIn = pose({ bk: 0.02, ff: 2, fb: -15, fby: 14, drop: 3, lean: 11, tip: 8, rEx: 7, rEy: -20, rHx: 14, rHy: -19, wa: -4, lEx: -8, lEy: -20, lHx: -15, lHy: -20, wb: 186 }, at);
  P.cmA = pose({ ff: 1, fby: 13 }, P.cmIn);
  P.cmB = pose({ fl: 1 }, P.cmA);
  P.cmCut = pose({ bk: 0.02 }, P.spCut);
  P.cmCutF = pose({ bk: 0.04 }, P.spCutF);
  //   the split leap: a crouch, the blade swung back (sjCr); up, the blade going overhead (sjUp); the legs split wide at
  //   the top, the blade high behind his head (sjAir); down on it cutting (sjCut) into a deep landing (sjLand)
  P.sjCr = pose({ bk: 0.04, ff: 7, fb: -7, drop: 8, lean: 4, tip: 6, rEx: -4, rEy: -16, rHx: -7, rHy: -13, wa: -165, lEx: 5, lEy: -16, lHx: 9, lHy: -14, wb: -30 }, at);
  P.sjUp = pose({ bk: 0.03, air: 18, ff: 6, ffy: 3, fb: -6, fby: 3, drop: 2, lean: 0, tip: -4, rEx: -2, rEy: -27, rHx: 0, rHy: -31, wa: -125, lEx: 6, lEy: -22, lHx: 11, lHy: -26, wb: -60 }, at);
  P.sjAir = pose({ bk: 0.02, air: 26, ff: 12, ffy: 9, fb: -13, fby: 10, drop: 1, lean: -1, tip: -6, rEx: -3, rEy: -28, rHx: -2, rHy: -33, wa: -112, lEx: 7, lEy: -23, lHx: 13, lHy: -27, wb: -70 }, at);
  //   (falling, the blade still high: sjDv; so the cut's smear turns about his hands instead of sliding down with him)
  P.sjDv = pose({ bk: 0.01, air: 9, ff: 12, ffy: 6, fb: -12, fby: 8, drop: 2, lean: 2, tip: -2, rEx: -1, rEy: -27, rHx: 1, rHy: -31, wa: -100, lEx: 6, lEy: -23, lHx: 11, lHy: -27, wb: -50 }, at);
  P.sjCut = pose({ bk: 0, air: 3, ff: 13, fb: -12, fby: 6, drop: 5, lean: 7, tip: 8, rEx: 7, rEy: -19, rHx: 14, rHy: -14, wa: 40, lEx: -8, lEy: -21, lHx: -15, lHy: -26, wb: 200 }, at);
  P.sjLand = pose({ air: 0, fby: 0, ff: 14, fb: -11, drop: 8, lean: 7, rHx: 12, rHy: -10, wa: 58 }, P.sjCut);
  //   the last arabesque: up on one leg, the blade raised before him, chin up (abEnd), the leg rising a little (abEnd2)
  P.abEnd = pose({ bk: 0, ff: 3, fb: -15, fby: 13, drop: 1, lean: 6, tip: -6, rEx: 6, rEy: -26, rHx: 12, rHy: -30, wa: -40, lEx: -8, lEy: -22, lHx: -15, lHy: -26, wb: 200 }, at);
  P.abEnd2 = pose({ fby: 15, tip: -8, lHy: -27 }, P.abEnd);

  // Fleche, after a fencer's fleche, on skates. At home in guard, the weight sinks back into the back leg, the off
  // hand up behind (fcLoad); the sword arm goes out first, straight and level, the body still back (fcArm); then the
  // back leg drives and he falls forward past his balance (fcDrive), the back skate swinging through under him in a
  // running stride (fcStride), a second push off it into a long glide, the free leg trailing (fcGlide); the point in
  // with everything behind it, the arm and blade one level line (fcHit), and the body carrying on after the point
  // (fcThru). Then up out of the lean, gliding on past it on both skates, the blade coming down (fcPast); a turn on the
  // edge, gathered small, the free foot lifted (fcTurn, and facing back: fcTurnB); and a light stop facing it, knees
  // bent against the slide, the blade swept down and out (fcStop), coming up (fcStop2).
  P.fcLoad = pose({ adv: 0, ff: 9, fb: -8, drop: 6, lean: -4, tip: -2, rEx: -3, rEy: -19, rHx: 4, rHy: -20, wa: -8, lEx: -6, lEy: -21, lHx: -11, lHy: -27, wb: 140 });
  P.fcArm = pose({ adv: 0, ff: 9, fb: -9, drop: 6, lean: -1, tip: 2, rEx: 7, rEy: -21, rHx: 16, rHy: -21, wa: 0, lEx: -7, lEy: -21, lHx: -12, lHy: -26, wb: 150 });
  P.fcDrive = pose({ adv: 0.06, ff: 12, fb: -16, drop: 6, lean: 8, tip: 7, rEx: 9, rEy: -20, rHx: 18, rHy: -20, wa: 0, lEx: -8, lEy: -20, lHx: -15, lHy: -19, wb: 175 });
  P.fcStride = pose({ adv: 0.42, ff: 8, fb: -2, fby: 5, drop: 4, lean: 11, tip: 9, rEx: 10, rEy: -20, rHx: 19, rHy: -20, wa: 0, lEx: -8, lEy: -19, lHx: -16, lHy: -17, wb: 185 });
  P.fcGlide = pose({ adv: 0.78, ff: 15, fb: -15, fby: 7, drop: 5, lean: 12, tip: 9, rEx: 10, rEy: -20, rHx: 19, rHy: -20, wa: 0, lEx: -9, lEy: -19, lHx: -17, lHy: -15, wb: 192 });
  P.fcHit = pose({ bk: 0.04, ff: 17, fb: -17, fby: 9, drop: 6, lean: 13, tip: 10, rEx: 10, rEy: -20, rHx: 20, rHy: -20, wa: 0, lEx: -9, lEy: -19, lHx: -17, lHy: -15, wb: 196 }, at);
  P.fcThru = pose({ bk: 0.72, ff: 15, fb: -16, fby: 8, drop: 6, lean: 11, tip: 8, rHx: 19, wa: 2 }, P.fcHit);
  P.fcPast = pose({ bk: 1.12, ff: 6, fb: -7, fby: 0, drop: 3, lean: 3, tip: 2, rEx: 5, rEy: -19, rHx: 11, rHy: -17, wa: 30, lEx: -7, lEy: -21, lHx: -13, lHy: -24, wb: 170 }, at);
  //   (round 3) the carve: sliding on past it, he sits back hard against the slide on a deep edge, the front skate
  //   out ahead, the blade swept back and up behind him, the off hand out in front (fcCarve); then pulled in tight,
  //   the blade upright, two quick turns (fcSpB, fcSpA, fcSpB2), the arms opening as it slows (fcSpA2, fcSpOut)
  P.fcCarve = pose({ bk: 1.24, ff: 11, fb: -6, fby: 3, drop: 7, lean: -6, tip: -6, rEx: -4, rEy: -20, rHx: -8, rHy: -26, wa: -118, lEx: 6, lEy: -19, lHx: 12, lHy: -18, wb: 20 }, at);
  P.fcSpB = pose({ bk: 1.3, fl: 1, drop: 1 }, P.spTk);
  P.fcSpA = pose({ bk: 1.34, fl: 0 }, P.spTk);
  P.fcSpB2 = pose({ bk: 1.37, fl: 1 }, P.spTk);
  P.fcSpA2 = pose({ bk: 1.39, fl: 0 }, P.spA);
  P.fcSpOut = pose({ bk: 1.41, fl: 1, drop: 2 }, P.spA);
  P.fcTurn = pose({ bk: 1.28, ff: 2, fb: -2, fby: 4, drop: 2, lean: 0, tip: -2, rEx: 3, rEy: -19, rHx: 6, rHy: -19, wa: -60, lEx: -3, lEy: -19, lHx: 0, lHy: -21, wb: -60 }, at);
  P.fcTurnB = pose({ bk: 1.34, fl: 1 }, P.fcTurn);
  P.fcStop = pose({ bk: 1.42, fl: 1, ff: 7, fb: -7, drop: 5, lean: 2, tip: 2, rEx: 4, rEy: -17, rHx: 9, rHy: -13, wa: 55, lEx: -6, lEy: -18, lHx: -11, lHy: -21, wb: 150 }, at);
  P.fcStop2 = pose({ drop: 2, lean: 0, tip: -4, rHx: 8, rHy: -14, wa: 70 }, P.fcStop);

  // Death Spiral. A glide out to the middle of the stage (dsGl), up onto his toes, arms out, as the keys are typed
  // (dsIn); the spin (dsA, dsB; arms in: dsTk, dsTkB), stopped dead (dsStop), and the coil, the blade drawn back along
  // his cheek (dsCoil). Two passes of its own: low under it from in front (dsUnG) and up and out behind it (dsUnT).
  // Then the landing behind it, the skid, and the salute, the blade upright before his face, his back to it.
  P.dsGl = pose({ adv: 0.5, ff: 4, fb: -10, fby: 4, drop: 3, lean: 3, tip: 2, rEx: 6, rEy: -21, rHx: 13, rHy: -20, wa: 10, lEx: -8, lEy: -21, lHx: -15, lHy: -22, wb: 190 });
  P.dsIn = pose({ adv: 0.5 }, P.spA);
  P.dsA = pose({ adv: 0.5 }, P.spA);
  P.dsB = pose({ adv: 0.5 }, P.spB);
  P.dsTk = pose({ adv: 0.5 }, P.spTk);
  P.dsTkB = pose({ adv: 0.5 }, P.spTkB);
  P.dsStop = pose({ adv: 0.5, ff: 6, fb: -6, drop: 4, lean: -1, tip: -2 }, P.coupG);
  P.dsCoil = pose({ adv: 0.5, drop: 6, lean: -5, tip: -6, ff: 7, fb: -8 }, P.coupG);
  P.dsUnG = pose({ bk: 0.02 }, P.siA);
  P.dsUnT = pose({ bk: 0.92, air: 18 }, P.ri);
  P.dsLand = pose({ bk: 1.24, air: 0 }, P.coupSk);
  P.dsSkid = pose({ bk: 1.34 }, P.coupSk);
  P.dsSalG = pose({ bk: 1.34, ff: 3, fb: -3, drop: 2, lean: 0, tip: -2, rEx: 0, rEy: -17, rHx: 5, rHy: -17, wa: -30, lEx: 0, lEy: -17, lHx: -4, lHy: -13, wb: 120 }, at);
  P.dsSal = pose({ adv: 1, bk: 1.34, tip: -8 }, P.salute);
  P.dsSal2 = pose({ tip: -6, drop: 1 }, P.dsSal);
}

// (v0.89.1, plan 43) Estoc (js/arts.js has its numbers): drawn right back onto the rear leg, held tighter, then the whole
// body behind the point. Only his poses; the thrust lands when it did.
MOVES.estoc.blows[0].keys = [[-0.34, 'esG', 0.12, 'out'], [-0.1, 'esH', 0.22], [0, 'es', 0.045, 'in'], [0.16, 'esF', 0.12, 'out']];

// ---------------------------------------------------------------- effects and sounds (page only)
if (typeof PartyFx !== 'undefined' && typeof FX_KINDS !== 'undefined') {
  const T = PFX.duelist, ICE = ['#ffffff', '#e8f0ff', '#b8c0f0', '#7a70c8'], ASH = PFX.ash;

  // (v0.56.0) these sounds are in js/sfx.js now, with the rest of the party's (heard in tools/sfx-lab.html)

  // A cut of Death Spiral's hanging in the air (dLine's look), with three more lives: ghost (a thin dim line, the
  // cut to come, shown as its key goes in, gone once its pass lands: e.pass), close (the last moments before pop, when
  // it draws in toward the middle, brightening) and the burst at pop (dLine's shards).
  FX_KINDS.dsLine = function (q, e, u, dt) {
    const Tn = e.T, ca = Math.cos(e.a * D2R) * e.dir, sa = Math.sin(e.a * D2R), nx = -sa, ny = ca, pk = dt - e.pop;
    const ck = e.close ? clamp((dt - (e.pop - e.close)) / e.close, 0, 1) : 0, H = e.len / 2 * (1 - 0.72 * ck * ck), cx = e.x, cy = e.y + (e.dy || 0) * (1 - ck);
    const along = (s, w, c) => { for (let k = -w; k <= w; k++) fxPx(q, Math.round(cx + ca * s + nx * k), Math.round(cy + sa * s + ny * k), Math.abs(k) === w && w > 0 ? c[0] : c[1]); };
    if (e.ghost) {
      if (e.pass && e.t0 + dt >= e.pass.L - 0.03) return;
      for (let s = -H; s <= H; s += 2) if (Math.floor(dt * 15 + s / 6) % 5) fxPx(q, Math.round(cx + ca * s), Math.round(cy + sa * s), Tn[2]);
      return;
    }
    if (pk < 0) {
      const draw = clamp(dt / 0.04, 0, 1), flick = Math.floor(dt * 30) % 7 === 0, hot = ck > 0.5 ? 1 : 0;
      for (let s = -H; s <= -H + 2 * H * draw; s++) { const m = 1 - Math.abs(s) / H, w = Math.round(m * (1.4 + (dt < 0.1 ? 1 : 0) + hot)); along(s, w, [Tn[2], flick && !hot ? Tn[3] : Tn[4]]); }
      return;
    }
    if (pk < 0.05) { for (let s = -H - 8; s <= H + 8; s++) along(s, Math.round((1 - Math.abs(s) / (H + 8)) * 3), [Tn[3], Tn[4]]); return; }
    const k = clamp((pk - 0.05) / 0.34, 0, 1), n = 7;
    for (let i = 0; i < n; i++) {
      const s0 = -H + (i + 0.5) * 2 * H / n, side = hash2(i, 5, e.seed || 1) > 0.5 ? 1 : -1, push = easeOut(k) * (10 + hash2(i, 3, e.seed || 1) * 22) * side;
      const px = Math.round(cx + ca * s0 * (1 + k) + nx * push), py = Math.round(cy + sa * s0 * (1 + k) + ny * push), r = k < 0.4 ? 2 : k < 0.75 ? 1 : 0;
      if (k > 0.9 && i % 2) continue;
      for (let d = -r; d <= r; d++) { fxPx(q, px + d, py, Tn[4]); fxPx(q, px, py + d * 2, d ? Tn[3] : Tn[4]); }
      if (i % 3 === 0) fxPx(q, px + Math.round(nx * 5 * side), py + Math.round(ny * 5 * side), '#ffd27a');
    }
  };
  // Ice thrown off a skate: chips in a fan (ang: the fan's middle, degrees; 0 toward dir, -90 up), arcing and falling,
  // each a whole pixel or two, cooling from white through pale blue to violet as they go
  FX_KINDS.dIce = function (q, e, u, dt) {
    for (let i = 0; i < (e.n || 14); i++) {
      const a = ((e.ang || -30) + (hash2(i, 1, e.seed || 3) - 0.5) * (e.fan || 60)) * D2R, v = (e.speed || 120) * (0.5 + hash2(i, 2, e.seed || 3) * 0.7);
      const born = hash2(i, 4, e.seed || 3) * (e.spread || 0.06), tt = dt - born; if (tt < 0) continue;
      const x = Math.round(e.x + Math.cos(a) * v * tt * e.dir), y = Math.round(e.y + Math.sin(a) * v * tt + 260 * tt * tt);
      if (y > e.y + 1) continue;          // (gone into the ice)
      const k = clamp(tt / (e.life * 0.9), 0, 1), c = k < 0.25 ? ICE[0] : k < 0.55 ? ICE[1] : k < 0.8 ? ICE[2] : ICE[3];
      fxPx(q, x, y, c); if (i % 3 === 0 && k < 0.5) fxPx(q, x - e.dir, y, ICE[2]);
    }
  };

  // Death Spiral's passes: of the six, the share the string got through is lit (all of them for the whole string), the
  // rest grey; of the lit ones, the golden Marks' share burns gold (as Coup's passes)
  const dsLit = a => a.str ? Math.round(DS_PASS.length * Math.min(a.str.i, a.str.keys.length) / a.str.keys.length) : DS_PASS.length;
  const dsTones = (a, j) => j >= dsLit(a) ? ASH : j < PartyFx.goldOf(a, DS_PASS.length) ? GOLD_TONES : T;
  // a blink home (Fleche, Death Spiral): shards where he was and where he comes out, a whisper
  const blinkHome = (V, a, t, due, dir) => {
    const bl = a.move.blink, tb = a.lastL + bl;
    if (!a.done || !due('blHome', tb - 0.03)) return;
    const hv = V.of(a.actor);
    Fx.kind('dShards', { x: hv.x, y: hv.y - 22, n: 10, r: 16, T, seed: 11, t0: tb - 0.03, life: 0.26 });
    Fx.kind('dShards', { x: a.actor.x, y: a.actor.y - 22, n: 8, r: 12, r0: 10, T, seed: 12, t0: tb, life: 0.22 });
    Sfx.play('whoosh', tb - 0.03 - t);
  };

  // ---- each frame of one of his moves
  const act0 = PartyFx.act;
  PartyFx.act = function (V, a, t, due, dir, strike) {
    if (a.id === 'deathSpiral') a.spendFx = true;          // (its own burst, not Coup's set piece)
    act0.call(this, V, a, t, due, dir, strike);
    if (a.id === 'arabesque') arabesqueFx(V, a, t, due, dir);
    else if (a.id === 'fleche') flecheFx(V, a, t, due, dir, strike);
    else if (a.id === 'deathSpiral') spiralFx(V, a, t, due, dir, strike);
  };
  // ---- one of his blows landing
  const land0 = PartyFx.land;
  PartyFx.land = function (V, e) {
    land0.call(this, V, e);
    const a = e.act, d = e.blow.def, dir = V.dirOf(a.actor), c = V.contactAt(a), t = e.t, hit = e.grade === 'clean' || e.grade === 'good';
    // (round 3) his PERFECT over him goes sooner here, as he is sliding on past it (it trailed him ~0.8 s)
    if (d.fleche) for (const n of V.nums) if (n.u === a.actor && n.text === 'PERFECT' && n.t0 >= t) n.life = Math.min(n.life, 0.5);
    if (d.fleche && hit) {
      // the point clean through: a star where it went in, ice shards out the far side, the camera knocked in
      Fx.star({ x: c.x, y: c.y, t0: t, size: e.grade === 'clean' ? 10 : 7 });
      Fx.kind('dShards', { x: c.x + dir * 14, y: c.y, n: 10, r: 22, r0: 4, T, seed: 3, t0: t, life: 0.3 });
      V.punch = { t0: t, amp: e.grade === 'clean' ? 0.09 : 0.05, x: c.x, y: c.y };
    }
    if (d.dsCut !== undefined) {
      // (round 3) the passes' numbers fold into one running total over the enemy, counted up on each cut (as PERFECT
      // x2 counts up), instead of six small numbers stacked into a tall column
      const tg = a.target, nw = V.nums[V.nums.length - 1];
      if (nw && nw.u === tg && nw.t0 === t && /^\d+$/.test(nw.text)) {
        const T0 = a.dsTally;
        if (T0 && V.nums.includes(T0) && t < T0.t0 + T0.life) {
          V.nums.pop();
          for (const n of V.nums) if (n.u === tg && n.liftT === t) { n.lift = n.liftFrom; n.liftT = undefined; }
          a.dsSum += +nw.text; T0.text = String(a.dsSum); T0.bumpT = t; T0.life = t - T0.t0 + 1.2;
        } else { a.dsTally = nw; a.dsSum = +nw.text; nw.life = 1.2; }
      }
      // a pass: its cut hangs across the enemy until the burst, drawing in toward the middle in the last moments
      const fin = a.blows.find(q => q.def.dsBurst), pop = fin.L - t, PT = dsTones(a, d.dsCut), p = DS_PASS[d.dsCut];
      Fx.kind('dsLine', { x: c.x, y: c.y, a: p.a, dy: p.dy, dir, len: 74, T: PT, pop, close: 0.26, seed: d.dsCut + 1, t0: t - 0.02, life: pop + 0.45 });
      Fx.sparks({ x: c.x, y: c.y + p.dy, dx: Math.cos(p.a * D2R) * dir, dy: Math.sin(p.a * D2R), n: 6, speed: 150, t0: t, tones: ['#ffffff', PT[3], PT[2]] });
      V.punch = { t0: t, amp: 0.035, x: c.x, y: c.y };
    }
    if (d.dsBurst) {
      // every cut gives way at once: a white flash, the Marks' colour over the stage, rings, shards, chunks thrown out
      const tg = a.target, gold = (e.reaped && e.reapedGold) || 0, G = gold ? GOLD_TONES : T;
      // the passes' small numbers clear as the burst's lands, so it stands alone instead of on top of a column
      for (const n of V.nums) if (n.u === tg && n.t0 < t - 0.01 && n.kind !== 'perfect') n.life = Math.min(n.life, t - n.t0 + 0.1);
      HeroFx.flashes.push({ t0: t, life: 0.03, col: '#ffffff', a: 0.22 }, { t0: t + 0.03, life: 0.4, col: gold ? '#ffd27a' : '#a060ff', a: 0.13 });
      Fx.star({ x: c.x, y: c.y, t0: t, size: 12 });
      Fx.ring({ x: c.x, y: c.y, t0: t, r0: 4, r1: 60, life: 0.42, tones: [G[4], G[3], G[2]] });
      Fx.ring({ x: c.x, y: tg.y, t0: t + 0.02, r0: 6, r1: 90, life: 0.5, ry: 0.28, tones: [T[4], T[3], T[2]] });
      Fx.kind('dShards', { x: c.x, y: c.y, n: 16, r: 46, r0: 6, T: G, seed: 9, t0: t, life: 0.45 });
      Fx.kind('dRocks', { x: c.x, y: c.y, n: 10, t0: t + 0.02, life: 0.7 });
      for (let i = 0; i < 8; i++) Fx.cut({ x: c.x, y: c.y, dir, t0: t + (i % 3) * 0.01, ang: i * 45 + 20, len: 30 + (i % 2) * 16, life: 0.2 });
      V.lights.push({ x: c.x, y: c.y, r: 50, col: gold ? [255, 220, 150] : [200, 160, 255], a: 0.3, t0: t, life: 0.24 });
      V.shake = { t0: t, amp: 5, dir: 0, down: true, len: 0.36 };
      V.punch = { t0: t, amp: 0.08, x: c.x, y: c.y };
      Sfx.play('crack', 0); Sfx.play('counter', 0.01); Sfx.play('crit', 0.02);
      // and the salute: a glint off the upright blade
      const hv = V.of(a.actor), b = V.bladeAt(hv);
      Fx.star({ x: b.x, y: b.y - 10, t0: t + 0.12, size: 8, life: 0.16 });
      Sfx.play('ting', 0.12);
    }
  };

  // Arabesque: the skate's hiss into the glide, a ring of ice round him as he drops into the camel spin, ice off the
  // skates as he leaps, and a gust of violet round him when all three were clean (Haste)
  function arabesqueFx(V, a, t, due, dir) {
    const hv = V.of(a.actor);
    if (due('abSk', a.t0 + 0.12)) Sfx.play('skate', a.t0 + 0.12 - t);
    a.blows.forEach((b, i) => {
      if (a.done && i >= a.bi) return;
      const d = b.def;
      if (d.camel && due('cm' + i, b.L - 0.4)) Fx.kind('motes', { x: hv.x, y: hv.y - 4, w: 22, n: 10, tones: ICE, t0: b.L - 0.4, life: 0.5 });
      if (d.split && due('sj' + i, b.L - 0.22)) {
        Fx.kind('dIce', { x: hv.x - dir * 4, y: hv.y, dir: -dir, ang: -50, fan: 70, n: 12, speed: 110, seed: i, t0: b.L - 0.22, life: 0.5 });
        Sfx.play('hop', b.L - 0.22 - t);
      }
      // (the leap is marked body, so the sprite draws no smear: falling, the smear slid down with him and was cut
      // off square at the sprite's edge; the swing's own whoosh is played here instead)
      if (d.split && due('sjW' + i, b.L - 0.1)) Sfx.play('gWhoosh', b.L - 0.1 - t);
    });
    const last = a.blows[a.blows.length - 1];
    if (a.hasted && due('abHaste', last.L + 0.05)) {
      Fx.kind('dSwirl', { x: hv.x, y: hv.y - 14, T, G: GOLD_TONES, gk: 0, t0: last.L + 0.05, life: 0.5 });
    }
  }

  // Fleche: the weight going back, the drive, the stride, the flight, the turn, the stop, the blink home
  function flecheFx(V, a, t, due, dir, strike) {
    const hv = V.of(a.actor), b = a.blows[0], L = b.L, home = a.actor.x, y = a.actor.y;
    // settling back: frost breath round his skates, a light gathering on him
    if (due('fcIn', a.t0 + 0.2)) {
      Fx.kind('motes', { x: home, y: y - 2, w: 14, n: 8, tones: ICE, t0: a.t0 + 0.2, life: 0.6 });
      V.lights.push({ follow: hv, r: 30, col: KITS.duelist.glow, a: 0.2, t0: a.t0 + 0.2, life: L - 0.4 - a.t0 - 0.2, grow: true });
    }
    // the drive: ice sprayed back off the back skate, a scrape and a thump, a jolt
    const tp = L - 0.42;
    if (due('fcPush', tp)) {
      Fx.kind('dIce', { x: home - dir * 12, y, dir: -dir, ang: -25, fan: 50, n: 18, speed: 170, seed: 1, t0: tp, life: 0.55 });
      Fx.dust({ x: home - dir * 10, y, dir: -dir, n: 6, t0: tp });
      V.shake = { t0: tp, amp: 2.5, dir, len: 0.18 };
      Sfx.play('dPush', tp - t); Sfx.play('skate', tp + 0.06 - t);
    }
    // the second push, mid-stride: a smaller spray off the trailing skate
    const t2 = L - 0.2;
    if (due('fcPush2', t2)) {
      Fx.kind('dIce', { x: hv.x - dir * 12, y, dir: -dir, ang: -20, fan: 40, n: 10, speed: 140, seed: 6, t0: t2, life: 0.4 });
      Sfx.play('skate', t2 - t);
    }
    // the flight: speed lines left behind him
    for (const k of [0.16, 0.06]) if (due('fcStreak' + k, L - k)) Fx.kind('dStreaks', { x: hv.x, y: hv.y, dir, T, seed: k * 10, t0: L - k, life: 0.18 });
    // (round 3: these follow his drawn feet, hv.y; at home's y they flew round his head, as he stands deeper on the stage there)
    // (round 3) the carve: a sheet of ice thrown up and on ahead off the edge as he sits back into it, a scrape
    const tc = L + 0.4;
    if (due('fcCarve', tc)) {
      Fx.kind('dIce', { x: hv.x + dir * 8, y: hv.y, dir, ang: -42, fan: 56, n: 26, speed: 175, seed: 7, spread: 0.1, t0: tc, life: 0.62 });
      Fx.dust({ x: hv.x + dir * 8, y: hv.y, dir, n: 5, t0: tc });
      Sfx.play('dStop', tc - t);
    }
    // the spin: two rings of ice round his skates, chips flung out both ways
    const tt = L + 0.48;
    if (due('fcTurn', tt)) {
      Fx.ring({ x: hv.x, y: hv.y - 1, t0: tt, r0: 4, r1: 20, life: 0.34, ry: 0.28, tones: [ICE[1], ICE[2], ICE[3]] });
      Fx.kind('dIce', { x: hv.x, y: hv.y, dir, ang: -35, fan: 40, n: 8, speed: 100, seed: 4, t0: tt, life: 0.4 });
      Fx.kind('dIce', { x: hv.x, y: hv.y, dir: -dir, ang: -35, fan: 40, n: 8, speed: 100, seed: 8, t0: tt + 0.06, life: 0.4 });
      Sfx.play('skate', tt - t);
    }
    if (due('fcTurn2', tt + 0.12)) Fx.ring({ x: hv.x, y: hv.y - 1, t0: tt + 0.12, r0: 6, r1: 26, life: 0.36, ry: 0.26, tones: [ICE[0], ICE[2], ICE[3]] });
    // the stop: a low fan of ice thrown on ahead of his skates in the way he was sliding, a scrape
    const ts = L + 0.8;
    if (due('fcStop', ts)) {
      Fx.kind('dIce', { x: hv.x + dir * 6, y: hv.y, dir, ang: -30, fan: 40, n: 16, speed: 130, seed: 2, spread: 0.12, t0: ts, life: 0.6 });
      Fx.dust({ x: hv.x + dir * 6, y: hv.y, dir, n: 4, t0: ts });
      Sfx.play('dStop', ts - t);
    }
    blinkHome(V, a, t, due, dir);
  }

  // Death Spiral: the cut each key promises, the camera, the spin, the coil, the cuts closing in, the blink home
  function spiralFx(V, a, t, due, dir, strike) {
    const hv = V.of(a.actor), tg = a.target, tv = V.of(tg), S = a.str, b0 = a.blows[0], fin = a.blows.find(q => q.def.dsBurst);
    const P0 = a.blows.find(q => q.def.dsCut === 0), hy = tg.y - (tv.art.hitY || 25);
    // the glide out: the push from home, ice off the back skate
    if (due('dsPush', a.t0 + 0.12)) { Fx.dust({ x: a.actor.x - dir * 4, y: a.actor.y, dir: -dir, n: 5, t0: a.t0 + 0.12 }); Fx.kind('dIce', { x: a.actor.x - dir * 8, y: a.actor.y, dir: -dir, ang: -25, fan: 40, n: 10, speed: 120, seed: 4, t0: a.t0 + 0.12, life: 0.45 }); Sfx.play('skate', a.t0 + 0.12 - t); }
    // each key in: the cut it promises drawn faintly across the enemy where it will be (the six cuts shared out over
    // the keys), gone as its pass lands
    if (S) {
      a.dsG = a.dsG || 0;
      while (a.dsG < S.i) {
        const k = a.dsG++, n = S.keys.length, j0 = Math.floor(DS_PASS.length * k / n), j1 = Math.floor(DS_PASS.length * (k + 1) / n);
        for (let j = j0; j < j1; j++) {
          const p = DS_PASS[j], pass = a.blows.find(q => q.def.dsCut === j);
          Fx.kind('dsLine', { x: tg.x - dir * 12, y: hy, a: p.a, dy: p.dy, dir, len: 74, T, pop: 99, ghost: true, pass, t0: S.at[k], life: 12 });
        }
      }
    }
    if (!b0.grade) return;
    // the string is in (or its time is up): from here everything has its moment. The camera: across to frame him in
    // the middle and the enemy as he spins and coils, then on to the enemy as he blinks out, and on the burst a short slow-down.
    const te = b0.pressT !== null ? b0.pressT : b0.L;
    const lx = hv.x - 40, spinCam = { x: (lx + tg.x + 46) / 2, y: hy - 6, z: clamp(AW / (tg.x + 46 - lx + 70), 1.2, 2) };
    const far = tg.x + (tg.x - strike.x) * 0.7, hitCam = { x: (strike.x - 20 + far + 24) / 2, y: hy - 8, z: clamp(AW / (far + 24 - strike.x + 20 + 70), 1.4, 2.2) };
    if (!a.dsSlow) {
      const t0 = Math.max(t, te);
      a.dsSlow = V.slowmo = { t0, P: { rate: 1, inT: 0.45, prep: 0.5, hit: fin.L - t0, stop: 0.14, stopT: 0.05, outT: 0.5, zoom: spinCam.z, punch: hitCam.z + 0.35, dark: 0.3 }, x: spinCam.x, y: spinCam.y, ex: tg.x };
      a.dsSpinCam = spinCam;
    }
    if (V.slowmo && V.slowmo === a.dsSlow) {
      const k = smooth((t - (P0.L - 0.12)) / 0.36), SC = a.dsSpinCam, M = V.slowmo;
      M.x = lerp(SC.x, hitCam.x, k); M.y = lerp(SC.y, hitCam.y, k); M.P.zoom = lerp(SC.z, hitCam.z, k);
    }
    // the spin: a ring of light round him at the waist, renewed as he turns, tighter as he speeds up; the skate's hiss
    if (due('dsSk', te + 0.1)) Sfx.play('skate', Math.max(0, te + 0.1 - t));
    for (let i = 0; i < 5; i++) { const ts = te + 0.12 + i * 0.12; if (due('dsTw' + i, ts)) Fx.ring({ x: hv.x, y: hv.y - 20, t0: ts, r0: 9, r1: 18 - i * 1.5, life: 0.24, ry: 0.3, tones: [T[4], T[3], T[2]] }); }
    // the coil: the spin stopped dead, the blade drawn back, light drawn in to its point and ribbons round him
    const tc = P0.L - 0.44;
    if (due('dsCoil', tc)) {
      V.lights.push({ follow: hv, r: 34, col: KITS.duelist.glow, a: 0.3, t0: tc, life: 0.4, grow: true });
      Fx.kind('dSwirl', { x: hv.x, y: hv.y - 14, T, G: GOLD_TONES, gk: PartyFx.goldOf(a, 3), t0: tc, life: 0.4 });
      Fx.kind('dIce', { x: hv.x, y: hv.y, dir: -dir, ang: -30, fan: 60, n: 12, speed: 100, seed: 5, t0: tc - 0.1, life: 0.45 });
      Sfx.play('dStop', tc - 0.1 - t); Sfx.play('slowmo', tc - t);
    }
    // the cuts closing in
    if (due('dsClose', fin.L - 0.26)) Sfx.play('dClose', fin.L - 0.26 - t);
    blinkHome(V, a, t, due, dir);
  }

  // (round 3) Fleche's afterimages: the one nearest him lay over his legs as he went low in the stride, so only those
  // well behind him are kept, and a step fainter
  // (index.html loads this file before js/view.js, so the wrap waits for View when it isn't there yet)
  const dlGhosts = () => {
    const gh0 = View.ghostsOf;
    View.ghostsOf = function (v, t) {
      const out = gh0.call(this, v, t), a = this.F && this.F.act;
      if (!a || a.id !== 'fleche' || a.actor !== v.u || !out.length) return out;
      const nowX = out.nowX !== undefined ? out.nowX : v.x;
      return out.filter(gh => Math.abs(gh.x - nowX) >= 22 && gh.k < 3).map(gh => Object.assign(gh, { k: gh.k + 1 }));
    };
  };
  if (typeof View !== 'undefined') dlGhosts(); else addEventListener('DOMContentLoaded', dlGhosts);

  // ---- over the HUD: Fleche's bar rides over him, so once its press is judged it goes (it would sit on the enemy's
  // name and the damage as he goes through)
  const ui0 = PartyFx.drawUI;
  PartyFx.drawUI = function (t) {
    const F = App.F, a = F && F.act, b = a && a.id === 'fleche' && a.blows[0];
    if (b && b.grade && t > b.L + 0.15) {
      const v = View.of(a.actor), x0 = v.x;
      v.x = -9999;
      try { return ui0.call(this, t); } finally { v.x = x0; }
    }
    return ui0.call(this, t);
  };
}

// (plan 59, 2026-12-16) Simon's hits given time, as Ash's were in his rework: every key into a hit took 0.035-0.05 s,
// one or two drawings, so the blade jumped onto the enemy. Now a thrust takes 0.09 s and a cut, spin or leap 0.11 s
// (he stays quicker than Ash's 0.135). When a hit lands is unchanged: the keys before it move earlier to make room, so
// the one before is reached as the stroke starts. A short follow-through gets up to 0.09 s. Blinks and taps (Coup's
// and Expose's passes, where he is elsewhere) are left alone. ?kit=old shows the old timing.
if (typeof ANIM59 !== 'undefined' && ANIM59) (function () {
  for (const id in MOVES) {
    const m = MOVES[id];
    if (!m || m.who !== 'duelist' || m.pair || !m.blows) continue;
    for (const b of m.blows) {
      if (b.blink || b.tap || !b.keys) continue;
      const ki = b.keys.findIndex(k => k[0] === 0 && k[3] === 'in');
      if (ki < 0) continue;
      const k = b.keys[ki], want = b.thrust ? 0.09 : 0.11;
      if (k[2] >= want) continue;
      if (ki > 0) {
        const need = b.keys[ki - 1][0] + want;
        if (need > 0) for (let i = 0; i < ki; i++) b.keys[i] = [b.keys[i][0] - need, ...b.keys[i].slice(1)];
      }
      b.keys[ki] = [k[0], k[1], want, k[3]];
      const f = b.keys[ki + 1];
      if (f && f[3] === 'out' && f[2] < 0.09) b.keys[ki + 1] = [f[0], f[1], Math.min(f[0], 0.09), f[3]];
    }
  }
})();

// (plan 59, 2026-12-16; here so the poses above are in it) his weight. Measured, nearly every hit landed with his hips centred between his feet (46-50% of
// the way from the back foot to the front), and the wind-ups sat there too, so nothing moved from foot to foot. Ash's
// rework loads the back foot (about 30%) and lands over the front knee (65-70%). His lunges are wider than his legs are
// long, so a touch less, to keep the fencer's wide stance: wind-ups at 33%, hits at 60%, follow-throughs on to 64%. On one foot (the arabesques, the axel's landing) the hips go
// over the foot he stands on. Each pose keeps its feet on their spots: the hips travel (hx) and the feet are written back
// by as much.
if (typeof ANIM59 !== 'undefined' && ANIM59) (() => {
  const P = DUEL_POSES, L = (DUEL.thigh || 6.2) + (DUEL.shin || 6.6) - 0.3, H = DUEL.hip || 14.6;
  const weigh = (n, w, sink = 0) => {
    const p = P[n]; if (!p || p.air) return;
    // where his feet are drawn now (a foot written past the leg's reach is drawn short of it)
    const G = castRig(DUEL, p), fW = G.front.F.x + p.hx, bW = G.back.F.x + p.hx, fUp = p.ffy > 0, bUp = p.fby > 0;
    p.drop += sink;
    const back = Math.sqrt(Math.max(0, L * L - (H - p.drop - 2) ** 2)) + 1.5;          // the farthest the back foot can be behind the hips
    let hx = bW + w * (fW - bW), bWn = bW;
    // a lunge wider than his legs: the back foot stays planted closer in with that leg straight, and only the front
    // foot reaches out (spread both ways, as it was, he sat in the splits with his weight in the middle)
    if (!bUp && hx - bW > back) { const f = back * (1 - w) / w; hx = fW - f; bWn = hx - back; }
    // a foot off the floor goes with him; one on it stays on its spot
    Object.assign(p, { ff: fUp ? p.ff : fW - hx, fb: bUp ? p.fb : bWn - hx, hx });
  };
  // wound up: back on the rear foot, a little lower
  for (const n of ['glG', 'baG', 'axCr', 'spG', 'riG', 'flG', 'lpCr', 'psG', 'fnG', 'fxG', 'fxGb', 'coupG', 'lcG', 'lcPsG', 'abG', 'thG']) weigh(n, 0.33, 1);
  // Estoc's front knee comes up: everything on the back foot
  for (const n of ['esG', 'esH']) weigh(n, 0.2);
  // the hits, over the front knee
  for (const n of ['sp', 'fl', 'ps', 'dv', 'spCut', 'ba', 'th', 'fxT', 'fxTb', 'fxDv', 'fxLo', 'fxLoB', 'coup', 'fxPt', 'fxPtB', 'wzCut', 'lcPs', 'es', 'cmCut', 'fcHit', 'lp', 'ulFin', 'fnA']) weigh(n, 0.6);
  // and carried on through
  for (const n of ['spF', 'flF', 'psF', 'dvF', 'spCutF', 'baF', 'thF', 'coupRun', 'wzCutF', 'lcPsF', 'esF', 'cmCutF', 'fcThru', 'lpF', 'ulFinF']) weigh(n, 0.64);
  // on one foot, the other leg up behind: over the standing foot
  for (const n of ['gl', 'glF', 'wzGl', 'wzGlF', 'axL', 'axF', 'abCut', 'abF']) weigh(n, 0.93);
  // the spin cut's follow-through swept on across him, not dropped to the floor
  for (const n of ['spCutF', 'wzCutF']) if (P[n]) P[n].wa = 22;
})();
