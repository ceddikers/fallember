'use strict';
// (plan 62, step 8: docs/plan/62-the-wait-and-the-finish.md) five secret bosses: Sable, the Ink Master, Six-Shot, the Dealer and the Collector, put through the seven checks
// with the tools in js/anim62-foes.js (F62) and js/anim62-foes-c.js (F62c). Behind ANIM62; ?kit=61 shows plan 61.
// Hits, windows, counts, damage, targets and the moves' plans never change: only poses, and when keys that are not hits set off.
// Write-up: docs/anim-pass/plan62-boss-b.md. The meter's leading points: tools/lead62-boss-b.js.
if (typeof ANIM62 !== 'undefined' && ANIM62) (() => {
  if (typeof F62c === 'undefined') return;
  const { pose, edit, key, add } = F62, { rel, carry, bottom, look, flat, own, ANG } = F62c;
  const ARMS = ['rEx', 'rEy', 'rHx', 'rHy', 'lEx', 'lEy', 'lHx', 'lHy'];
  const turn = d => ((d % 360) + 540) % 360 - 180;
  Object.assign(ANG, { sableGC: ['wa', 'wb'], inkmaster: ['wa'], sixshot: ['wa'], collector: ['wa'] });

  // ---- wake: a pose held still between two keys before a hit (the same pose twice, min s or more apart) becomes a slow
  // coil over the whole hold: the second key is the pose drawn on back away from the hit's pose by k, and dh lower (drop).
  // (F62c.coil does this only when the second key arrives in no time; here the hold can be any length)
  function wake(id, art, k = 0.25, dh = 1.5, min = 0.2, only, ease) {
    const m = own(id); if (!m) return;
    const P = ART[art].poses, L = flat(m), angs = ANG[art] || [];
    for (let i = 1; i < L.length; i++) {
      const e = L[i], p = L[i - 1];
      if (e.hit || e.tail || e.k[1] !== p.k[1] || e.abs - p.abs < min) continue;
      if (only && !only.some(t => Math.abs(t - e.abs) < 2e-3)) continue;
      const h = L.slice(i + 1).find(q => q.hit); if (!h || h.abs - e.abs > 1.6) continue;
      const A = P[e.k[1]], H = P[h.k[1]]; if (!A || !H) continue;
      const name = e.k[1] + '62w_' + id + '_' + i, d = {};
      for (const c of [...ARMS, ...angs]) if (typeof A[c] === 'number' && typeof H[c] === 'number') d[c] = (angs.includes(c) ? turn(A[c] - H[c]) : A[c] - H[c]) * k;
      if (typeof A.drop === 'number') d.drop = dh;
      if (!P[name]) pose(art, name, e.k[1], d);
      e.k[1] = name; e.k[2] = +(e.abs - p.abs).toFixed(4); e.k.length = 3; if (ease) e.k[3] = ease;
    }
  }
  // ---- glide2: F62c.glide, but a strike (an 'in' key) and a snap or blink (0.06 s or less) keep their own time: only a key
  // that eases into a pose and waited after the one before it arrived now sets off as that one arrives
  function glide2(id, min = 0.15) {
    const m = own(id); if (!m) return;
    const L = flat(m), hits = L.filter(e => e.hit).map(e => e.abs);
    for (let i = 1; i < L.length; i++) {
      const e = L[i], p = L[i - 1];
      if (e.hit || e.tail || e.k[3] === 'in' || (e.k[2] || 0) <= 0.06) continue;
      if (!hits.some(h => h > e.abs && h - e.abs < 1.2)) continue;
      const s = Math.max(e.abs - (e.k[2] || 0), p.abs);
      if (s - p.abs >= min) e.k[2] = +(e.abs - p.abs).toFixed(4);
    }
  }
  // the usual pass for one move: holds turned to coils, waits that start late started early, the strike carried on past the
  // hits named, a release of r with no gap, and a low point after the last hit
  function pass(id, art, o = {}) {
    if (!MOVES[id]) return;
    if (o.wake !== false) wake(id, art, o.k || 0.25, o.dh == null ? 1.5 : o.dh, o.wmin || 0.2, o.wakeOnly, o.wease);
    if (o.glide !== false) glide2(id, 0.15);
    for (const t of o.carry || []) carry(id, art, t, o.ck || 0.35, o.cdt || 0.12);
    if (o.rel !== false) rel(id, o.r || 0.12, o.relOnly);
    if (o.bottom !== false && MOVES[id].tail && MOVES[id].tail.length) bottom(id, art, o.low || 3, o.which, o.sink);
  }

  // ---- carryTo: after the hit at `at`, the strike goes on into the pose `name` by dt after it (out of the hit fast, easing
  // off). The key after the hit in that blow becomes it if it holds the hit's pose or comes within dt; else a key is put in.
  function carryTo(id, at, name, dt = 0.12) {
    const m = own(id); if (!m) return;
    const b = m.blows.find(q => Math.abs(q.at - at) < 2e-3 && q.keys); if (!b) return F62.warn(id, 'blow', at);
    const hk = b.keys.find(k => Math.abs(k[0]) < 1e-9); if (!hk) return F62.warn(id, 'hit key', at);
    const nx = b.keys.find(q => q[0] > 1e-9);
    if (nx && (nx[1] === hk[1] || nx[0] <= dt + 0.06)) { nx[1] = name; nx[2] = nx[0]; nx[3] = 'out'; return; }
    const L = flat(m), i = L.findIndex(e => e.k === hk), N = L[i + 1];
    if (N && N.abs < at + dt + 0.04) dt = Math.max(0.06, N.abs - at - 0.04);
    add(b.keys, dt, name, dt, 'out');
  }
  // ---- swapIn: in one move (or one part of it: 'lead', 'tail' or a blow's time), every key of pose `from` plays `to`
  function swapIn(id, from, to, part) {
    const m = own(id); if (!m) return;
    const sw = K => { for (const k of K) if (k[1] === from) k[1] = to; };
    if (part == null || part === 'lead') sw(m.lead || []);
    for (const b of m.blows) if (part == null || (typeof part === 'number' && Math.abs(b.at - part) < 2e-3)) sw(b.keys || []);
    if (part == null || part === 'tail') sw(m.tail || []);
  }
  // ---- the blows that a move's body strikes (a key lands on them), with their pose
  const hitsOf = id => MOVES[id].blows.filter(b => (b.keys || []).some(k => Math.abs(k[0]) < 1e-9)).map(b => [b.at, b.keys.find(k => Math.abs(k[0]) < 1e-9)[1]]);

  // ================================================================ Sable (she/her; quick, a time and void fighter)
  // Her near blade leads (tools/lead62-boss-b.js). Her blades never go into the floor: a point that would is lifted (saAng in
  // js/foes/sable.js), and when the near blade's angle passed straight down with her hand low, the point flipped from in front
  // of her to behind her in one frame. Poses here keep each move's blade angles running the way that goes over the top or
  // stays on one side (an angle of -200 draws as 160, but the in-between goes up and back instead of through the floor).
  if (ART.sableGC && MOVES.saFang) {
    const S = 'sableGC', sp = (n, from, d, set) => pose(S, n, from, d, set);
    // ---- the wait before her skip in: she gathers low with the points drawn in, instead of standing in 'ready' for 0.3 s
    sp('ready62w', 'ready', { drop: 2, lean: -1, tip: 2, rHx: -2, rHy: 1, lHx: -2 }, { wa: 48, wb: 160 });
    for (const id of ['saFang', 'saFang2', 'saRewind', 'saDelay']) edit(id, 'lead', K => add(K, 0.6, 'ready62w', 0.3));
    // ---- the near blade's falling cut carried on: the hand goes on forward and she sinks (n1F turned the blade down into
    // the floor, where it was lifted back to where it was: the point stopped dead on the hit)
    sp('n1C62', 'n1', { rHx: 5, rHy: 1, lean: 1, drop: 1.5, ff: 1 }, { wa: 44 });
    sp('passCutC62', 'passCut', { rHx: 5, rHy: 1, lean: 1, drop: 1.5 }, { wa: 44 });
    // ---- the far blade's rising backhand: the near blade (behind her) now goes up and back, not forward through the floor
    sp('f1w62', 'f1', {}, { wa: -200 }); sp('f1Fw62', 'f1F', {}, { wa: -200 });
    sp('f1C62', 'f1F', { rHx: -2, rHy: -2, lean: -1, drop: 1, lHx: -1, lHy: -2 }, { wa: -188, wb: -96 });
    // ---- her calls (one hand out, the near blade behind her): two versions, the blade up behind (B, after a cross) or low in
    // front (F, after a cut forward), so it never swings through the floor between; each has a carry: the far hand goes on
    // out and the near blade swings on with her shoulders
    // (her near hand is raised a little in these, so the blade has room behind her above the floor: lower and it was lifted
    // off the floor and stopped. -180 points straight back; up from there is toward -160, down toward -200)
    sp('reachB62', 'reach', { rHy: -5 }, { wa: -196 }); sp('reach2B62', 'reach2', { rHy: -5 }, { wa: -204 });
    sp('reachBC62', 'reachB62', { lHx: 3, lHy: -2, lean: 1, rHx: -1 }, { wa: -182 });
    sp('reach2BC62', 'reach2B62', { lHx: -3, lHy: 2, lean: -1, drop: 1, rHx: 1 }, { wa: -213 });
    sp('reachF62', 'reach', { rHx: 15, rHy: -2 }, { wa: 28 }); sp('reach2F62', 'reach2', { rHx: 15, rHy: -2 }, { wa: 28 });
    sp('reachFC62', 'reachF62', { lHx: 3, lHy: -2, lean: 1, rHx: 3, rHy: -2 }, { wa: 8 });
    sp('reach2FC62', 'reach2F62', { lHx: -3, lHy: 2, lean: -1, drop: 1, rHx: -5 }, { wa: 50 });
    // (and the same call drawn in before it goes out: the far hand back across her, for the long waits between calls)
    sp('reachBW62', 'reachB62', { lHx: -7, lHy: 3, lean: -2, drop: 2 }, { wa: -210 }); sp('reach2BW62', 'reach2B62', { lHx: 6, lHy: -3, lean: 2, drop: -1 }, { wa: -184 });
    sp('reachFW62', 'reachF62', { lHx: -7, lHy: 3, lean: -2, drop: 1, rHx: -3 }, { wa: 46 }); sp('reach2FW62', 'reach2F62', { lHx: 6, lHy: -3, lean: 2, rHx: 3 }, { wa: 12 });
    const WM = { reachB62: 'reachBW62', reach2B62: 'reach2BW62', reachF62: 'reachFW62', reach2F62: 'reach2FW62' };
    const RC = { reachB62: 'reachBC62', reach2B62: 'reach2BC62', reachF62: 'reachFC62', reach2F62: 'reach2FC62' };
    // ---- the open palm (Undertow's throw home, Orbit's last, the Well's blasts): the hand goes on, the blade on up behind
    sp('palmC62', 'palm', { lHx: 3, lHy: -1, lean: 1, drop: 1.5, rHx: -2, rHy: -1 }, { wa: 182 });
    // ---- the press down (the weight falls) and back up; the stab and the point down (Inversion); the thrust; the throw
    sp('pressDownC62', 'pressDown', { rHx: 3, rHy: 1, lHx: 2, lHy: 1, drop: 2, lean: 1 }, { wa: 72 });
    sp('pressUpC62', 'pressUp', { rHy: -3, lHy: -3, lean: -1, rHx: -1 }, { wa: -94 });
    sp('stabG62', 'stabG', {}, { wa: 84 });
    sp('stabC62', 'stab', { rHx: 3, rHy: 2, drop: 2, lean: 1 }, { wa: 76 });
    sp('pointDownC62', 'pointDown', { rHy: 2, rHx: -2, drop: 2, lean: 1, lHx: 2, lHy: 1 }, { wa: 104 });
    sp('thrC62', 'thr', { rHx: 3, rHy: 1, lHx: 3, lean: 1, drop: 1 }, { wa: -2 });
    sp('thrHC62', 'thrH', { rHx: 4, rHy: 1, lHx: 3, lean: 1, drop: 1.5 }, { wa: 48 });
    sp('throwC62', 'throw', { rHx: 2, rHy: 3, lean: 1, drop: 1.5 }, { wa: 26 });
    sp('throwFC62', 'throwF', { rHx: -3, rHy: 3, lean: -1, drop: 1.5 }, { wa: 52 });
    sp('fistC62', 'fist', { rHy: -2, rHx: 3, lean: 1 }, { wa: -132 });
    sp('raiseC62', 'raise', { rHy: -2, rHx: -3, lean: -1 }, { wa: -166 });
    sp('snapC62', 'snap', { lHy: -2, lHx: 2, drop: 2, rHx: -3, rHy: 1 }, { wa: 100 });
    const CM = Object.assign({ n1: 'n1C62', passCut: 'passCutC62', f1w62: 'f1C62', palm: 'palmC62', pressDown: 'pressDownC62', pressUp: 'pressUpC62',
      stab: 'stabC62', pointDown: 'pointDownC62', thr: 'thrC62', thrH: 'thrHC62', throw: 'throwC62', throwF: 'throwFC62', fist: 'fistC62', raise: 'raiseC62',
      snap: 'snapC62', passSnap: 'snapC62' }, RC);
    // carry every hit she strikes with a pose of her own (dt: how long the carry takes; a string of hits 0.3 s apart carries
    // until the next release begins)
    const carryAll = (id, dt = 0.12) => { for (const [at, p] of hitsOf(id)) if (CM[p]) carryTo(id, at, CM[p], dt); };
    // a wait of min s or more between two calls: after the carry, she draws the next call in, and it goes out in 0.12 s
    const windAll = (id, min = 0.45) => {
      const H = hitsOf(id);
      for (let i = 1; i < H.length; i++) {
        const [a] = H[i - 1], [b, p] = H[i]; if (b - a < min || !WM[p]) continue;
        const B = MOVES[id].blows.find(q => Math.abs(q.at - a) < 2e-3), B2 = MOVES[id].blows.find(q => Math.abs(q.at - b) < 2e-3);
        if (B2.keys.some(k => k[0] < -1e-9)) continue;          // (the next blow has its own way in)
        const t = +(b - a - 0.12).toFixed(4), last = Math.max(...B.keys.map(k => k[0]));
        if (last < t - 0.05) add(B.keys, t, WM[p], +(t - last).toFixed(4), 'lin');
      }
    };
    // ---- each opening cut its own path: Second Hand's from higher over her head, Delayed Hour's flat from behind her
    // shoulder, Orbit's low and back (they were Twin Fang's falling cut)
    sp('n1G62r', 'n1G', { rHy: -4, rHx: 2, lean: -1 }, { wa: -112 });
    sp('n1G62d', 'n1G', { rHy: 7, rHx: -5, lean: 1 }, { wa: -176 });
    sp('n1G62o', 'n1G', { rHy: 4, rHx: -4, drop: 1 }, { wa: -156 });
    sp('n1L62r', 'n1L', { rHy: -5, rHx: 3, lean: -1 }, { wa: -116 });
    sp('n1L62d', 'n1L', { rHy: 7, rHx: -5, lean: 1 }, { wa: -178 });
    // ---- Pendulum's cross held up, the near blade higher (it was the same as Twelve O'Clock's), and the World's press up from over her head
    sp('crossUpP62', 'crossUp', { rHx: -4, rHy: -3, lean: -1 }, { wa: -108 });
    sp('pressUpW62', 'pressUp', { rHx: -8, rHy: -6, lean: -3 }, { wa: -60 });
    sp('pressDownW62', 'pressDown', { rHx: 3, rHy: 2, lean: 2, drop: 1, lHx: 3 }, { wa: 70 });
    sp('pressDownWC62', 'pressDownW62', { rHx: 3, rHy: 1, lHx: 2, drop: 2, lean: 1 }, { wa: 64 });

    // Twin Fang (both orders), Second Hand, Delayed Hour: the far cut swung the near blade through the floor; now up behind her
    for (const id of ['saFang', 'saFang2', 'saRewind']) { swapIn(id, 'f1', 'f1w62'); swapIn(id, 'f1F', 'f1Fw62'); }
    swapIn('saRewind', 'n1G', 'n1G62r'); swapIn('saRewind', 'n1L', 'n1L62r'); swapIn('saDelay', 'n1G', 'n1G62d', 1.05); swapIn('saDelay', 'n1L', 'n1L62d', 1.05);
    for (const id of ['saFang', 'saFang2', 'saRewind']) { carryAll(id); pass(id, S, { wake: false }); }
    // Delayed Hour: the calls after the cut, the blade low in front (from her cut), each carried on
    swapIn('saDelay', 'reach', 'reachF62'); swapIn('saDelay', 'reach2', 'reach2F62');
    carryAll('saDelay'); windAll('saDelay'); pass('saDelay', S, { wake: false });
    // Undertow: the near blade draws back up behind her while the hand pulls (it held still 0.6 s), then the cut and the palm carry on
    sp('reach2U62', 'reach2', { rHx: -2, rHy: -5, lean: -1, drop: 1 }, { wa: -168 });
    swapIn('saPull', 'reach', 'reachB62', 'lead'); swapIn('saPull', 'reach2', 'reach2U62', 'lead');
    carryAll('saPull'); pass('saPull', S, {});
    // Void Spear: the raise held for 0.7 s is now a slow lift onto her toes; the throw carries on after the spear goes, and
    // she pulls at it with each rake back through them
    carryTo('saSpear', 1.74, 'throwC62', 0.2);
    for (const at of [2.02, 2.26, 2.5]) carryTo('saSpear', at, 'throwFC62', 0.12);
    pass('saSpear', S, {});
    // Inversion: the stab's wind-up kept on the front side (it flipped through the floor as it fell), both carried on
    swapIn('saInvert', 'stabG', 'stabG62'); carryAll('saInvert'); pass('saInvert', S, {});
    // Crushing Weight and The Other Side: a press down on each of them in turn (she held one pose through all five)
    for (const at of [1.9, 2.14, 2.38, 2.62, 2.86]) carryTo('saCrush', at, 'pressDownC62', 0.12);
    pass('saCrush', S, {});
    swapIn('saWorld', 'pressUp', 'pressUpW62', 4.3); swapIn('saWorld', 'pressDown', 'pressDownW62');
    for (const at of [4.3, 4.6, 4.9, 5.2, 5.5]) carryTo('saWorld', at, 'pressDownWC62', 0.12);
    pass('saWorld', S, {});
    // Event Horizon, Twelve O'Clock, Pendulum: the calls with the blade up behind her (from the cross), each carried on
    for (const id of ['saHorizon', 'saDial']) { swapIn(id, 'reach', 'reachB62'); swapIn(id, 'reach2', 'reach2B62'); }
    // Pendulum: the calls are wide sweeps of the far hand, out high and back across low, one a second: each carries on the
    // way it went, then over the wait she draws further that way before she sweeps it back through the next one
    sp('reachP62', 'reachB62', { lHx: 3, lHy: -4, lean: 2 }, { wa: -190 }); sp('reach2P62', 'reach2B62', { lHx: -7, lHy: 4, lean: -3, drop: 1 }, { wa: -206 });
    sp('reachPC62', 'reachP62', { lHx: 2, lHy: -2, lean: 1 }, { wa: -176 }); sp('reach2PC62', 'reach2P62', { lHx: -3, lHy: 2, lean: -1, drop: 1 }, { wa: -214 });
    sp('reachPW62', 'reach2PC62', { lHx: -8, lHy: 6, lean: -4, drop: 3 }, { wa: -234 }); sp('reach2PW62', 'reachPC62', { lHx: 8, lHy: -6, lean: 3, drop: -2 }, { wa: -150 });
    Object.assign(CM, { reachP62: 'reachPC62', reach2P62: 'reach2PC62' }); Object.assign(WM, { reachP62: 'reachPW62', reach2P62: 'reach2PW62' });
    swapIn('saPend', 'reach', 'reachP62'); swapIn('saPend', 'reach2', 'reach2P62');
    swapIn('saPend', 'crossUp', 'crossUpP62', 'lead');
    carryAll('saHorizon', 0.18); pass('saHorizon', S, {});
    carryAll('saDial', 0.12); pass('saDial', S, {});
    carryAll('saPend', 0.2); windAll('saPend'); pass('saPend', S, {});
    // Hour Lock: the dash cut, then the calls with the blade low in front (it went through the floor to get behind her)
    sp('passCallF62', 'passCall', { rHx: 15, rHy: -2 }, { wa: 28 }); sp('passCall2F62', 'passCall2', { rHx: 15, rHy: -2 }, { wa: 28 });
    sp('passCallFC62', 'passCallF62', { lHx: 3, lHy: -2, lean: 1, rHx: 3 }, { wa: 14 });
    sp('passCall2FC62', 'passCall2F62', { lHx: -3, lHy: 2, lean: -1, drop: 1, rHx: -3 }, { wa: 42 });
    Object.assign(CM, { passCallF62: 'passCallFC62', passCall2F62: 'passCall2FC62' });
    swapIn('saLock', 'passCall', 'passCallF62'); swapIn('saLock', 'passCall2', 'passCall2F62');
    // the snaps with the near blade kept on the front side (at 96 it sat just past straight down, so going to or from it
    // flipped the point through the floor); between the snap and the pillar she lifts the hand on and sinks as it rises
    sp('snapUpF62', 'snapUp', { rHx: -2, rHy: -2 }, { wa: 78 }); sp('snapF62', 'snap', { rHx: 1, rHy: 1 }, { wa: 86 }); sp('passSnapUpF62', 'passSnapUp', {}, { wa: 84 }); sp('passSnapF62', 'passSnap', {}, { wa: 84 });
    sp('snapW62', 'snapF62', { lHy: -3, lHx: -1, drop: -1, lean: -1, rHx: -2 }, { wa: 88 }); sp('snapFC62', 'snapF62', { lHy: -1, lHx: 2, drop: 2, rHx: 3, rHy: 1 }, { wa: 78 });
    for (const [a, b] of [['snapUp', 'snapUpF62'], ['snap', 'snapF62'], ['passSnapUp', 'passSnapUpF62'], ['passSnap', 'passSnapF62']]) swapIn('saLock', a, b);
    edit('saLock', 'lead', K => add(key(K, 0.7, 'snapUpF62', 0.9, 0.6, 'lin'), 1.4, 'snapW62', 0.38, 'out'));
    carryTo('saLock', 1.5, 'snapFC62', 0.26); carryTo('saLock', 4.3, 'snapFC62', 0.14);
    carryAll('saLock', 0.13); pass('saLock', S, {});
    // Orbit: its own low wind-up; the cuts and the palm carried on
    swapIn('saOrbit', 'n1G', 'n1G62o', 1.5); swapIn('saOrbit', 'f1', 'f1w62'); swapIn('saOrbit', 'f1F', 'f1Fw62');
    carryAll('saOrbit'); pass('saOrbit', S, {});
    // Gravity Well: after the throw her hand draws slowly back as the well pulls (she stood still 0.6 s), then fist, raise,
    // fist, the palms, each carried on
    sp('throwF62w', 'throwF', { rHx: -8, rHy: -6, lean: -3, drop: -1, lHx: 3 }, { wa: 6 });
    swapIn('saWell', 'throwF', 'throwF62w', 'lead'); edit('saWell', 'lead', K => key(K, 1.7, 'throwF62w', null, 0.4, 'out'));
    carryAll('saWell', 0.1); pass('saWell', S, {});
    // World's Seam: the presses, each carried on; after the last cleave she sinks with it before the stitches; the calls carried on
    sp('pressDownS62', 'pressDown', { drop: 3, lean: 2, rHx: 1, tip: 3 }, { wa: 76 });
    swapIn('saSeam', 'reach', 'reachF62'); swapIn('saSeam', 'reach2', 'reach2F62');
    carryAll('saSeam', 0.12); carryTo('saSeam', 10.4, 'pressDownS62', 0.3); edit('saSeam', 10.4, K => add(K, 1.18, 'reachFW62', 0.88)); windAll('saSeam', 0.5);
    pass('saSeam', S, {});
  }

  // ================================================================ the Ink Master (calm; the brush is long and wet)
  if (ART.inkmaster && MOVES.ikBroad) {
    const I = 'inkmaster', ip = (n, from, d, set) => pose(I, n, from, d, set);
    // Broad Stroke: only a low point after the stroke (the rest passed)
    pass('ikBroad', I, { wake: false, rel: false });
    // The Seal: the brush in her other hand leans back with her as she winds the block up (she held one pose 0.3 s), and
    // after the second stamp it swings on back as she leans into the block
    ip('sgWind62', 'sgWind', { rHx: -2, drop: 1, lean: -1 }, { wa: -100 });
    ip('sgStampC62', 'sgStamp', { lHx: 2, lHy: 1, drop: 1.5, lean: 1, rHx: -2 }, { wa: -112 });
    swapIn('ikSign', 'sgWind', 'sgWind62', 'lead'); carryTo('ikSign', 2.7, 'sgStampC62', 0.12);
    pass('ikSign', I, {});
    // The Long Scroll: on the red horse she crouches lower and draws the brush back the whole way in (she stood on it 1.5 s
    // in one pose), then rears back and swings
    ip('rdRide62w', 'rdRide', { drop: 3, lean: 2, rHx: -4, rHy: 3, tip: 3 }, { wa: 198 });
    edit('ikScroll', 7.5, K => key(add(K, -0.8, 'rdRide62w', 0.9, 'lin'), -0.3, 'rdBack', null, 0.5, 'out'));
    pass('ikScroll', I, { rel: false, wake: false, glide: false });
    // Second Coat: she tries the line in the air slowly, the brush drawn along it (she held still beside them 0.5 s)
    ip('ctTry62', 'ctNear', { rHx: 4, rHy: 3, lean: 1, drop: 1 }, { wa: 18 });
    edit('ikCoat', 'lead', K => key(K, 2.8, 'ctNear', null, 0.54, 'lin')); swapIn('ikCoat', 'ctNear', 'ctTry62', 'lead');
    edit('ikCoat', 'lead', K => { K.find(k => Math.abs(k[0] - 2.26) < 1e-3)[1] = 'ctNear'; return K; });
    pass('ikCoat', I, { wake: false });
  }

  // ================================================================ Six-Shot (quick; a gunslinger)
  if (ART.sixshot && MOVES.sxBlank) {
    const X = 'sixshot';
    pass('sxBlank', X, { wake: false, bottom: false, r: 0.11 });
    pass('sxShave', X, { wake: false, bottom: false, r: 0.11 });
    pass('sxTail', X, { wake: false, rel: false });
  }

  // ================================================================ the Collector (heavy: an old soldier with nine weapons)
  if (ART.collector && MOVES.cqReap) {
    const C = 'collector', H = { r: 0.14, low: 4 };
    const go = (id, o) => pass(id, C, Object.assign({}, H, o));
    const cp2 = (n, from, d, set) => pose(C, n, from, d, set);
    // the pose a strike comes from, for one blow of one move only: d added (its own path into the hit)
    const from = (id, at, d, set) => { const m = own(id), b = m.blows.find(q => Math.abs(q.at - at) < 2e-3), K = b.keys, i = K.findIndex(k => Math.abs(k[0]) < 1e-9);
      if (i < 1) return F62.warn(id, 'from', at); const k = K[i - 1], n = k[1] + '62a_' + id; if (!ART[C].poses[n]) cp2(n, k[1], d, set); k[1] = n; };
    // a key's pose for one move only (the key at time t of part)
    const swapAt = (id, part, t, n) => edit(id, part, K => { const k = K.find(q => Math.abs(q[0] - t) < 1e-3); if (k) k[1] = n; else F62.warn(id, 'swapAt', t); return K; });
    // Pin: the fork drawn on back over his head while he waits to drive it (he held it up still 0.4 s)
    cp2('fkHighR62p', 'fkHighR', { rHx: -5, rHy: -5, drop: 2.5, lean: -3 }, { wa: 0 }); swapAt('cqPin', 1.2, -0.16, 'fkHighR62p');
    // Short Grip: the choked axe drawn back and up before the first chop (held 0.3 s)
    cp2('axChokeR62s', 'axChokeR', { rHx: -4, rHy: -6, drop: 1.5, lean: -2 }, { wa: -100 }); swapAt('cqShort', 'lead', 0.88, 'axChokeR62s');
    edit('cqShort', 'lead', K => key(K, 0.88, 'axChokeR62s', null, 0.18));
    // The Long Way: he feels the whip's weight, the hand sinking back, before he turns it over
    cp2('whFeel62w', 'whFeel', { rHx: -3, rHy: -3, drop: 1, lean: -2 }, { wa: 10 }); swapAt('cqWay', 2, -0.3, 'whFeel62w'); edit('cqWay', 2, K => key(K, -0.3, 'whFeel62w', null, 0.2));
    // Skipping Stone: the far hand drawn back and down as the weight swings round (it hardly moved for 0.3 s)
    cp2('chSkA62', 'chSkA', { lHx: -6, lHy: 6, lean: -2, drop: 1 }); swapAt('cqSkip', 'lead', 0.6, 'chSkA62');
    // each its own way into the first hit (Wrap came in as Gate Bar did; Spinning Plate, Under the Roof and Borrowed Step as others)
    from('cqWrap', 1.9, { lHx: -6, lHy: -6, rHx: -3 }); from('cqPlate', 3.7, { rHx: -10, rHy: -8, lHx: -4, lHy: 6 }, { wa: -60 });
    from('cqRoof', 1.6, { rHx: -4, rHy: 4, lHy: 6 }); from('cqGlide', 2, { rHx: -5, rHy: -5, lHx: -3 });
    // Long Reach: after the let-go the far hand follows the rope on out and down (it matched Cast's throw)
    look('cqLong', C, 'chThrowF', 'chThrowF62l', { lHx: 5, lHy: 5, lean: 1 }, null, 1.7);
    // Last Lesson: the wooden sword turned over in 0.02 s just after the third cut (a reversal in two drawings); now in 0.12
    edit('cqLast', 4.2, K => key(K, 0.12, 'wdLevelB', 0.24, 0.12));
    // Downhill: riding the shaft down, he crouches lower and draws it back before the lean into the hit (he sat still 0.45 s)
    cp2('shRide62h', 'shRide2', { drop: 3, lean: -2, rHx: -4, rHy: 2, lHx: -4, lHy: 2 }); swapAt('cqHill', 'lead', 3.2, 'shRide62h');
    edit('cqHill', 'lead', K => key(K, 3.2, 'shRide62h', null, 0.58, 'lin'));
    go('cqReap', {}); go('cqGate', {}); go('cqPost', { carry: [1.5, 2.2] }); go('cqWheel', {});
    go('cqLong', {}); go('cqWrap', {}); go('cqSkip', { carry: [1.4, 2.05, 2.7] }); go('cqKnots', { carry: [1.95, 2.87, 3.79, 4.71, 5.63] });
    go('cqWall', { k: 0.45, dh: 3, wease: 'lin' }); go('cqPlate', { carry: [3.7] }); go('cqRoof', { k: 0.45, dh: 3, wease: 'lin' }); go('cqHill', { carry: [5.7] });
    go('cqCast', {}); go('cqShear', { carry: [1.3, 1.75] }); go('cqThresh', { carry: [1.3, 1.85, 2.4], ck: 0.8, k: 0.6, dh: 3, wease: 'lin' }); go('cqSling', {});
    go('cqPitch', { carry: [2.4], wmin: 0.1, k: 0.45, dh: 3 }); go('cqFurrow', {}); go('cqPin', { carry: [1.2, 2.2] }); go('cqHay', {});
    go('cqEnds', { carry: [1.2, 1.55] }); go('cqPole', { carry: [1.8, 2.4, 3], ck: 0.8 }); go('cqLeave', {}); go('cqThree', { carry: [2.2, 2.75, 3.3, 3.85, 4.4, 4.95, 6.15] });
    // cqAll gives the windup to its first target. The other targets only
    // have a contact key within edit's 2 ms tolerance.
    const windup = (id, at, t, pose, duration) =>
      edit(id, at, K => K.some(k => k[0] < 0) ? key(K, t, pose, null, duration) : K);
    windup('cqHay', 6.35, -0.5, 'fkBat', 0.3);
    // Reaping Turn: the swing up through them was two keys, 0.14 s and then 0.08 (0.22 s); now 0.17
    edit('cqReap', 1.4, K => key(K, -0.08, 'rtPass', -0.03, 0.11));
    go('cqAnswer', {}); cp2('axMidF62f', 'axMidF', { rHx: 6, rHy: 0, drop: 2, lean: 2 }, { wa: 64 }); carryTo('cqFirew', 1.7, 'axMidF62f', 0.2);
    go('cqFirew', { carry: [2.3], ck: 0.8 }); go('cqShort', { carry: [1.1, 1.4, 1.7] }); go('cqStone', { carry: [2.3, 3.2, 4.1, 5.9], ck: 0.8 });
    go('cqCracks', { carry: [1.3, 1.9, 2.35] }); go('cqWay', {}); go('cqCoil', { carry: [2.6, 3.2, 3.8, 4.4, 5], k: 0.45, dh: 3, wease: 'lin' }); go('cqFirst', {});
    go('cqSecond', {}); go('cqLast', { carry: [2.8, 3.5] }); go('cqFire', {}); go('cqGlide', {}); go('cqFlight', { carry: [2.9], k: 0.5, dh: 3, wease: 'lin' }); go('cqNine', { carry: [4.4], ck: 0.8 }); windup('cqNine', 15.2, -0.14, 'shAir2', 0.5);
  }
  // the Collector: a blow at the same moment as another (one on each of them, 0.001 s apart) plays the pose that blow ends
  // on. After a carry it snapped back to the hit's pose, because the engine plays the keys in the order the blows come
  // (Every Knot's last pull did that already: chPullF, then back to chPull)
  if (ART.collector && MOVES.cqReap) for (const id of ['cqPitch', 'cqKnots', 'cqHay', 'cqThree', 'cqStone', 'cqCoil', 'cqNine']) (function (id) {
    const m = MOVES[id]; m.blows.forEach((b, i) => { const a = m.blows[i - 1]; if (!a || b.at - a.at > 0.005 || !b.keys || b.keys.length !== 1) return;
      let src = a; for (let j = i - 1; j >= 0 && b.at - m.blows[j].at < 0.005; j--) if (m.blows[j].keys.length > 1) src = m.blows[j];
      // (it lands with the first one's last pose, at the same moment: the carry after the hit is not cut short)
      const last = src.keys.reduce((p, k) => (k[0] > p[0] ? k : p)); b.keys = [[+(last[0] - (b.at - src.at)).toFixed(4), last[1], 0]]; });
  })(id);
  void look;
})();
