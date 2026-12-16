'use strict';
// (v0.53 plan 17) The healer's three new moves: their data (MOVES, ARTS, LEARN), then their poses and effects (page only).
// The user, 2026-12-06: "create 3 new moves for every character for now and make the animations super cool and fun,
// and give the QTEs". The design is in docs/plan/done/17-new-moves.md. Round 2 (the user: "support is cool, i think its a
// nice idea, make the animations more lively!"): every one is a plain call and answer, like her older songs, each with
// a rhythm and a body language of its own, and she moves with the music.
//
//   Lullaby (lv 9)        a slow call of three low notes. She rocks from foot to foot, the lantern swinging on its
//                         chain; soft lights float out over the enemies, bobbing to the beat, settle on them, and they
//                         sag asleep, breathing slowly. Every answer clean: all of them; otherwise the one in front.
//   Sanctuary (lv 11)     a rising call of four. She gathers low on the call; each answer lifts her higher and opens
//                         her free arm wider, and raises a ring of bells round the party; on her toes, the lantern
//                         high, the dome closes, then melts down over them: Regen and Protect on everyone.
//   Lantern Comet (lv 13) a quick call of three. The answers are a fast spin: coil back, turn right round with the
//                         lantern flying out on its chain, and the third answer hurls a comet of its light at one enemy.
//
// Under all three (HP.dance): she sways and steps on the beat, hips first and shoulders after, rising on high notes and
// sinking on low ones; the lantern is a real pendulum on its chain (HP.pend), the hood and the robe's hem trail her.

// ---------------------------------------------------------------- the data (Node has all of this)
// a song's own poses for its call (engine.js, S.callKeys(call, r0, pat)): [time, pose, blend, ease] on the fight clock
const HPL_LULL_CALL = call => call.map((c, i) => [c.t, i % 2 ? 'lulB' : 'lulF', 0.4]);          // a slow rock to each note
const HPL_SAN_CALL = (call, r0) => call.map((c, i) => [c.t, i % 2 ? 'sanG2' : 'sanG1', 0.16, 'out']).concat([[r0 - 0.1, 'sanG0', 0.12]]);          // gathering low, listening
const HPL_COMET_CALL = (call, r0) => call.flatMap(c => [[c.t - 0.06, 'tollUp', 0.05], [c.t, 'toll', 0.03, 'in'], [c.t + 0.08, 'tollF', 0.05, 'out']]).concat([[r0 - 0.1, 'cmReady', 0.1]]);
const HPL_SAN_ANS = i => [[0, 'sanA' + i, 0.04, 'in'], [0.14, 'sanB' + i, 0.12, 'out']];          // each answer lifts her a step higher

Object.assign(MOVES, {
  // Lullaby: lull (engine.js, plan 17) puts them to sleep for that many turns. calm: the blow strikes no one (view.js).
  lullaby: {
    name: 'Lullaby', who: 'healer', ranged: true, cost: 2, delay: 1, kind: 'song', noCut: true, all: true,
    hint: 'A song of three slow notes. Enemies fall asleep.',
    note: 'If every press is clean, every enemy falls asleep. If none are missed, only the one in front does. Builds Resonance.',
    song: { start: 0.5, rest: 0.7, pats: [[0, 0.6, 1.2], [0, 0.4, 1.2], [0, 0.8, 1.2]], notes: [[69, 66, 62], [62, 66, 69], [66, 69, 62]], callKeys: HPL_LULL_CALL },
    lead: [[0.14, 'lulReady', 0.12]],
    blows: [
      { at: 2.4, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[0, 'lulF', 0.26]] },
      { at: 3.0, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[0, 'lulB', 0.26]] },
      { at: 3.6, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[0, 'lulF', 0.26]] },
      { at: 4.6, input: 'auto', wt: 0, lull: 2, calm: true, body: true, keys: [[-0.5, 'lulLift', 0.34], [0, 'lulHush', 0.36]] },
    ],
    tail: [[0.95, 'settle', 0.34], [1.3, 'idle', 0.3]], end: 1.35,
  },
  // Sanctuary: a rising call of four, its own rhythm (long, long, short, long). Two grants on the party, after the dome
  // has closed over them and melted down onto them.
  sanctuary: {
    name: 'Sanctuary', who: 'healer', ranged: true, cost: 0, resCost: 3, delay: 1, kind: 'song', noCut: true, ally: true, party: true,
    hint: 'Regen and Protect on the whole party. Spends 3 Resonance. A song of four rising notes.',
    note: 'The whole party heals a little each turn and takes less physical damage, for 3 turns.',
    song: { start: 0.45, rest: 0.6, pats: [[0, 0.4, 0.8, 1.0], [0, 0.4, 0.6, 1.0], [0, 0.2, 0.6, 1.0]], notes: [[74, 78, 81, 86], [71, 76, 79, 83], [76, 79, 83, 88]], callKeys: HPL_SAN_CALL },
    lead: [[0.14, 'sanG0', 0.14]],
    blows: [
      { at: 2.0, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: HPL_SAN_ANS(0) },
      { at: 2.4, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: HPL_SAN_ANS(1) },
      { at: 2.8, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: HPL_SAN_ANS(2) },
      { at: 3.0, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: HPL_SAN_ANS(3) },
      { at: 4.2, input: 'auto', wt: 0, calm: true, grant: { id: 'regen', n: 3 }, body: true, keys: [[-0.72, 'sanRaise', 0.3, 'out'], [0, 'sanHold', 0.36]] },
      { at: 4.32, input: 'auto', wt: 0, calm: true, grant: { id: 'protect', n: 3 }, body: true, keys: [[0, 'sanHold', 0.02]] },
    ],
    tail: [[0.4, 'settle', 0.36], [0.8, 'idle', 0.3]], end: 0.85,
  },
  // Lantern Comet: a quick call of three; the answers are her spin (coil, turn, throw), the comet leaves on the third.
  lanternComet: {
    name: 'Lantern Comet', who: 'healer', ranged: true, cost: 2, delay: 1, kind: 'song', noCut: true,
    hint: 'A song of three quick notes. On the last note, she throws the lantern\'s light.',
    note: 'Light damage to the targeted enemy. If every press is clean, the target is Blinded. Builds Resonance.',
    song: { start: 0.4, rest: 0.5, pats: [[0, 0.2, 0.4], [0, 0.25, 0.45], [0, 0.2, 0.45]], notes: [[81, 86, 90], [78, 83, 90], [86, 83, 90]], callKeys: HPL_COMET_CALL },
    lead: [[0.14, 'ready', 0.12]],
    blows: [
      { at: 2.0, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[0, 'cmWind', 0.2, 'out'], [0.1, 'cmSpinA', 0.1]] },
      { at: 2.2, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[0, 'cmSpinB', 0.04], [0.1, 'cmCoil', 0.08]] },
      { at: 2.4, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[0, 'cmThrow', 0.04, 'in'], [0.14, 'cmFollow', 0.14, 'out']] },
      { at: 2.82, input: 'auto', wt: 6, mag: 1.9, comet: true, body: true, inflict: { id: 'blind', n: 3 }, cleanOnly: true, keys: [[0, 'cmWatch', 0.2]] },
    ],
    tail: [[0.35, 'settle', 0.24], [0.7, 'idle', 0.26]], end: 0.75,
  },
});
ARTS.healer.skills.push('lullaby', 'sanctuary', 'lanternComet');
Object.assign(LEARN.healer, { lullaby: { lv: 9 }, sanctuary: { lv: 11 }, lanternComet: { lv: 13 } });

