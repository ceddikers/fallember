'use strict';
// (plan 62, step 8: docs/plan/62-the-wait-and-the-finish.md) four secret bosses: the Shrouded Man, the Saint, the One Wing
// (the two fused) and Nobody's four forms, put through the seven checks with the tools in js/anim62-foes.js (F62) and
// js/anim62-foes-c.js (F62c). Behind ANIM62; ?kit=61 shows plan 61. Hit times, windows, counts, damage, targets and the
// moves' plans never change: only poses, and when keys that are not hits set off.
//
// The Shrouded Man and the Saint were made tall and still on purpose (he holds his sword backhand under the cloak; her
// moonblade moves when she moves a hand, she never lifts it), so the pass is light: a long hold before a strike becomes a
// slow drift the same way the strike will go, the striking hand carries on a little past each hit, and after the last
// one they sink before they stand. No new wind-ups and no bigger swings.
// Nobody is left as he is: his moves are laid out when each one starts (by how many of you there are, nobody*-moves.js
// plans), so there are no keys here to change, and his stillness, hands in his pockets, is the point of him.
if (typeof ANIM62 !== 'undefined' && ANIM62 && typeof F62c !== 'undefined') (() => {
  const { rel, carry, bottom, coil, flat, own } = F62c;
  // ---- drift: a still stretch (a to b, the move's seconds, as the meter finds it) gets a slow move: the keys in it are
  // offset by d, a little more at each, and a key that only held now moves over the time since the one before. Keys after
  // it that hold the same pose keep the last offset, so nothing snaps back before the release.
  function drift(id, art, a, b, d) {
    const m = own(id), P = ART[art].poses, L = flat(m), ks = L.filter(e => e.abs > a + 0.02 && e.abs <= b + 0.2);
    if (!ks.length) return F62.warn(id, 'drift', a);
    let last = null, was = null;
    ks.forEach((e, n) => {
      const f = (n + 1) / ks.length, name = e.k[1] + '62d' + n + '_' + id, dd = {};
      for (const c in d) dd[c] = d[c] * f;
      if (!P[name]) F62.pose(art, name, e.k[1], dd);
      was = e.k[1]; e.k[1] = last = name;
      const i = L.indexOf(e); if ((e.k[2] || 0) < 0.02 && i > 0) e.k[2] = +(e.abs - L[i - 1].abs).toFixed(4);
    });
    for (let j = L.indexOf(ks[ks.length - 1]) + 1; j < L.length && !L[j].hit && L[j].k[1] === was; j++) L[j].k[1] = last;
  }
  F62c.ANG.shroud = ['pa']; F62c.ANG.saint = ['ra', 'la']; F62c.ANG.asone = ['pa', 'ra', 'fa'];

  // ---------------------------------------------------------------- the Shrouded Man
  if (ART.shroud && MOVES.shrHand) {
    // Close the Hand: he held his open hand still 0.66 s, then closed it on each one. Now it keeps closing slowly over
    // the wait; each closing carries on; a low point before he stands
    coil('shrHand', 'shroud', 0.25, 1);
    for (const t of [1.5, 1.92, 2.34, 2.76, 3.18]) carry('shrHand', 'shroud', t, 0.3);
    bottom('shrHand', 'shroud', 3);
    // Passes By: the last cut set off 0.11 s after the step before it; now straight on from it, and it carries on
    rel('shrWalk', 0.12); carry('shrWalk', 'shroud', 3.2, 0.3);
    // Star in the Hand, Between the Stars, Twice: the held gather drifts on into the strike; a low point after
    coil('shrStar', 'shroud', 0.25, 1); bottom('shrStar', 'shroud', 3);
    coil('shrDark', 'shroud', 0.25, 1);
    coil('shrTwice', 'shroud', 0.25, 1);
    // (the longer holds: the sword point drifts back a little and he settles, so he is never frozen)
    drift('shrHand', 'shroud', 0.64, 1.45, { pa: -8, drop: 1.5 });
  }

  // ---------------------------------------------------------------- the Saint
  if (ART.saint && MOVES.saiLook) {
    // Look at Me: the hand held 0.7 s before the first; now it drifts out over the wait. Each pass of the blade carries on
    // a little, and she sinks after the last
    coil('saiLook', 'saint', 0.25, 1);
    for (const t of [2.3, 2.92, 3.54, 4.16]) carry('saiLook', 'saint', t, 0.3);
    bottom('saiLook', 'saint', 3);
    // Five Moons: she held still 1.7 s while the moons gathered; now her hand rises slowly through it. Each moon sent
    // carries on
    coil('saiFive', 'saint', 0.25, 1);
    for (const t of [3.2, 3.8, 4.4, 5.0, 5.6]) carry('saiFive', 'saint', t, 0.3);
    // Give It Back: the hand held out 1 s drifts on; the push carries on; a low point after
    coil('saiGive', 'saint', 0.25, 1); carry('saiGive', 'saint', 2.9, 0.3); bottom('saiGive', 'saint', 3);
    // Cradle: the rocking stays as it is (a cradle is rocked, not struck); the held lift before it drifts on, the last
    // push carries on, and she sinks after
    coil('saiCradle', 'saint', 0.25, 1); carry('saiCradle', 'saint', 3.85, 0.3); bottom('saiCradle', 'saint', 3);
  }

  // ---------------------------------------------------------------- the One Wing
  if (ART.asone && MOVES.asoCut) {
    for (const id of ['asoCut', 'asoPull', 'asoShut', 'asoDrop', 'asoOrbit', 'asoSplit', 'asoBoat', 'asoNew']) coil(id, 'asone', 0.25, 1);
    // Through the Cut: each cut carries on; a low point after the last
    for (const t of [2.3, 3.05, 3.7]) carry('asoCut', 'asone', t, 0.3);
    bottom('asoCut', 'asone', 3);
    // Come Closer: no still gap before the second and third pulls
    rel('asoPull', 0.12); carry('asoPull', 'asone', 3.15, 0.3);
    // Shut the Moon: the first shut set off 0.1 s after the wind-up; each shut carries on; a low point after
    rel('asoShut', 0.12); for (const t of [2.15, 3.05, 4.55]) carry('asoShut', 'asone', t, 0.3);
    bottom('asoShut', 'asone', 3);
    // Drop by Drop: the last drop carries on; a low point after
    carry('asoDrop', 'asone', 5.95, 0.3); bottom('asoDrop', 'asone', 3);
    // Orbit: no gap before each pass; each pass carries on; a low point after the last
    rel('asoOrbit', 0.12); for (const t of [2.2, 2.75, 3.28, 3.78, 5.1]) carry('asoOrbit', 'asone', t, 0.3);
    bottom('asoOrbit', 'asone', 3);
    // The Boat: no gap before each oar stroke; a low point after
    rel('asoBoat', 0.12); bottom('asoBoat', 'asone', 3);
    // New Moon, Full Moon: the last strike carries on; a low point after
    bottom('asoNew', 'asone', 3);
    // (the longer holds: the near hand draws back and up a little and the body settles)
    const H = { rHx: -3, rHy: -3, drop: 1.5 };
    for (const [id, a, b] of [['asoCut', 1.61, 2.2], ['asoPull', 1.33, 1.99], ['asoNew', 6.95, 7.28]]) drift(id, 'asone', a, b, H);
  }
})();

