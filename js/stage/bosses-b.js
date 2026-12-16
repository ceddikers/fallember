'use strict';
// (plan 61) the secret bosses' share of the rework: see js/stage/foes.js. This file: the Saint, the Collector, Nobody (all four forms)
// and the Two as One. Everything here is behind the switch (?kit=old shows them as they were). Hit times, presses, tells, form
// changes and every procedural path (her wheel, his rack, his links, their fusion) are left where they are: what changes is how the
// body gets from one pose to the next, and a few poses redrawn.
if (typeof ANIM59 !== 'undefined' && ANIM59) (() => {
  // ---------------------------------------------------------------- strokes given time, taken from the hold before them
  // Many of these bosses' blows arrive in 0.05 to 0.08 s: two to four drawings, so the hand jumps from the wind-up to the hit. Each
  // 'in' key shorter than the boss's own stroke time is lengthened, first out of the still hold before it (the wind-up pose is
  // simply left a little sooner), then, if that is not enough, by having the pose before it arrive a little earlier (it still starts
  // when it did, so the wind-up begins on the same beat and every tell is where it was). A key on a landing never moves, and neither
  // does any key's own time but the one before a stroke. Snaps (0 to 0.02 s: a blink, a hand let go) stay snaps.
  // Runs on every action of these bosses, planned keys too (a move's plan writes its keys as it starts: callKeys), so the effects
  // that read his hands through actionKeys see the same timing.
  const WANT = { saint: 0.12, asone: 0.12, nobody: 0.1, collector: 0.14 };
  const lands = a => (a && a.blows ? a.blows.map(b => b.L).filter(L => L != null) : []);
  function stRetime(K, want, L) {
    const onLand = k => k.land || L.some(x => Math.abs(x - k.t) < 1e-4);
    let prevE = -Infinity, prev = null, prevS = -Infinity, ppE = -Infinity, ppPose = null;
    for (const k of K) {
      if (k.ease === 'in' && k.in >= 0.03 && k.in < want - 1e-6 && prev && prev.pose !== k.pose && k.t - k.in >= prevE - 1e-6) {
        let need = want - k.in;
        const gap = k.t - k.in - prevE;          // the hold: the pose before is reached and stands still
        if (gap > 1e-6) { const d = Math.min(gap, need); k.in += d; need -= d; }
        if (need > 0.004 && !onLand(prev)) {
          // a 0-length key that only marks a hold (the pose it names is already there) can come earlier, out of that hold
          if (prev.in === 0 && prev.pose === ppPose) { const d = Math.min(need, prev.t - ppE); if (d > 0.004) { prev.t -= d; k.in += d; need -= d; prevE = prev.t; } }
          // or the pose before arrives sooner, out of no more than a third of its own time
          else if (prev.in > 0.06) { const d = Math.min(need, prev.in / 3, prev.t - prevS - 0.04); if (d > 0.004) { prev.t -= d; prev.in -= d; k.in += d; prevE = prev.t; } }
        }
      }
      const s = Math.max(k.t - k.in, prevE);
      ppE = prevE; ppPose = prev ? prev.pose : null; prevS = s; prevE = Math.max(k.t, s); prev = k;
    }
    return K;
  }
  // A blow's last key that only holds its pose (the same pose as the key before it) can fall after the next blow's first key, when
  // blows come close together (the Collector's Slingshot, one pull per target): the next key was then already past and its pose
  // came in whole in one drawing. Such a hold is dropped, so the next key is played over its own time.
  function stOrder(K) {
    for (let i = K.length - 2; i >= 1; i--) if (K[i + 1].t < K[i].t - 1e-6 && K[i].pose === K[i - 1].pose && !K[i].land) K.splice(i, 1);
    return K;
  }
  const BOSS = { saint: 'saint', asone: 'asone', collector: 'collector', nobody: 'nobody' };
  const ak0 = actionKeys;
  actionKeys = function (a) {
    const K = ak0(a), m = K.move, w = m && BOSS[m.who];
    if (!w || (m.stageOff && m.stageOff !== 'pose')) return K;
    return stRetime(stOrder(K), WANT[w], lands(a));
  };

  // ---------------------------------------------------------------- THE SAINT
  // Light and composed: she hardly carries weight at all, the blade does the work. So her feet go first and quietly, her hips settle
  // after them, the chest and head turn, the hands come last, and what the hand points (her fingers, the blade that follows them)
  // arrives on the beat.
  {
    const P = SAI_POSES, A = (...o) => Object.assign({}, SAI_BASE, ...o);
    // MOONWHEEL (the pilot). The orbit (saiWheelAt) owns where she is from 0.86 s on; her body is staged round it, never against it.
    //  - the near hand's angle went round the long way (-130 to 190: a whole turn of the fingers in 0.18 s on the landing). The same
    //    angles written the short way, so the hand only ever turns the way it is going.
    P.whR.ra = 220; P.whC.ra = 210; P.whS.ra = 230;
    //  - the opening: from the gather she pushes off with the legs first (whP: feet out onto the rim, hips up, hands still low), and
    //    only then do the arms fly out to the rim. Before, the whole spread arrived at once out of the crouch.
    P.whP = A({ drop: 7, lean: 1, tip: 8, ff: 19, fb: -19, ffy: 2, fby: 2, lHx: 16, lHy: -70, la: -56, rHx: -18, rHy: -62, ra: 220, el: 0.2, lf: 0.4, rf: 0.4, mx: 1, my: -46, mr: 46, mt: 0.18, mq: 0.92, mo: -160, cl: 0 });
    //  - the landing: home, the feet come down first with the hips still high and the arms still up (whT, on the step's sound), and
    //    the body then sinks into the crouch and the arms fall (whD), which she holds before standing. Before, the whole drop arrived
    //    at once and stopped dead.
    P.whT = A({ drop: 6, lean: 2, tip: 6, ff: 18, fb: -18, lHx: 23, lHy: -74, rHx: -23, rHy: -70, la: -40, ra: 215, lf: 0.6, rf: 0.6, el: 0.35, mx: 0, my: -46, mr: 47, mt: 0.12, mq: 0.893, mo: -150, cl: 2 });
    Object.assign(MOVES.saiWheel, {
      lead: [[0.3, 'whR', 0.28], [0.56, 'whC', 0.24], [0.7, 'whC', 0], [0.83, 'whP', 0.13], [0.94, 'whS', 0.11, 'out']],
      tail: [[1.04, 'whS', 0], [1.22, 'whT', 0.18, 'in'], [1.44, 'whD', 0.22, 'out'], [1.62, 'whD', 0], [1.94, 'whE', 0.32], [2.4, 'idle', 0.42]],
    });
    // YOUR SHADOW: her arm jumped up over her head in one drawing as the blade left her (0.36 s). The blade now leaves on the same
    // drawing with her arm where it was (sdR0), and the arm goes up and over as the blade rises (saiShadeAt takes 0.8 s to lift it),
    // so she is seen hanging it up there. The stamp on her shadow had 0.09 s; it takes 0.13 from the raised foot's hold.
    P.sdR0 = A(P.sdR, { mn: 0 });
    // CRADLE: the same as the blade goes (0.52 s): the palm turns up where it is (crU0), and only then lifts into the open hand
    P.crU0 = A(P.crO, { mn: 0, ls: -1, la: -16, cl: 1.5 });
    MOVES.saiCradle.lead = [[0.36, 'crO', 0.34], [0.5, 'crO', 0], [0.52, 'crU0', 0.02], [0.72, 'crU', 0.2], [0.98, 'crU', 0]];
    MOVES.saiShade.lead = MOVES.saiShade.lead.map(k => (k[0] === 0.36 && k[1] === 'sdU' ? [0.36, 'sdR0', 0.02] : k[0] === 0.66 && k[1] === 'sdU' ? [0.68, 'sdU', 0.32] : k));
    MOVES.saiShade.blows[0].keys = [[-0.2, 'sdH', 0], [-0.07, 'sdD', 0.13, 'in'], [0, 'sdD', 0], [0.1, 'sdT', 0.1, 'out']];
    // (temperament 'air': she is light and half floats, so her hips lead and her arms answer later; the hand's point still lands on the beat)
    smStage(ART.saint, { feet: ['ff', 'fb', 'ffy', 'fby', 'kn'], hips: ['drop', 'jy'], chest: ['lean', 'tip'], arms: ['rHx', 'rHy', 'lHx', 'lHy', 'el', 'rf', 'lf'], point: ['la', 'ra', 'mo', 'mx', 'my'] }, 'air');
  }

  // ---------------------------------------------------------------- THE TWO AS ONE
  // Two people in one body: her calm, his steel. Staged as one heavy, tall body: the feet and the knee, the hips (and how far off the
  // floor), the chest, the arms and his steel hand, and the sword's angle and her pointing hand last. The shape (fm), the wings and
  // the moon shut round them keep their own timing.
  // Temperament: 'heavy' in the first shape (two people's weight on one pair of legs), 'air' once it has opened into the second (off the
  // floor, on its wings): see the temperament switch at the end of this file.
  const ASO_G = { feet: ['ff', 'fb', 'ffy', 'fby', 'kn'], hips: ['drop', 'jy'], chest: ['lean', 'tip'], arms: ['rHx', 'rHy', 'lHx', 'lHy', 'el', 'fa', 'rf'], point: ['pa', 'ra', 'mo', 'mx', 'my'] };
  smStage(ART.asone, ASO_G, 'heavy');

  // ---------------------------------------------------------------- NOBODY (all four forms share ART.nobody)
  // Fast and decisive, bored until he isn't. His hips already travel (hx): they go with the feet, his turn (rt) and lean with the
  // chest, the hands after, and whatever he holds last. Pockets (pk, pl), what he has made of your sword, the coat and the walk keep
  // their own timing.
  // Temperament: 'quick' in forms 1 to 3 (decisive: the parts arrive close together), 'air' for form 4's own moves, fought hovering on
  // his wing (the hips lead through the air and the arms answer): see the temperament switch at the end of this file.
  const NOB_G = { feet: ['ff', 'fb', 'ffy', 'fby'], hips: ['hx', 'drop'], chest: ['lean', 'tip', 'rt'], arms: ['rHx', 'rHy', 'lHx', 'lHy', 'rEx', 'rEy', 'lEx', 'lEy'], point: ['wa', 'wb'] };
  smStage(ART.nobody, NOB_G, 'quick');

  // ---------------------------------------------------------------- THE COLLECTOR
  // Huge and heavy: he hardly moves until he strikes, and then the weight has to come from the floor. Feet, then the hips, then the
  // chest turning and bowing, the arms, and the weapon's angle last, so it drags behind the hands and comes through. Which weapon,
  // which hand, where on the shaft, the rack and its slots keep their own timing (a weapon is always in exactly one place).
  smStage(ART.collector, { feet: ['ff', 'fb', 'ffy', 'fby'], hips: ['drop', 'hx'], chest: ['lean', 'tip', 'tw', 'bw', 'sho'], arms: ['rEx', 'rEy', 'rHx', 'rHy', 'lEx', 'lEy', 'lHx', 'lHy'], point: ['wa', 'wa2'] }, 'heavy');

  // ---------------------------------------------------------------- the temperament switch, for an art whose moves need two
  // smStage keeps one temperament per art. Nobody's four forms share one art, and the Two as One changes shape mid-fight, so for those
  // the staging is swapped for the move being played: Nobody's form 4 moves (only those; Mine. and the stolen moves he also does in
  // the earlier forms stay quick) and the Two as One's moves once it has opened (its poses are then the second shape's, fm 1).
  const ALT = new Map([[ART.nobody.poses, smStageOf(NOB_G, 'air')], [ART.asone.poses, smStageOf(ASO_G, 'air')]]);
  const NOB4 = new Set(KITS.nobody4.moves.filter(id => !['nobody', 'nobody2', 'nobody3'].some(k => KITS[k].moves.includes(id))).map(id => MOVES[id]));
  const airy = (K, P) => (P === ART.nobody.poses ? NOB4.has(K.move) || (K.move && NOB4.has(MOVES[K.move.id])) : K.length > 0 && P[K[0].pose] && P[K[0].pose].fm > 0.5);
  const sp0 = smoothPoseAt;
  smoothPoseAt = function (K, P, base, t, sm) {
    const alt = sm.stage && ALT.get(P);
    if (!alt || !airy(K, P)) return sp0(K, P, base, t, sm);
    const s0 = sm.stage; sm.stage = alt;
    try { return sp0(K, P, base, t, sm); } finally { sm.stage = s0; }
  };
})();