// ---------------------------------------------------------------- poses, effects and sounds (page only)
if (typeof document !== 'undefined' && typeof HEAL_POSES !== 'undefined') (function () {
  // sw (a channel of hers only): the lantern swung out on its chain, degrees from hanging straight down (+ toward
  // the enemies), added to the chain's own swing (HP.pend). Every pose of hers has it, so a blend never meets a pose
  // without it. hood, hem: the hood's fall and the robe's hem trailing her (set by HP.dance only).
  const P = HEAL_POSES, H = (hx, hy, ang, o) => castPose(healHold(hx, hy, ang, Object.assign({ sw: 0 }, o)));
  for (const k in P) if (P[k].sw === undefined) P[k].sw = 0;
  Object.assign(P, {
    // Lullaby: a slow rock, the lantern carried out on one beat and drawn back on the next; then lifted out over
    // them, and a hush, her head bowed over it
    lulReady: H(5, -18, -82, { ff: 4, fb: -4, drop: 1, tip: 5, lEx: 3, lEy: -20, lHx: 6, lHy: -23, glow: 0.5 }),
    lulF: H(7, -19, -66, { ff: 5, fb: -4, drop: 2, lean: 1, tip: 9, lEx: 4, lEy: -20, lHx: 8, lHy: -24, pull: 0.6, glow: 0.75 }),
    lulB: H(10, -19, -96, { ff: 4, fb: -5, drop: 1, lean: -1, tip: -2, rEx: 6, rEy: -18, lEx: 5, lEy: -21, lHx: 9, lHy: -25, pull: -0.4, glow: 0.55 }),
    lulLift: H(9, -25, -56, { ff: 5, fb: -4, drop: -1, lean: 1, tip: -6, rEx: 4, rEy: -24, lEx: 6, lEy: -22, lHx: 11, lHy: -24, pull: 0.4, glow: 1 }),
    lulHush: H(6, -18, -80, { ff: 4, fb: -4, drop: 2, tip: 12, lEx: 3, lEy: -23, lHx: 3, lHy: -28, pull: -0.2, glow: 0.5 }),
    // Sanctuary: gathered low over the lantern on the call; then each answer a step higher, the free arm opening out
    // behind her, up on her toes by the last; the lantern raised high, the arm wide; held
    sanG0: H(6, -18, -86, { ff: 4, fb: -4, drop: 2, lean: 1, tip: 8, lEx: 3, lEy: -20, lHx: 5, lHy: -23, glow: 0.6 }),
    sanG1: H(6, -18, -84, { ff: 4, fb: -4, drop: 3, lean: 1, tip: 12, lEx: 3, lEy: -19, lHx: 5, lHy: -22, pull: 0.4, glow: 0.7 }),
    sanG2: H(7, -19, -88, { ff: 4, fb: -4, drop: 2, lean: 0, tip: 6, lEx: 2, lEy: -20, lHx: 4, lHy: -23, pull: -0.4, glow: 0.65 }),
    sanA0: H(7, -21, -87, { ff: 4, fb: -4, drop: 2, lean: 0, tip: 4, lEx: 1, lEy: -21, lHx: -1, lHy: -22, glow: 0.7 }),
    sanA1: H(7, -24, -88, { ff: 4, fb: -4, drop: 1, lean: 0, tip: 0, rEx: 2, rEy: -22, lEx: 0, lEy: -23, lHx: -4, lHy: -25, glow: 0.8 }),
    sanA2: H(6, -27, -89, { ff: 4, fb: -4, drop: 0, lean: -1, tip: -5, rEx: 2, rEy: -25, lEx: -1, lEy: -25, lHx: -6, lHy: -29, glow: 0.9 }),
    sanA3: H(6, -30, -90, { ff: 4, fb: -4, drop: -1, lean: -1, tip: -10, rEx: 2, rEy: -27, lEx: -2, lEy: -27, lHx: -7, lHy: -32, glow: 1 }),
    sanRaise: H(5, -32, -92, { ff: 4, fb: -4, drop: -1, lean: -1, tip: -14, rEx: 1, rEy: -28, lEx: -3, lEy: -28, lHx: -8, lHy: -33, pull: -0.3, glow: 1 }),
    sanHold: H(6, -28, -90, { ff: 4, fb: -4, drop: 0, tip: -8, rEx: 2, rEy: -26, lEx: -2, lEy: -26, lHx: -7, lHy: -29, pull: 0.3, glow: 0.9 }),
    // Lantern Comet: set; coiled back, the staff swung low behind her; turned right round (fl), the staff out at arm's
    // length; still turned, the staff rising over her; round again and coiled, the staff high behind; the throw; the
    // follow-through, and watching it fly
    cmReady: H(4, -18, -70, { ff: 5, fb: -4, drop: 2, lean: 1, tip: 3, lEx: 3, lEy: -20, lHx: 6, lHy: -22, glow: 0.7 }),
    cmWind: H(-3, -17, 155, { ff: 7, fb: -5, drop: 3, lean: -2, tip: 2, rEx: -4, rEy: -20, lEx: 1, lEy: -19, lHx: -2, lHy: -17, glow: 0.8 }),
    cmSpinA: H(6, -21, -10, { fl: 1, ff: 3, fb: -3, drop: 2, lean: 1, tip: 0, rEx: 2, rEy: -21, lEx: 4, lEy: -20, lHx: 3, lHy: -21, glow: 0.9 }),
    cmSpinB: H(4, -26, -115, { fl: 1, ff: 4, fb: -4, drop: 1, lean: -1, tip: -6, rEx: 0, rEy: -24, lEx: 4, lEy: -23, lHx: 2, lHy: -26, glow: 0.95 }),
    cmCoil: H(-4, -27, -186, { ff: 7, fb: -6, drop: 2, lean: -3, tip: -4, rEx: -5, rEy: -23, lEx: 5, lEy: -20, lHx: 11, lHy: -21, glow: 1 }),
    cmThrow: H(10, -27, -28, { ff: 8, fb: -6, drop: 1, lean: 3, tip: 4, rEx: 4, rEy: -26, lEx: 0, lEy: -19, lHx: -5, lHy: -17, glow: 1 }),
    cmFollow: H(10, -20, 6, { ff: 8, fb: -6, drop: 3, lean: 4, tip: 8, fby: 1, rEx: 5, rEy: -21, lEx: -1, lEy: -19, lHx: -6, lHy: -16, glow: 0.4 }),
    cmWatch: H(8, -19, -40, { ff: 7, fb: -5, drop: 2, lean: 2, tip: 4, rEx: 3, rEy: -21, lEx: 2, lEy: -19, lHx: 2, lHy: -17, pull: -0.3, glow: 0.4 }),
  });
  // each answer's settle: the same step, sunk back a little after the bell (the follow-through)
  for (let i = 0; i < 4; i++) { const A = P['sanA' + i]; P['sanB' + i] = Object.assign({}, A, { drop: A.drop + 1, tip: A.tip + 3, rHy: A.rHy + 1, lHy: A.lHy + 1, lEy: A.lEy + 1 }); }

  // the lantern on its chain at sw (0: where it always hung, so every old pose draws as before); the hood's fall
  // trailing her (hood, px)
  const rig0 = healRig;
  healRig = function (p) {
    const G = rig0(p);
    if (p.sw) { const a = p.sw * D2R, pl = clamp(p.pull, -1, 1) * 0.4; G.lamp = { x: G.hook.x + Math.round(5 * Math.sin(a) + pl * 3 * Math.cos(a)), y: G.hook.y + Math.round(5 * Math.cos(a)) }; }
    if (p.hood) G.hoodAt = { x: G.hoodAt.x + Math.round(p.hood), y: G.hoodAt.y + (Math.abs(p.hood) > 1.2 ? -1 : 0) };
    return G;
  };
  // her light where it is when she is turned round (fl): mirrored like the rest of her
  const cr0 = ART.healer.crystal;
  ART.healer.crystal = function (p) { const c = cr0.call(this, p); return p.fl > 0.5 ? { x: -c.x, y: c.y } : c; };

  // sounds of her own
  // (v0.56.0) these sounds are in js/sfx.js now, with the rest of the party's (heard in tools/sfx-lab.html)

  // ---------------------------------------------------------------- the effects
  const T = PFX.healer;                                               // dark amber .. white
  const CT = ['#ffffff', '#fff4c8', '#ffd27a', '#f0a830', '#a8701c', '#3a2008'];          // the comet: white-hot to its dark rim
  const disc = (q, x, y, r, c) => { q.fillStyle = c; for (let dy = -r; dy <= r; dy++) { const w = Math.floor(Math.sqrt(r * r - dy * dy + 0.5)); q.fillRect(Math.round(x) - w, Math.round(y) + dy, w * 2 + 1, 1); } };
  // a soft light: a wide dim halo, a brighter body, a white-gold heart (r: the body's radius)
  const softLight = (q, x, y, r, a) => {
    mfxQuarter(q, 0.22 * a); disc(q, x, y, r + 3, T[2]);
    mfxQuarter(q, 0.5 * a); disc(q, x, y, r + 1, T[3]);
    mfxQuarter(q, a); disc(q, x, y, Math.max(1, r - 1), T[3]); fxPx(q, Math.round(x), Math.round(y), T[4]);
    q.globalAlpha = 1;
  };
  // the beat a light bobs to: its phase from the song's beats (a gentle rise and fall, one a beat)
  const bobOf = (e, t) => { const ft = Math.floor(t * 30) / 30; return e.beat ? Math.sin((ft - e.ph) / e.beat * TAU) : 0; };

  Object.assign(FX_KINDS, {
    // Lullaby: a soft light out of the lantern, drifting slowly over to hover above one of them, bobbing to the
    // song's beat. e.end (set later): it goes out there; e.drop: it sinks onto the head below it instead (x2, y2)
    // by e.dropT, and is gone as it touches.
    hpLullLight(q, e, u, dt, t) {
      const k = smooth(clamp(dt / e.fly, 0, 1)), b = bobOf(e, t) * k;
      let x = lerp(e.x0, e.x1, k) + Math.sin((Math.floor(t * 30) / 30) * 1.9 + e.seed) * 2 * k, y = lerp(e.y0, e.y1, k) - Math.sin(Math.PI * k) * 16 - b * 2.5;
      let a = clamp(dt / 0.12, 0, 1), r = 3;
      if (e.drop && t > e.dropT - 0.45) { const s = smooth(clamp((t - (e.dropT - 0.45)) / 0.45, 0, 1)); x = lerp(x, e.x2, s); y = lerp(y, e.y2, s); r = Math.round(3 - s); if (t > e.dropT) return; }
      if (e.end !== undefined && t > e.end) { const s = (t - e.end) / 0.3; if (s >= 1) return; a = 1 - s; r = Math.max(1, Math.round(3 * (1 - s))); }
      softLight(q, x, y, r, a);
    },
    // ...and settling on its head: the light spreads into a soft cap over it and drifts down round it as a veil
    hpLullVeil(q, e, u, dt) {
      const s = easeOut(clamp(dt / 0.45, 0, 1)), rx = Math.round(4 + 11 * s), fade = u < 0.4 ? 1 : 1 - (u - 0.4) / 0.6;
      mfxQuarter(q, 0.7 * fade);
      for (let i = -rx; i <= rx; i++) { const y = Math.round(e.y - Math.sqrt(Math.max(0, 1 - (i / rx) * (i / rx))) * 3 * (1 - s * 0.5)); fxPx(q, Math.round(e.x) + i, y, Math.abs(i) < rx * 0.4 ? T[4] : T[3]); }
      mfxQuarter(q, 0.45 * fade);
      for (let i = 0; i < 9; i++) {
        const side = i % 2 ? 1 : -1, x = Math.round(e.x + side * (rx - 1 - hash2(i, e.seed, 2) * 4)), L = Math.round((4 + hash2(i, e.seed, 3) * 10) * s), y0 = Math.round(e.y + 1 + dt * (8 + hash2(i, e.seed, 4) * 10));
        for (let j = 0; j < L; j++) fxPx(q, x, y0 + j, j < 2 ? T[3] : T[2]);
      }
      q.globalAlpha = 1;
    },
    // a light let go from the lantern, floating up and drifting, bobbing to the beat, fading (Sanctuary's call, and
    // each answer's light rising to its ring: x1, y1 where it goes)
    hpFloat(q, e, u, dt, t) {
      const k = easeOut(clamp(dt / e.fly, 0, 1)), b = bobOf(e, t);
      const x = lerp(e.x0, e.x1, k) + Math.sin(dt * 3 + e.seed) * 2 * k, y = lerp(e.y0, e.y1, k) - b * 1.5 * k;
      softLight(q, x, y, e.r || 2, u < 0.6 ? 1 : 1 - (u - 0.6) / 0.4);
    },
    // Sanctuary: a dome over the party, raised in time with the answers. Each answer in time lifts a ring of bells
    // up from the floor to its height (a missed one rises dim, with no bells, and goes out); as she raises the lantern
    // the dome closes (its outline lights, the bell at its top, one pulse); it holds, then melts from the top down.
    hpDome(q, e, u, dt, t) {
      const a = e.a, ths = [0, 0.42, 0.82, 1.18], RX = e.rx, RY = e.ry, HT = e.h, X = e.x, Y = e.y;
      const gone = clamp((t - e.fadeT) / 0.4, 0, 1), whole = e.whole && t >= e.doneT, pulse = whole && t - e.doneT < 0.14;
      const pt = (th, ph) => ({ x: X + RX * Math.cos(th) * Math.cos(ph), y: Y + RY * Math.cos(th) * Math.sin(ph) - HT * Math.sin(th) });
      const shown = th => Math.sin(th) <= 1.02 - gone * 1.1;          // (it melts from the top down)
      if (whole) {
        const k = clamp((t - e.doneT) / 0.15, 0, 1), N = Math.ceil(Math.PI * (RX + HT));
        mfxQuarter(q, 0.25 * k * (1 - gone));
        for (let i = 0; i <= N; i++) { const th = Math.PI * i / N; if (!shown(Math.min(th, Math.PI - th))) continue; q.fillStyle = T[2]; q.fillRect(Math.round(X + RX * Math.cos(th)), Math.round(Y - HT * Math.sin(th)), 1, 2); }
        mfxQuarter(q, (pulse ? 1 : 0.7) * k);
        for (let i = 0; i <= N; i++) { const th = Math.PI * i / N; if (!shown(Math.min(th, Math.PI - th))) continue; fxPx(q, Math.round(X + RX * Math.cos(th)), Math.round(Y - HT * Math.sin(th)), pulse ? T[4] : T[3]); }
        q.globalAlpha = 1;
      }
      ths.forEach((th1, k) => {
        const b = a.blows[k]; if (!b || !b.grade) return;
        const ok = b.grade === 'clean' || b.grade === 'good', born = b.pressT !== null && ok ? b.pressT : b.L, age = t - born;
        if (age < 0) return;
        const rise = easeOut(clamp(age / 0.32, 0, 1)), th = th1 * rise, lost = ok ? 1 : 1 - clamp((age - 0.3) / 0.3, 0, 1);
        if (lost <= 0 || !shown(th)) return;
        const fresh = ok && age < 0.14, c = Math.cos(th), M = Math.ceil(TAU * RX * c * 1.2);
        for (let i = 0; i < M; i++) {
          const ph = TAU * i / M, p = pt(th, ph), front = Math.sin(ph) > 0;
          mfxQuarter(q, (front ? 1 : 0.5) * (ok ? 1 : 0.35) * lost);
          fxPx(q, Math.round(p.x), Math.round(p.y), !ok ? T[1] : fresh || pulse ? T[4] : front ? T[3] : T[2]);
        }
        if (ok) {
          const n = Math.max(2, Math.round(10 * c));
          for (let i = 0; i < n; i++) {
            const ph = TAU * (i + (k % 2) * 0.5) / n + 0.3, p = pt(th, ph), front = Math.sin(ph) > 0, x = Math.round(p.x), y = Math.round(p.y) + 3;
            mfxQuarter(q, front ? 1 : 0.5);
            const cc = fresh || pulse ? T[4] : front ? T[3] : T[2];
            // a little bell hung under the ring: a crown, a body, a wider lip, a clapper
            fxPx(q, x, y - 2, T[2]); q.fillStyle = cc; q.fillRect(x - 1, y - 1, 3, 2); q.fillStyle = front ? T[2] : T[1]; q.fillRect(x - 2, y + 1, 5, 1); if (front) fxPx(q, x, y + 2, T[4]);
          }
        }
        q.globalAlpha = 1;
      });
      // the bell at the top, where the outline meets
      if (whole && shown(1.5)) { const x = X, y = Y - HT - 1, r = pulse ? 3 : 2; disc(q, x, y, r + 1, T[2]); disc(q, x, y, r, T[3]); fxPx(q, Math.round(x), Math.round(y), T[4]); q.fillStyle = T[2]; q.fillRect(Math.round(x) - r - 2, Math.round(y) + r, 2 * r + 5, 1); }
    },
    // Lantern Comet, the spin: a ribbon of the lantern's light along the path it has just come (from where her
    // lantern really was, HP.lampAt), and a small glow on the lantern that grows answer by answer (e.k(t))
    hpSwing(q, e, u, dt, t) {
      const a = e.a, k = e.k(t), N = 10, pts = [];
      for (let i = 0; i < N; i++) { const p = HP.lampAt(a, t - i * 0.016); if (!p) break; pts.push(p); }
      for (let i = pts.length - 1; i > 0; i--) {
        const p0 = pts[i], p1 = pts[i - 1], d = Math.hypot(p1.x - p0.x, p1.y - p0.y), steps = Math.max(1, Math.ceil(d));
        if (d > 9) continue;          // (no streak across the turn, where the sprite flips round)
        for (let s = 0; s <= steps; s++) {
          const f = (i - s / steps) / N, w = Math.round((1 - f) * (1 + 1.5 * k)), x = lerp(p0.x, p1.x, s / steps), y = lerp(p0.y, p1.y, s / steps);
          if (f > 0.65 && hash2(Math.round(x), Math.round(y), Math.floor(t * 30)) < 0.45) continue;
          mfxQuarter(q, f < 0.3 ? 1 : 0.75); disc(q, x, y, w, f < 0.2 ? T[4] : f < 0.5 ? T[3] : T[2]);
        }
      }
      q.globalAlpha = 1;
      const L = pts[0]; if (!L) return;
      const r = Math.round(1 + 2 * k);
      mfxQuarter(q, 0.25); disc(q, L.x, L.y, r + 2, T[2]);
      q.globalAlpha = 1; disc(q, L.x, L.y, r, T[3]); fxPx(q, Math.round(L.x), Math.round(L.y), '#ffffff');
    },
    // the comet: a white-hot head ringed in gold, and a long tail of its light that thins and breaks at the end, on
    // an arc that rises and comes down on it (weak: thrown with the last answer missed, smaller and dimmer)
    hpComet(q, e, u, dt) {
      const k = clamp(dt / e.fly, 0, 1);
      if (k >= 1) return;
      const D = Math.hypot(e.x1 - e.x0, e.y1 - e.y0) || 1, P = s => ({ x: lerp(e.x0, e.x1, s), y: lerp(e.y0, e.y1, s) - Math.sin(Math.PI * s) * 22 });
      const W = e.weak ? 2 : 3.4, Lt = (e.weak ? 30 : 58) / D, fr = Math.floor(dt * 30);
      for (let j = 60; j >= 0; j--) {
        const f = j / 60, s = k - f * Lt; if (s < 0) continue;
        const p = P(s), w = W * Math.pow(1 - f, 0.8);
        if (f > 0.6 && hash2(j, fr, e.seed) < (f - 0.6) * 1.6) continue;          // (the tail's end breaks into wisps)
        const off = Math.sin(j * 0.45 + fr * 0.9) * f * 1.5;
        disc(q, p.x, p.y + off, Math.round(w), f < 0.15 ? CT[2] : f < 0.45 ? CT[3] : CT[4]);
        if (w > 1.4) disc(q, p.x, p.y + off, Math.round(w * 0.5), f < 0.25 ? CT[0] : CT[2]);
      }
      const h = P(k), R = e.weak ? 2 : 3;
      disc(q, h.x, h.y, R + 1, CT[4]); disc(q, h.x, h.y, R, CT[2]); disc(q, h.x, h.y, R - 1, CT[1]); fxPx(q, Math.round(h.x), Math.round(h.y), CT[0]);
      if (!e.weak && fr % 2 === 0) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let s = R + 1; s < R + 4; s++) fxPx(q, Math.round(h.x + dx * s), Math.round(h.y + dy * s), s < R + 2 ? CT[1] : CT[2]);
    },
    // ...and its strike: a white star of rays bursting out of the point it hit, thick at the middle, burning back
    // from their roots, round a white-hot core that shrinks
    hpBurst(q, e, u, dt) {
      const g = easeOut(clamp(dt / 0.06, 0, 1)), n = 12;
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU + hash2(i, e.seed, 1) * 0.3, L = e.r * (i % 3 === 0 ? 1 : 0.55 + 0.3 * hash2(i, e.seed, 2)) * g, in0 = L * clamp((u - 0.25) / 0.75, 0, 1), cx = Math.cos(a), cy = Math.sin(a);
        for (let s = Math.floor(in0); s < L; s++) {
          const w = s < L * 0.35 && u < 0.5 ? 1 : 0, c = s < L * 0.35 ? CT[0] : s < L * 0.7 ? CT[2] : CT[3];
          const x = Math.round(e.x + cx * s), y = Math.round(e.y + cy * s * 0.85);
          fxPx(q, x, y, c); if (w) { fxPx(q, x + Math.round(-cy), y + Math.round(cx), CT[1]); }
        }
      }
      const r = Math.round(7 * (1 - u)); if (r > 0) { disc(q, e.x, e.y, r + 1, CT[2]); disc(q, e.x, e.y, r, CT[1]); disc(q, e.x, e.y, Math.max(0, r - 2), CT[0]); }
    },
  });

  // the comet's slow motion: in as it leaves the lantern, back to speed into the strike, a stop on contact
  const COMET_SLOW = { rate: 0.4, inT: 0.08, prep: 0.24, hit: 0.42, stop: 0.08, stopT: 0.05, outT: 0.4, zoom: 1.5, punch: 1.8, dark: 0.28 };

  // how each song moves her (HP.dance): sway, how far she rocks from foot to foot (px); bob, how far she rises and
  // sinks with the notes; lag, how far her shoulders and head trail her hips (s); callOnly: only through the call
  // (Lantern Comet's answers are its spin)
  const STYLE = {
    lullaby: { sway: 2, bob: 2, lag: 0.18, out: 0.55 },
    sanctuary: { sway: 1, bob: 1.2, lag: 0.12, out: 0.5 },
    lanternComet: { sway: 1, bob: 1.1, lag: 0.08, callOnly: true },
  };
  const ID = a => a.move === MOVES.lullaby ? 'lullaby' : a.move === MOVES.sanctuary ? 'sanctuary' : 'lanternComet';
  const G_PX = 285;          // gravity in stage pixels a second squared (she is ~46 px tall, so 1 m is ~29 px)

  const HP = {
    sleeps: {},          // the enemies she lulled: id -> { t0, wake } (their sag, View.poseOf)
    ours: a => a.move === MOVES.lullaby || a.move === MOVES.sanctuary || a.move === MOVES.lanternComet,
    on: false,
    install() {
      if (this.on || typeof View === 'undefined') return;
      this.on = true;
      const po = View.poseOf;
      View.poseOf = function (v, t) {
        const r = po.call(this, v, t), a = this.F.act;
        // her: dancing to her own songs
        if (a && a.actor === v.u && a.call && HP.ours(a)) { HP.live(this, v, a, t, r); return r; }
        // the lulled sag where they stand while they sleep: head down, body slumped, a slow deep breath (in, and a
        // long sigh out); it eases out as they wake
        const s = HP.sleeps[v.u.id];
        if (!s || t < s.t0 || (a && a.actor === v.u)) return r;
        const asleep = fxHas(v.u, 'sleep') && !v.u.down;
        if (!asleep && s.wake === undefined) s.wake = t;
        const k = asleep ? smooth(clamp((t - s.t0) / 0.7, 0, 1)) : 1 - smooth(clamp((t - s.wake) / 0.35, 0, 1));
        if (k <= 0) { if (!asleep) delete HP.sleeps[v.u.id]; return r; }
        const p = r.p, A = v.art, q = Math.floor(t * 15) / 15, ph = ((q - s.t0) / 2.6 + v.u.id * 0.37) % 1;
        const br = ph < 0.4 ? -Math.cos(Math.PI * ph / 0.4) : Math.cos(Math.PI * (ph - 0.4) / 0.6);          // -1 breathed out .. 1 in
        if ('tilt' in p) p.tilt += (4 - 1.5 * br) * k;
        if ('head' in p) p.head += (10 - 4 * br) * k;
        if ('wing' in p) p.wing += (10 - 3 * br) * k;
        if ('crouch' in p && !A.floats) p.crouch += Math.round((3.5 - 1.5 * br) * k);
        if (A.floats) r.dy += Math.round((7 - 2.5 * br) * k);
        return r;
      };
    },

    // ---- her body to the music
    // the beats of the song: every note of the call and every answer, each with how high it is in the song (-1 .. 1)
    beats(a) {
      if (a.hpB) return a.hpB;
      const n = a.call.length, B = a.call.map(c => ({ t: c.t, m: c.m })).concat(a.blows.slice(0, n).map(b => ({ t: b.L, m: b.note })));
      const ms = B.map(b => b.m), lo = Math.min(...ms), hi = Math.max(...ms);
      for (const b of B) b.r = hi > lo ? (b.m - (lo + hi) / 2) / ((hi - lo) / 2) : 0;
      return (a.hpB = B);
    },
    // where her weight is at td: rocking to +sway on one beat and -sway on the next, arriving on the beat
    side(a, sty, td) {
      const B = this.beats(a), S = k => sty.sway * (k % 2 ? -1 : 1);
      let j = B.findIndex(b => b.t > td); if (j < 0) j = B.length;
      if (j === 0) { const d = Math.max(0.15, Math.min(0.45, B[0].t - a.t0 - 0.1)); const u = smooth(clamp((td - (B[0].t - d)) / d, 0, 1)); return { x: S(0) * u, from: 0, to: S(0), u }; }
      if (j === B.length) return { x: S(j - 1), from: S(j - 1), to: S(j - 1), u: 1 };
      const gap = B[j].t - B[j - 1].t, d = Math.min(gap, 0.5), u = smooth(clamp((td - (B[j].t - d)) / d, 0, 1));
      return { x: lerp(S(j - 1), S(j), u), from: S(j - 1), to: S(j), u };
    },
    // how far up (+) or down she is from the notes: a small sink onto each beat, then a rise on a high note or a
    // deeper sink on a low one, easing away over half a second
    bob(a, td) {
      let v = 0;
      for (const b of this.beats(a)) {
        const tau = td - b.t; if (tau < -0.08 || tau > 0.6) continue;
        const dip = tau < 0 ? smooth((tau + 0.08) / 0.08) : 1 - smooth(clamp(tau / 0.2, 0, 1));
        v += -0.7 * dip + (tau > 0 ? b.r * Math.sin(Math.PI * Math.min(1, tau / 0.6)) : 0);
      }
      return v;
    },
    env(a, sty, td) {
      const B = this.beats(a), i = smooth(clamp((td - (B[0].t - 0.6)) / 0.35, 0, 1));
      const end = sty.callOnly ? a.answer0 - 0.22 : B[B.length - 1].t + 0.3, dur = sty.callOnly ? 0.2 : sty.out;
      return i * (1 - smooth(clamp((td - end) / dur, 0, 1)));
    },
    // the dance laid over her pose p at td (display time): returns the whole body's shift { dx, dy }
    dance(a, p, td) {
      const id = ID(a), sty = STYLE[id], e = this.env(a, sty, td);
      let dx = 0, dy = 0;
      if (e > 0) {
        const sd = this.side(a, sty, td), s1 = this.side(a, sty, td - sty.lag), s2 = this.side(a, sty, td - sty.lag * 1.8);
        dx = sd.x * e;
        const tw = (s1.x - sd.x) * e, tw2 = (s2.x - sd.x) * e, bv = this.bob(a, td) * sty.bob * e;
        p.drop -= bv;                              // up on her toes on a high note, knees bent on a low one
        p.lean += tw * 0.9;                        // her shoulders come after her hips
        p.tip += tw2 * 3 - bv * 2.5;               // and her head after them; it lifts on the high notes
        // her feet stay where they are planted while her weight rocks between them; the one she leaves lifts a little
        p.ff += (sty.sway * e - dx) * 0.8; p.fb += (-sty.sway * e - dx) * 0.8;
        const lift = Math.sin(Math.PI * sd.u) * 1.2 * e;
        if (sd.to > sd.from) p.fby += lift; else if (sd.to < sd.from) p.ffy += lift;
        p.hem = (p.hem || 0) + tw * 1.4;           // the robe's hem trails her
        p.hood = (p.hood || 0) + tw2 * 1.1;        // and the hood's fall, a little later
        p.lHy -= bv * 0.6;                         // the free hand rises with the music
      }
      if (id === 'lanternComet') {
        // the spin's footwork: drawn back as she coils, a lunge into the throw, easing home after
        const n = a.call.length, L0 = a.blows[0].L, L2 = a.blows[n - 1].L;
        const back = smooth(clamp((td - (L0 - 0.15)) / 0.2, 0, 1)), fwd = smooth(clamp((td - (L2 - 0.08)) / 0.1, 0, 1)), home = smooth(clamp((td - (L2 + 0.35)) / 0.5, 0, 1));
        const sx = (-2 * back * (1 - fwd) + 3 * fwd) * (1 - home);
        dx += sx;
        // turned round, her hem and hood fly out behind the spin
        const spin = td > L0 && td < L2 ? Math.sin(Math.PI * (td - L0) / (L2 - L0)) : 0;
        p.hem = (p.hem || 0) - 2 * spin; p.hood = (p.hood || 0) - 1.5 * spin;
      }
      return { dx, dy };
    },
    // where the lantern's hook is in the stage at td (without the chain's own swing)
    hookAt(v, a, td) {
      const p = Object.assign({}, poseAt(actionKeys(a), v.art.poses, v.art.rest, td)), m = this.dance(a, p, td), G = rig0(p), fl = p.fl > 0.5 ? -1 : 1;
      return { x: v.u.x + m.dx + fl * G.hook.x, y: v.u.y + m.dy + G.hook.y, fl };
    },
    // The lantern on its chain, a real pendulum: driven by how her hand moves it (the hook's speeding up and slowing
    // down), pulled back down by its weight, settling. Stepped at 60 a second from the act's start to td, in the
    // stage (so it swings the same way whichever way she faces); returns its angle, radians, + toward the enemies.
    pend(v, a, td) {
      let S = a.hpPend;
      if (!S || td < S.t - 1e-6) S = a.hpPend = { t: a.t0, th: 0, om: 0, x: null, y: 0, vx: 0, vy: 0 };
      const h = 1 / 60, W2 = 95, K = W2 / G_PX, C = 2.4;
      while (S.t + h <= td + 1e-9) {
        S.t += h;
        const Hk = this.hookAt(v, a, S.t);
        if (S.x === null) { S.x = Hk.x; S.y = Hk.y; continue; }
        // (the hook's path smoothed first: the body moves in whole pixels, and a pixel's jump is not a shove)
        const x = lerp(S.x, Hk.x, 0.45), y = lerp(S.y, Hk.y, 0.45), vx = (x - S.x) / h, vy = (y - S.y) / h;
        const ax = clamp((vx - S.vx) / h, -2500, 2500), ay = clamp((vy - S.vy) / h, -2500, 2500);
        S.x = x; S.y = y; S.vx = vx; S.vy = vy;
        S.om += (-W2 * (1 - ay / G_PX) * Math.sin(S.th) - K * ax * Math.cos(S.th) - C * S.om) * h;
        S.th = clamp(S.th + S.om * h, -2.4, 2.4);
        if (Math.abs(S.th) >= 2.4) S.om *= -0.3;
      }
      return S.th;
    },
    // each frame of her song: the dance, the chain's swing, the hood and hem; and where her lantern was (for its trail)
    live(V, v, a, t, r) {
      const td = V.dispTime(a, t), m = this.dance(a, r.p, td), fl = r.p.fl > 0.5 ? -1 : 1;
      r.dx += Math.round(m.dx); r.dy += Math.round(m.dy);
      r.p.sw = (r.p.sw || 0) + fl * this.pend(v, a, td) * 180 / Math.PI;
      const L = healRig(r.p).lamp, H = a.hpLamps || (a.hpLamps = []);
      if (!H.length || t > H[H.length - 1].t + 1e-6) { H.push({ t, x: v.u.x + r.dx + fl * L.x, y: v.u.y + r.dy + L.y }); if (H.length > 40) H.shift(); }
    },
    // where her lantern was at fight time tt (from the frames drawn)
    lampAt(a, tt) {
      const H = a.hpLamps; if (!H || !H.length) return null;
      if (tt >= H[H.length - 1].t) return H[H.length - 1];
      for (let i = H.length - 1; i > 0; i--) if (H[i - 1].t <= tt) { const p = H[i - 1], q = H[i], u = (tt - p.t) / ((q.t - p.t) || 1); return { x: lerp(p.x, q.x, u), y: lerp(p.y, q.y, u) }; }
      return H[0];
    },

    // Each frame of one of her new moves (after PartyFx.act's own: the bell of each note and answer).
    act(V, a, t, due) {
      const m = a.move, at = PartyFx.at(V, a.actor), n = a.call.length, B = this.beats(a), beat = n > 1 ? (a.call[n - 1].t - a.call[0].t) / (n - 1) : 0.5;
      // (her own pose takes the beat before the answers, not the engine's plain 'ready')
      if (!a.hpInit) { a.hpInit = true; a.callKeys = a.callKeys.filter(k => k[1] !== 'ready'); }
      if (m === MOVES.lullaby) {
        // the slow sway's light, breathing on the lantern through the whole song (on the lantern, small)
        if (due('hpLglow', a.t0 + 0.3)) V.lights.push({ follow: V.of(a.actor), r: 26, col: [255, 210, 140], a: 0.12, t0: a.t0 + 0.3, life: a.answer0 - a.t0 + 1.2 });
        // before the lights come down, what they come down on: every enemy if every answer was clean, else the one in
        // front (the engine decides the same at the blow: engine.js lull)
        const lb = a.blows[n], L = lb.L;
        if (due('hpLdrop', L - 0.5)) {
          const ans = a.blows.slice(0, n), every = ans.every(q => q.grade === 'clean'), some = ans.some(q => q.grade === 'clean' || q.grade === 'good');
          const goes = every ? V.F.living('enemy').filter(o => !(KITS[o.kind].immune || []).includes('sleep')) : some && !(KITS[a.target.kind].immune || []).includes('sleep') ? [a.target] : [];
          const orbs = a.hpOrbs || [];
          for (const o of goes) {
            const tv = V.of(o), head = { x: o.x, y: o.y - (tv.art.tall || 50) + 4 };
            let b = orbs.find(q => q.u === o && !q.e.drop);
            if (!b) { b = { u: o, e: Fx.kind('hpLullLight', { x0: at.x, y0: at.y, x1: head.x, y1: head.y - 12, fly: 0.36, seed: 11 + o.id, beat, ph: a.answer0, t0: L - 0.5, life: 0.5 }) }; orbs.push(b); }
            // the light sinks onto its head just before the hush, and is gone as it touches
            Object.assign(b.e, { drop: true, dropT: L - 0.06, x2: head.x, y2: head.y });
            b.e.life = L - b.e.t0;
            // (round 3: the veil goes before the SLEEP word and its icon settle over the head)
            Fx.kind('hpLullVeil', { x: head.x, y: head.y, t0: L - 0.06, life: 0.45, seed: o.id + 3 });
          }
          for (const b of orbs) if (!b.e.drop) { b.e.end = L - 0.3; b.e.life = L - b.e.t0; }
          a.hpOrbs = orbs;
        }
      }
      if (m === MOVES.sanctuary) {
        const lastL = a.blows[n - 1].L, gb = a.blows[n], doneT = gb.L - 0.72 + 0.04;
        // the call: a light let go from the lantern on each note, floating up, bobbing
        a.call.forEach((c, i) => { if (due('hpSf' + i, c.t)) Fx.kind('hpFloat', { x0: at.x, y0: at.y, x1: at.x - 10 + i * 5, y1: at.y - 9, fly: 0.6, beat, ph: c.t, seed: i * 3, r: 2, t0: c.t, life: 0.7 }); });
        // the dome, raised ring by ring with the answers (it reads their grades as they come)
        if (due('hpDomeT', a.answer0 - 0.3)) {
          const Hs = V.F.living('hero'), xs = Hs.map(u => V.of(u).x), ys = Hs.map(u => u.y);
          const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
          a.hpDome = Fx.kind('hpDome', { a, x: (x0 + x1) / 2, y: (y0 + y1) / 2 + 4, rx: (x1 - x0) / 2 + 30, ry: (y1 - y0) / 2 + 14, h: 96, doneT, fadeT: doneT + 0.24, t0: a.answer0 - 0.3, life: doneT + 0.75 - (a.answer0 - 0.3) });
        }
        a.blows.slice(0, n).forEach((b, i) => {
          if (!b.grade || !(b.grade === 'clean' || b.grade === 'good') || !due('hpSr' + i, b.pressT)) return;
          const D = a.hpDome; if (!D) return;
          Sfx.play('hpRing', 0.02);
          Fx.kind('hpFloat', { x0: at.x, y0: at.y, x1: D.x + (i % 2 ? 1 : -1) * D.rx * 0.5, y1: D.y - D.h * Math.sin([0, 0.42, 0.82, 1.18][i]) * 0.9, fly: 0.3, seed: i, r: 2, t0: b.pressT, life: 0.34 });
          V.lights.push({ x: D.x, y: D.y - D.h * 0.3 * i, r: 50, col: [255, 220, 160], a: 0.08, t0: b.pressT, life: 0.4 });
        });
        // the dome closes as the lantern goes up: its outline, the bell at the top, the chord rising
        if (due('hpDomeDone', doneT)) {
          const ans = a.blows.slice(0, n), hit = ans.some(q => q.grade === 'clean' || q.grade === 'good'), D = a.hpDome;
          if (hit && D) {
            D.whole = true;
            Sfx.play('hpDome', 0); Sfx.play('bell', 0.02, 3);
            [74, 78, 81, 86, 90].forEach((mm, i) => (typeof Chimes !== 'undefined' ? Chimes.ring(mm, 0.04 + i * 0.08, i === 4) : Sfx.play('bellHit', 0.04 + i * 0.08, 1 + i % 4)));
            V.lights.push({ x: D.x, y: D.y - 40, r: 110, col: [255, 220, 160], a: 0.14, t0: doneT, life: 0.9 });
            HeroFx.flashes.push({ t0: doneT + 0.02, life: 0.14, col: '#fff0c8', a: 0.1 });
            // and as it melts, its light comes down over each of them
            for (const u of V.F.living('hero')) { const hv = V.of(u); Fx.kind('hPetals', { x: hv.x, y: u.y - 52, w: 10, n: 8, fl: 1, T, seed: u.id, t0: doneT + 0.35, life: 0.9 }); }          // (v0.89.0: petals, C09)
          }
        }
      }
      if (m === MOVES.lanternComet) {
        const L0 = a.blows[0].L, hb = a.blows[n - 1], cb = a.blows[n];
        // the spin: the lantern's light trailing it round, its glow growing with each answer in time
        if (due('hpCswing', L0 - 0.08)) {
          const k = tt => a.blows.slice(0, n).filter(q => q.pressT !== null && q.pressT <= tt && (q.grade === 'clean' || q.grade === 'good' || !q.grade)).length / n;
          a.hpSwing = Fx.kind('hpSwing', { a, k, t0: L0 - 0.08, life: hb.L - L0 + 0.1 });
          Sfx.play('hpSwing', 0.04); Sfx.play('hpSwing', Math.max(0, L0 + 0.22 - t));
        }
        // the throw, on the last answer: the comet leaves the lantern; with any answer in time the clock slows as it
        // flies and the camera closes in, and it comes back to speed into the strike
        if (due('hpCthrow', hb.L)) {
          const inT = q => q.grade === 'clean' || q.grade === 'good' || (!q.grade && q.pressT !== null);
          const weak = !a.blows.slice(0, n).some(inT), tv = V.of(a.target), cx = { x: a.target.x - 6, y: a.target.y - (tv.art.hitY || 25) };
          const L = this.lampAt(a, hb.L) || at;
          a.hpComet = Fx.kind('hpComet', { x0: L.x, y0: L.y, x1: cx.x, y1: cx.y, fly: cb.L - hb.L, weak, t0: hb.L, life: cb.L - hb.L + 0.02 });
          Sfx.play('hpComet', 0); Sfx.play('whoosh', 0.02);
          V.lights.push({ x: L.x, y: L.y, r: 34, col: [255, 230, 180], a: 0.3, t0: hb.L, life: 0.14 });
          if (!weak) { V.slowmo = { t0: hb.L, P: COMET_SLOW, x: (L.x + cx.x) / 2 + 20, y: cx.y - 6, ex: cx.x }; Sfx.play('slowmo', 0); }
        }
      }
    },

    // An answer judged (after PartyFx.beat): Lullaby's lights leave the lantern, one for each answer in time.
    beat(V, e) {
      const a = e.act, g = e.grade;
      if (a.move !== MOVES.lullaby || !e.blow.def.answer || !(g === 'clean' || g === 'good')) return;
      const at = PartyFx.at(V, a.actor), E = V.F.living('enemy').slice().sort((p, q) => Math.abs(p.x - a.actor.x) - Math.abs(q.x - a.actor.x) || p.id - q.id);
      if (!E.length) return;
      a.hpOrbs = a.hpOrbs || [];
      const k = a.hpOrbs.length, o = E[k % E.length], tv = V.of(o), again = Math.floor(k / E.length), n = a.call.length;
      const x1 = o.x + (again ? (again % 2 ? 10 : -10) : 0), y1 = o.y - (tv.art.tall || 50) - 14 - again * 6;
      const L = a.blows[n].L, beat = n > 1 ? (a.call[n - 1].t - a.call[0].t) / (n - 1) : 0.6;
      a.hpOrbs.push({ u: o, e: Fx.kind('hpLullLight', { x0: at.x, y0: at.y, x1, y1, fly: 0.9, seed: 3 + k * 7, beat, ph: a.answer0, t0: e.t, life: L + 0.3 - e.t }) });
      V.lights.push({ x: x1, y: y1, r: 22, col: [255, 214, 150], a: 0.14, t0: e.t + 0.6, life: L - e.t - 0.6 });
    },

    // A blow of Lullaby or Sanctuary lands (it strikes no one: calm)
    calm(V, e) {
      const a = e.act, d = e.blow.def, t = e.t, g = e.grade, hit = g === 'clean' || g === 'good', hv = V.of(a.actor), at = PartyFx.at(V, a.actor);
      if (d.lull) {
        Sfx.play('hpLull', 0.02);
        V.lights.push({ x: at.x, y: at.y, r: 40, col: [255, 214, 150], a: 0.24, t0: t - 0.2, life: 0.6 });
        for (const o of a.lulled || []) {
          HP.sleeps[o.id] = { t0: t + 0.05 };
          const tv = V.of(o);
          V.lights.push({ x: o.x, y: o.y - (tv.art.tall || 50) + 4, r: 30, col: [255, 214, 150], a: 0.2, t0: t - 0.06, life: 0.7 });
          Fx.ring({ x: o.x, y: o.y, t0: t + 0.05, r0: 4, r1: 22, life: 0.6, ry: 0.3, tones: [T[3], T[2], T[1]] });
        }
        if (!(a.lulled || []).length) V.num(a.actor, null, 0, 'NO EFFECT', 'slow', t + 0.05);
        return;
      }
      if (d.grant && d.grant.id === 'regen') {
        if (!hit) { Sfx.play('hitMiss', 0); V.num(a.actor, null, 0, 'NO EFFECT', 'slow', t + 0.05); return; }
        // the dome's light settled on each of them: a soft glow, and a ring of it at their feet
        Sfx.play('mend', 0);
        for (const u of V.F.living('hero')) {
          const v = V.of(u);
          V.lights.push({ x: v.x, y: u.y - 24, r: 30, col: [255, 220, 160], a: 0.2, t0: t, life: 0.5 });
          Fx.ring({ x: v.x, y: u.y, t0: t, r0: 4, r1: 18, life: 0.5, ry: 0.3, tones: [T[4], T[3], T[2]] });
        }
      }
    },

    // The comet strikes (after the hit itself, View.heroLands: its number, recoil and sparks).
    land(V, e) {
      const a = e.act, d = e.blow.def, g = e.grade, hit = g === 'clean' || g === 'good', t = e.t;
      if (!d.comet) return;
      const c = V.contactAt(a), weak = a.hpComet && a.hpComet.weak;
      Fx.kind('hpBurst', { x: c.x, y: c.y, r: weak ? 22 : hit ? 46 : 30, t0: t, life: weak ? 0.24 : 0.36 });
      Fx.ring({ x: c.x, y: c.y, t0: t, r0: 4, r1: weak ? 20 : 40, life: 0.36, ry: 0.9, tones: [CT[0], CT[2], CT[3]] });
      Fx.ring({ x: a.target.x, y: a.target.y, t0: t + 0.03, r0: 6, r1: weak ? 26 : 54, life: 0.42, tones: [CT[1], CT[3], CT[4]] });
      V.lights.push({ x: c.x, y: c.y, r: weak ? 40 : 80, col: [255, 236, 190], a: weak ? 0.25 : 0.5, t0: t, life: 0.22 });
      Sfx.play('flare', 0); Sfx.play('thud', 0.01); if (!weak) Sfx.play('crit', 0.02);
      if (!weak) { HeroFx.flashes.push({ t0: t, life: 0.05, col: '#ffffff', a: 0.35 }, { t0: t + 0.05, life: 0.3, col: '#ffd27a', a: 0.14 }); V.shake = { t0: t, amp: g === 'clean' ? 5 : 3.5, dir: 1, len: 0.34 }; V.punch = { t0: t, amp: 0.08, x: c.x, y: c.y }; }
    },
  };

  // hand-offs from PartyFx (js/partyfx.js): each of hers runs after its own, for these three moves only
  const act0 = PartyFx.act, beat0 = PartyFx.beat, ally0 = PartyFx.ally, land0 = PartyFx.land;
  PartyFx.act = function (V, a, t, due, dir, strike) { HP.install(); act0.call(this, V, a, t, due, dir, strike); if (a.call && HP.ours(a)) HP.act(V, a, t, due); };
  PartyFx.beat = function (V, e) { beat0.call(this, V, e); if (HP.ours(e.act)) HP.beat(V, e); };
  PartyFx.ally = function (V, e) { if (e.blow.def.calm && HP.ours(e.act)) return HP.calm(V, e); return ally0.call(this, V, e); };
  PartyFx.land = function (V, e) { land0.call(this, V, e); if (HP.ours(e.act)) HP.land(V, e); };
  // her song's bells over her head go once the answers are done (her finales are long, and their words come there)
  const song0 = PartyFx.drawSong;
  PartyFx.drawSong = function (t, a) { const lb = a.blows[a.call.length - 1]; if (HP.ours(a) && lb && lb.grade && t > lb.L + 0.45) return; return song0.call(this, t, a); };
  window.HealPlus = HP;
})();

