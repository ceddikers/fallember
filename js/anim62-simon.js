'use strict';
// (plan 62, docs/plan/62-the-wait-and-the-finish.md) Simon (step 4): the poses of each move put through the seven checks.
// Everything here is behind ANIM62 (js/fx.js); ?kit=61 shows the game as plan 61 left it. Hit times, press windows, hit
// counts, damage, costs and targets are never changed: only the poses, and when a key that is not a hit sets off.
// Measured with tools/motion62-run.js (docs/anim-pass/motion-62.csv); judged in tools/compare.html, frame by frame.
//
// Simon is quick (plan 61): his wait is small and fast, a glide back on the blade's edge with the point drawn in; after
// the hit the point flicks on past and he glides out of it, with a light knee at the end, never a heavy sink.
//   - the coil ends where the release begins: a wind-up that used to be reached and then held still (0.03-0.21 s) now
//     takes that time to get there, and the release into the hit is 0.10-0.15 s (was 0.09 for the thrusts);
//   - the follow-throughs carry on: they used to pull the point back a pixel and lift the hips on the frame after the
//     hit; now the point goes on 2 px, the chest on, the hips settle and the back heel comes up (new poses, *62);
//   - each move ends with a bottom: the knee gives (2-3 px) after the last hit, and he rises out of it into the flourish
//     or home;
//   - Passata, Remise and Blade Waltz open with the same glide thrust; each now draws the point in its own way (level,
//     from just above, from overhead), so the three don't trace one line.
// Left as they are: the teleport cuts and taps (Coup, Rend, Expose, Death Spiral, Last Curtain), Crossfire and the other
// pair moves (step 6), Lock Horns, and the spins drawn as the same pose mirrored (the camel spin's held turn is a spin).
// The point that flips under his hand in one drawing (a blade swung down past the floor: the rising cut, the spin's
// wind-up out of a low follow-through) is duelist.js duelAng's floor clamp, not a pose (a change for that file, not made here).
if (typeof ANIM62 !== 'undefined' && ANIM62) (() => {
  const P = DUEL_POSES, pose = (o, from) => castPose(Object.assign({}, from, o));
  // the moves that share a blow's keys (the unmasked Passata plays the masked one's)
  const ids = id => (id === 'duelString' ? ['duelString', 'duelChainBare'] : [id]).filter(m => MOVES[m]);
  // set blow i's keys in move id (own copies)
  const set = (id, i, keys) => { for (const m of ids(id)) MOVES[m].blows[i].keys = keys.map(k => k.slice()); };
  // the release into blow i's hit takes r seconds, and the key before it is reached as the release starts: it keeps the
  // moment it sets off, so what used to be a held, still pose becomes the wait itself
  const release = (id, i, r) => {
    for (const m of ids(id)) {
      const b = MOVES[m].blows[i], K = b.keys = b.keys.map(k => k.slice()), ki = K.findIndex(k => k[0] === 0 && k[3] === 'in');
      if (ki < 0) continue;
      K[ki][2] = r;
      const p = K[ki - 1];
      if (!p) continue;
      const d = -r - p[0];
      if (Math.abs(d) > 1e-6) { p[0] = -r; p[2] = +Math.max(0.03, p[2] + d).toFixed(3); }
    }
  };
  // swap one pose for another in blow i's keys
  const swap = (id, i, from, to) => { for (const m of ids(id)) for (const k of MOVES[m].blows[i].keys) if (k[1] === from) k[1] = to; };
  const tail = (id, keys) => { for (const m of ids(id)) MOVES[m].tail = keys.map(k => k.slice()); };

  // ---------------------------------------------------------------- the waits
  // Remise (the steady one) draws the point in high by his cheek and brings it down into line; Blade Waltz lifts the
  // blade round over his head as he sinks and brings it down into line on the first beat (ONE two three); Passata's
  // stays level (glG). (A low coil for the Waltz traced the same line as Feint's passata sotto, up off the floor.)
  P.glGr = pose({ rEx: -4, rEy: -22, rHx: 0, rHy: -24, wa: -24, lean: 0, tip: -2, lHy: -21 }, P.glG);
  P.glGw = pose({ rEx: -6, rEy: -23, rHx: -4, rHy: -27, wa: -115, lean: 0, tip: -4, lHx: -10, lHy: -18 }, P.glG);

  // ---------------------------------------------------------------- the carries
  // the point goes on past where it struck, the chest after it, the hips settle and the back heel comes up
  P.glF62 = pose({ rHx: P.gl.rHx + 2, rHy: P.gl.rHy - 0.5, lean: P.gl.lean + 1.5, fby: P.gl.fby + 1.5, drop: P.gl.drop + 0.5, lHx: P.gl.lHx - 1, lHy: -25 }, P.gl);
  P.baF62 = pose({ rHx: P.ba.rHx + 2, lean: P.ba.lean + 1, drop: P.ba.drop + 1, fby: 2, lHy: P.ba.lHy - 1 }, P.ba);
  P.psF62 = pose({ rHx: P.ps.rHx + 2, rHy: P.ps.rHy - 1, lean: P.ps.lean + 1, drop: P.ps.drop + 1 }, P.ps);
  P.flF62 = pose({ rHx: P.fl.rHx + 2, lean: P.fl.lean + 1, drop: P.fl.drop + 1, fby: 2 }, P.fl);

  // ---------------------------------------------------------------- the endings
  // the axel's landing: the point flicks on down through the cut (axFk), the standing knee gives (axSk), and he rises
  // out of it into the flourish or home
  P.axFk = pose({ rHx: P.axL.rHx + 1, rHy: P.axL.rHy + 2, wa: 30, lean: P.axL.lean + 1, drop: P.axL.drop + 1, fby: P.axL.fby + 1 }, P.axL);
  P.axSk = pose({ rHx: P.axL.rHx - 1, rHy: P.axL.rHy + 3, wa: 36, lean: P.axL.lean - 1, tip: 6, drop: P.axL.drop + 2.5, fby: 5, lHy: P.axL.lHy + 2 }, P.axL);
  // the spin cut's follow-through, the knee giving under it (Remise's last)
  P.spSk = pose({ drop: P.spCutF.drop + 2, fby: 5, lean: P.spCutF.lean - 1, rHy: P.spCutF.rHy + 1, wa: 30 }, P.spCutF);
  // the diving thrust: carried on into the floor, the front knee taking it
  P.dvF62 = pose({ rHx: P.dv.rHx + 2, lean: P.dv.lean + 1, drop: P.dv.drop + 2, fby: P.dv.fby + 1 }, P.dv);
  // the passata sotto at the end of Feint: further under, the free hand still on the floor
  P.psSk = pose({ rHx: P.ps.rHx + 2, rHy: P.ps.rHy - 1, lean: P.ps.lean + 1, drop: P.ps.drop + 2, lHy: P.ps.lHy - 2 }, P.ps);
  // the rising cut's hop comes down: he lands on it, knee bent (Crescent Veil)
  P.riLand = pose({ air: 0, drop: 3, lean: 2, tip: -2, ff: 9, fb: -6, rEx: 4, rEy: -24, rHx: 9, rHy: -29, wa: -80, lHx: -12, lHy: -17 }, P.riF);
  // Estoc: the hip carried past it, the point on, the hips down and the back heel up
  P.esF62 = pose({ rHx: P.es.rHx + 2, lean: P.es.lean + 1, drop: P.es.drop + 2 }, P.esF);
  // Fleche: the stop digs in a little deeper before he comes up out of it
  P.fcStop62 = pose({ drop: P.fcStop.drop + 2.5, lean: P.fcStop.lean + 1 }, P.fcStop);

  // ---------------------------------------------------------------- move by move
  // Passata (masked, and unmasked): the glide thrust's coil fills the held 0.11 s, the ballestra's 0.03 s; the axel
  // lands, flicks through and gives at the knee before the flourish
  release('duelString', 0, 0.12); swap('duelString', 0, 'glF', 'glF62');
  release('duelString', 2, 0.12); swap('duelString', 2, 'baF', 'baF62');
  set('duelString', 3, MOVES.duelString.blows[3].keys.filter(k => k[1] !== 'axF').concat([[0.1, 'axFk', 0.1, 'out'], [0.22, 'axSk', 0.12]]));
  // Passata (his first string): the fleche and the passata sotto get their coils' time; the dive's release 0.10 s
  release('duelChain', 0, 0.12); swap('duelChain', 0, 'flF', 'flF62');
  release('duelChain', 1, 0.12); swap('duelChain', 1, 'psF', 'psF62');
  release('duelChain', 3, 0.1);
  set('duelChain', 3, MOVES.duelChain.blows[3].keys.map(k => (k[1] === 'dvF' ? [0.1, 'dvF62', 0.1, 'out'] : k)));
  tail('duelChain', [[0.3, 'settle', 0.18], [0.48, 'home', 0.18]]);
  // Remise: its own coil, from above, over the 0.21 s it used to hold; the spin cut's knee gives at the end
  swap('remise', 0, 'glG', 'glGr'); release('remise', 0, 0.13); swap('remise', 0, 'glF', 'glF62');
  set('remise', 1, MOVES.remise.blows[1].keys.filter(k => k[1] !== 'spCutF').concat([[0.08, 'spCutF', 0.08, 'out'], [0.18, 'spSk', 0.1]]));
  // Tierce: the ballestra as Passata's; the axel's landing as Passata's
  release('tierce', 0, 0.12); swap('tierce', 0, 'baF', 'baF62');
  set('tierce', 2, MOVES.tierce.blows[2].keys.filter(k => k[1] !== 'axF').concat([[0.1, 'axFk', 0.1, 'out'], [0.22, 'axSk', 0.12]]));
  // Feint: the true thrust 0.12 s, carried on further under at the end
  release('feint', 0, 0.12);
  set('feint', 0, MOVES.feint.blows[0].keys.map(k => (k[1] === 'psF' ? [0.12, 'psSk', 0.12, 'out'] : k)));
  tail('feint', [[0.26, 'settle', 0.14], [0.42, 'home', 0.16]]);
  // Blade Waltz: its own coil, overhead, its release 0.15 s (a cut's arc into the thrust); the glide from behind waits through its landing instead of after it; the
  // axel's landing as Passata's. (The rising cut keeps 0.11 s: longer shows more drawings of the point dragged along the
  // floor before it flips forward, the clamp in duelist.js duelAng.)
  swap('waltz', 0, 'glG', 'glGw'); release('waltz', 0, 0.15); swap('waltz', 0, 'glF', 'glF62');
  release('waltz', 3, 0.12);
  set('waltz', 2, MOVES.waltz.blows[2].keys.map(k => (k[1] === 'wzDn' ? [+(MOVES.waltz.blows[3].at - 0.12 - MOVES.waltz.blows[2].at).toFixed(3), 'wzDn', 0.21, 'in'] : k)));
  set('waltz', 5, MOVES.waltz.blows[5].keys.filter(k => k[1] !== 'axF').concat([[0.1, 'axFk', 0.08, 'out'], [0.2, 'axSk', 0.1]]));
  // Crescent Veil: the rising cut's coil fills its held 0.09 s (the cut stays 0.11 s, as the Waltz's); down out of the
  // hop onto a bent knee before he settles
  release('veil', 1, 0.11);
  set('veil', 1, MOVES.veil.blows[1].keys.map(k => (k[1] === 'riF' ? [0.1, 'riF', 0.08, 'out'] : k)).concat([[0.22, 'riLand', 0.12, 'in']]));
  tail('veil', [[0.36, 'settle', 0.14], [0.54, 'home', 0.18]]);
  // Estoc: the draw starts taller, the point higher and further out, so the 0.24 s he tightens it (esG to esH) sinks him
  // 3 px, draws the point back 5 and lifts the front knee (it was two nearly equal poses); the stiff thrust 0.13 s; the
  // hips carried past and down
  P.esG62 = pose({ drop: P.esG.drop - 3, lean: P.esG.lean + 3, rEx: -6, rEy: -21, rHx: P.esG.rHx + 4, rHy: P.esG.rHy + 1, wa: -8, ffy: 2, tip: -2 }, P.esG);
  swap('estoc', 0, 'esG', 'esG62');
  release('estoc', 0, 0.13);
  set('estoc', 0, MOVES.estoc.blows[0].keys.map(k => (k[1] === 'esF' ? [0.16, 'esF62', 0.14, 'out'] : k)));
  // Arabesque: the blade raised behind his shoulder over the 0.11 s he used to hold it
  release('arabesque', 0, 0.12);
  // Fleche: the stop digs in
  swap('fleche', 0, 'fcStop', 'fcStop62');
})();
