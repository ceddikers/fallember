'use strict';
// (plan 61) the secret bosses' share of the rework: see js/stage/foes.js. This file: the Ink Master, Sable, Six-Shot and
// the Shrouded Man. Each boss's staging, its redrawn poses and its retimed keys are in its own block below, all under
// the one switch (?kit=old shows them as they were). What their own files do with it (a run that plants, a trail that
// follows the real swing) is marked "(plan 61)" in js/foes/inkmaster-fx.js, sable.js and the others.
if (typeof ANIM59 !== 'undefined' && ANIM59) (() => {
  // ---------------------------------------------------------------- shared
  // A body drawn on poseAt's blend (no smoothing): each part on its own clock, as smStage gives it, and two things more.
  // The feet are kept in place while the hips (hx) travel over them: a foot is eased where it stands on the stage, not
  // where it is under the hips, so a planted foot stays put when the weight moves. And a foot that has somewhere to go
  // (more than 3 px) is picked up on the way, so it steps instead of sliding.
  // How far the hips are carried toward the enemy. View.hipsOf moves the body by hx the way the pose faces, and an
  // enemy's art is drawn mirrored with fl 1 when it faces the party, so for these bosses the channel holds it the other
  // way round: hx -5 is 5 px toward the party.
  const hipsFwd = p => (p.hx || 0) * (p.fl > 0.5 ? -1 : 1);
  // temper: the body's temperament (SM_TEMPER in js/moves.js: 'heavy', 'quick', 'air', or Ash's own)
  function stageBody(A, groups, temper = 'ash', o = {}) {
    smStage(A, groups, temper);
    const P = A.poses, map = {}, TM = SM_TEMPER[temper] || SM_TEMPER.ash, lift = o.lift == null ? 3 : o.lift;
    for (const g in groups) for (const c of groups[g]) map[c] = g;
    const ez = { in: u => u * u, out: u => 1 - (1 - u) * (1 - u), lin: u => u };
    Object.defineProperty(P, '_blend', { configurable: true, writable: true, value: (from, to, u, k) => {
      const e = ez[k.ease] || smooth, part = g => { const f = k.ease === 'in' ? TM.stroke[g] : k.ease === 'lin' ? null : TM.flow[g]; return f ? (k.ease === 'out' ? e(f(u)) : f(u)) : e(u); };
      const out = {}, W = {};
      for (const c in from) {
        const g = map[c], x = g ? (W[g] == null ? (W[g] = part(g)) : W[g]) : e(u), a = from[c], b = to[c];
        out[c] = b === undefined ? a : c === 'turn' || c === 'pa' ? a + (((b - a) % 360 + 540) % 360 - 180) * x : a + (b - a) * x;
      }
      const fh = o.hips === false ? 0 : hipsFwd(from), th = o.hips === false ? 0 : hipsFwd(to), xf = W.feet == null ? e(u) : W.feet;
      if ((fh || th) && (from.fl > 0.5) === (to.fl > 0.5)) { const h = hipsFwd(out); out.ff = lerp(from.ff + fh, to.ff + th, xf) - h; out.fb = lerp(from.fb + fh, to.fb + th, xf) - h; }
      if (lift && !from.air && !to.air && !from.bk && !to.bk && (from.adv || 0) === (to.adv || 0) && !(from.rn > 0.02) && !(to.rn > 0.02)) {
        const df = Math.abs(to.ff + th - from.ff - fh), db = Math.abs(to.fb + th - from.fb - fh), d = Math.max(df, db);
        if (d > 3) out[df > db ? 'ffy' : 'fby'] += Math.sin(Math.PI * clamp(xf, 0, 1)) * Math.min(lift, 0.35 * d);
      }
      return out;
    } });
    A.planted = true;          // (no knock back on a landed blow, no slide after a clean one: the pose holds the weight)
    return A;
  }
  // A stroke squeezed into a frame or two: its 'in' key given room (target seconds) out of the hold before it, keeping
  // at least `hold` of that hold, and the key's landing where it was. A key of 0.02 or less is a cut on purpose (a skip, a
  // turn), and stays. Each list of keys once, however many blows share it.
  const RETIMED = new WeakSet();
  function retime(L, prevT = null, o = {}) {
    if (!L || RETIMED.has(L)) return L;
    RETIMED.add(L);
    const T = o.target || 0.12, H = o.hold == null ? 0.04 : o.hold, under = o.under || 0.1;
    for (let j = 0; j < L.length; j++) {
      const k = L[j]; if (k[3] !== 'in' || k[2] <= 0.021 || k[2] >= under || (o.skip && o.skip.includes(k[1]))) continue;
      const before = j ? L[j - 1][0] : prevT; if (before == null) continue;
      const room = k[0] - before - H; if (room > k[2] + 0.005) k[2] = +Math.min(T, room).toFixed(3);
    }
    return L;
  }
  // every list of a move: its lead, then each blow's keys (the first of a blow's keys measured from the key before it on
  // the move's own clock), and its tail
  function retimeMove(id, o = {}) {
    const m = MOVES[id]; if (!m) return;
    retime(m.lead, null, o);
    const lead = (m.lead || []).map(k => k[0]);
    for (const b of m.blows || []) {
      if (!b.keys || !b.keys.length || typeof b.at !== 'number') continue;
      const t0 = b.at + b.keys[0][0], before = lead.filter(x => x < t0 - 1e-6).concat((m.blows || []).filter(q => q !== b && typeof q.at === 'number' && q.keys).flatMap(q => q.keys.map(k => q.at + k[0])).filter(x => x < t0 - 1e-6));
      retime(b.keys, before.length ? Math.max(...before) - b.at : null, o);
    }
    if (m.tail && m.tail.length) retime(m.tail, null, o);
  }
  // Hips carried a share w of the way from the back foot to the front one (castWeigh's idea, js/cast.js), but never past
  // where both feet still reach the floor: castWeigh drags a foot along when the hips go too far, and that is a foot
  // sliding on the stage. Here the hips stop short instead. A foot lifted in the pose (ffy, fby) is free to hang.
  function weigh(P, C, w, names, rig = p => castRig(C, p)) {
    for (const n of names) {
      const p = P[n]; if (!p || p.air) continue;
      const sg = p.fl > 0.5 ? -1 : 1, h0 = hipsFwd(p), fW = p.ff + h0, bW = p.fb + h0, want = bW + w * (fW - bW);
      const at = h => Object.assign({}, p, { hx: sg * h, ff: fW - h, fb: bW - h });
      const ok = h => { const G = rig(at(h)); return (p.ffy > 0 || G.front.F.y > -2.35) && (p.fby > 0 || G.back.F.y > -2.35); };
      let h = want;
      for (let i = 0; i < 24 && !ok(h); i++) h = lerp(want, h0, (i + 1) / 24);
      Object.assign(p, at(+h.toFixed(2)));
    }
  }

  // ---------------------------------------------------------------- the Ink Master
  // A grounded painter with a brush longer than she is. Her weight: the run is hers (its feet by the ground covered,
  // js/foes/inkmaster-fx.js); from the plant on, the front foot stays where it lands and the hips travel over it.
  {
    const P = IK_POSES, add = (n, o) => { P[n] = Object.assign({}, P[n], o); };
    // Broad Stroke. Before: the front foot was out past her reach (ff 14 under hips that never moved), so it floated up
    // to 3 px off the floor as the brush came up, and the back foot slid in. Now the stance is one she can stand in, the
    // feet stay on their marks from the plant to the end of the swing, and the hips carry it: back over the rear foot in
    // the coil, through as the brush comes along the floor, over the front knee as it comes up through them, the back heel
    // off the floor as she rises after it, and down again onto both feet at the top.
    add('bsPlant', { ff: 13, fb: -10, drop: 7, lean: -1 });
    add('bsCoil', { ff: 13, fb: -10, drop: 8, lean: -5, tip: -4 });
    add('bsLow', { ff: 13, fb: -10, drop: 7, lean: 3 });
    add('bsHit', { ff: 13, fb: -10, fby: 1.5, drop: 6, lean: 7, tip: 4 });
    add('bsUp', { ff: 13, fb: -9, fby: 3, drop: 3, lean: 3, tip: -6 });
    add('bsTop', { ff: 13, fb: -8, fby: 1.5, drop: 2, lean: -3, tip: -14 });
    add('bsTop2', { ff: 13, fb: -8, drop: 3, lean: -3, tip: -10 });
    weigh(P, IK, 0.42, ['bsPlant'], ikRig); weigh(P, IK, 0.22, ['bsCoil'], ikRig); weigh(P, IK, 0.5, ['bsLow'], ikRig);
    weigh(P, IK, 0.74, ['bsHit'], ikRig); weigh(P, IK, 0.8, ['bsUp'], ikRig); weigh(P, IK, 0.68, ['bsTop'], ikRig); weigh(P, IK, 0.58, ['bsTop2'], ikRig);
    // The Seal (and its red copy): the stamp pushed out from the hips, not the arm alone
    weigh(P, IK, 0.3, ['sgWind', 'sgPull'], ikRig); weigh(P, IK, 0.7, ['sgStamp', 'sgStampF'], ikRig);
    // Second Coat: the slap thrown from the back foot through to the front
    weigh(P, IK, 0.28, ['ctBack'], ikRig); weigh(P, IK, 0.72, ['ctSlap'], ikRig); weigh(P, IK, 0.66, ['ctSlapF'], ikRig);
    // Ink Rain: the snap down from over the back foot onto the front one
    weigh(P, IK, 0.25, ['rnBack'], ikRig); weigh(P, IK, 0.72, ['rnSnap', 'rnSnapF'], ikRig);
    // the tiger and the carp painted: the reach comes from the hips too
    weigh(P, IK, 0.3, ['tgBack'], ikRig); weigh(P, IK, 0.7, ['tgGo', 'tgGoF'], ikRig); weigh(P, IK, 0.62, ['cpStir', 'crLow'], ikRig);
    // (the red copies, made from these when the scroll was written: made again from the new ones)
    for (const [n, o] of [['sgWind', {}], ['sgStamp', {}], ['sgStampF', {}], ['sgPull', {}]]) P[n + 'R'] = Object.assign({}, P[n], { adv: 0, vm: 1, gone: 1, wa: P[n].wa + 720 }, o);
    // heavy: not her body but the brush. It is taller than she is and full of ink, so her body goes first and the brush
    // comes through late and lands hard
    stageBody(ART.inkmaster, { feet: ['ff', 'fb', 'ffy', 'fby'], hips: ['drop', 'hx', 'sx'], chest: ['lean', 'tip'], arms: ['rEx', 'rEy', 'rHx', 'rHy', 'lEx', 'lEy', 'lHx', 'lHy', 'gf', 'tk'], point: ['wa'] }, 'heavy');
    // the Seal's stamp, every time a stroke goes off: 0.06 s from the pull to the push (two drawings) given 0.1 out of
    // the pull's hold
    for (const id of ['ikSign', 'ikScroll']) retimeMove(id);
    retime(MOVES.ikScroll.sealKeys, null);
  }
  // ---------------------------------------------------------------- Sable
  // Quick: a fencer whose parts arrive close together and whose point barely waits. Her skips (a 0.02 s key: at home,
  // then at them, nothing between) are hers and stay cuts. What changed is the cut itself: before, nearly every one went
  // from the wind-up to the hit in 0.045 s, one drawing at 30 a second, and the front foot was out past her reach (2 to
  // 3 px off the floor at contact).
  {
    const P = SA_POSES, add = (n, o) => { P[n] = Object.assign({}, P[n], o); };
    // the near blade's falling cut. Between the wind-up and the cut a load (n1L): the front foot goes out and is put
    // down, the hips sink back over the rear foot, the blade is cocked a little further; the cut then drives the hips
    // through over the front knee. The far blade's rising cut the same (f1L), its hand dropped lower behind the hip.
    P.n1L = Object.assign({}, P.n1G, { ff: 13, fb: -10, drop: 5, lean: -4, tip: -6, rEx: -6, rEy: -26, rHx: -4, rHy: -32, wa: -142 });
    add('n1', { ff: 13, fb: -10 }); add('n1F', Object.assign({}, P.n1, { rHx: 9, rHy: -11, wa: 70, lean: 7, fb: -9, fby: 1.5 }));
    P.f1L = Object.assign({}, P.f1G, { ff: 12, fb: -10, drop: 7, lean: 0, tip: 4, lEx: -7, lEy: -12, lHx: -13, lHy: -7, wb: 150 });
    add('f1', { ff: 12, drop: 5 }); add('f1F', Object.assign({}, P.f1, { lHx: 8, lHy: -31, wb: -86, lean: 1, fb: -9, fby: 1.5 }));
    weigh(P, SA, 0.42, ['n1G', 'f1G']); weigh(P, SA, 0.22, ['n1L', 'f1L']);
    weigh(P, SA, 0.74, ['n1', 'f1']); weigh(P, SA, 0.6, ['n1F', 'f1F']);          // (no further than the cut: after the hold the next wind-up comes on fast, and a long follow-through made it a lurch back)
    // her other blows from the hips the same way: palm, stab, throw, the cut of the air, the press down
    add('palm', { ff: 12 }); add('throw', { ff: 13 }); add('throwF', { ff: 13 });          // (the front foot was out past her reach)
    weigh(P, SA, 0.25, ['palmG', 'stabG', 'throwG', 'pressUp', 'pointUp']);
    weigh(P, SA, 0.74, ['palm', 'stab', 'throw', 'throwF', 'thr', 'pressDown', 'pointDown']);
    weigh(P, SA, 0.45, ['reach']); weigh(P, SA, 0.3, ['reach2']);
    stageBody(ART.sableGC, { feet: ['ff', 'fb', 'ffy', 'fby'], hips: ['drop', 'hx'], chest: ['lean', 'tip'], arms: ['rEx', 'rEy', 'rHx', 'rHy', 'lEx', 'lEy', 'lHx', 'lHy'], point: ['wa', 'wb'] }, 'quick');
    // the trail behind a blade samples the same swing the sprite makes (js/foes/sable.js draws o.smear.sample when there is one)
    ART.sableGC.stroke = (from, to, u) => SA_POSES._blend(from, to, u, { ease: 'in' });
    // Twin Fang (both orders), Second Hand's first cut and Delayed Hour's tap: the load put in, the cut 0.1-0.12 s long.
    // The wind-up is reached when it always was and the hit lands when it always did
    const LOAD = { n1G: 'n1L', f1G: 'f1L' }, loaded = new WeakSet();
    const load = L => {
      if (!L || loaded.has(L) || L.length < 2 || !LOAD[L[0][1]] || L[1][0] !== 0 || L[1][3] !== 'in' || L[0][0] > -0.17) return; loaded.add(L);
      const g = L[0][0], S = g <= -0.24 ? 0.12 : 0.1;
      L.splice(1, 0, [-S, LOAD[L[0][1]], +Math.min(0.1, -S - g - 0.02).toFixed(3)]); L[2][2] = S;
    };
    for (const id of ['saFang', 'saFang2', 'saRewind', 'saDelay']) for (const b of MOVES[id].blows) load(b.keys);
    // every other cut, palm, throw and press of hers given room the same way (0.1-0.12 s, out of the hold before it)
    for (const id of Object.keys(MOVES)) if (MOVES[id].who === 'sable') retimeMove(id);
    { const k = MOVES.saSeam.lead.find(q => q[1] === 'f1' && q[2] <= 0.02); if (k) k[2] = 0.1; }          // (World's Seam's opening cut: 0.02 s)
    // the hand that calls the orbs, the hours and the pendulum on each hit: it used to swap poses in one frame (0.02 s);
    // now it is thrown into each, arriving on the hit
    const flick = (B, n) => { for (const b of B) if (b.keys && b.keys.length === 1 && b.keys[0][0] === 0 && b.keys[0][2] <= 0.021) b.keys = [[0, b.keys[0][1], n, 'in']]; };
    flick(MOVES.saDial.blows, 0.1); flick(MOVES.saPend.blows, 0.14); flick(MOVES.saWell.blows, 0.1);
  }
  // ---------------------------------------------------------------- Six-Shot
  // Quick: a gunman's draw is over before you see it start. His timing is his act (the planned calls, the beat before a
  // joke, the cue that lies), so no key of his moves is moved; his body is drawn 60 a second and its parts arrive in
  // order on the same keys. Fan the Hammer's rakes (0.025 s, seven in half a second) are the fan itself and stay.
  // His hx is the hat on his head, not his hips, so the feet are not carried by it (hips: false).
  {
    const P = SIX_POSES;
    P.ctCut = Object.assign({}, P.ctCut, { ff: 12 });          // (Coat Tail's cut: the front foot was out past his reach, 0.5 px above his stance)
    stageBody(ART.sixshot, { feet: ['ff', 'fb', 'ffy', 'fby'], hips: ['drop', 'jy'], chest: ['lean', 'tip'], arms: ['rEx', 'rEy', 'rHx', 'rHy', 'lEx', 'lEy', 'lHx', 'lHy'], point: ['wa', 'wb', 'sba'] }, 'quick', { hips: false });
  }

  // ---------------------------------------------------------------- the Shrouded Man
  // Air: a tall man in a cloak who hovers once his wings are out. Hips lead, the arms, the wings and the long sword answer
  // later, on top of his own smoothing (the cloak's lag, the head held). He was drawn 60 a second already and his cuts
  // were already 0.15 s strokes; Passes By's quick clicks are the sword's pieces shutting, and stay.
  smStage(ART.shroud, { feet: ['ff', 'fb', 'ffy', 'fby'], hips: ['drop', 'jy', 'hx'], chest: ['lean', 'tip'], arms: ['rEx', 'rEy', 'rHx', 'rHy', 'lEx', 'lEy', 'lHx', 'lHy', 'wg', 'wc', 'wf'], point: ['wa', 'wb'] }, 'air');
})();