// (plan 60, 2026-12-16) the rework (Ash's, then Simon's) for Celestia. Her tolls were a snap: the staff lifted in 0.04 s and
// struck in 0.03, one drawing each, so the lantern never swung. Now the lift takes 0.08 s and the strike 0.08 s (her songs'
// fastest beats are a quarter second apart, so this is as long as they allow), each part of her on its own clock into it,
// drawn 60 times a second. When each toll lands is unchanged. And her weight goes from foot to foot with the song: back as
// she lifts, forward onto the toll, back onto the far foot for the toll on the other side, as if she were ringing a bell.
// Her stance is narrow, so the shifts are small. ?kit=old shows the old version.
if (typeof ANIM59 !== 'undefined' && ANIM59) (() => {
  castLive(HEAL_POSES, 'healer', ART.healer, castMover({ step: true, skip: true }));
  castRetime('healer', { want: (b, k) => k[1] === 'cmThrow' ? 0.1 : 0.08, wind: () => 0.08, follow: 0.12 });
  const P = HEAL_POSES, w = (x, ...n) => castWeigh(P, HEAL, x, n);
  w(0.33, 'tollUp', 'tossW', 'sendG', 'dzG');
  w(0.25, 'tollRU');                                 // the front knee comes up: on the back foot
  w(0.4, 'tollR', 'swB', 'raiseUp');
  w(0.5, 'tollO', 'raise', 'raiseF', 'dkG', 'dkU');
  w(0.56, 'dz', 'dzF', 'point', 'pointF');
  w(0.62, 'toll', 'tollF', 'swA', 'toss', 'tossF', 'flareOut', 'flareOutF', 'counter', 'cutC', 'followC');
  w(0.68, 'tollL', 'send', 'sendF');
  // Lantern Comet: coiled back hard, the throw thrown from the back foot to the front; Lullaby rocks foot to foot
  w(0.28, 'cmWind', 'cmCoil');
  castWeigh(P, HEAL, 0.6, ['cmThrow'], 2);          // (sunk into the throw: standing that tall she can't lean so far)
  castWeigh(P, HEAL, 0.64, ['cmFollow'], 2);
  w(0.6, 'cmWatch', 'lulF');
  w(0.4, 'lulB');
  // (plan 61) the rest of what she does. Taking a blow and hopping back off one, her weight goes back with it (they sat
  // forward, 62-67%, while she leant back); braced behind the staff, a little back on her heels.
  w(0.35, 'hop', 'hurt');
  w(0.42, 'guard', 'bracing');
  w(0.4, 'braced');
  // standing on one foot, the other knee up (the toll on the far side, wound up to send the light): her hips right over
  // the foot she stands on
  for (const n of ['tollRU', 'sendG']) {
    const p = P[n], G = castRig(HEAL, p), bW = G.back.F.x + (p.hx || 0), hx = bW + 1.5;
    Object.assign(p, { fb: bW - hx, hx });
  }
  // Lantern Comet: the staff swung up over her in 0.04 s (a snap of more than a quarter turn); now 0.09 s
  for (const b of MOVES.lanternComet.blows) for (let i = 0; i < b.keys.length; i++) if (b.keys[i][1] === 'cmSpinB' && b.keys[i][2] < 0.09) b.keys[i] = [b.keys[i][0], 'cmSpinB', 0.09, ...b.keys[i].slice(3)];
})();
