'use strict';
// (plan 61) the arts whose hx channel is the hips moved forward over the feet (View.hipsOf places the body by it): the three
// cast-rig party members (castWeigh) and the two bosses weighted the same way (js/stage/bosses-a.js)
for (const k of ['duelist', 'archer', 'healer', 'sable', 'sableGC', 'inkmaster']) if (typeof ART !== 'undefined' && ART[k]) ART[k].hipsHx = true;
// (plan 61, 2026-12-16) Ash's rework for the enemies. For each enemy, which of its channels are the feet, the hips,
// the chest, the arms and the striking point (smStage, js/moves.js): on any move from a still pose each part then
// keeps its own clock, so the weight goes first and the blow comes through the body last. Keys land where they
// always did, and a smoothed enemy keeps its lag, its holds and its run-on through keys. Poses that needed redrawing
// are changed here too, under the same switch (?kit=old shows the old version). The secret bosses are in
// js/stage/bosses-a.js and bosses-b.js. docs/plan/61-rework-for-everyone.md keeps the list of who is done.
if (typeof ANIM59 !== 'undefined' && ANIM59) (() => {
  // The sparring golem (and the Bearer, its recolour, on the same poses). Heavy: its step and its sink go first,
  // the trunk turns after them, the arm comes over last; the free arm swings back with the trunk.
  smStage(ART.golem, { feet: ['step'], hips: ['crouch', 'lean'], chest: ['pitch', 'yaw', 'hyaw'], arms: ['aN', 'aF', 'bF'], point: ['bN'] }, 'heavy');

  // A part that already trails on a spring (a tail, cloth, ears: the art's lag) is left to it, so it isn't held back twice.
  // Each one's temperament (smStage, js/moves.js): the heavy have to catch their momentum, the quick are decisive,
  // the flyers move through the air first. The rest move as Ash does.
  const TEMPER = {
    heavy: ['diver', 'sleeper', 'swordplanter', 'chainwarden', 'glutton', 'ogre', 'bearerGC', 'beetle', 'ram', 'quarryox', 'smith', 'hmail', 'doorman', 'coaltoad', 'hoard', 'shellbeast', 'brazier', 'pilgrim', 'miller', 'tusker', 'stilt2'],
    quick: ['onefell', 'twostayed', 'quiet', 'coldblades', 'titheman', 'surveyor', 'cinderpicker', 'glowmaw', 'sweeper', 'ropedman', 'jackal', 'fogfang', 'stormdancer', 'bwquick', 'stranger', 'rivalGC', 'lancer', 'stalker', 'kegrunner', 'ashmother', 'amcopy', 'drake'],
    air: ['roothanger', 'skiffman', 'lamptail', 'duskwing', 'duskwingGC', 'hunter', 'nestMother', 'moth', 'whelp'],
  };
  const temperOf = n => Object.keys(TEMPER).find(k => TEMPER[k].includes(n)) || 'ash';
  const stage = (names, G) => {
    for (const n of names) {
      const A = ART[n]; if (!A || !A.poses) continue;
      const lag = (A.poses._sm && A.poses._sm.lag) || {}, base = A.poses.idle || A.poses.home || {}, g = {};
      for (const k in G) g[k] = G[k].filter(c => c in base && !lag[c]);
      smStage(A, g, temperOf(n));
    }
  };
  // The people: the same body as the party's (feet, hips, shoulders, arms, what they hold). Their jumps (air) keep
  // their own arcs.
  stage(['ashwalker', 'rodbearer', 'gleaner', 'stormdancer', 'bwtall', 'bwquick', 'stranger', 'rivalGC', 'sackhead', 'quarryox',
    'miller', 'netter', 'kegrunner', 'lamplighter', 'brazier', 'pilgrim', 'tamer', 'ashpainter', 'thknight', 'lancer', 'smith', 'ogre'], {
    feet: ['ff', 'fb', 'ffy', 'fby'], hips: ['drop', 'hx'], chest: ['lean', 'tip'],
    arms: ['rEx', 'rEy', 'rHx', 'rHy', 'lEx', 'lEy', 'lHx', 'lHy'], point: ['wa', 'wb', 'ca'] });
  // The tusker: it gathers in its hindquarters, the forefeet take the weight, and the head with the tusks comes last.
  stage(['tusker'], { feet: ['paw', 'kick'], hips: ['rear', 'crouch', 'bx'], chest: ['lean', 'yaw', 'hyaw'], point: ['head'] });
  // The flyers: the body climbs or drops first, the wings fold and open after it, the talons or the swipe last.
  stage(['duskwing', 'duskwingGC', 'hunter'], { hips: ['hov', 'bx'], chest: ['lean', 'neck', 'yaw', 'hyaw'], arms: ['wing', 'fold', 'spread'], point: ['talon', 'swipe'] });
  // The Shell Beast: its claws set, its body braces, the head and the neck come through after (the tail is on its spring).
  stage(['shellbeast'], { feet: ['claw', 'fdx'], hips: ['crouch', 'rear', 'bx', 'hop'], chest: ['lean', 'yaw', 'roll', 'over'], arms: ['neck', 'limb', 'k0', 'k1', 'k2', 'k3'], point: ['head'] });

  // The four-legged: the hooves or paws set, the body drops or drives over them, the back follows, the neck after, and
  // the head (antlers, horns, jaws) arrives last.
  stage(['stag'], { feet: ['fx', 'hx', 'paw', 'pawF', 'fold'], hips: ['bx', 'crouch', 'sit'], chest: ['lean', 'yaw'], arms: ['neck', 'kick'], point: ['head'] });
  stage(['fogfang'], { feet: ['fx', 'hx', 'paw'], hips: ['bx', 'crouch', 'sit'], chest: ['lean', 'yaw'], arms: ['neck'], point: ['head'] });
  stage(['jackal'], { hips: ['bx', 'crouch', 'tuck'], chest: ['lean', 'yaw'], arms: ['neck'], point: ['head'] });
  stage(['ram'], { feet: ['paw', 'rearF'], hips: ['bx', 'crouch'], chest: ['lean', 'yaw'], arms: ['neck'], point: ['head', 'chg'] });
  stage(['whelp'], { hips: ['bx', 'crouch', 'rear'], chest: ['lean', 'yaw'], arms: ['neck', 'wing', 'fold', 'spread'], point: ['head', 'clawN', 'clawF'] });
  stage(['drake', 'ashmother', 'amcopy'], { feet: ['fn', 'ff', 'hn', 'hf', 'fnL', 'ffL', 'hnL', 'hfL'], hips: ['bx', 'crouch'], chest: ['lean', 'yaw'], arms: ['neck'], point: ['head'] });
  // The Frozen Bearer: his feet, his hips, his back and shoulders, his grip, and the great sword last.
  stage(['bearerGC'], { feet: ['fN', 'fF', 'lN', 'lF'], hips: ['bx', 'crouch'], chest: ['lean', 'tw', 'yaw', 'hyaw', 'head'], arms: ['gx', 'gy'], point: ['gd', 'sw'] });
  stage(['shellback'], { feet: ['nfx', 'nfy', 'ffx', 'ffy'], hips: ['bx', 'crouch', 'rear'], chest: ['lean', 'yaw'] });
  stage(['rockjaw'], { hips: ['bx', 'crouch', 'rear'], chest: ['lean', 'yaw'], point: ['nfx', 'nfy', 'ffx', 'ffy'] });
  stage(['beetle'], { hips: ['fwd', 'lift'], chest: ['pitch'], point: ['horn', 'mand'] });
  stage(['glowmaw'], { feet: ['h1x', 'h2x', 'f1x', 'f2x'], hips: ['bx', 'cr'], chest: ['pit'], arms: ['na', 'nl'], point: ['hd'] });
  // (plan 54) the climb's six
  stage(['chainwarden', 'beadcounter', 'sweeper', 'ropedman'], { feet: ['ff', 'fb', 'ffy', 'fby'], hips: ['drop', 'hx'], chest: ['lean', 'tip'], arms: ['rHx', 'rHy', 'lHx', 'lHy'], point: ['wa', 'wb', 'la'] });
  stage(['lamptail'], { hips: ['hov', 'bx'], chest: ['pit'], arms: ['wa', 'wl'], point: ['hd'] });
  stage(['glutton'], { feet: ['f1x', 'f2x', 'h1x', 'h2x'], hips: ['bx', 'sq', 'up'], chest: ['pit'], arms: ['na', 'nl'], point: ['hd'] });
  stage(['coaltoad'], { hips: ['bx', 'sq'], chest: ['pit'], arms: ['fx', 'fy', 'gx', 'gy'], point: ['hd'] });
  // The flyers that hang: the body moves first, the wings answer it, and what strikes comes last.
  stage(['nestMother'], { feet: ['paw', 'pawF'], hips: ['hov', 'bx', 'crouch'], chest: ['lean', 'yaw'], arms: ['wing', 'fold'], point: ['kick'] });
  stage(['moth'], { hips: ['hov', 'bx'], chest: ['lean', 'sweep'], arms: ['wing', 'fold'], point: ['legs'] });
  // Long legs and stilts: the feet, the hips over them, the back, the hands, the tool.
  stage(['stalker'], { feet: ['stepN', 'footUp'], hips: ['bx', 'crouch'], chest: ['lean'], arms: ['wo', 'wu'], point: ['neck', 'neckA', 'dip', 'head'] });
  stage(['stilt2'], { feet: ['Ax', 'Ay', 'Bx', 'By'], hips: ['hip', 'bx'], chest: ['tor', 'tip'], arms: ['rHx', 'rHy', 'lHx', 'lHy'], point: ['wa'] });
  stage(['strider'], { feet: ['Ax', 'Ay', 'Bx', 'By', 'Cx', 'Cy', 'Dx', 'Dy'], hips: ['bx', 'by'], chest: ['bp'], arms: ['pa', 'nl'] });
  stage(['hmail', 'doorman'], { feet: ['Ax', 'Ay', 'Ar', 'Bx', 'By', 'Br'], hips: ['bx', 'by'], chest: ['tor'], arms: ['rHx', 'rHy', 'lHx', 'lHy'], point: ['wa'] });
  stage(['hushowl'], { feet: ['ax', 'ay', 'bx', 'by'], hips: ['drop', 'px'], chest: ['lean', 'turn'], arms: ['open', 'clap'] });
  stage(['hoard'], { hips: ['bx', 'by'], chest: ['tl'], arms: ['fx', 'fy'] });
  // The two sawyers, each on the party's body (b_ and t_)
  const two = pre => ['ff', 'fb', 'ffy', 'fby'].map(c => pre + c);
  stage(['sawyers'], { feet: [...two('b_'), ...two('t_')], hips: ['b_drop', 't_drop'], chest: ['b_lean', 'b_tip', 't_lean', 't_tip'],
    arms: ['b_rx', 'b_ry', 'b_lx', 'b_ly', 't_rx', 't_ry', 't_lx', 't_ly'] });
  // Left as they are, because their motion isn't a body's: the Crawler (a chain poured along a track), the Thing on
  // the Roof (a pendulum: its blows already come at the bottom of the swing), the Cairn (stones on their own roads),
  // the Cloud Eel and the Black Sun (long bodies drawn along a line), the Storm Kite (a wave through its fins), the
  // Swarm (a flock), the Quickscale (its dead stops are the point of it), and the training posts.
})();