// (plan 62, the sword jumps) Sable's blades turn through straight down too (js/foes/sable.js saTurn, the same rule as the
// rival's). She rests with her blades hanging down a lot, so every pose with a blade in that turn is set just outside it,
// on the side the old rule drew it: held, they look as they did; only a blade passing from one side to the other turns.
if (typeof ANIM62 !== 'undefined' && ANIM62 && typeof ART !== 'undefined' && typeof saRig === 'function' && typeof castFloorTurn === 'function') (() => {
  const A = ART.sableGC || ART.sable; if (!A) return;
  for (const p of Object.values(A.poses)) {
    const q = Object.assign({}, A.rest, p), G = saRig(q);
    for (const [h, c] of [[G.hand, 'wa'], [G.handL, 'wb']]) {
      const need = (-1.5 - h.y) / SA_BLADE, ang = q[c];
      if (typeof ang !== 'number' || need <= 0.05 || Math.sin(ang * D2R) <= need) continue;
      const lim = Math.asin(clamp(need, -1, 1)) / D2R, k = ((ang % 360) + 360) % 360, off = k - 90, W = Math.min(SA_TURN_W, 90 - lim);
      if (Math.abs(off) >= W) continue;
      p[c] = ang + ((Math.cos(ang * D2R) >= 0 ? 90 - W - 0.5 : 90 + W + 0.5) - k);
    }
  }
})();
