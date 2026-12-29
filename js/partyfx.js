'use strict';
// The later party members' effects (v0.26.0): the duelist's, the archer's and the healer's, each in their own
// colour and each with a cause you can see (a thrust's needle off the blade, an arrow that flies from the
// string, rings off a struck bell, light out of the lantern). Pixel art like the rest: whole pixels, short
// ramps, see-through in quarters only, hashed noise only (so they never touch a fight).
//
// A kit with fx (js/party-moves.js) is drawn here and not by HeroFx (his fire) or MageFx (her spells): View
// and HeroFx hand over at act (each frame of a move), beat (a toll or a charge key judged), land (a blow) and
// ally (a blow laid on the party).

// (v0.27.2) a golden Mark's tones, dark to light
const GOLD_TONES = ['#3e1c14', '#7a4418', '#c07a24', '#ffd27a', '#fff4c8'];
const i0 = (a, b) => a.blows.indexOf(b) + 1;          // (a blow's place in its move, as a seed)
const PFX = {
  duelist: ['#1a0a34', '#4a2090', '#a060ff', '#e2ccff', '#ffffff'],
  archer: ['#0e2408', '#2e6a1c', '#7ac84a', '#d8f8c0', '#ffffff'],
  healer: ['#3a2008', '#a8701c', '#f0a830', '#ffe9a8', '#ffffff'],
  ash: ['#1a1620', '#3a3644', '#6a6676', '#a8a4b0', '#d8d4dc'],
};
const ARROW_FLY = 0.05;
// (v0.28.1) The slow motion of the duelist's Mark-spending strikes (the user: "since the consume moves are all done
// in the start, make their animations look epic with slow-mo/tasteful visual effects"): the clock slows to rate as
// the Marks are drawn to the point (prep), speeds back up into the strike (hit), holds on contact, then eases out.
const DUEL_SLOW = { rate: 0.3, inT: 0.06, prep: 0.27, hit: 0.32, stop: 0.06, stopT: 0.035, outT: 0.4, zoom: 2.0, punch: 2.25, dark: 0.42 };          // seconds an arrow is in the air (it lands with the blow)

const PartyFx = {
  of(u) { const K = KITS[u.kind]; return K && K.fx ? K.fx : null; },
  tones(u) { return PFX[this.of(u)] || PFX.ash; },
  // where her arrow leaves from, or her lantern is, on the stage
  at(V, u) { const v = V.of(u); return V.bladeAt(v); },
  // (v0.89.0) the duelist's rapier on the stage, as drawn now: g its guard, p its point
  edgeAt(V, u) {
    const v = V.of(u), b = V.bladeAt(v);
    if (!v.art.edge || !v.p) return { g: { x: b.x - V.dirOf(u) * 14, y: b.y }, p: b };
    const [g, p] = v.art.edge(v.p), f = v.flip ? -1 : 1;
    return { g: { x: v.x + g.x * f, y: v.y + v.lift + g.y }, p: { x: v.x + p.x * f, y: v.y + v.lift + p.y } };
  },
  // (v0.89.0) a glint run down his rapier (C07's gather row), from the guard to the point as it is at t
  glint(V, u, t0, life, s, T) { const E = this.edgeAt(V, u); return Fx.kind('dGlint', { x0: E.g.x, y0: E.g.y, x1: E.p.x, y1: E.p.y, s, T, t0, life }); },

  // (v0.29.2, the user: "change colors of the animation based on how many oranges") the golden Marks' share of a
  // flurry: of its N passes, the first round(N x golden/all) burn gold, the rest violet (red for Rend); all
  // golden, all gold. k: how many of n go gold.
  goldOf(a, n) { const m = a.target.marks || 0, g = Math.min(m, a.target.gold || 0); return m ? Math.round(n * g / m) : 0; },
  passTones(a, b, T, red) {
    const P = a.blows.filter(q => q.def.blink), i = P.indexOf(b), gold = i >= 0 && i < this.goldOf(a, P.length);
    if (red) return gold ? ['#3a1008', '#a0401a', '#ff9a3a', '#ffd27a', '#fff4c8'] : ['#2a0610', '#8a1a22', '#e8503a', '#ffb0a0', '#ffffff'];
    return gold ? GOLD_TONES : T;
  },

  // Each frame while one of them acts.
  act(V, a, t, due, dir, strike) {
    const who = this.of(a.actor), T = PFX[who], hv = V.of(a.actor);
    // (v0.27.0) her song: the bell rings each note of the call, and each answer as it is pressed
    if (a.call) {
      const at = this.at(V, a.actor);
      for (const k of [0.5, 0.25]) if (a.answer0 - k > a.call[a.call.length - 1].t + 0.1 && due('tick' + k, a.answer0 - k)) Sfx.play('ui', a.answer0 - k - t);
      a.call.forEach((c, i) => {
        if (!due('call' + i, c.t)) return;
        if (typeof Chimes !== 'undefined') Chimes.ring(c.m, c.t - t); else Sfx.play('bellHit', c.t - t, 1 + i % 4);
        Fx.kind('pChime', { x: at.x, y: at.y, n: 2, T, t0: c.t, life: 0.4 });
        V.lights.push({ x: at.x, y: at.y, r: 34, col: KITS[a.actor.kind].glow, a: 0.25, t0: c.t, life: 0.2 });
      });
      a.blows.forEach((b, i) => {
        if (!b.def.answer || b.pressT === null || !due('ans' + i, b.pressT)) return;
        const g0 = fightGrade(V.F, b.pressT - b.L);
        if (g0 === 'miss' || b.grade === 'wrong') { Sfx.play('hitMiss', b.pressT - t); return; }
        if (typeof Chimes !== 'undefined') Chimes.ring(b.note, b.pressT - t, g0 === 'clean'); else Sfx.play('bellHit', b.pressT - t, 1 + i % 4);
      });
    }
    // (v0.27.0) the mask flicked off: a glint where his hand lets it go, a bright little chime
    if (a.unmask && a.actor.bareAt !== undefined && due('unmask', a.actor.bareAt)) {
      const at = { x: hv.x - dir * 8, y: hv.y - 52 };
      Fx.kind('dGlint', { x0: at.x, y0: at.y, x1: at.x, y1: at.y, s: 7, T, t0: a.actor.bareAt, life: 0.4 });
      Fx.kind('flare', { x: at.x, y: at.y, r: 12, ang: -35, life: 0.22, t0: a.actor.bareAt });
      V.lights.push({ x: at.x, y: at.y, r: 30, col: [230, 200, 255], a: 0.35, t0: a.actor.bareAt, life: 0.2 });
      // (v0.28.1: no word for it; the user meant the flick should feel "wacha". A snap of light off the mask, a ring
      // out from his face, the mask's glint spinning away, a jolt)
      const tb = a.actor.bareAt;
      Fx.ring({ x: at.x, y: at.y, t0: tb, r0: 3, r1: 24, life: 0.26, ry: 0.9, tones: [T[4], T[3], T[2]] });
      Fx.sparks({ x: at.x, y: at.y, dx: -dir, dy: -0.8, n: 8, speed: 120, t0: tb, tones: ['#ffffff', T[3], T[2]] });
      HeroFx.flashes.push({ t0: tb, life: 0.05, col: '#e2ccff', a: 0.18 });
      V.shake = { t0: tb, amp: 1.6, dir: -dir, len: 0.14 };
      V.num(a.actor, null, 0, 'CRIT DMG +' + BARE_CDMG + '%', 'word', tb + 0.2);
      Sfx.play('bellHit', a.actor.bareAt - t);
    }
    // (v0.28.1) the charge-up: as he draws back, a light gathers on him; each right key flares at the blade, gold
    // for a golden Mark's share, and the light grows; the last key, a burst
    if (a.str) {
      const S = a.str, at = this.at(V, a.actor);
      if (due('chg', S.t0)) V.lights.push({ follow: hv, r: 30, col: KITS[a.actor.kind].glow, a: 0.22, t0: S.t0, life: S.T, grow: true });
      // (v0.29.1) ribbons of violet swirling round him while the string is open (laid down a little at a time, so
      // they stop when it closes)
      if (S.i < S.keys.length && t < S.t0 + S.T && t >= S.t0 && (!a.swirlTo || t > a.swirlTo - 0.04)) { a.swirlTo = t + 0.2; Fx.kind('dSwirl', { x: hv.x, y: hv.y - 14, T, G: GOLD_TONES, gk: this.goldOf(a, 3), t0: t, life: 0.2 }); }
      S.fx = S.fx || 0;
      while (S.fx < S.i) {
        const k = S.fx++, tt = S.at[k], last = k === S.keys.length - 1, C = k < (a.target.gold || 0) ? GOLD_TONES : T;
        this.glint(V, a.actor, tt, last ? 0.42 : 0.26, last ? 9 : 5 + k, C);
        if (last) Fx.kind('dCross', { x: at.x, y: at.y, r: 12, a: 40, T: C, dir: hv.flip ? -dir : dir, hold: 0.4, seed: 3, t0: tt, life: 0.4 });
        V.lights.push({ follow: hv, r: 26 + k * 4, col: KITS[a.actor.kind].glow, a: 0.3, t0: tt, life: 0.16 });
        if (last) Fx.ring({ x: hv.x, y: hv.y - 20, t0: tt, r0: 6, r1: 40, life: 0.32, ry: 0.9, tones: [C[4], C[3], C[2]] });
      }
    }
    // (v0.29.2) the flourish at the end of a builder: a glint off the point as he brings it up before his face
    const m = a.move;
    if (m.flourish && a.done && !a.cut && !a.unmask && !a.remask && due('glint', a.lastL + (a.tailLate || 0) + m.flourish)) {          // (v0.57.2: + the tail's wait)
      const tm = a.lastL + (a.tailLate || 0) + m.flourish, at = V.bladeAt(hv);
      this.glint(V, a.actor, tm, 0.34, 8, T);
      V.lights.push({ x: at.x, y: at.y - 10, r: 24, col: [230, 210, 255], a: 0.3, t0: tm, life: 0.2 });
      Sfx.play('ting', tm - t);
    }
    // (v0.28.1) a move that spends Marks: once its keys are in and its strike is set, the set piece
    const fb = a.str && a.blows[0].grade ? a.blows.find(q => q.def.reap || q.def.rend || q.def.expose) : null;
    if (fb && !a.spendFx && fb.at === null && a.target.marks > 0) { a.spendFx = true; this.spendSet(V, a, fb, t, dir); }
    // (v0.28.1) the mask set back on: a soft violet glint across it as it touches, and a low chime
    if (a.remask && a.actor.maskAt !== undefined && due('remask', a.actor.maskAt)) {
      const at = { x: hv.x + dir * 2, y: hv.y - 50 }, tm = a.actor.maskAt;
      Fx.kind('dGlint', { x0: at.x, y0: at.y, x1: at.x, y1: at.y, s: 6, T, t0: tm, life: 0.36 });
      Fx.kind('flare', { x: at.x, y: at.y, r: 10, ang: 20, life: 0.2, t0: tm });
      V.lights.push({ x: at.x, y: at.y, r: 26, col: [200, 170, 255], a: 0.3, t0: tm, life: 0.2 });
      V.num(a.actor, null, 0, 'MASK ON', 'word', tm + 0.04);
      Sfx.play('bellHit', tm - t, 1);
    }
    a.blows.forEach((b, i) => {
      if (a.done && i >= a.bi) return;
      const d = b.def;
      // (v0.29.0) a spin: a ring of the blade's light round him at the waist as he turns
      if (d.twirl && due('tw' + i, b.L - d.twirl)) {
        this.whirl(hv, b, d.twirl, d.low ? 14 : 23, T, dir);          // (v0.89.1, plan 43: the blade's own ribbon; it was a thin ring)
        Fx.kind('motes', { x: hv.x, y: hv.y - 18, w: 14, n: 8, tones: ['#ffffff', T[3], T[2]], t0: b.L - d.twirl, life: d.twirl + 0.3 });
      }
      if (d.twirl && due('twx' + i, b.L - 0.02)) Fx.kind('dShards', { x: hv.x, y: hv.y - (d.low ? 12 : 20), n: 12, r: 22, r0: 16, T, seed: i + 4, t0: b.L - 0.02, life: 0.3 });
      // (v0.89.1, plan 43) the turns with no twirl of their own (his unmasked string, Feint, Blade Waltz, Crescent Veil)
      if (d.turn && due('tn' + i, b.L - d.turn)) this.whirl(hv, b, d.turn, 23, T, dir);
      // ...the ribbon his blade leaves along the way it really went, in every standing cut of his
      if (who === 'duelist' && !d.beat && !d.thrust && !d.blink && !d.tap && !d.body && !d.partner && !a.move.pair && i < a.blows.length) {
        const kf = d.keys.find(k => k[0] === 0), w0 = kf ? kf[2] : 0.045;
        if (kf && due('sweep' + i, b.L - w0)) {
          const P = V.bladePath(a, d);
          if (P) { const ps = v0 => (a.target.x - strike.x) * 2 * v0, K = ART.duelist.poses[kf[1]], bk = K.bk || 0, f = (K.fl || 0) > 0.5 ? -1 : 1, kn = d.keys.find(k => k[0] > 0);
            Fx.kind('dSweep', { pts: P.pts.map(q => [strike.x + (q[0] - strike.x) * f + ps(bk), q[1], strike.x + (q[2] - strike.x) * f + ps(bk), q[3]]), k: P.k, w: w0, f: kn ? Math.min(0.12, kn[0]) : 0.1, T, seed: i + 2, big: !!d.reap, t0: b.L - w0, life: w0 + 0.2 }); }
        }
      }
      // Feint's false thrust: the light of it goes out to them without the blade, and breaks like glass
      if (d.sham && due('sham' + i, b.L - d.sham)) {
        const E = this.edgeAt(V, a.actor);
        Fx.kind('dSham', { x: E.g.x + dir * 8, y: E.g.y - 2, dir, len: 50, T, t0: b.L - d.sham, life: 0.36 });
        Sfx.play('whoosh', 0); Sfx.play('ting', 0.1);
      }
      // Estoc: the light drawn into the point while he holds it back
      if (d.plateCut && who === 'duelist' && due('est' + i, b.L - 0.26)) Fx.kind('dDrawn', { at: () => this.edgeAt(V, a.actor).p, dir, T, t0: b.L - 0.26, life: 0.24 });
      // Last Curtain: the light over him as he bows to the house, and again with his back turned
      if (d.ult === 'charge' && who === 'duelist' && due('house' + i, b.L + 0.1)) Fx.kind('dSpot', { v: hv, floor: true, T, t0: b.L + 0.1, life: 0.72 });
      if (d.ult === 'fall' && who === 'duelist' && due('bow' + i, b.L - 0.66)) { Fx.kind('dSpot', { v: hv, floor: true, T, t0: b.L - 0.66, life: 0.64 }); V.lights.push({ follow: hv, r: 40, col: [200, 170, 255], a: 0.25, t0: b.L - 0.66, life: 0.64 }); }
      // (v0.29.2) the skate's hiss as he glides in
      if (d.glide && due('sk' + i, b.L - 0.24)) Sfx.play('skate', 0);
      // (v0.29.0) a blink: violet shards where he was, a flash where he comes out
      if (d.blink && due('bv' + i, b.L - 0.06)) {
        const PT = this.passTones(a, b, T, d.line && d.line.red);
        Fx.kind('dShards', { x: hv.x, y: hv.y - 22, n: 10, r: 16, T: PT, seed: i, t0: b.L - 0.06, life: 0.26 });
        Fx.kind('dStreaks', { x: hv.x, y: hv.y, dir: hv.flip ? -dir : dir, T: PT, seed: i, t0: b.L - 0.06, life: 0.2 });
        Fx.star({ x: hv.x, y: hv.y - 22, t0: b.L - 0.06, size: 7, life: 0.08 });
        Sfx.play('whoosh', 0);
      }
      if (d.blink && due('ba' + i, b.L - 0.028)) {
        Fx.star({ x: hv.x, y: hv.y - 22, t0: b.L - 0.028, size: 6, life: 0.07 });
        Fx.kind('dShards', { x: hv.x, y: hv.y - 22, n: 6, r: 8, r0: 10, T: this.passTones(a, b, T, d.line && d.line.red), seed: i + 9, t0: b.L - 0.028, life: 0.14 });
        V.lights.push({ x: hv.x, y: hv.y - 22, r: 30, col: [190, 150, 255], a: 0.25, t0: b.L - 0.028, life: 0.12 });
      }
      // (v0.89.0, C08 row 1) the draw: the arrow lit on the string, green wind curling in round its head
      if (d.arrow && d.wind < -0.2 && !d.rain && due('adraw' + i, b.L + d.wind)) {
        const who = a.actor, aw = -d.wind - ARROW_FLY;
        Fx.kind('aDraw', { dir, len: d.arrow > 1 ? 20 : 16, T, t0: b.L + d.wind, life: aw, at: () => this.at(V, who) });
        // (v0.89.1, plan 43) Gale Shot and Wingbeat: the wind itself wound round the arrow, turn on turn; Heartseeker: the
        // light on the point beats like a heart, quicker toward the end
        if (d.gale) Fx.kind('aCoil', { dir, T, t0: b.L + d.wind + 0.1, life: aw - 0.1, at: () => this.at(V, who) });
        if (d.plateCut) for (const s of [0.95, 0.62, 0.36, 0.16]) if (s < aw) Fx.kind('aBeat', { T, r: 22 - s * 8, t0: b.L - ARROW_FLY - s, life: 0.2, at: () => this.at(V, who) });
      }
      // (v0.89.1, plan 43) Arrow Rain: a flight of them comes down slantwise over the ground the enemies stand on, the ones
      // meant for an enemy landing with the blow, the rest a moment either side; they stand in the floor a while after
      if (d.rain && !d.star && due('rain' + i, b.L - 0.16)) {
        const E = V.F.living('enemy'); if (!E.length) E.push(a.target);
        const x0 = Math.min(...E.map(u => u.x)) - 34, x1 = Math.max(...E.map(u => u.x)) + 30, ys = E.map(u => u.y);
        Fx.kind('aVolley', { hits: E.map(u => [u.x - dir * 4, u.y - (V.of(u).art.hitY || 25)]), x0, x1, y0: Math.min(...ys) - 9, y1: Math.max(...ys) + 9, n: 14 + d.rain * 5, dir, T, seed: i * 5 + 1, t0: b.L - 0.16, at: 0.16, life: 0.95 });
      }
      // an arrow leaves the string a moment before it lands (one for every enemy when it strikes them all)
      if (d.arrow && due('arrow' + i, b.L - ARROW_FLY)) {
        const from = this.at(V, a.actor), all = a.move.all ? V.F.living('enemy') : [a.target];
        Sfx.play('twang', b.L - ARROW_FLY - t);
        for (const u of all) {
          const tv = V.of(u), y1 = u.y - (tv.art.hitY || 25) + (d.low ? 12 : 0);
          if (!d.rain && !d.star) Fx.kind('pArrow', { x0: from.x, y0: from.y, x1: u.x - dir * 5, y1, fly: ARROW_FLY, t0: b.L - ARROW_FLY, life: ARROW_FLY + 0.03, T, big: !!(d.gale || d.star), seed: i });
        }
      }
      // (shot at the sky: it goes up out of sight, and comes down with the blows after it)
      if (d.sky && due('sky' + i, b.L)) { const from = this.at(V, a.actor); Fx.kind('pArrow', { x0: from.x, y0: from.y, x1: from.x + dir * 60, y1: from.y - 240, fly: 0.16, t0: b.L, life: 0.18, T, seed: i }); }
      // (v0.45.0) her lore, each with its own trace:
      // Gore Shot: dust kicked back from her feet as she lunges, and the heavy arrow punching out the back of its one target
      if (d.gore && due('gore' + i, b.L)) {
        const hv = V.of(a.actor);
        Fx.dust({ x: hv.x, y: hv.y, dir: -dir, n: 8, t0: b.L }); Fx.dust({ x: hv.x - dir * 6, y: hv.y, dir: -dir, n: 5, t0: b.L + 0.04 });
        V.shake = { t0: b.L + 0.02, amp: 3.5, dir, len: 0.24 };
      }
      // Wingbeat: green feathers off her as she hops and flings her arms out, a gust on each of them
      if (d.wing && due('wingup' + i, b.L - 0.3)) { const hv = V.of(a.actor); Fx.kind('aLeaves', { x: hv.x, y: hv.y - 20, n: 6, m: 4, T, seed: 4, t0: b.L - 0.3, life: 0.7 }); Fx.dust({ x: hv.x, y: hv.y, dir: 1, n: 4, t0: b.L - 0.3 }); Fx.dust({ x: hv.x, y: hv.y, dir: -1, n: 4, t0: b.L - 0.3 }); }
      if (d.wing && due('wing' + i, b.L)) {
        const at = this.at(V, a.actor);
        Fx.kind('aStar', { x: at.x, y: at.y, r: 22, n: 14, T, seed: 6, t0: b.L, life: 0.4 });
        for (const u of V.F.living('enemy')) Fx.kind('aWings', { x0: at.x + dir * 10, y0: at.y, x1: u.x + dir * 34, y1: u.y - (V.of(u).art.hitY || 25), dir, T, seed: u.id, t0: b.L - 0.02, life: 0.36 });          // (v0.89.1, plan 43: a pair of wings, from her arms through each of them; it was straight bars)
      }
      // Stoneskin: the arrow set in the ground at the ally's feet, and stone climbing them in rings
      if (d.stone && due('stone' + i, b.L - 0.1)) { const from = this.at(V, a.actor), tv = V.of(a.target); Fx.kind('pArrow', { x0: from.x, y0: from.y, x1: tv.x + dir * 8, y1: tv.y - 1, fly: 0.1, t0: b.L - 0.1, life: 0.12, T, seed: i }); }
      if (d.stone && due('stoneup' + i, b.L)) {
        const tv = V.of(a.target), ST = ['#e8e2d2', '#aaa294', '#7a7268', '#504842', '#241e1e'];
        Fx.dust({ x: tv.x, y: tv.y, dir: 1, n: 6, t0: b.L }); Fx.dust({ x: tv.x, y: tv.y, dir: -1, n: 6, t0: b.L });
        for (const back of [true, false]) Fx.kind('aStoneUp', { x: tv.x, y: tv.y, ST, seed: 4, back, floor: back, t0: b.L, life: 0.9 });          // (v0.89.1, plan 43: slabs of rock that close over them; it was three rings)
        V.shake = { t0: b.L + 0.02, amp: 2, dir: 0, down: true, len: 0.2 };
        Fx.kind('motes', { x: tv.x, y: tv.y - 4, w: 16, n: 8, tones: [ST[0], ST[1], ST[2]], t0: b.L + 0.05, life: 0.55 });
      }
      // Shell Ward: the arrow comes back down as light, and a shell closes over each of them
      if (d.shellw && due('shellw' + i, b.L + 0.3)) {
        const SH = ['#ffffff', '#d8f0ff', '#8ac8e8', '#3a78a8'];
        for (const u of V.F.living('hero')) {
          const tv = V.of(u);
          Fx.kind('pArrow', { x0: tv.x, y0: tv.y - 200, x1: tv.x, y1: tv.y - 30, fly: 0.08, t0: b.L + 0.22, life: 0.1, T, seed: i + u.id });
          Fx.kind('aScute', { x: tv.x, y: tv.y, SH, t0: b.L + 0.3, life: 0.75 });          // (v0.89.1, plan 43: a shell, plate by plate from the crown down; it was a ring)
          Fx.kind('wispBurst', { x: tv.x, y: tv.y - 18, n: 8, r: 16, tones: SH, t0: b.L + 0.3, life: 0.34 });
          V.lights.push({ x: tv.x, y: tv.y - 18, r: 34, col: [150, 210, 240], a: 0.28, t0: b.L + 0.3, life: 0.3 });
        }
      }
      // the falling star: its light gathers high over them before it comes down
      if (d.star && due('starlit' + i, b.L - 0.5)) {
        V.lights.push({ x: a.target.x, y: a.target.y - 120, r: 70, col: KITS[a.actor.kind].glow, a: 0.3, t0: b.L - 0.5, life: 0.5, grow: true });
        Fx.kind('aComet', { x0: a.target.x - dir * 78, y0: a.target.y - 176, x1: a.target.x - dir * 2, y1: a.target.y - 14, dir, T, t0: b.L - 0.24, life: 0.25 });          // (v0.89.1, plan 43)
        Sfx.play('whoosh', Math.max(0, b.L - 0.26 - t));
      }
      // (v0.89.1, plan 43) her light sent: Lantern Song's answer to the enemy, Lantern's Blessing to one of the party. It leaves
      // the lantern as she swings it and is there as the blow lands.
      if ((d.light || d.bless) && a.move.song && due('song' + i, b.L - 0.2)) {
        const u = a.target, who = a.actor, to = d.bless ? { x: u.x, y: u.y - 52 } : { x: u.x - dir * 6, y: u.y - (V.of(u).art.hitY || 25) };
        Fx.kind('hSong', { at: () => this.at(V, who), x1: to.x, y1: to.y, up: d.bless ? 26 : 18, fly: 0.2, T, t0: b.L - 0.2, life: 0.5 });
        Sfx.play('whoosh', Math.max(0, b.L - 0.2 - t));
      }
      // the dawn coming: light climbs behind the enemies before it breaks
      if (d.dawn && due('dawn' + i, b.L - 0.55)) {
        const E = V.F.living('enemy'), cx = E.length ? E.reduce((n, u) => n + u.x, 0) / E.length : a.target.x;
        Fx.kind('hDawn', { x: cx, y: Math.min(...E.map(u => u.y), a.target.y) - 3, t0: b.L - 0.55, life: 1.6, at: 0.55, T, floor: true });          // (v0.89.1, plan 43: it opens as a flower; it was a flat-bottomed half disc)
        V.lights.push({ x: cx, y: a.actor.y - 30, r: 150, col: [255, 210, 130], a: 0.4, t0: b.L - 0.55, life: 1.4, grow: true });
      }
    });
  },

  // A toll (a beat of the healer's), or a charge key of an ultimate, is judged.
  beat(V, e) {
    const a = e.act, g = e.grade, hit = g === 'clean' || g === 'good', hv = V.of(a.actor), T = PFX[this.of(a.actor)], at = this.at(V, a.actor), d = e.blow.def;
    if (d.answer) {
      // an answer judged: rings off the lantern when it was in time (its sound rang as it was pressed)
      if (hit) {
        Fx.kind('pChime', { x: at.x, y: at.y, n: g === 'clean' ? 3 : 2, T, t0: e.t, life: 0.42 });
        Fx.kind('hLantern', { at: () => this.at(V, a.actor), x: at.x, y: at.y, r: g === 'clean' ? 14 : 10, T, t0: e.t, life: 0.36 });
        Fx.ring({ x: a.actor.x + V.dirOf(a.actor) * 9, y: a.actor.y, t0: e.t, r0: 3, r1: g === 'clean' ? 30 : 20, life: 0.34, tones: [T[4], T[3], T[2]] });
        V.lights.push({ x: at.x, y: at.y, r: g === 'clean' ? 46 : 32, col: KITS[a.actor.kind].glow, a: g === 'clean' ? 0.4 : 0.25, t0: e.t, life: 0.24 });
      } else { if (e.blow.pressT === null) Sfx.play('hitMiss', 0); Fx.sparks({ x: at.x, y: at.y, dx: 0, dy: -1, n: 3, speed: 40, t0: e.t, tones: [PFX.ash[4], PFX.ash[3], PFX.ash[2]] }); }
      V.readout.push({ i: e.blow.i, d: e.d, grade: g, what: 'note' }); if (V.readout.length > 3) V.readout.shift();
      return;
    }
    if (d.toll) {
      // the bell: rings of sound off the lantern, a ring along the floor from the staff's foot, its light up
      Sfx.play(hit ? 'bellHit' : 'hitMiss', 0, d.toll);
      if (hit) {
        Fx.kind('pChime', { x: at.x, y: at.y, n: g === 'clean' ? 3 : 2, T, t0: e.t, life: 0.42 });
        Fx.kind('hLantern', { at: () => this.at(V, a.actor), x: at.x, y: at.y, r: g === 'clean' ? 14 : 10, T, t0: e.t, life: 0.36 });
        Fx.ring({ x: a.actor.x + V.dirOf(a.actor) * 9, y: a.actor.y, t0: e.t, r0: 3, r1: g === 'clean' ? 30 : 20, life: 0.34, tones: [T[4], T[3], T[2]] });
        V.lights.push({ x: at.x, y: at.y, r: g === 'clean' ? 46 : 32, col: KITS[a.actor.kind].glow, a: g === 'clean' ? 0.4 : 0.25, t0: e.t, life: 0.24 });
      } else Fx.sparks({ x: at.x, y: at.y, dx: 0, dy: -1, n: 3, speed: 40, t0: e.t, tones: [PFX.ash[4], PFX.ash[3], PFX.ash[2]] });
      V.readout.push({ i: e.blow.i, d: e.d, grade: g, what: 'toll' }); if (V.readout.length > 3) V.readout.shift();
      return;
    }
    // any other charge key: a flare at the weapon in their colour
    Sfx.play(g === 'clean' ? 'hitClean' : hit ? 'hitGood' : 'hitMiss');
    if (hit) {
      const who = this.of(a.actor);
      if (who === 'duelist') this.glint(V, a.actor, e.t, 0.3, g === 'clean' ? 8 : 6, T);
      else if (who === 'archer') Fx.kind('aStar', { x: at.x, y: at.y, r: g === 'clean' ? 13 : 9, n: 10, T, seed: 2, t0: e.t, life: 0.26 });
      else Fx.kind('hLantern', { at: () => this.at(V, a.actor), x: at.x, y: at.y, r: g === 'clean' ? 14 : 10, T, t0: e.t, life: 0.3 });
      V.lights.push({ follow: hv, r: g === 'clean' ? 56 : 38, col: KITS[a.actor.kind].glow, a: 0.35, t0: e.t, life: 0.2 });
    } else Fx.sparks({ x: at.x, y: at.y, dx: 0, dy: -1, n: 3, speed: 40, t0: e.t, tones: [PFX.ash[4], PFX.ash[3], PFX.ash[2]] });
  },

  // One of their blows has landed on an enemy (after View.heroLands' own sparks, number and recoil).
  land(V, e) {
    const a = e.act, d = e.blow.def, g = e.grade, hit = g === 'clean' || g === 'good', dir0 = V.dirOf(a.actor), c = V.contactAt(a), who = this.of(a.actor), T = PFX[who], t = e.t;
    // (v0.89.1, plan 43) struck from behind them (Blade Waltz, Last Curtain), everything goes the way he faces
    const pz = d.keys && KITS[a.actor.kind] && ART[KITS[a.actor.kind].art].poses[(d.keys.find(k => k[0] === 0) || [])[1]], back = who === 'duelist' && pz && !d.line && (pz.fl || 0) > 0.5, dir = back ? -dir0 : dir0;
    if (back) c.x += dir0 * 12;
    if (d.thrust && hit) {
      // the point goes through: a needle of light out of its back, longer for a lunge
      Fx.kind('pNeedle', { x: c.x - dir * 6, y: c.y + (d.low ? 8 : 0), dir, len: (d.lunge ? 46 : 22) + (g === 'clean' ? 8 : 0), w: d.lunge ? 3 : 2, T, t0: t, life: d.lunge ? 0.26 : 0.16 });
      if (g === 'clean') Fx.kind('dCross', { x: c.x, y: c.y + (d.low ? 8 : 0), r: d.lunge ? 14 : 9, a: 30, T, dir, hold: 0.4, n: d.lunge ? 12 : 8, seed: i0(a, e.blow), t0: t, life: d.lunge ? 0.42 : 0.3 });
      if (d.lunge) { V.lights.push({ x: c.x, y: c.y, r: 40, col: KITS[a.actor.kind].glow, a: 0.22, t0: t, life: 0.16 }); V.shake = { t0: t, amp: g === 'clean' ? 4.5 : 3, dir, len: 0.28 }; }
    }
    // (v0.89.1, plan 43) Estoc: clean through the plate, chips of it knocked out of their back
    if (d.plateCut && who === 'duelist' && hit) {
      Fx.kind('pNeedle', { x: c.x - dir * 8, y: c.y, dir, len: 92, w: 4, T, seed: 5, t0: t, life: 0.36 });
      Fx.kind('dPunch', { x: c.x + dir * 4, y: c.y, dir, T, seed: 3, t0: t, life: 0.34 });
      Fx.kind('dRocks', { x: c.x + dir * 14, y: c.y, n: g === 'clean' ? 12 : 7, C: ['#3a3450', '#8a86a8', '#e0e0f2'], t0: t, life: 0.5 });
    }
    // Last Curtain: each thrust that lands lets one fold of the curtain down behind them; the cut over his shoulder opens it
    if (d.fold && hit) {
      if (!a.drape) a.drape = Fx.kind('dCurtain', { x: a.target.x, y: a.target.y, folds: [], fin: a.blows[a.blows.length - 1], dir, T, floor: true, t0: t, life: 4 });
      a.drape.folds.push({ n: d.fold, t: t + 0.02 });
      Sfx.play('whoosh', 0.02);
    }
    if (d.ult === 'fall' && who === 'duelist') this.curtainCall(V, a, t, dir, c, hit, g);
    // (v0.29.0) the glide: a bright line along the floor behind him, frost flecks off it
    if (d.glide && hit) {
      const hv = V.of(a.actor);
      Fx.kind('dFrost', { x0: hv.x - dir * 50, x1: hv.x - dir * 2, y: hv.y - 1, T, t0: t - 0.1, life: 0.55 });
      Fx.kind('motes', { x: hv.x - dir * 20, y: hv.y - 3, w: 26, n: 8, tones: ['#ffffff', T[3], T[2]], t0: t - 0.04, life: 0.5 });
    }
    // (v0.29.0) a blink pass: the cut it left hangs across the enemy until his last blow breaks them all open
    if (d.line) {
      const fin = a.blows.find(q => q.def.reap || q.def.rend), pop = fin ? fin.L + (fin.def.pop || 0) - t : 0.7;
      const RED = ['#2a0610', '#8a1a22', '#e8503a', '#ffb0a0', '#ffffff'];
      Fx.kind('dLine', { x: c.x, y: c.y + (d.line.dy || 0), a: d.line.a, dir, len: 78, T: this.passTones(a, e.blow, T, d.line.red), pop, seed: i0(a, e.blow), t0: t - 0.02, life: pop + 0.4 });
      if (fin && !a.linePop) { a.linePop = true; Sfx.play('crack', fin.L + (fin.def.pop || 0) - t); }
      Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.2, n: 6, speed: 150, t0: t, tones: ['#ffffff', T[3], T[2]] });
      V.punch = { t0: t, amp: 0.035, x: c.x, y: c.y };          // (v0.29.2) the camera knocked in a little by each pass
    }
    // (v0.29.2) his big ones knock the camera in: the spin's cut, the axel's landing
    if (hit && (d.twirl || d.axel)) V.punch = { t0: t, amp: d.axel ? 0.09 : 0.06, x: c.x, y: c.y };
    if (g === 'clean' && (d.twirl || d.axel || d.leap) && !d.thrust) Fx.kind('dCross', { x: c.x, y: c.y, r: d.axel || d.leap ? 18 : 14, a: d.axel ? 50 : 26, T, dir, hold: 0.45, seed: i0(a, e.blow) + 3, t0: t, life: 0.45 });
    // (v0.29.0) a point set in from one side (Expose): a small star where it went in
    if (d.tap && hit) { Fx.star({ x: c.x + (hash2(e.blow.i, 2, 5) - 0.5) * 14, y: c.y + (hash2(e.blow.i, 3, 5) - 0.5) * 18, t0: t, size: 7 }); Fx.ring({ x: c.x, y: c.y, t0: t, r0: 3, r1: 14, life: 0.2, ry: 0.9, tones: [T[4], T[3], T[2]] }); }
    // (v0.29.0) the axel's landing: frost thrown up off the floor
    if (d.axel && hit) Fx.kind('motes', { x: V.of(a.actor).x, y: V.of(a.actor).y - 2, w: 18, n: 10, tones: ['#ffffff', '#e2ccff', '#a060ff'], t0: t, life: 0.5 });
    // (v0.28.2) his whole-body cuts, each with its own trace where he stands: the pirouette leaves a ring at his
    // feet; the rising cut throws light up off the blade; the leap lands with dust both ways and a jolt
    if (hit && (d.spin || d.rise || d.leap)) {
      const hv = V.of(a.actor), fx = hv.x, fy = hv.y, C = [T[4], T[3], T[2]];          // (v0.29.1: hv.y, the row he is drawn on as he strikes, not his home row)
      if (d.spin) { Fx.ring({ x: fx, y: fy, t0: t - 0.04, r0: 6, r1: 26, life: 0.3, ry: 0.3, tones: C }); Fx.dust({ x: fx, y: fy, dir: -dir, n: 4, t0: t }); }
      if (d.rise) Fx.sparks({ x: c.x, y: c.y, dx: dir * 0.3, dy: -1, n: g === 'clean' ? 9 : 6, speed: 150, t0: t, tones: ['#ffffff', T[3], T[2]] });
      if (d.leap) {
        Fx.dust({ x: fx, y: fy, dir: 1, n: 6, t0: t }); Fx.dust({ x: fx, y: fy, dir: -1, n: 6, t0: t });
        Fx.ring({ x: fx, y: fy, t0: t, r0: 4, r1: 30, life: 0.32, ry: 0.28, tones: C });
        V.shake = { t0: t, amp: g === 'clean' ? 3.5 : 2.5, dir: 0, down: true, len: 0.22 };
      }
    }
    if (d.veil && hit) {
      // the crescent: one wide cut through the air in front of them all
      const E = V.F.living('enemy').concat(a.target.down ? [a.target] : []), x0 = Math.min(...E.map(u => u.x)), x1 = Math.max(...E.map(u => u.x));
      Fx.kind('dCarry', { x0: V.of(a.actor).x + dir * 26, x1: (dir > 0 ? x1 : x0) + dir * 26, y: a.actor.y - 22, up: d.veil === 2, dir, T, seed: d.veil, t0: t - 0.02, life: 0.3 });          // (v0.89.1, plan 43: off the end of his blade and on through them; it was an arc hung in the air)
    }
    // (v0.27.2) a Mark laid: violet, or golden from the sweep's perfect zone (a gold burst and a chime)
    if (e.marked || e.gilded) Fx.kind('pMark', { x: a.target.x, y: a.target.y - (V.artOf(a.target).tall || 50) - 6, n: Math.max(1, e.marked), T: e.gilded ? GOLD_TONES : T, t0: t + 0.03, life: e.gilded ? 0.4 : 0.3 });
    if (e.gilded) {
      Fx.kind('dCross', { x: c.x, y: c.y, r: 11, a: 38, T: GOLD_TONES, dir, hold: 0.35, n: 8, seed: 5, t0: t + 0.01, life: 0.32 });
      V.lights.push({ x: c.x, y: c.y, r: 34, col: [255, 214, 130], a: 0.3, t0: t, life: 0.18 });
      V.num(a.actor, null, 0, 'PERFECT', 'word', t + 0.04);
      Sfx.play('bellHit', 0.02, 3);
    }
    if (e.reaped) {
      // the Marks taken: each bursts where it was cut
      Sfx.play('crit', 0.02);
      for (let i = 0; i < e.reaped; i++) Fx.kind('dCross', { x: c.x + (hash2(i, 3, 9) - 0.5) * 22, y: c.y + (hash2(i, 4, 9) - 0.5) * 26, r: 7 + e.reaped, a: 20 + i * 13, T, dir, hold: 0.3, n: 6, seed: i + 11, t0: t + 0.02 + i * 0.03, life: 0.3 });
      V.num(a.target, null, 0, e.reaped + (e.reaped > 1 ? ' MARKS' : ' MARK'), 'word', t + 0.1);
    }
    // (v0.28.0) the Marks opened into Bleed: red runs down from each, and the word; or turned into crits for him
    if (e.bled) {
      for (let i = 0; i < 3; i++) Fx.sparks({ x: c.x + (i - 1) * 8, y: c.y - 6, dx: 0, dy: 1, n: 5, speed: 45, t0: t + 0.04 + i * 0.04, tones: ['#ffd0c0', '#e8503a', '#8a1a22'] });
      V.num(a.target, null, 0, 'BLEED ' + e.bled.dmg + ' x' + e.bled.n, 'word', t + 0.2);
    }
    if (e.exposed) {
      const at = this.at(V, a.actor);
      this.glint(V, a.actor, t + 0.08, 0.4, 8, e.exposed.cdmg ? GOLD_TONES : T);
      V.num(a.actor, null, 0, 'CRIT +' + e.exposed.crit + '%' + (e.exposed.cdmg ? '  CDMG +' + e.exposed.cdmg + '%' : ''), 'word', t + 0.2);
    }
    if (d.arrow) {
      // the arrow strikes: feather-light chips off it, and on a clean shot a ring where it went in
      if (hit) {
        const sy = c.y + (d.low ? 12 : 0), big = d.star || d.gale || d.arrow > 2;
        Fx.kind('aStar', { x: c.x, y: sy, r: (d.star ? 30 : big ? 18 : 11) + (g === 'clean' ? 3 : 0), n: big ? 14 : 10, T, seed: i0(a, e.blow), t0: t, life: d.star ? 0.42 : big ? 0.32 : 0.26 });
        Fx.kind('aLeaves', { x: c.x, y: sy, fy: d.star || d.gale ? a.target.y : undefined, w: d.star ? 26 : 14, n: g === 'clean' ? (big ? 5 : 3) : 2, m: big ? 6 : 3, T, seed: i0(a, e.blow) + 2, t0: t + 0.06, life: 0.9 });
      }
      if (d.gale && !d.wing && hit) { Fx.dust({ x: a.target.x, y: a.target.y, dir, n: 8, t0: t }); Fx.kind('aGale', { x: c.x - dir * 10, y: c.y, dir, len: 104, T, seed: 2, t0: t, life: 0.46 }); V.shake = { t0: t, amp: g === 'clean' ? 4 : 2.5, dir, len: 0.28 }; }          // (v0.89.1, plan 43: a twist of wind bored through; it was straight bars)
      if (d.gore && hit) Fx.kind('pNeedle', { x: c.x - dir, y: c.y, dir, len: 64, w: 4, T, t0: t, life: 0.32 });          // (Gore Shot: out of its back)
      // (v0.89.1, plan 43) Heartseeker: in at the heart and out of their back, and a breath later the leaves it dragged through
      if (d.plateCut && hit) {
        Fx.kind('pNeedle', { x: c.x - dir * 6, y: c.y, dir, len: 112, w: 5, T, seed: 8, t0: t, life: 0.42 });
        Fx.kind('dPunch', { x: c.x + dir * 8, y: c.y, dir, T, seed: 6, t0: t, life: 0.38 });
        Fx.kind('aLeaves', { x: c.x + dir * 46, y: c.y, w: 26, n: 7, m: 7, T, seed: 12, t0: t + 0.1, life: 1 });
        V.shake = { t0: t, amp: g === 'clean' ? 5.5 : 3.5, dir, len: 0.32 };
      }
      // Falling Star: each arrow that lands knocks a star up over them
      if (d.pin && hit) {
        if (!a.pins) a.pins = Fx.kind('aPins', { x: a.target.x, y: a.target.y, list: [], fin: a.blows[a.blows.length - 1], dir, T, t0: t, life: 4 });
        a.pins.list.push({ n: d.pin, t, x: c.x, y: c.y });
        Sfx.play('bellHit', 0.02, d.pin);
      }
      if (d.star) {
        // (v0.89.1, plan 43) its own end: a star opened on the floor and a tall one standing in it, the grass-green wind
        // thrown outward in blades, and a splinter of it left burning where it struck (it was one ring and a flash)
        if (hit) {
          HeroFx.flashes.push({ t0: t, life: 0.3, col: '#7ac84a', a: 0.1 });
          Fx.kind('aStarFloor', { x: a.target.x, y: a.target.y, R: g === 'clean' ? 78 : 56, T, floor: true, t0: t, life: 0.95 });
          Fx.kind('aStarfall', { x: a.target.x - dir * 2, y: a.target.y, R: g === 'clean' ? 1 : 0.75, T, seed: 3, t0: t, life: 1.15 });
          V.lights.push({ x: a.target.x, y: a.target.y - 10, r: 90, col: [200, 255, 170], a: 0.36, t0: t, life: 0.5 });
          V.punch = { t0: t, amp: 0.1, x: a.target.x, y: a.target.y - 24 };
          V.shake = { t0: t, amp: 6, dir: 0, down: true, len: 0.42 };
        }
        Fx.dust({ x: a.target.x, y: a.target.y, dir: 1, n: 8, t0: t }); Fx.dust({ x: a.target.x, y: a.target.y, dir: -1, n: 8, t0: t });
      }
    }
    if (d.light && hit) {          // (v0.89.1, plan 43: where the song lands it opens; it was a ball of light)
      const s = g === 'clean' ? 1 : 0.8;
      Fx.kind('hBloom', { x: c.x + dir * 4, y: c.y, r: (13 + d.light * 5) * s, T, t0: t, life: 0.5 });
      Fx.kind('pChime', { x: c.x + dir * 4, y: c.y, n: 2, r: 22 * s, T, t0: t + 0.06, life: 0.42 });
      Fx.kind('hPetals', { x: c.x, y: c.y - 8, w: 16, n: 7, fl: 2, T, seed: 5, t0: t + 0.1, life: 0.9 });
      V.lights.push({ x: c.x, y: c.y, r: 46, col: KITS[a.actor.kind].glow, a: 0.3, t0: t, life: 0.3 });
    }
    if (d.dazzle) {
      // the lantern thrown open: white over everything for an instant, a burst at the lantern, one on each of them
      const at = this.at(V, a.actor);
      // (v0.89.1, plan 43: shafts of light swung over them; it was a near-white screen)
      { const E = V.F.living('enemy'), far = E.length ? Math.max(...E.map(u => Math.abs(u.x - at.x))) : 240;
        HeroFx.flashes.push({ t0: t, life: 0.34, col: '#f0a830', a: 0.12 });
        Fx.kind('hFlare', { x: at.x, y: at.y, len: far + 50, dir, T, t0: t, life: 0.44 });
        V.shake = { t0: t, amp: 3.5, dir, len: 0.3 }; }
      for (const u of V.F.living('enemy')) Fx.kind('hBloom', { x: u.x - dir * 4, y: u.y - (V.of(u).art.hitY || 25), r: 22, n: 6, T, t0: t + 0.04, life: 0.46 });
      V.lights.push({ x: at.x, y: at.y, r: 120, col: [255, 230, 170], a: 0.5, t0: t, life: 0.3 });
    }
    if (d.dawn) {
      HeroFx.flashes.push({ t0: t, life: 0.5, col: '#f0a830', a: 0.14 });          // (v0.89.1, plan 43: it was near white)
      { const E = V.F.living('enemy'), cx = E.length ? E.reduce((n, u) => n + u.x, 0) / E.length : a.target.x;
        Fx.kind('hTide', { x: cx, y: a.actor.y + 6, w: 250, T, floor: true, t0: t, life: 0.7 });
        Fx.kind('hPetals', { x: cx, y: a.actor.y - 84, w: 78, n: 26, fl: 6, T, seed: 9, t0: t + 0.2, life: 1.7 });
        for (const h of V.F.living('hero')) Fx.kind('hPetals', { x: h.x, y: h.y - 58, w: 16, n: 4, fl: 1, T, seed: h.id + 3, t0: t + 0.3, life: 1.2 }); }
      for (const u of V.F.living('enemy').concat(a.target.down ? [a.target] : [])) Fx.kind('hBloom', { x: u.x - dir * 3, y: u.y - (V.of(u).art.hitY || 25), r: 27, n: 8, T, t0: t + 0.02 + 0.05 * Math.abs(hash2(u.id, 1, 1)), life: 0.55 });          // (v0.89.1, plan 43: each opens where it stands; it was a straight bar of light on each)
      V.shake = { t0: t, amp: 4, len: 0.4 }; Sfx.play('bell', 0, 3); Sfx.play('thud', 0.02);
    }
    for (const h of e.heals || []) if (h.heal) Fx.kind('hPetals', { x: h.unit.x, y: h.unit.y - 46, w: 9, n: 7, fl: 1, T, seed: h.unit.id, t0: t + 0.1, life: 0.8 });
  },

  // (v0.28.1) The strike that spends his Marks, in slow motion. As the clock slows, each Mark lights where it sits
  // over the enemy and is drawn down to the point he will strike, a light growing there; the clock comes back up
  // into the blow, holds on contact, and everything goes at once: a white flash, the Marks' colour washing over
  // the stage, a ring for each, sparks. Then each move its own: Coup's point goes clean through, Rend's two cuts
  // cross in red, Expose cracks the guard open and the light comes back into him.
  spendSet(V, a, b, t, dir) {
    const P = DUEL_SLOW, T = PFX.duelist, L = b.L, t0 = L - P.hit, tg = a.target, av = V.of(tg), n = tg.marks, gold = Math.min(n, tg.gold || 0);
    const hitY = tg.y - (av.art.hitY || 25), c = { x: tg.x - dir * 12, y: hitY }, top = tg.y - (V.artOf(tg).tall || 50) - 6;
    const G = gold ? GOLD_TONES : T, ring = C => [C[4], C[3], C[2]];
    V.slowmo = { t0, P, x: tg.x - dir * 34, y: hitY - 8, ex: tg.x };
    const R = q => Math.max(0, t0 - t) / fightPace() + V.realAfter(q);          // (real seconds: Sfx.real)
    Sfx.real('slowmo', R(0)); Sfx.real('charge', R(0.04));
    for (let i = 0; i < n; i++) {
      const C = i < gold ? GOLD_TONES : T, mx = tg.x + (i - (n - 1) / 2) * 8, tt = t0 + 0.02 + i * 0.03;
      Fx.kind('pMark', { x: mx, y: top, n: 1, T: C, t0: tt, life: 0.12 });
      Fx.kind('pOrb', { x0: mx, y0: top, x1: c.x, y1: c.y, fly: Math.max(0.08, P.prep - 0.02 - (tt - t0)), T: C, t0: tt + 0.04, life: P.hit });
    }
    V.lights.push({ x: c.x, y: c.y, r: 30 + n * 2, col: gold ? [255, 214, 130] : [180, 130, 255], a: 0.22, t0: t0 + 0.04, life: P.hit - 0.04, grow: true });
    Fx.ring({ x: c.x, y: c.y, t0: t0 + 0.06, r0: 34, r1: 4, life: P.prep, ry: 0.9, tones: ring(G) });
    // contact
    Sfx.real('whoosh', R(P.hit - 0.03)); Sfx.real('counter', R(P.hit)); Sfx.real('crack', R(P.hit + 0.01)); Sfx.real('crit', R(P.hit + 0.02));
    HeroFx.flashes.push({ t0: L, life: 0.03, col: '#ffffff', a: 0.2 }, { t0: L + 0.04, life: 0.35, col: gold ? '#ffd27a' : '#a060ff', a: 0.14 });
    Fx.kind('dCross', { x: c.x, y: c.y, r: 24 + n * 2, a: 32, T: G, dir, hold: 0.55, n: 14, seed: 9, t0: L, life: 0.7 });
    Fx.ring({ x: c.x, y: c.y, t0: L, r0: 4, r1: 44 + n * 6, life: 0.42, tones: ring(G) });
    Fx.ring({ x: c.x, y: c.y, t0: L + 0.05, r0: 4, r1: 26 + n * 4, life: 0.36, tones: ring(T) });
    Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.3, n: 14 + n * 4, speed: 230, t0: L, tones: ['#ffffff', G[3], G[2]] });
    V.lights.push({ x: c.x, y: c.y, r: 50, col: gold ? [255, 220, 150] : [200, 160, 255], a: 0.16, t0: L, life: 0.16 });          // (v0.29.0: softer; with the crit's own light it washed the screen white)
    V.shake = { t0: L, amp: 5, dir, len: 0.36 };
    if (b.def.reap) {
      // Coup: the point goes clean through and out the far side, a gold thread beside it for golden Marks
      Fx.kind('pNeedle', { x: c.x - dir * 4, y: c.y, dir, len: 120, w: 4, T, t0: L, life: 0.5 });
      if (gold) Fx.kind('pNeedle', { x: c.x - dir * 2, y: c.y - 3, dir, len: 90, w: 1, T: GOLD_TONES, t0: L + 0.02, life: 0.45 });
      // (v0.29.1, the user's flurry sheet, panel 8) as he flicks the blade with his back to it: every cut bursts,
      // rays and shards out of it, chunks of it thrown off
      const P8 = L + (b.def.pop || 0.36), st = V.strikeAt(a), X = k => st.x + (tg.x - st.x) * 2 * k, hy = V.of(a.actor).y;
      // (v0.29.3) the camera stays in through the still moment, framing him and the hanging cuts
      // (2026-12-11, the user: "the camera ends too soon") held on through the burst and the shards, not just the flick
      if (b.def.pop > 1) Object.assign(V.slowmo, { hold: b.def.pop - P.hit + 0.65, hx: (c.x + X(1.3)) / 2 });
      // the skid: frost and dust thrown up along the floor as he digs in and slides to a stop past it
      Fx.kind('dFrost', { x0: X(1.12), x1: X(1.3), y: hy - 1, T, t0: L + 0.06, life: 0.6 });
      Fx.dust({ x: X(1.28), y: hy, dir, n: 6, t0: L + 0.2 });
      Sfx.real('skate', R(P.hit) + 0.12);
      // the flick: a quick arc off the blade as it snaps down
      Fx.slash({ x: X(1.3) + dir * 1, y: hy - 19, dir, a0: -50, a1: 140, r: 24, w: 5, t0: P8 - 0.05, life: 0.22, tones: [T[4], T[3], T[2]] });          // (across his body)
      for (let i = 0; i < 10; i++) Fx.cut({ x: c.x, y: c.y, dir, t0: P8 + (i % 3) * 0.01, ang: i * 36 + 8, len: 34 + (i % 2) * 18, life: 0.22 });
      Fx.kind('dShards', { x: c.x, y: c.y, n: 16, r: 46, r0: 6, T: gold ? GOLD_TONES : T, seed: 7, t0: P8, life: 0.45 });
      Fx.kind('dRocks', { x: c.x, y: c.y, n: 12, t0: P8, life: 0.7 });
      V.lights.push({ x: c.x, y: c.y, r: 44, col: [200, 160, 255], a: 0.3, t0: P8, life: 0.2 });
      // (v0.29.2) bigger: a wash of colour over the stage (gold by the golden share), a wide ring along the floor,
      // the camera knocked in, and a glint off his blade as the flick ends
      const GK = gold / Math.max(1, n), WC = GK >= 0.5 ? '#ffd27a' : '#a060ff';
      HeroFx.flashes.push({ t0: P8, life: 0.03, col: '#ffffff', a: 0.16 }, { t0: P8 + 0.03, life: 0.4, col: WC, a: 0.12 });
      Fx.ring({ x: c.x, y: tg.y, t0: P8, r0: 6, r1: 96, life: 0.5, ry: 0.28, tones: ring(GK >= 0.5 ? GOLD_TONES : T) });
      Fx.ring({ x: c.x, y: c.y, t0: P8 + 0.04, r0: 4, r1: 60, life: 0.4, tones: ring(G) });
      V.punch = { t0: P8, amp: 0.1, x: c.x, y: c.y };
      Sfx.real('ting', R(P.hit + (P8 - L)) + 0.02);
      V.shake = { t0: P8, amp: 5.5, dir: 0, down: true, len: 0.38 };
    } else if (b.def.rend) {
      // Rend: the cut back crosses the first, both burning red, and the red runs off the cross
      const BL = ['#ffffff', '#ff9a8a', '#c8202e'];
      Fx.slash({ x: c.x, y: c.y + 4, dir, a0: 120, a1: -50, r: 46, w: 9, t0: L - 0.02, life: 0.42, tones: BL });
      Fx.slash({ x: c.x, y: c.y, dir, a0: -150, a1: 60, r: 48, w: 10, t0: L, life: 0.46, tones: BL });
      for (let i = 0; i < 4; i++) Fx.sparks({ x: c.x + (i - 1.5) * 9, y: c.y + 2, dx: 0, dy: 1, n: 6, speed: 60, t0: L + 0.04 + i * 0.03, tones: ['#ffd0c0', '#e8503a', '#8a1a22'] });
    } else if (b.def.expose) {
      // Expose: the guard cracks open in lines out from the point, and the light of the Marks flies back into him
      for (let i = 0; i < 5; i++) Fx.cut({ x: c.x, y: c.y, dir, t0: L + i * 0.015, ang: -70 + i * 35, len: 18 + (i % 2) * 10 });
      const at = this.at(V, a.actor);
      for (let i = 0; i < n; i++) Fx.kind('pOrb', { x0: c.x, y0: c.y, x1: at.x, y1: at.y, fly: 0.24, T: i < gold ? GOLD_TONES : T, t0: L + 0.12 + i * 0.04, life: 0.3 });
      V.lights.push({ follow: V.of(a.actor), r: 46, col: gold ? [255, 214, 130] : [180, 130, 255], a: 0.35, t0: L + 0.3, life: 0.4 });
    }
  },

  // (v0.89.1, plan 43) The ribbon his rapier leaves as he turns: carried round him at the blade's height, the far half of
  // the turn drawn behind him.
  whirl(hv, b, len, up, T, dir) {
    const K = b.def.keys.filter(k => k[0] >= -len - 1e-6 && k[0] <= 0).map(k => k[0]), n = Math.max(2, K.length - 1);
    for (const back of [true, false]) Fx.kind('dWhirl', { v: hv, up, n, dir, T, w: len, back, floor: back, seed: b.def.keys.length, t0: b.L - len, life: len + 0.1 });
    Fx.kind('motes', { x: hv.x, y: hv.y - 6, w: 16, n: 5, tones: ['#ffffff', T[3], T[2]], t0: b.L - len * 0.6, life: len + 0.2 });
  },
  // Last Curtain's end: the blade goes back over his shoulder, and the whole curtain opens along the cut.
  curtainCall(V, a, t, dir, c, hit, g) {
    const T = PFX.duelist, gold = Math.min(a.target.marks || 0, a.target.gold || 0), C = gold ? GOLD_TONES : T;
    Fx.kind('dRend', { x: c.x, y: c.y - 2, dir: -V.dirOf(a.actor), R: hit ? 74 : 30, T: C, t0: t, life: hit ? 0.5 : 0.3 });
    if (!hit) return;
    Fx.kind('dPetals', { x: c.x, y: c.y - 6, n: g === 'clean' ? 26 : 16, T, G: GOLD_TONES, floorY: a.target.y, t0: t + 0.03, life: 1.5 });
    V.lights.push({ x: c.x, y: c.y, r: 80, col: gold ? [255, 220, 150] : [200, 160, 255], a: 0.34, t0: t, life: 0.4 });
    V.punch = { t0: t, amp: 0.1, x: c.x, y: c.y };
    V.shake = { t0: t, amp: g === 'clean' ? 6 : 4, dir, len: 0.4 };
    Sfx.play('crack', 0.02);
  },

  // A blow of theirs laid on the party: a mend, a blessing, the fallen raised. Nothing is struck.
  ally(V, e) {
    const a = e.act, d = e.blow.def, who = d.partner && a.partner ? a.partner : a.actor, T = PFX[this.of(who)], t = e.t, at = this.at(V, who), glow = KITS[who.kind].glow;          // (v0.75.0) a pair move's heal: the partner's
    const mend = (u, n, dt) => {
      Fx.kind('pBeam', { x: u.x, y: u.y, h: 70, w: 5, T, t0: t + dt, life: 0.5, soft: true, seed: u.id });
      Fx.kind('hPetals', { x: u.x, y: u.y - 50, w: 10, n: 10, fl: 2, T, seed: u.id + 4, t0: t + dt + 0.1, life: 0.9 });
      V.lights.push({ x: u.x, y: u.y - 22, r: 34, col: glow, a: 0.2, t0: t + dt, life: 0.5 });
      if (n) V.num(u, null, 0, '+' + n, 'glow', t + dt + 0.12, { by: who });
    };
    if (this.of(who) === 'healer') Fx.kind('hLantern', { at: () => this.at(V, who), x: at.x, y: at.y, r: 18, T, t0: t, life: 0.4 });
    else Fx.kind('wispBurst', { x: at.x, y: at.y, n: 10, r: 16, tones: T, t0: t, life: 0.3 });
    V.lights.push({ x: at.x, y: at.y, r: 60, col: glow, a: 0.4, t0: t, life: 0.3 });
    if (e.heal || d.heal) { Sfx.play('mend', 0.04); mend(a.target, e.heal, 0.06); }
    (e.heals || []).forEach((h, i) => { if (!i) Sfx.play('mend', 0.04); mend(h.unit, h.heal, 0.06 + i * 0.07); });
    if (e.blessed) {
      const u = e.blessed.unit;
      Sfx.play('mend', 0.04);
      // (v0.89.1, plan 43: the light got here with the song: a wreath of it settles down round them, and their weapon takes it)
      const uv = V.of(u);
      for (const back of [true, false]) Fx.kind('hWreath', { v: uv, back, floor: back, T, t0: t, life: 0.95 });
      Fx.ring({ x: u.x, y: u.y, t0: t + 0.62, r0: 5, r1: 26, life: 0.36, tones: [T[4], T[3], T[2]] });
      Fx.kind('hPetals', { x: u.x, y: u.y - 48, w: 14, n: 7, fl: 2, T, seed: u.id, t0: t + 0.25, life: 0.9 });
      V.lights.push({ x: u.x, y: u.y - 26, r: 44, col: glow, a: 0.35, t0: t + 0.2, life: 0.5 });
      V.num(u, null, 0, 'BLESSED x' + e.blessed.n, 'word', t + 0.3);
    }
    (e.raised || []).forEach((h, i) => {
      const u = h.unit, v = V.of(u), dt = 0.08 + i * 0.12;
      if (!i) { Sfx.play('mend', 0.04); Sfx.play('bell', 0.1, 3); }
      // (v0.89.1, plan 43: two ribbons of light climb round them from the floor and draw them up onto their feet, and a flower
      // opens over their head as they stand; it was a bar of light that hid them)
      Fx.kind('pBeam', { x: u.x, y: u.y, h: 70, w: 8, T, floor: true, soft: true, t0: t + dt, life: 0.6, seed: u.id });
      for (const back of [true, false]) for (const k of [0, 1]) Fx.kind('hWreath', { v, back, floor: back, up: true, ph: k * Math.PI, T, t0: t + dt, life: 0.8 });
      Fx.kind('hBloom', { x: u.x, y: u.y - 50, r: 18, n: 8, T, t0: t + dt + 0.52, life: 0.6 });
      Fx.kind('hPetals', { x: u.x, y: u.y - 90, w: 16, n: 14, fl: 3, T, seed: u.id + 2, t0: t + dt + 0.3, life: 1.1 });
      Fx.ring({ x: u.x, y: u.y, t0: t + dt, r0: 4, r1: 30, life: 0.5, tones: [T[4], T[3], T[2]] });
      V.lights.push({ x: u.x, y: u.y - 30, r: 50, col: glow, a: 0.25, t0: t + dt, life: 0.7 });
      v.fallT = null; v.rise = { t0: t + dt };
      V.num(u, null, 0, 'RISES', 'word', t + dt + 0.1); V.num(u, null, 0, '+' + h.heal, 'glow', t + dt + 0.3, { by: a.actor });
    });
    if (e.raised && !e.raised.length && d.raise && !a.move.ult) V.num(a.actor, null, 0, 'NO ONE HAS FALLEN', 'word', t + 0.1);
    if (e.tempo) V.tempo(e.tempo, t);
  },

  // (v0.27.2) Over the HUD while the duelist's sweep plays (the user: "like tidus? where the mark goes back and
  // forth and you gotta time it in the center, but it gets faster and faster", then "if you land it in a certain
  // small, perfecto zone, you get a golden mark instead of a normal purple mark"). A needle swings across a bar
  // and crosses its middle as each thrust lands, sooner each time. The bands are coloured by what a press there
  // lays: the gold core a golden Mark, the violet band a Mark, the dim band (a good press) none. They are drawn
  // at the needle's speed, so they are the real windows (the dim band reaches further on the side the needle
  // comes from: early presses are allowed more than late ones). Where each Q stopped it shows a moment. Under
  // the bar, the enemy's Marks so far out of the full set that takes his mask off.
  drawUI(t) {
    const F = App.F, a = F && F.act;
    if (a && a.call && !(a.done && t > a.lastL + 0.6)) return this.drawSong(t, a);
    if (a && a.str) return this.drawString(t, a);
    if (!a || !a.move.sweep) return;
    // (2026-12-29) only what he has to press: the extra hit of a clean move (js/herofin.js) lands by itself, and the bar asked for one more Q
    const BL = a.blows.filter(q => q.input !== 'auto'), now = a.blows[a.bi]; if (!BL.length) return;
    const cur = a.done || !now || now.input === 'auto' ? null : now;
    if (!cur && t > BL[BL.length - 1].L + 0.5) return;
    const v = View.of(a.actor), top = View.cueSpot(), T = PFX.duelist;
    cueBox(top.x - 58, top.x + 36, top.y - 24, top.y + 8);
    const A = 30, bx = Math.round(top.x), byy = Math.round(top.y - 2), W = F.win, gk = F.mods.glassTight || 1;
    // (v0.28.0) each crossing is judged at its own place on the bar (zone, a share of the half-bar; Tierce moves it):
    // from where the last one was judged the needle runs out to the edge on its side, then back to the next mark,
    // at one speed, reaching it as the blow lands. The first starts from the edge.
    const Ls = BL.map(q => q.L), Z = BL.map(q => Math.round((q.def.zone || 0) * A)), T0 = 0.5, sham = BL[0].def.sham ? Ls[0] - BL[0].def.sham : null, side = i => (i % 2 ? 1 : -1);
    const seg = i => {
      const s0 = i ? Ls[i - 1] : Ls[0] - T0 / 2, e = side(i) * A, p0 = i ? Z[i - 1] : e, d1 = Math.abs(e - p0), d2 = Math.abs(e - Z[i]);
      return { s0, e, p0, d1, v: (d1 + d2) / (Ls[i] - s0) };
    };
    const needle = tt => {
      const i = Ls.findIndex(L => tt < L);
      if (i < 0) return Z[Z.length - 1];
      if (i === 0 && sham != null && tt < Ls[0] - T0 / 2) { const u = tt - sham; return side(0) * A * (1 - 0.46 * (u < 0 ? clamp(1 + u / 0.14, 0, 1) ** 2 : 1 - easeOut(clamp(u / 0.2, 0, 1)))); }          // (Feint: it sets off, stops short, and goes back)
      const S = seg(i), d = Math.max(0, tt - S.s0) * S.v;
      return d < S.d1 ? S.p0 + Math.sign(S.e - S.p0) * d : S.e + Math.sign(Z[i] - S.e) * (d - S.d1);
    };
    const showBar = cur && t >= (sham != null ? Math.min(sham - 0.3, Ls[0] - T0 / 2 - 0.35) : Ls[0] - T0 / 2 - 0.35);          // (2026-12-13: was 0.15, which left 0.39 s to see it; the needle's own run is the same)
    if (!(showBar || !cur)) return;
    // the bar: an ink slab, a dark violet bed, the track
    uiBox(bx - A - 4, byy - 6, 2 * A + 9, 13, '#0a0607');
    uiBox(bx - A - 3, byy - 5, 2 * A + 7, 11, '#1a1226');
    uiBox(bx - A - 3, byy - 5, 2 * A + 7, 1, '#2e2242');
    uiBox(bx - A, byy, 2 * A + 1, 1, '#3e2e56');
    const clip = (x0, x1) => [Math.max(bx - A - 2, x0), Math.min(bx + A + 2, x1)];
    const band = (x0, x1, y, h, c) => { const [p, q] = clip(x0, x1); if (q >= p) uiBox(p, y, q - p + 1, h, c); };
    if (cur) {
      // the windows, drawn at the needle's speed (the early side, where it comes from, reaches further)
      const i = a.bi, S = seg(i), v0 = S.v, k = (cur.def.tight || 1) * gk, cx = bx + Z[i], sd = Math.sign(S.e - Z[i]) || side(i);
      // (plan 40) the windows are the judge's own (pressWin: with the first-move and frost tightening the bar used to leave out);
      // the golden band is the judge's perfect rule as it stands (engine.js: no first-move tightening in it)
      const PW = pressWin(F, a, cur), cl = Math.max(2, Math.round(v0 * PW.clean)), pf = Math.max(1, Math.round(v0 * W.clean * k * ((a.move.perfectK || PERFECT_K) + modsOf(F, a.actor).perfectMore)));
      const ge = Math.round(v0 * PW.good), la = Math.round(v0 * PW.late);
      band(sd < 0 ? cx - ge : cx - la, sd < 0 ? cx + la : cx + ge, byy - 3, 7, '#3a2c50');          // a good press: a hit, no Mark
      if (cur.def.mark) {
        band(cx - cl, cx + cl, byy - 4, 9, T[1]); band(cx - cl, cx + cl, byy - 3, 7, T[2]);                  // a Mark
        band(cx - pf, cx + pf, byy - 4, 9, '#c07a24'); band(cx - pf, cx + pf, byy - 3, 7, '#ffd27a');        // a golden Mark
        band(cx - pf, cx + pf, byy - 3, 1, '#fff4c8');
      } else { band(cx - cl, cx + cl, byy - 4, 9, '#4a3a66'); band(cx - cl, cx + cl, byy - 3, 7, '#6a5690'); }   // a clean hit, no Mark
    }
    // the marks the needle is judged at: notched above and below, the current one bright, the ones to come dim
    BL.forEach((q, i) => {
      if (!cur || i < a.bi) return;
      const x = bx + Z[i], c = i === a.bi ? '#fff4dc' : '#6a5a84';
      if (i > a.bi && Z.slice(a.bi, i).includes(Z[i])) return;
      uiBox(x, byy - 8, 1, 2, c); uiBox(x, byy + 7, 1, 2, c);
    });
    if (!cur) { uiBox(bx, byy - 8, 1, 2, '#6a5a84'); uiBox(bx, byy + 7, 1, 2, '#6a5a84'); }
    // where each Q stopped the needle, for a moment
    for (const q of BL) if (q.pressT !== null && t - q.pressT < 0.45) {
      const x = Math.round(bx + needle(q.pressT)), c = q.perfect ? '#ffd27a' : q.grade === 'clean' ? '#e2ccff' : q.grade === 'good' ? '#8a7aa8' : '#e8503a';
      uiBox(x - 1, byy - 8, 3, 1, c); uiBox(x - 1, byy + 8, 3, 1, c);
      if (q.perfect && t - q.pressT < 0.2) uiBox(x - 2, byy - 6, 5, 13, '#fff4c8');
    }
    // (2026-12-13) each move's own blade stands over the needle, its outline waits over the spot it is judged at, and each
    // press in time leaves that move's own cut there
    const DL = DUEL_LOOK[a.id] || DUEL_LOOK.duelString, gy = byy - 6 - pressGlyph(DL.g).height / 2;          // (its point on the bar)
    if (cur && showBar) pressPut(DL.g, bx + Z[a.bi], gy, { how: 'slot' });
    for (const q of BL) if (q.pressT !== null && (q.grade === 'clean' || q.grade === 'good')) pressCut(DL.cut, bx + needle(q.pressT), gy + 3, t - q.pressT, q.i, q.perfect);
    for (const q of BL) if (q.grade && q.grade !== 'clean' && q.grade !== 'good' && (q.pressT !== null || q.at !== null)) pressBreak(DL.g, bx + needle(q.pressT !== null ? q.pressT : q.L), gy, t - (q.pressT !== null ? q.pressT : q.at), null);
    if (BL.every(q => q.grade === 'clean')) duelEnd(DL.cut, BL.length > 1 ? Z.map(z => bx + z).map((x, i, A) => (A.every(v => v === A[0]) ? x + (i - (A.length - 1) / 2) * 18 : x)) : [bx - 18, bx, bx + 18], byy - 6, t - Ls[Ls.length - 1] - 0.1);
    // the needle: a white blade edged in violet
    if (cur && showBar) { const x = Math.round(bx + needle(t)); uiBox(x - 2, byy - 8, 5, 17, '#0a0607'); uiBox(x - 1, byy - 7, 3, 15, T[3]); uiBox(x, byy - 7, 1, 15, '#ffffff'); pressPut(DL.g, x, gy); }
    // the key, to the left of the bar
    if (cur && showBar) this.keyCap(bx - A - 15, byy, 'Q', 'now');
    // over the bar, the enemy's Marks: golden first, then violet, then the empty places left before his mask comes off
    this.markRow(a.target, a.actor, bx, byy - 32);
  },
  // A key on the screen, 17 px: 'now' (cream, lit), 'done' (gold), 'next' (dark), 'bad' (red), 'lost' (grey)
  keyCap(x, y, k, how) {
    const T = PFX.duelist, C = { now: ['#f4ecdc', T[3], '#1a1018'], done: ['#ffd27a', '#c07a24', '#5a3410'], next: ['#2a2036', '#4a3a66', '#b8a8d8'], bad: ['#e8503a', '#8a1a22', '#fff0e0'], lost: ['#3a3440', '#2a2430', '#6a6470'] }[how];
    uiBox(x - 8.5, y - 8.5, 17, 17, '#0a0607'); uiBox(x - 7.5, y - 7.5, 15, 15, C[0]); uiBox(x - 7.5, y + 5.5, 15, 2, C[1]);
    if (how === 'now' || how === 'done') uiBox(x - 7.5, y - 7.5, 15, 1, '#fffaf0');
    uiText(typeof keyLabel === 'function' ? keyLabel(k) : k.toUpperCase(), x, y + 4, { font: 'M', n: 1, color: C[2], align: 'center' });          // (v0.33.0: the bound key)
  },
  // An enemy's Marks in a row centred on x: golden first, then violet, then the empty places of a full set
  markRow(tg, by, x, y, max = by.markMax || 5) {
    const gold = tg.gold || 0;
    // (2026-12-10) on a dark slab, so the empty places read on a night sky as well as a bright one
    UI.g.save(); UI.g.globalAlpha *= 0.75; uiBox(Math.round(x - (max - 1) * 4 - 5), y - 4, (max - 1) * 8 + 11, 9, '#0a0607'); UI.g.restore();
    for (let i = 0; i < max; i++) gaugeDiamond(x - (max - 1) * 4 + i * 8, y, i < gold ? GOLD_TONES : i < tg.marks ? PFX.duelist : null, false);
  },
  // (v0.28.0) Coup's key string over his head (the user: "the Auron idea of you have a string of buttons and you gotta
  // press them all in the right order and then the animation plays"). The keys in a row: pressed ones gold, the one
  // to press now lit and lifted, the rest dark; a wrong key shakes the current one red. Under them the time drains.
  // Over them, the Marks it will spend. When the time runs out short, the keys left go grey and fall away.
  drawString(t, a) {
    const S = a.str, b0 = a.blows[0], n = S.keys.length, done = S.i >= n, over = !!b0.grade;
    const endT = over ? (b0.pressT !== null ? b0.pressT : b0.L) : null;
    if (t < S.t0 - 0.1 || (over && t > endT + 0.7)) return;
    const v = View.of(a.actor), top = View.cueSpot(), gap = 24, w = n * gap - 7;
    // (it follows him while the camera closes in, and stays where it was once the string is done: he dashes in under it)
    if (S.ux === undefined || !over) { S.ux = clamp(Math.round(top.x), Math.ceil(w / 2) + 16, AW - Math.ceil(w / 2) - 16); S.uy = Math.round(top.y); }
    const cx = S.ux, y = S.uy, x0 = cx - (w - 17) / 2;
    const fade = over ? clamp((t - endT - 0.35) / 0.35, 0, 1) : 0;
    if (fade >= 1) return;
    UI.g.save(); UI.g.globalAlpha = 1 - fade; cueBox(x0 - 13, x0 + w + 4, y - 13, y + 20);
    // the slab behind
    uiBox(x0 - 13, y - 13, w + 9 + 8, 33, '#0a0607'); uiBox(x0 - 12, y - 12, w + 7 + 8, 31, '#140e1e'); uiBox(x0 - 12, y - 12, w + 7 + 8, 1, '#2e2242');
    const bad = S.bad && t - S.bad.t < 0.22 && !over ? S.bad : null;
    // (v0.28.1) the user: "some sort of response when pressing the key correctly". Each right key rings a note, one
    // step higher each time up the string, and the last one a chord; a wrong key buzzes.
    S.heard = S.heard || 0;
    while (S.heard < S.i) { const k = S.heard++; Sfx.play('keyOk', Math.max(0, S.at[k] - t), k); if (k === n - 1) { Sfx.play('bellHit', 0.03, 4); Sfx.play('bellHit', 0.03, 2); } }
    if (S.bad && S.bad !== S.badHeard) { S.badHeard = S.bad; Sfx.play('hitMiss'); }
    for (let i = 0; i < n; i++) {
      const pressedAt = S.at[i], isNow = i === S.i && !over;
      let dx = 0, dy = 0, how = i < S.i ? 'done' : isNow ? 'now' : over ? 'lost' : 'next';
      if (isNow) dy = -2 - (Math.floor(t * 6) % 2);
      if (isNow && bad) { how = 'bad'; dx = Math.round(Math.sin((t - bad.t) * 90) * 2 * (1 - (t - bad.t) / 0.22)); }
      if (how === 'done' && t - pressedAt < 0.08) dy = -3;                                       // a pressed key pops up a moment
      if (how === 'lost') dy = Math.round(Math.max(0, t - endT) * 40 * (1 + (i % 2)));          // (and the keys left fall away)
      this.keyCap(Math.round(x0 + i * gap) + dx, y + dy, S.keys[i], how);
      // a right key: it flashes white, a ring of light opens around it, and sparks jump off its corners
      const since = pressedAt !== undefined ? t - pressedAt : 9;
      if (how === 'done' && since < 0.26) {
        const kx = Math.round(x0 + i * gap), ky = y + dy;
        if (since < 0.06) { uiBox(kx - 7.5, ky - 7.5, 15, 15, '#fffaf0'); uiText(typeof keyLabel === 'function' ? keyLabel(S.keys[i]) : S.keys[i].toUpperCase(), kx, ky + 4, { font: 'M', n: 1, color: '#c07a24', align: 'center' }); }
      }
    }
    // (2026-12-13) over them all, the cut this move makes on each right key (it was a plain ring)
    { const D = DUEL_LOOK[a.id] || DUEL_LOOK.coup; if (done && !S.wrong) duelEnd(D.cut, S.keys.map((k, i) => Math.round(x0 + i * gap)), y, t - endT - 0.12); for (let i = 0; i < S.i; i++) pressCut(D.cut, Math.round(x0 + i * gap), y, t - S.at[i], i); }
    // the time: a bar under the keys that drains, violet, red in its last quarter, gold once the string is done
    const left = over ? (done ? 1 : 0) : clamp((b0.L - t) / S.T, 0, 1), bw = w + 4, bxx = x0 - 10;
    uiBox(bxx, y + 12, bw, 4, '#0a0607');
    uiBox(bxx + 1, y + 13, Math.round((bw - 2) * left), 2, done ? '#ffd27a' : left < 0.25 ? (Math.floor(t * 10) % 2 ? '#ff7a5a' : '#e8503a') : PFX.duelist[3]);
    if (a.actor.mods && a.actor.mods.upQuick && !a.move.ult && upFinisher(a.move) && !(over && !done)) uiBox(Math.round(bxx + 1 + (bw - 2) * (1 - a.actor.mods.upQuick)), y + 11, 1, 6, left >= 1 - a.actor.mods.upQuick || done && a.strUsed <= a.actor.mods.upQuick ? '#ffffff' : '#7a6a5a');          // (plan 91, Perfect Timing: done before the bar gets here)
    // the Marks it spends, over the keys
    this.markRow(a.target, a.actor, cx, y - 19);
    if (over && done && t - endT < 0.3) uiText(a.move.name.toUpperCase(), cx, y - 26, { font: 'M', n: 1, color: '#ffd27a', edge: 'line', align: 'center', track: 2 });
    UI.g.restore();
  },
  // (v0.27.0) Her song over her head: while the bell calls, a bell for each note lights as it rings, spaced as
  // the rhythm is; then they go dark, and the answer is played from memory: each slot fills as it is pressed
  // (gold clean, cream good, struck through missed). Two ticks count the answer in.
  drawSong(t, a) {
    const v = View.of(a.actor), top = View.cueSpot(), T = PFX.healer;
    const LK = SONG_LOOK[a.id] || SONG_LOOK.lanternToll, up = i => (a.id === 'sanctuary' ? i * 3 : 0);          // (2026-12-13: each song has its own notes; Sanctuary's rise)
    const n = a.call.length, span = a.call[n - 1].t - a.call[0].t, W = Math.max(40, span * 74), x0 = top.x - W / 2;
    const xOf = i => Math.round(x0 + (span ? (a.call[i].t - a.call[0].t) / span : 0.5) * W);
    // (every note clean: they do one last thing together, and the slab goes)
    cueBox(x0 - 11, x0 + W + 11, top.y - 26 - up(n - 1) / 2, top.y + 12 + up(n - 1) / 2);
    const NB = a.blows.slice(0, n), end = NB.every(q => q.grade === 'clean') ? t - NB[n - 1].pressT - 0.12 : -1;
    if (end >= SONG_END) return;
    UI.g.save(); if (end > 0.2) UI.g.globalAlpha *= Math.max(0, 1 - (end - 0.2) / 0.25);
    // (2026-12-29) the user: "the last rhythm thing doesnt light up sometimes". They all went dark half a second before the answer, and in most songs that's
    // the moment the last one rings. It's lit for as long as the pause has room for (0.36 s at most), and then it's the player's turn
    const turn = Math.max(a.answer0 - 0.5, Math.min(a.call[n - 1].t + 0.36, a.answer0 - 0.1)), answering = t >= turn || NB[0].pressT !== null;
    const word = !answering ? 'LISTEN' : t < a.answer0 - 0.3 ? 'READY' : 'ANSWER';
    uiText(word, Math.round(top.x), Math.round(top.y - 16 - up(n - 1) / 2), { color: answering ? '#ffd27a' : '#b9c0dc', edge: 'line', align: 'center', track: 1 });
    // (2026-12-10, a playtest: cues hard to see on some fields) the bells sit on a dark slab, and an unrung bell is
    // outlined light enough to read on a night sky
    { const X0 = xOf(0) - 9, X1 = xOf(n - 1) + 9, y = Math.round(top.y);
      UI.g.save(); UI.g.globalAlpha *= 0.82; const U = Math.ceil(up(n - 1) / 2); uiBox(X0 - 2, y - 11 - U, X1 - X0 + 5, 21 + U * 2, '#0a0607'); UI.g.restore();
      uiBox(X0 - 1, y - 11 - U, X1 - X0 + 3, 1, '#4a3418'); }
    UI.g.restore();
    if (end >= 0) return songEnd(LK[0], NB.map((q, i) => ({ x: xOf(i), y: Math.round(top.y - up(i) + up(n - 1) / 2) })), end);
    for (let i = 0; i < n; i++) {
      const x = xOf(i), y = Math.round(top.y - up(i) + up(n - 1) / 2), b = a.blows[i], rung = t >= a.call[i].t, lit = rung && t - a.call[i].t < 0.7 && !answering;
      // a note rings (the call) or is answered: it flashes, jumps and does its own small thing; not rung yet, it is dark
      const ok = b.grade === 'clean' || b.grade === 'good', d = answering ? (b.pressT !== null ? t - b.pressT : 9) : rung ? t - a.call[i].t : 9, hop = d < 0.16 ? Math.round(3 * Math.sin(Math.PI * d / 0.16)) : 0;
      const how = d < 0.05 ? '#ffffff' : answering ? (b.grade ? (ok ? undefined : 'grey') : b.pressT !== null ? undefined : 'dim') : rung ? undefined : 'dim';
      const rim = answering && ok ? (b.grade === 'clean' ? '#ffd27a' : '#f4ecdc') : undefined;
      if (lit || (answering && ok)) pressNote(LK[1], x, y, d);
      if (answering && b.grade && !ok) songMiss(LK[0], x, y, b.pressT !== null ? t - b.pressT : b.at !== null ? t - b.at : 9);          // (missed: each goes wrong in its own way)
      else pressPut(how === 'dim' && LK[2] ? LK[2] : LK[0], x, y - hop, { how, rim });
    }
    // the count-in: two ticks on the beat before the answer
    for (const k of [0.5, 0.25]) if (a.answer0 - k > a.call[n - 1].t + 0.1 && t >= a.answer0 - k && t < a.answer0 - k + 0.1) uiBox(Math.round(top.x) - 1, Math.round(top.y + 15), 3, 3, '#ffd27a');
    if (t >= a.answer0 - 0.5 && t < a.answer0 - 0.5 + 0.02 && !a.tick1) a.tick1 = 1;
  },
  // Her Resonance mends the lowest of the party as her turn comes (the engine's 'heal' event with glow).
  // (v0.48.0) Item: the bottle leaves the thrower's hand as the throw ends, arcs over and bursts on the one it was for,
  // in its own colours (a rose Potion, a gold Focus Draught, a blue Clearwater, ember Rising Ash).
  item(V, e) {
    const it = e.item, I = POUCH[it.id], a = e.act.actor, u = it.unit, fly = a === u ? 0.2 : 0.32, t1 = e.t + fly;
    const dir = u.x >= a.x ? 1 : -1, T = I.tones, uv = V.of(u); if (it.heal && uv) uv.hpHold = { hp: u.hp - it.heal, t0: e.t, until: t1 };
    Fx.kind('pBottle', { x0: a.x + dir * 8, y0: a.y - 34, x1: u.x, y1: u.y - 30, fly, h: a === u ? 18 : 26, T, t0: e.t, life: fly });
    Sfx.play('whoosh', 0.02);
    Fx.sparks({ x: u.x, y: u.y - 30, dx: 0, dy: -1, n: 8, speed: 46, t0: t1, tones: [T[0], T[1], T[2]] });
    Fx.ring({ x: u.x, y: u.y, t0: t1 + 0.02, r0: 4, r1: 22, life: 0.42, tones: [T[0], T[1], T[2]] });
    Fx.kind('motes', { x: u.x, y: u.y - 30, w: 9, n: 8, tones: [T[0], T[1], T[2]], t0: t1 + 0.05, life: 0.7 });
    V.lights.push({ x: u.x, y: u.y - 24, r: 30, col: [1, 3, 5].map(i => parseInt(T[1].slice(i, i + 2), 16)), a: 0.3, t0: t1, life: 0.4 });
    Sfx.play(it.raised ? 'bellHit' : it.id === 'draught' ? 'quick' : 'mend', fly);
    if (it.raised) V.num(u, null, 0, 'REVIVED', 'heal', t1 + 0.04);
    if (it.heal) V.num(u, null, 0, '+' + it.heal, 'heal', t1 + (it.raised ? 0.3 : 0.05));
    if (it.focus) V.num(u, null, 0, '+' + it.focus + ' FOCUS', 'haste', t1 + 0.05);
    if (it.cleansed) V.num(u, null, 0, 'CLEARED', 'heal', t1 + 0.05);
    if (!it.heal && !it.focus && !it.cleansed && !it.raised) V.num(u, null, 0, 'NO EFFECT', 'slow', t1 + 0.05);
  },
  glow(V, e) {
    const T = PFX.healer, at = this.at(V, e.glow), u = e.unit;
    Fx.kind('pOrb', { x0: at.x, y0: at.y, x1: u.x, y1: u.y - 36, fly: 0.22, T, t0: e.t, life: 0.24 });
    Fx.kind('hPetals', { x: u.x, y: u.y - 44, w: 8, n: 6, fl: 1, T, seed: u.id, t0: e.t + 0.2, life: 0.7 });
    V.num(u, null, 0, '+' + e.heal, 'glow', e.t + 0.3, { by: e.glow });
  },
};

Object.assign(FX_KINDS, {
  // (v0.48.0) a thrown bottle: a small glass body in its colour with a cork, turning over as it arcs (h: how high)
  pBottle(q, e, u, dt) {
    const k = clamp(dt / e.fly, 0, 1), T = e.T;
    if (k >= 1) return;
    const x = Math.round(lerp(e.x0, e.x1, k)), y = Math.round(lerp(e.y0, e.y1, k) - e.h * 4 * k * (1 - k)), turn = Math.floor(k * 6) % 4;
    const body = turn % 2 ? [[-2, -1, 4, 3]] : [[-1, -2, 3, 4]];
    q.fillStyle = '#1a1424'; for (const [bx, by, bw, bh] of body) q.fillRect(x + bx - 1, y + by - 1, bw + 2, bh + 2);
    q.fillStyle = T[2]; for (const [bx, by, bw, bh] of body) q.fillRect(x + bx, y + by, bw, bh);
    fxPx(q, x, y, T[1]); fxPx(q, turn % 2 ? x - 1 : x, turn % 2 ? y : y - 1, T[0]);
    const ck = [[0, -3], [3, 0], [0, 3], [-3, 0]][turn]; fxPx(q, x + ck[0], y + ck[1], '#c89a6a');
  },
  // (v0.89.0, plan 42: the archer's sheet C08, row 2) An arrow in flight from (x0, y0) to (x1, y1) in e.fly seconds: a
  // pale arrow (head, shaft, fletching) and behind it a streak of green wind, feathered blades fanning back off it and
  // ragged at their ends (big: more and longer blades, a thicker core).
  pArrow(q, e, u, dt) {
    const k = clamp(dt / e.fly, 0, 1), T = e.T;
    if (k >= 1) return;
    const D = Math.hypot(e.x1 - e.x0, e.y1 - e.y0) || 1, cx = (e.x1 - e.x0) / D, cy = (e.y1 - e.y0) / D, nx = -cy, ny = cx, s1 = D * k, big = !!e.big, seed = e.seed || 1;
    const L = Math.min(s1, big ? 66 : 40), hx = e.x0 + cx * s1, hy = e.y0 + cy * s1, P = (s, o) => [Math.round(hx - cx * s + nx * o), Math.round(hy - cy * s + ny * o)];
    // the wind: blades fanning back from behind the head
    const nb = big ? 8 : 4;
    for (let i = 0; i < nb; i++) {
      const side = i % 2 ? 1 : -1, sp = (1 + (i >> 1)) * (big ? 1.6 : 1.3), st = 5 + Math.round(hash2(i, seed, 8) * 5), len = Math.min(L - st, L * (0.5 + 0.45 * hash2(i, seed, 7)));
      for (let s = 0; s < len; s++) {
        const f = s / len; if (f > 0.45 && hash2(i * 97 + s, seed, 5) < (f - 0.45) * 1.6) continue;
        const o = side * sp * (0.4 + f * 1.4), [x, y] = P(st + s, o); fxPx(q, x, y, f < 0.25 ? T[3] : f < 0.7 ? T[2] : T[1]);
        if (big && f < 0.4) { const [x2, y2] = P(st + s, o + side); fxPx(q, x2, y2, T[2]); }
      }
    }
    // the core of the streak, white nearest the arrow
    for (let s = 0; s < L * 0.85; s++) {
      if (s > L * 0.5 && hash2(s, seed, 6) < (s / L - 0.5) * 2) continue;
      const [x, y] = P(s, 0); fxPx(q, x, y, s < L * 0.35 ? T[4] : T[3]);
      if (big && s < L * 0.45) { const [a1, b1] = P(s, 1), [a2, b2] = P(s, -1); fxPx(q, a1, b1, T[3]); fxPx(q, a2, b2, T[3]); }
    }
    // the arrow: fletching at the back of a 12-pixel shaft, and its head
    for (let j = 1; j <= 2; j++) for (const [b, c] of [[10, T[3]], [12, T[2]]]) { const [x, y] = P(b + j, j), [x2, y2] = P(b + j, -j); fxPx(q, x, y, c); fxPx(q, x2, y2, c); }
    for (let j = 0; j <= (big ? 3 : 2); j++) { const [x, y] = P(j, j), [x2, y2] = P(j, -j); fxPx(q, x, y, T[4]); fxPx(q, x2, y2, T[4]); }
    { const [x, y] = P(-1, 0); fxPx(q, x, y, T[4]); }
  },
  // light drawn in to a point (the falling star gathering)
  pGather(q, e, u, dt) {
    const T = e.T;
    for (let i = 0; i < 16; i++) {
      const ph = (dt * (1.2 + u * 2) + hash2(i, e.seed, 2)) % 1, r = (1 - ph) * e.r, a = hash2(i, e.seed, 4) * TAU + ph * 1.2;
      fxPx(q, Math.round(e.x + Math.cos(a) * r), Math.round(e.y + Math.sin(a) * r * 0.8), ph > 0.7 ? T[4] : ph > 0.35 ? T[3] : T[2]);
    }
    const s = Math.round(1 + 2 * u); q.fillStyle = T[3]; q.fillRect(Math.round(e.x) - s, Math.round(e.y) - s, s * 2 + 1, s * 2 + 1); fxPx(q, Math.round(e.x), Math.round(e.y), T[4]);
  },
  // (v0.29.0; v0.29.1 to the user's effects sheet; v0.89.0 to C07's last row) A cut he left hanging in the air as he
  // blinked through: a long thin diamond, widest in the middle and needle-fine at both ends, a white core inside a
  // coloured edge, drawn across in a flash and flickering as it hangs; at e.pop (seconds after it was cut) it flares,
  // then splits: pieces of it slide apart along its own line, thinning, flecks off them, going out in steps.
  dLine(q, e, u, dt) {
    const T = e.T, ca = Math.cos(e.a * D2R) * e.dir, sa = Math.sin(e.a * D2R), H = e.len / 2, nx = -sa, ny = ca;
    const draw = clamp(dt / 0.04, 0, 1), pk = dt - e.pop;
    const along = (s, w, c) => { for (let k = -w; k <= w; k++) fxPx(q, Math.round(e.x + ca * s + nx * k), Math.round(e.y + sa * s + ny * k), Math.abs(k) === w && w > 0 ? c[0] : c[1]); };
    if (pk < 0) {
      const flick = Math.floor(dt * 30) % 7 === 0, fresh = dt < 0.1 ? 1 : 0;
      for (let s = -H; s <= -H + e.len * draw; s++) {
        const m = 1 - Math.abs(s) / H, w = Math.round(m * (1.4 + fresh));
        along(s, w, [T[2], flick ? T[3] : T[4]]);
      }
      return;
    }
    if (pk < 0.05) { for (let s = -H - 6; s <= H + 6; s++) along(s, Math.round((1 - Math.abs(s) / (H + 6)) * 3), [T[3], T[4]]); return; }
    const k = clamp((pk - 0.05) / 0.32, 0, 1), n = 7, sd = e.seed || 1;
    for (let i = 0; i < n; i++) {
      if (k > 0.5 && hash2(i, 9, sd) < (k - 0.5) * 1.6) continue;
      if (k > 0.75 && Math.floor(dt * 30 + i) % 2) continue;
      const m = (i + 0.5) / n * 2 - 1, s0 = m * H + Math.sign(m || 0.5) * easeOut(k) * (6 + hash2(i, 3, sd) * 14), off = (hash2(i, 5, sd) - 0.5) * 8 * k;
      const l = (H / n) * (1.1 - k * 0.7), cx = e.x + ca * s0 + nx * off, cy = e.y + sa * s0 + ny * off;
      pfDiamond(q, cx, cy, ca, sa, l, k < 0.35 ? 1 : 0, T);
      if (i % 2 === 0 && k < 0.6) fxPx(q, Math.round(cx + nx * 3), Math.round(cy + ny * 3), T[2]);
      if (i % 3 === 1 && k < 0.5) fxPx(q, Math.round(cx - nx * 2 + ca * 3), Math.round(cy - ny * 2 + sa * 3), T[3]);
    }
  },
  // (v0.29.1) diamond shards burst out from a point, with gold flecks (a blink's vanish; the sheet's shards)
  dShards(q, e, u, dt) {
    const T = e.T, n = e.n || 10, k = easeOut(u);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + hash2(i, 2, e.seed || 3) * 0.5, r = (e.r0 || 3) + k * e.r * (0.6 + hash2(i, 4, e.seed || 3) * 0.6);
      const x = Math.round(e.x + Math.cos(a) * r), y = Math.round(e.y + Math.sin(a) * r * 0.8), sz = u < 0.5 ? 2 : u < 0.8 ? 1 : 0;
      if (u > 0.8 && i % 2) continue;
      for (let d = -sz; d <= sz; d++) { fxPx(q, x + d, y, T[3]); fxPx(q, x, y + d * 2, d ? T[3] : T[4]); }
      if (i % 4 === 1) fxPx(q, Math.round(e.x + Math.cos(a + 0.3) * r * 1.2), Math.round(e.y + Math.sin(a + 0.3) * r), '#ffd27a');
    }
  },
  // (v0.29.1) speed lines left behind as he goes: thin streaks running back from where he stood
  dStreaks(q, e, u, dt) {
    const T = e.T;
    for (let i = 0; i < 7; i++) {
      const y = Math.round(e.y - 22 + (i - 3) * 6 + (hash2(i, 1, e.seed || 2) - 0.5) * 3), L = Math.round((14 + hash2(i, 6, e.seed || 2) * 26) * (1 - u));
      const x0 = Math.round(e.x - e.dir * (u * 30 + hash2(i, 7, e.seed || 2) * 8));
      for (let s = 0; s < L; s++) fxPx(q, x0 - e.dir * s, y, s < 3 ? T[4] : s < L * 0.6 ? T[3] : T[2]);
    }
  },
  // (v0.29.1; v0.89.1, plan 43) A skate's trail: the score his blade of a foot left in the floor, thin and breaking up from
  // its old end, and at the front, where the weight came down, powder turned up off it in a low curl that rolls over and
  // falls (it was a row of slanted spikes, and read as grass).
  dFrost(q, e, u, dt) {
    const T = e.T, dir = Math.sign(e.x1 - e.x0) || 1, L = Math.abs(e.x1 - e.x0), Y = Math.round(e.y), old = clamp(u * 1.5, 0, 1);
    for (let s = 0; s <= L; s++) {
      const k = s / L; if (k < old * 0.9 || hash2(Math.floor(s / 4), 3, 5) < (old - k * 0.6) * 0.9) continue;
      fxPx(q, Math.round(e.x0 + dir * s), Y, u < 0.25 ? T[4] : u < 0.55 ? T[3] : T[2]);
      if (k > 0.6 && u < 0.3) fxPx(q, Math.round(e.x0 + dir * s), Y + 1, T[2]);
    }
    if (u > 0.85) return;
    // the powder: one curl, thick at its root, rolling over forward and thinning
    const g = easeOut(clamp(dt / 0.12, 0, 1)), fall = clamp((dt - 0.1) / (e.life * 0.75), 0, 1), R = 13 * g * (1 - fall * 0.35);
    pfQ(q, fall < 0.4 ? 1 : fall < 0.75 ? 0.75 : 0.5);
    for (let i = 0; i <= 34; i++) {
      const k = i / 34, a = Math.PI * (0.98 - 0.92 * k), px = e.x1 - dir * (Math.cos(a) * -R * 0.9 + 4 - 10 * fall * k), w = Math.round((1 - k) * (3.2 - 2 * fall)), py = Y - Math.sin(a) * R * (0.62 - 0.35 * fall) * (1 - fall * 0.5);
      if (k > 0.5 && hash2(i, 4, 8) < fall * 1.2) continue;
      for (let m = 0; m <= w; m++) fxPx(q, Math.round(px), Math.min(Y, Math.round(py + m)), m === 0 ? (k < 0.5 ? T[4] : T[3]) : m === w ? T[2] : T[3]);
    }
    for (let i = 0; i < 7; i++) {
      const vx = 18 + hash2(i, 2, 7) * 46, vy = 22 + hash2(i, 5, 7) * 34, s = dt, px = e.x1 + dir * (vx * s - 4), py = Y - Math.max(0, vy * s - 110 * s * s);
      if (py >= Y && s > 0.2) continue;
      fxPx(q, Math.round(px), Math.round(py), i % 3 ? T[3] : T[4]);
    }
    q.globalAlpha = 1;
  },
  // (v0.29.1) ribbons of light swirling round him as he gathers (the charge)
  dSwirl(q, e, u, dt) {
    for (let r = 0; r < 3; r++) {
      const T = r < (e.gk || 0) ? e.G : e.T;
      const ph = (e.t0 + dt) * (5 + r) + r * 2.1, R = 15 + r * 4;
      for (let s = 0; s < 14; s++) {
        const a = ph - s * 0.11, x = Math.round(e.x + Math.cos(a) * R), y = Math.round(e.y + Math.sin(a) * R * 0.45 - r * 8 + Math.sin(a * 2) * 2);
        if (Math.sin(a) < -0.2 && s > 2) continue;          // (behind him: drawn only where it comes round in front)
        fxPx(q, x, y, s < 2 ? T[4] : s < 8 ? T[3] : T[2]);
      }
    }
  },
  // (v0.29.1) chunks of the enemy thrown out by the last blow, falling as they go
  dRocks(q, e, u, dt) {
    for (let i = 0; i < (e.n || 10); i++) {
      const a = -Math.PI * (0.1 + 0.8 * hash2(i, 1, 4)), v = 60 + 90 * hash2(i, 2, 4), x = Math.round(e.x + Math.cos(a) * v * dt + (hash2(i, 3, 4) - 0.5) * 12), y = Math.round(e.y + Math.sin(a) * v * dt + 120 * dt * dt);
      const sz = 1 + Math.round(hash2(i, 5, 4) * 1.6), c = e.C || ['#4a4038', '#8a7e6e', '#c8bca8'];
      for (let yy = 0; yy <= sz; yy++) for (let xx = 0; xx <= sz; xx++) fxPx(q, x + xx, y + yy, yy === 0 ? c[2] : xx === sz || yy === sz ? c[0] : c[1]);
    }
  },
  // (v0.89.1, plan 43) The ribbon of a cut: along the path the blade really took (pts: root and reach for each step of the
  // swing, View.bladePath), widest at the blade and drawn out to three fine strands behind it, its outer edge white where it
  // is new. It starts with the swing, keeps up with the steel, and is gone in about a sixth of a second.
  dSweep(q, e, u, dt) {
    const T = e.T, N = e.pts.length - 1, H = s => s <= 0 ? 0 : s < e.w ? e.k * Math.pow(s / e.w, 2) : e.k + (1 - e.k) * easeOut(clamp((s - e.w) / e.f, 0, 1));
    const head = H(dt), gone = clamp((dt - e.w) / (e.life - e.w), 0, 1), tail = Math.max(H(dt - 0.07), gone * 1.04 * head), span = head - tail;
    if (span < 0.02) return;
    const at = k => { const f = clamp(k, 0, 1) * N, i = Math.min(N - 1, Math.floor(f)), m = f - i, A = e.pts[i], B = e.pts[i + 1]; return [0, 1, 2, 3].map(j => A[j] + (B[j] - A[j]) * m); };
    const a0 = at(tail), a1 = at((tail + head) / 2), a2 = at(head), len = Math.hypot(a1[2] - a0[2], a1[3] - a0[3]) + Math.hypot(a2[2] - a1[2], a2[3] - a1[3]), n = Math.max(6, Math.ceil(len * 0.8)), big = e.big ? 1.3 : 1;
    for (let i = 0; i <= n; i++) {
      const k = i / n, P = at(tail + span * k), L = Math.hypot(P[2] - P[0], P[3] - P[1]) || 1, ux = (P[2] - P[0]) / L, uy = (P[3] - P[1]) / L;
      const rim = L * (0.52 + 0.05 * Math.sin(k * 3)), w = Math.max(1, Math.round((k < 0.12 ? k / 0.12 : 1) * 11 * big * Math.pow(k, 0.8) * (1 - gone * 0.75)));
      for (let m = 0; m < w; m++) {
        const v = m / w;
        if (k < 0.62 && Math.floor(m / 2 + e.seed) % 3 === 1) continue;                                          // split into strands behind
        if (k < 0.35 + gone * 0.5 && hash2(i >> 2, m >> 1, e.seed) < 0.55 - k + gone * 0.3) continue;            // ...and torn
        fxPx(q, Math.round(P[0] + ux * (rim - m)), Math.round(P[1] + uy * (rim - m)), m === 0 ? (k > 0.45 ? T[4] : T[3]) : v < 0.35 && k > 0.5 ? T[3] : v < 0.75 ? T[2] : T[1]);
      }
    }
  },
  // (v0.89.1, plan 43) The same for a turn: round him (v) at the blade's height (up), e.n half-turns in e.w seconds ending
  // before him as the cut goes in; drawn in as his arms come in. Its far half goes behind him (back).
  dWhirl(q, e, u, dt) {
    const T = e.T, H = s => Math.pow(clamp(s / e.w, 0, 1), 1.15) * e.n * Math.PI, head = H(dt) + (dt > e.w ? 0 : 0), tail = Math.max(0, H(dt - 0.09), head - Math.PI * 1.5, dt > e.w ? head - (1 - (dt - e.w) / 0.1) * 2.4 : 0), span = head - tail;
    if (span < 0.1) return;
    const X = e.v.x, Y = e.v.y - e.up - (e.v.p && e.v.p.air ? e.v.p.air : 0), n = Math.ceil(span * 34), total = e.n * Math.PI, s0 = e.dir * ((e.n % 2) ? -1 : 1);
    for (let i = 0; i <= n; i++) {
      const k = i / n, a = tail + span * k, depth = Math.sin(a) * (s0 < 0 ? -1 : 1), far = depth < 0;
      if (far !== !!e.back) continue;
      const f = a / total, r = 33 - 13 * Math.sin(Math.PI * clamp((f - 0.35) / 0.6, 0, 1)), x = X + Math.cos(a) * r * s0, y = Y + Math.sin(a) * r * 0.27 * (s0 < 0 ? -1 : 1) - (1 - k) * 2, w = Math.max(1, Math.round(5 * Math.pow(k, 0.9)));
      if (k < 0.4 && hash2(i >> 2, 2, e.seed) < 0.55 - k) continue;
      for (let m = 0; m < w; m++) { if (k < 0.6 && m % 3 === 1) continue; fxPx(q, Math.round(x), Math.round(y + m - (w >> 1)), far ? (m ? T[1] : T[2]) : m === 0 ? (k > 0.5 ? T[4] : T[3]) : m < w * 0.6 ? T[2] : T[1]); }
    }
  },
  // Feint's false thrust: the shape of one, pale and hollow, out to where they stand, that cracks and drops in pieces
  dSham(q, e, u, dt) {
    const T = e.T, g = easeOut(clamp(dt / 0.06, 0, 1)), L = e.len * g, br = clamp((dt - 0.1) / (e.life - 0.1), 0, 1);
    pfQ(q, br < 0.5 ? 0.75 : 0.5);
    for (let s = 0; s < L; s++) {
      const k = s / e.len, seg = Math.floor(k * 6 + 0.4 * hash2(Math.floor(s / 3), 1, 4)), w = Math.round(3.4 * Math.sin(Math.PI * Math.min(1, k * 1.1 + 0.08)) * (1 - br * 0.5));
      if (br > 0 && hash2(seg, 6, 3) < br * 1.3 - 0.35) continue;
      const dy = br * br * (14 + 16 * hash2(seg, 2, 3)), dx = br * (hash2(seg, 3, 3) - 0.3) * 12;
      const x = Math.round(e.x + e.dir * (s + dx)), y = e.y + dy + (s - (seg + 0.5) / 6 * e.len) * br * (hash2(seg, 5, 3) - 0.5) * 1.4;
      if (br > 0 && Math.abs(k * 6 - Math.round(k * 6)) < br * 0.3) continue;
      fxPx(q, x, Math.round(y - w), T[3]); fxPx(q, x, Math.round(y + w), T[2]); if (br < 0.2 && s % 3 === 0) fxPx(q, x, Math.round(y), T[1]);
    }
    q.globalAlpha = 1;
  },
  // Estoc's gather: thin blades of violet drawn in from all round to the point, one after another, closer each time
  dDrawn(q, e, u, dt) {
    const T = e.T, P = e.at(), n = 9;
    for (let i = 0; i < n; i++) {
      const ph = clamp(u * 1.9 - i / n * 0.9, 0, 1); if (ph <= 0 || ph >= 1) continue;
      const a0 = (i * 2.4 + 0.5), r1 = 30 * (1 - ph * ph), tw = a0 + ph * 1.1, l = 9 * Math.sin(Math.PI * ph) + 2;
      for (let s = 0; s < l; s++) { const r = r1 + s, a = tw - s * 0.035; fxPx(q, Math.round(P.x + Math.cos(a) * r), Math.round(P.y + Math.sin(a) * r * 0.8), s < 2 ? T[4] : s < l * 0.6 ? T[3] : T[2]); }
    }
    const s = Math.round(1 + u * 4); pfSpark(q, P.x, P.y, s, s, T);
  },
  // ...and the hole it makes: a rim punched outward, four torn lips folding back, the light through the middle
  dPunch(q, e, u, dt) {
    const T = e.T, g = easeOut(clamp(dt / 0.07, 0, 1)), out = clamp((u - 0.35) / 0.65, 0, 1);
    for (let i = 0; i < 7; i++) {
      const a = -1.25 + i / 6 * 2.5, len = (9 + 8 * hash2(i, 3, e.seed)) * g * (1 - out * 0.8), r0 = 5 + 6 * g + out * 6;
      if (len < 2 || (out > 0.6 && i % 2)) continue;
      const ca = Math.cos(a) * e.dir, sa = Math.sin(a);
      for (let s = 0; s < len; s++) { const b = s * s * 0.035 * Math.sign(a || 1), w = Math.round(2 * (1 - s / len)); for (let m = -w; m <= w; m++) fxPx(q, Math.round(e.x + ca * (r0 * 0.5 + s) - sa * m), Math.round(e.y + sa * (r0 + s) + b + Math.cos(a) * m), m === 0 ? T[4] : Math.abs(m) === w ? T[2] : T[3]); }
    }
    const c = Math.round(5 * g * (1 - out)); for (let yy = -c; yy <= c; yy++) { const hw = Math.round(Math.sqrt(c * c - yy * yy) * 0.6); for (let xx = -hw; xx <= hw; xx++) fxPx(q, Math.round(e.x) + xx, Math.round(e.y) + yy, Math.abs(yy) > c - 2 ? T[3] : T[4]); }
  },
  // Crescent Veil: the cut carried off the blade's end and on through all of them, one long bow of light (bent back like a
  // drawn curtain), its ends trailing, thinning as it goes. up: the rising one, tipped back.
  dCarry(q, e, u, dt) {
    const T = e.T, k0 = easeOut(clamp(dt / (e.life * 0.8), 0, 1)), X = lerp(e.x0, e.x1, k0), R = 25 + 6 * k0, w0 = 8 * (1 - u * 0.8), tl = e.up ? 0.35 : 0.05;
    for (let i = 0; i <= 70; i++) {
      const m = i / 35 - 1, a = m * 1.2, bx = -(1 - Math.cos(a)) * R * 1.3, by = Math.sin(a) * R, w = Math.max(1, Math.round(w0 * Math.pow(Math.max(0, 1 - Math.abs(m)), 0.7)));
      if (u > 0.5 && hash2(i >> 2, 3, e.seed) < (u - 0.5) * 1.6) continue;
      for (let j = 0; j < w + 4 * Math.abs(m); j++) { if (j >= w && (j + i) % 3) continue; fxPx(q, Math.round(X + e.dir * (bx - j) + e.dir * by * -tl), Math.round(e.y + by), j === 0 ? T[4] : j < w * 0.4 ? T[3] : j < w ? T[2] : T[1]); }
    }
  },
  // Last Curtain. A pool of light on the boards under him, while he bows
  dSpot(q, e, u, dt) {
    const T = e.T, k = Math.min(easeOut(clamp(dt / 0.14, 0, 1)), easeOut(clamp((e.life - dt) / 0.14, 0, 1))), R = Math.round(21 * k), X = Math.round(e.v.x), Y = Math.round(e.v.y) - 1;
    for (let y = -6; y <= 6; y++) {
      const hw = Math.round(R * Math.sqrt(Math.max(0, 1 - y * y / 40))); if (hw < 1) continue;
      pfQ(q, 0.25); q.fillStyle = T[3]; q.fillRect(X - hw, Y + y, hw * 2 + 1, 1); if (Math.abs(y) < 4) q.fillRect(X - Math.round(hw * 0.6), Y + y, Math.round(hw * 0.6) * 2 + 1, 1);
      pfQ(q, 0.75); fxPx(q, X - hw, Y + y, T[2]); fxPx(q, X + hw, Y + y, T[2]);
    }
    q.globalAlpha = 1;
  },
  // ...the curtain: violet folds let down behind them one at a time, each falling, stretching at the hem and drawing back up
  // a little; gold-edged only where the light of the cut finds it. At the cut it opens from end to end along a long curve:
  // what is above is drawn up and away in a ripple, what is below drops, crumpling, and goes out.
  dCurtain(q, e, u, dt, t) {
    const C = ['#12061f', '#220d42', '#3a1878', '#5a2cb0', '#8a58e0'], HT = 128, FW = 31, f = e.fin, cutAt = f && f.grade ? f.L : Infinity, c = t - cutAt, ok = f && (f.grade === 'clean' || f.grade === 'good');
    if (c > 0.85 || (c > 0 && !ok && c > 0.5)) return;
    for (const F of e.folds) {
      const s = t - F.t; if (s < 0) continue;
      const slot = [1, 2, 0, 3][F.n - 1], x0 = Math.round(e.x - FW * 2 + slot * FW), down = s < 0.16 ? Math.pow(s / 0.16, 1.6) : 1 + 0.07 * Math.sin((s - 0.16) * 13) * Math.exp(-(s - 0.16) * 5);
      for (let x = -1; x <= FW; x++) {
        const gx = x0 + x, m = gx - e.x, sway = Math.sin(t * 2.2 + gx * 0.07) * 1.2 + (s < 0.5 ? Math.sin(s * 22 + x * 0.3) * 3 * Math.exp(-s * 6) : 0);
        const fold = Math.sin((x + sway) / FW * TAU * 2 + F.n) * 0.6 + Math.sin((x + sway) / FW * TAU * 5 + F.n * 2) * 0.4, sh = clamp(Math.round(1.7 + fold * 1.6), 0, 4);
        const bot = e.y - 6 - HT + HT * down + Math.round(Math.sin((x / FW) * Math.PI * 4) * 1.5), top = e.y - 6 - HT;
        const seam = e.y - 44 - m * 0.42 * e.dir + m * m * 0.0026;
        const draw = (y0, y1, dy, a, hem) => {
          y0 = Math.round(y0); y1 = Math.round(y1); if (y1 <= y0 || a <= 0) return;
          pfQ(q, a); q.fillStyle = C[sh]; q.fillRect(gx, y0 + dy, 1, y1 - y0);
          if (sh > 1) { q.fillStyle = C[sh - 1]; q.fillRect(gx, y1 + dy - 9 + (x & 3), 1, 8 - (x & 3)); }
          if (hem) { q.fillStyle = C[4]; q.fillRect(gx, y1 + dy - 1, 1, 1); if (x % 3 === 0) { q.fillStyle = C[3]; q.fillRect(gx, y1 + dy, 1, 2); } }
        };
        // the top goes off into the dark in steps
        const body = (y0, y1, dy, a, hem) => { const T1 = top + 10 + hash2(gx, 3, 2) * 12, T2 = T1 + 16 + hash2(gx, 5, 2) * 10; draw(Math.max(y0, top), Math.min(y1, T1), dy, a * 0.25, false); draw(Math.max(y0, T1), Math.min(y1, T2), dy, a * 0.5, false); draw(Math.max(y0, T2), y1, dy, a, hem); };
        if (c < 0) { body(top, bot, 0, 1, true); continue; }
        if (!ok) { body(top, bot, 0, 1 - c / 0.5, true); continue; }
        const k = clamp((c - 0.05 - Math.abs(m) * 0.0012) / 0.6, 0, 1), up = Math.round(k * k * 70 + Math.sin(gx * 0.2 + c * 16) * 3 * k), fall = Math.round(k * k * 60 + Math.sin(gx * 0.33 - c * 14) * 4 * k);
        const open = Math.round(3 * easeOut(clamp(c / 0.08, 0, 1)) * (1 - Math.pow(Math.abs(m) / (FW * 2 + 2), 2)));
        if (hash2(gx, 7, 3) > k * 1.25 - 0.1) body(top, seam - open, -up, k < 0.5 ? 1 : 0.5, false);
        if (hash2(gx, 8, 3) > k * 1.2 - 0.1) draw(seam + open + fall, Math.min(bot, e.y - 4), 0, k < 0.55 ? 1 : 0.5, k < 0.7);
        if (c < 0.3) { pfQ(q, c < 0.2 ? 1 : 0.5); fxPx(q, gx, Math.round(seam - open - up), e.T[4]); fxPx(q, gx, Math.round(seam - open - up) - 1, e.T[3]); fxPx(q, gx, Math.round(seam + open + fall), e.T[3]); if (c < 0.1) { q.fillStyle = e.T[3]; q.fillRect(gx, Math.round(seam - open), 1, open * 2); } }
      }
    }
    q.globalAlpha = 1;
  },
  // ...the cut itself: one long bow of light through them, drawn from the far end to the near in the time of the swing, its
  // middle thick, then opening along its length from the middle out
  dRend(q, e, u, dt) {
    const T = e.T, R = e.R, dr = easeOut(clamp(dt / 0.06, 0, 1)), op = clamp((dt - 0.06) / (e.life - 0.06), 0, 1);
    for (let i = 0; i <= R * 2; i++) {
      const m = i / R - 1, k = i / (R * 2); if (k > dr) break;
      const x = e.x - e.dir * m * R, y = e.y + m * R * 0.42 * 1 + (m * m - 0.35) * R * 0.28, W = 7 * Math.pow(1 - m * m, 0.8) * (dt < 0.05 ? 1.4 : 1), gap = op * 1.15 * W - Math.abs(m) * 1.5, w = Math.round(W * (1 - op * 0.35));
      if (op > 0.3 && hash2(i >> 2, 4, 6) < (op - 0.3) * 1.6) continue;
      for (let j = -w; j <= w; j++) { if (Math.abs(j) < gap) continue; fxPx(q, Math.round(x), Math.round(y + j * 1), Math.abs(j) >= w - (op > 0.5 ? 1 : 0) ? T[2] : Math.abs(j) > w * 0.55 ? T[3] : T[4]); }
    }
  },
  // ...and what comes down after: scraps of violet silk and a few gold ones, thrown up by the cut, turning as they fall
  dPetals(q, e, u, dt) {
    for (let i = 0; i < e.n; i++) {
      const T = i % 5 === 2 ? e.G : e.T, a = -Math.PI * (0.06 + 0.88 * hash2(i, 1, 6)), v = 50 + 90 * hash2(i, 2, 6), dr = 1 - Math.exp(-dt * 4);
      const x = e.x + Math.cos(a) * v * dr * 0.5 + Math.sin(dt * 4 + i * 1.7) * 4 * Math.min(1, dt * 2), y = Math.min(e.floorY - (i % 4), e.y + Math.sin(a) * v * dr * 0.4 + 26 * dt * dt + 9 * dt);
      if (u > 0.7 && hash2(i, 5, 6) < (u - 0.7) * 3.4) continue;
      const w = Math.cos(dt * (5 + 3 * hash2(i, 4, 6)) + i), L = i % 3 ? 3 : 4;
      pfLeaf(q, x, y, 0.4 + Math.sin(dt * 3 + i) * 0.9, L, Math.abs(w) * 1.4, w > 0 ? [T[2], T[3], null] : [T[1], T[2], null]);
    }
  },
  // ---- (v0.89.1, plan 43) the healer's
  // Her song going out: a ribbon of light from the lantern, rising and dipping like the tune, three strands of it folding
  // over one another, a small bell of light at its head; it arrives in e.fly seconds and the tail is drawn in after it.
  // Petals come off it as it goes. up: how high the way bows.
  hSong(q, e, u, dt) {
    const T = e.T, A = e.from || (e.from = e.at()), h = easeOut(clamp(dt / e.fly, 0, 1)), tl = clamp((dt - e.fly * 0.55) / (e.life - e.fly * 0.55), 0, 1), D = Math.hypot(e.x1 - A.x, e.y1 - A.y) || 1, n = Math.ceil(D * 1.15);
    const at = k => [lerp(A.x, e.x1, k), lerp(A.y, e.y1, k) - Math.sin(Math.PI * k) * e.up + Math.sin(k * 9 - dt * 10) * 5 * Math.sin(Math.PI * k)];
    for (let i = Math.floor(n * tl); i <= n * h; i++) {
      const k = i / n, [x, y] = at(k), near = 1 - (h - k) / Math.max(0.05, h - tl), w = 1.5 + 4 * Math.sin(Math.PI * clamp(near, 0, 1));
      for (let s = 0; s < 3; s++) {
        const a = k * 13 + s * 2.1 - dt * 7, o = Math.sin(a) * w, front = Math.cos(a) > -0.2; if (!front && i % 2) continue;
        if (near < 0.35 && hash2(i >> 2, s, 5) < 0.6 - near) continue;
        fxPx(q, Math.round(x), Math.round(y + o), front ? (near > 0.75 ? T[4] : T[3]) : T[1]); if (front && s === 0) fxPx(q, Math.round(x), Math.round(y + o) + 1, T[2]);
      }
    }
    for (let i = 0; i < 8; i++) { const k = (i + 0.5) / 8, b = dt - k * e.fly; if (b < 0 || b > 0.4 || k < tl * 0.5) continue; const [x, y] = at(k); pfLeaf(q, x + Math.sin(b * 8 + i) * 4, y + 8 * (hash2(i, 2, 4) - 0.5) + b * 26, Math.sin(b * 7 + i), 3, 0.9, [T[2], T[3], null]); }
    if (h < 1) {
      const [x, y] = at(h), X = Math.round(x), Y = Math.round(y);
      [[-1, 3], [-2, 5], [-2, 5], [-3, 7], [-4, 9]].forEach(([o, w], j) => { q.fillStyle = j === 4 ? T[2] : T[3]; q.fillRect(X + o, Y - 3 + j, w, 1); q.fillStyle = T[4]; q.fillRect(X + o + 1, Y - 3 + j, Math.max(1, w >> 1), 1); });
      fxPx(q, X, Y + 2, T[2]); pfSpark(q, X, Y, 9, 8, T);
    }
  },
  // ...and opening on whoever it reaches: a flower of light, two rows of petals springing out one after the other, the
  // outer row curling back as it fades; its heart white a moment. r: how wide.
  hBloom(q, e, u, dt) {
    const T = e.T, X = e.x, Y = e.y, n = e.n || 7, out = clamp((u - 0.45) / 0.55, 0, 1);
    for (const row of [1, 0]) {
      const s = dt - row * 0.05, g = easeOut(clamp(s / 0.13, 0, 1)); if (s <= 0) continue;
      const R = e.r * (row ? 1 : 0.6) * g;
      for (let i = 0; i < n; i++) {
        const a0 = (i + row * 0.5) / n * TAU - 0.3 + 0.25 * u, W = (row ? 0.22 : 0.25) * e.r, L = R;
        for (let d = 2; d < L; d++) {
          const f = d / Math.max(1, L), w = Math.round(W * Math.pow(Math.sin(Math.PI * Math.min(1, f * 0.86 + 0.07)), 0.8) * (1 - out * 0.5)), a = a0 + f * f * out * 0.6;
          if (out > 0.1 && (f < out * 0.95 || hash2(d >> 1, i, 6) < out * 0.6)) continue;
          const ca = Math.cos(a), sa = Math.sin(a); for (let m = -w; m <= w; m++) fxPx(q, Math.round(X + ca * d - sa * m), Math.round(Y + (sa * d + ca * m) * 0.9), Math.abs(m) === w ? (row ? T[1] : T[2]) : m === 0 && f < 0.7 ? T[4] : f > 0.75 ? T[2] : T[3]);
        }
      }
    }
    const c = Math.round(e.r * 0.2 * (1 - out)); if (c > 0) { for (let yy = -c; yy <= c; yy++) { const hw = Math.round(Math.sqrt(c * c - yy * yy)); q.fillStyle = T[4]; q.fillRect(Math.round(X) - hw, Math.round(Y) + yy, hw * 2 + 1, 1); } if (out < 0.4) pfSpark(q, X, Y, Math.round(e.r * 0.55), Math.round(e.r * 0.45), T); }
  },
  // Lantern's Blessing settling on one of them: a wreath of small lit leaves that drops over their head and winds down
  // round them to the floor, a ribbon of light drawn behind it, the near side in front of them and the far side behind
  hWreath(q, e, u, dt) {
    const T = e.T, v = e.v, k = smooth(clamp(dt / (e.life * 0.8), 0, 1)), y0 = v.y - 58 + (e.up ? 58 - 60 * k : 54 * k), ph = e.ph || 0, rx = 12 + 8 * Math.sin(Math.PI * clamp(k * 1.1, 0, 1)), fade = clamp((u - 0.75) / 0.25, 0, 1);
    for (let i = 0; i < 90; i++) {          // the ribbon behind it
      const b = i / 90, a = ph + dt * 8 - b * 7, far = Math.sin(a) < 0; if (far !== !!e.back || (b > 0.3 && hash2(i >> 1, 3, 2) < b * 0.8 + fade)) continue;
      fxPx(q, Math.round(v.x + Math.cos(a) * rx), Math.round(y0 - (e.up ? -34 : 20) * b * Math.min(1, dt * 5) + Math.sin(a) * rx * 0.32), far ? T[1] : b < 0.25 ? T[4] : b < 0.6 ? T[3] : T[2]);
    }
    for (let i = 0; i < 9; i++) {
      if (e.up && i > 2) break; const a = ph + dt * 8 - i * (e.up ? 0.5 : TAU / 9), far = Math.sin(a) < 0; if (far !== !!e.back || (fade > 0 && i / 9 < fade)) continue;
      const x = v.x + Math.cos(a) * rx, y = y0 + Math.sin(a) * rx * 0.32;
      pfLeaf(q, x, y, a + 1.9, far ? 4 : 5, 1.5, far ? [T[1], T[1], null] : [T[2], T[3], T[4]]);
    }
    if (!e.back && !e.up && dt < 0.2) pfSpark(q, v.x, v.y - 58, Math.round(10 * (1 - dt / 0.2)), Math.round(9 * (1 - dt / 0.2)), T);
  },
  // Dazzle: the lantern's shutters thrown open. Seven shafts of light swing out over the enemies from it, unequal, wide at
  // their far ends and worn ragged there, sweeping a little as they go, the gaps between them dark; never a white screen.
  hFlare(q, e, u, dt) {
    const T = e.T, g = easeOut(clamp(dt / 0.09, 0, 1)), out = clamp((u - 0.35) / 0.65, 0, 1), fr = Math.floor(dt * 24);
    for (let i = 0; i < 7; i++) {
      const a0 = (-0.42 + i * 0.145 + (hash2(i, 1, 4) - 0.5) * 0.06 + dt * (i % 2 ? 0.24 : -0.2)), L = e.len * (0.72 + 0.28 * hash2(i, 2, 4)) * g, W = (0.03 + 0.032 * hash2(i, 3, 4)) * (1 - out);
      const ca = Math.cos(a0) * e.dir, sa = Math.sin(a0), s0 = 7 + out * L * 0.15;
      for (let s = s0; s < L; s++) {
        const f = s / L, w = Math.max(0, Math.round(s * W * (f > 0.8 ? 1 - (f - 0.8) * 2 : 1)));
        pfQ(q, out > 0.5 ? 0.25 : f < 0.35 ? 0.75 : f < 0.7 ? 0.5 : 0.25);
        for (let m = -w; m <= w; m++) { if ((f > 0.65 && hash2(i * 40 + m, (s >> 2) + fr, 3) < (f - 0.65) * 2.2) || (out > 0 && hash2(i * 40 + m, s >> 3, 9) < out * 1.1)) continue; fxPx(q, Math.round(e.x + ca * s - sa * m), Math.round(e.y + sa * s + ca * m * e.dir), Math.abs(m) === w && w > 1 ? T[2] : T[3]); }
      }
    }
    q.globalAlpha = 1;
    const r = Math.round(16 * g * (1 - out)); if (r > 1) { for (let i = 0; i < 10; i++) pfLeaf(q, e.x, e.y, i / 10 * TAU + dt * 2, r * (i % 2 ? 0.6 : 1), 1 + r * 0.1, [T[2], T[3], T[4]]); pfSpark(q, e.x, e.y, r, r, T); }
  },
  // Daybreak: the sun coming up behind them all, out of a low haze of light along the floor (no edge where it meets it: the
  // disc is worn to bars of shimmer), its rays slow and few. At the moment it breaks (e.at) it opens like a flower, petal
  // after petal of light to twice its size, and the petals let go and drift.
  hDawn(q, e, u, dt) {
    const T = e.T, rise = easeOut(clamp(dt / e.at, 0, 1)), b = dt - e.at, X = Math.round(e.x), F = Math.round(e.y), R = 33, cy = F + 12 - 62 * rise, out = clamp((b - 0.4) / (e.life - e.at - 0.4), 0, 1);
    // the haze
    for (let y = -16; y <= 5; y++) {
      const m = y < 0 ? 1 + y / 17 : 1 - y / 6, hw = Math.round((62 + 66 * rise) * Math.sqrt(Math.max(0, m)) * (1 - out) + (hash2(y, Math.floor(dt * 12), 3) - 0.5) * 12 * rise); if (hw < 4) continue;
      pfQ(q, 0.25 + (m > 0.6 ? 0.25 : 0)); q.fillStyle = m > 0.7 ? T[3] : T[2]; q.fillRect(X - hw, F + y, hw * 2 + 1, 1);
    }
    q.globalAlpha = 1;
    if (b > 0) {          // open
      const n = 12;
      for (const row of [1, 0]) for (let i = 0; i < n; i++) {
        const s = b - row * 0.05 - Math.abs(i - (n - 1) / 2) * 0.008, g = easeOut(clamp(s / 0.2, 0, 1)); if (s <= 0) continue;
        const a = Math.PI * (1.04 + (i + (row ? 0 : 0.5)) / (n - 1) * 0.92), L = (row ? 104 : 70) * g, r0 = R * 0.55 + out * (row ? 46 : 22), W = row ? 10 : 9; if (Math.sin(a) > 0.1) continue;
        for (let d = 0; d < L - r0; d++) {
          const f = d / (L - r0), w = Math.round(W * Math.pow(Math.sin(Math.PI * Math.min(1, f * 0.84 + 0.1)), 0.75) * (1 - out * 0.7)), bow = f * f * out * 0.35 * (Math.cos(a) > 0 ? 1 : -1);
          if (out > 0 && hash2((d >> 2) + i * 50, row, 8) < out * 1.2 - 0.1) continue;
          const ca = Math.cos(a + bow), sa = Math.sin(a + bow), px = X + ca * (r0 + d), py = cy + sa * (r0 + d) * 0.92;
          for (let m = -w; m <= w; m++) { const yy = Math.round(py + ca * m); if (yy > F) continue; fxPx(q, Math.round(px - sa * m), yy, Math.abs(m) === w ? (row ? T[1] : T[2]) : Math.abs(m) >= w - 2 ? T[2] : f < 0.45 && Math.abs(m) < 2 && out < 0.3 ? T[4] : row && f > 0.6 ? T[2] : T[3]); }
        }
      }
    } else for (let i = 0; i < 9; i++) {          // the rays before it: leaves of light lengthening off the rim
      const a = Math.PI * (1.08 + 0.84 * i / 8) + Math.sin(dt * 2 + i) * 0.03, L = (10 + 26 * rise) * (0.6 + 0.5 * hash2(i, 2, 6)); if (cy + Math.sin(a) * (R + 5) > F - 4) continue;
      pfLeaf(q, X + Math.cos(a) * (R + 5), cy + Math.sin(a) * (R + 5), a, L, 2.4, [T[2], T[3], null]);
    }
    // the disc, worn to bars toward the haze
    const r = Math.round(R * (b > 0 ? 1 - 0.45 * easeOut(clamp(b / 0.3, 0, 1)) : 1) * (1 - out)); if (r < 2) return;
    for (let y = -r; y <= r; y++) {
      const Y = Math.round(cy + y), low = F - 4 - Y; if (low < 0) break;
      if (low < 16 && (Y + Math.floor(dt * 10)) % 4 < (low < 8 ? 2 : 1)) continue;
      const hw = Math.round(Math.sqrt(r * r - y * y) + (low < 16 ? Math.sin(Y * 1.7 + dt * 14) * 2 : 0)), g = Math.abs(y) / r;
      q.fillStyle = T[2]; q.fillRect(X - hw, Y, hw * 2 + 1, 1); const h2 = hw - 3; if (h2 > 0) { q.fillStyle = T[3]; q.fillRect(X - h2, Y, h2 * 2 + 1, 1); } const h3 = Math.round(Math.sqrt(Math.max(0, r * r * 0.4 - y * y))); if (h3 > 0 && g < 0.6) { q.fillStyle = T[4]; q.fillRect(X - h3, Y, h3 * 2 + 1, 1); }
    }
  },
  // ...the light of it crossing the floor under everyone: a low wave of it, curling at its front, running out both ways
  hTide(q, e, u, dt) {
    const T = e.T, k = easeOut(u), F = Math.round(e.y), x1 = e.w * k;
    for (const d of [-1, 1]) for (let i = 0; i < 46; i++) {
      const f = i / 46, x = e.x + d * (x1 - i * 1.2), h = Math.round(9 * Math.sin(Math.PI * Math.min(1, f * 1.5 + 0.12)) * (1 - f) * (1 - u) * 1.8); if (x * d < e.x * d) break;
      if (f > 0.4 && hash2(i >> 1, d + 2, 5) < f * 0.8 + u * 0.3) continue;
      for (let y = 0; y <= h; y++) fxPx(q, Math.round(x + d * y * 0.4), F - y, y === h ? T[4] : y > h * 0.5 ? T[3] : T[2]);
    }
  },
  // ---- (v0.89.1, plan 43) the archer's
  // Wind wound round the drawn arrow: one ribbon coiling from its head back past her hand, more turns and tighter as the
  // draw goes on, the near side of each turn bright and the far side dim; leaves caught up in it
  aCoil(q, e, u, dt) {
    const T = e.T, P = e.at(), g = easeOut(clamp(u / 0.85, 0, 1)), L = 34, turns = 1.2 + 2 * g, n = Math.round(260 * g) + 12;
    for (let i = 0; i < n; i++) {
      const k = i / 260, a = k * turns * TAU - dt * (9 + 6 * u), r = (4 + 13 * Math.pow(k, 0.7)) * (1 - 0.25 * u), z = Math.cos(a), x = P.x + e.dir * (3 - k * L) + e.dir * z * 1.5, y = P.y + Math.sin(a) * r, w = z > 0 ? Math.round(1.6 * Math.sin(Math.PI * Math.min(1, k * 1.1 + 0.1))) : 0;
      if (z <= 0 && i % 2) continue;
      for (let m = 0; m <= w; m++) fxPx(q, Math.round(x - e.dir * m), Math.round(y), z > 0 ? (m === 0 ? (z > 0.75 ? T[4] : T[3]) : T[2]) : T[1]);
    }
    for (let i = 0; i < 6; i++) { const ph = (dt * 1.6 + hash2(i, 2, 5)) % 1, a = ph * 9 + i, r = 40 * (1 - ph); if (ph > u + 0.35) continue; pfLeaf(q, P.x - e.dir * 12 + Math.cos(a) * r, P.y + 6 * (1 - ph) + Math.sin(a) * r * 0.55, a + 1.4, 3, 0.9, [T[1], T[2], null]); }
  },
  // one beat of the light on her arrowhead: a four-leaf burst that jumps open and draws in
  aBeat(q, e, u, dt) {
    const T = e.T, P = e.at(), k = u < 0.3 ? easeOut(u / 0.3) : 1 - (u - 0.3) / 0.7, R = e.r * k;
    if (R < 2) return;
    for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; pfLeaf(q, P.x, P.y, a, Math.round(R * 0.55), 1.6 * k, [T[1], T[2], T[3]]); }
    pfSpark(q, P.x, P.y, Math.round(R), Math.round(R * 0.8), T);
  },
  // Gale Shot going through: a twist of wind that bores on past them, wide at its mouth, two ribbons wound about each
  // other, tearing up from the back as it runs out
  aGale(q, e, u, dt) {
    const T = e.T, run = easeOut(clamp(dt / 0.16, 0, 1)), L = e.len * run, tail = clamp((u - 0.3) / 0.7, 0, 1) * 0.95;
    for (let r = 0; r < 2; r++) for (let i = 0; i < 400; i++) {
      const k = i / 400; if (k < tail || k > 0.995) continue;
      const a = k * TAU * 2.3 + r * Math.PI - dt * 15, R = (4 + 22 * Math.pow(k, 0.8)) * (1 - 0.2 * u), z = Math.cos(a), x = e.x + e.dir * (k * L + z * R * 0.28), y = e.y + Math.sin(a) * R;
      if (z <= 0 && i % 2) continue;
      if ((k < tail + 0.2 || u > 0.6) && hash2(i >> 3, r, e.seed) < 0.2 + u * 0.4) continue;
      const w = z > 0 ? Math.round(1 + 3 * Math.sin(Math.PI * k) * (1 - u * 0.6)) : 1;
      for (let m = 0; m < w; m++) fxPx(q, Math.round(x - e.dir * m), Math.round(y + (Math.sin(a) > 0 ? -m : m) * 0.3), z > 0 ? (m === 0 ? (u < 0.4 ? T[4] : T[3]) : m < w * 0.6 ? T[3] : T[2]) : T[1]);
    }
    for (let i = 0; i < 9; i++) { const a = i * 2.1 + dt * 11, k = hash2(i, 3, e.seed) * 0.5 + 0.6 * easeOut(u), R = 6 + 20 * k; if (u > 0.75 && i % 2) continue; pfLeaf(q, e.x + e.dir * k * e.len * 1.1, e.y + Math.sin(a) * R, a + 1.2, 3, 1, [T[1], T[2], i % 3 ? null : T[3]]); }
  },
  // Wingbeat: a pair of wings made of wind, beaten out of her arms and through one of them. Each is one solid wing: a
  // bright curved arm in front, and six feathers hanging back off it, each lapping the next, their tips ragged
  aWings(q, e, u, dt) {
    const T = e.T, k = easeOut(clamp(u / 0.85, 0, 1)), X = lerp(e.x0, e.x1, k), Y = lerp(e.y0, e.y1, k), open = 0.35 + 0.65 * Math.sin(Math.PI * clamp(u * 0.8 + 0.14, 0, 1)), out = clamp((u - 0.62) / 0.38, 0, 1), SP = 40 * open;
    for (const sd of [-1, 1]) {
      const arm = f => [X - e.dir * (20 * f * f * (1.5 - open) + 4 * Math.sin(Math.PI * f) * -1.6), Y + sd * SP * Math.sin(f * 1.45)];
      for (let i = 5; i >= 0; i--) {
        if (out > 0 && hash2(i, sd + 2, e.seed) < out * 0.9) continue;
        const f0 = (i + 0.6) / 6, [ax, ay] = arm(f0), L = (16 + 20 * f0) * (0.6 + 0.4 * open) / Math.hypot(1, 0.1 + 1.15 * f0 * f0), dy = sd * (0.1 + 1.15 * f0 * f0);
        for (let s = 0; s < L; s++) {
          const f = s / L, w = (4.4 + 1.2 * f0) * open * Math.pow(1 - f, 0.5) + 0.3, x = ax - e.dir * s, y = ay + dy * s * (1 - 0.35 * f);
          if (out > 0 && f > 0.4 && hash2(s >> 1, i, e.seed) < out) continue;
          for (let m = -Math.round(w); m <= Math.round(w); m++) { const z = m * sd; fxPx(q, Math.round(x), Math.round(y + m), z >= Math.round(w) ? T[1] : z <= -Math.round(w) && f > 0.25 ? T[3] : T[2]); }
        }
      }
      for (let s = 0; s <= 44; s++) { const f = s / 44; if (out > 0.5 && hash2(s >> 2, 1, e.seed) < out) continue; const [x, y] = arm(f), w = f < 0.7 ? 2 : 1; for (let m = 0; m <= w; m++) fxPx(q, Math.round(x - e.dir * m), Math.round(y), m === 0 ? T[4] : T[3]); }
    }
  },
  // Arrow Rain: one flight. Each arrow falls on a slant with a short streak of wind behind it; those meant for an enemy
  // (hits) come down with the blow (e.at), the rest within a tenth of a second of it, into the floor, where they stand
  // shivering and then fade in steps.
  aVolley(q, e, u, dt) {
    const T = e.T, sl = 0.36, N = e.n + e.hits.length * 2;
    for (let i = 0; i < N; i++) {
      const h = i < e.hits.length * 2 ? e.hits[i >> 1] : null, sd = e.seed, tl = h ? e.at - (i % 2) * 0.03 : e.at + (hash2(i, sd, 1) - 0.45) * 0.14;
      const x = h ? h[0] + (hash2(i, sd, 2) - 0.5) * 12 : lerp(e.x0, e.x1, (i - e.hits.length * 2 + hash2(i, sd, 2)) / e.n), y = h ? h[1] + (hash2(i, sd, 3) - 0.5) * 14 : lerp(e.y0, e.y1, hash2(i, sd, 3)), s = tl - dt;
      if (s > 0) {          // falling
        const v = 980, hx = x - e.dir * s * v * sl, hy = y - s * v; if (s > 0.2) continue;
        const L = 26 + 12 * hash2(i, sd, 4);
        for (let k = 0; k < L; k++) { const f = k / L; if (f > 0.5 && hash2(k, i, sd) < (f - 0.5) * 1.7) continue; const px = Math.round(hx - e.dir * k * sl), py = Math.round(hy - k); fxPx(q, px, py, f < 0.3 ? T[4] : f < 0.6 ? T[3] : T[2]); if (f < 0.6) fxPx(q, px - e.dir, py, f < 0.25 ? T[3] : T[2]); if (f > 0.06 && f < 0.3) fxPx(q, px + e.dir, py, T[2]); }
        fxPx(q, Math.round(hx - 1), Math.round(hy - 2), T[3]); fxPx(q, Math.round(hx + 1), Math.round(hy - 2), T[3]);
        continue;
      }
      const a = -s;
      if (h) { if (a < 0.16) { const r = Math.round(9 * easeOut(a / 0.16)); for (let j = 0; j < 4; j++) { const an = -0.5 - j * 0.7; if (r > 3) pfLeaf(q, x + Math.cos(an) * r * 0.5, y + Math.sin(an) * r * 0.5, an, r * 0.7, 1, [T[1], T[2], T[3]]); } } continue; }
      // standing in the floor, shivering; a crown of dirt and blades where it went in
      const fade = clamp((dt - 0.6) / (e.life - 0.6), 0, 1); if (i % 5 > 1 || hash2(i, sd, 6) < fade * 1.1 - 0.1) { if (i % 5 > 1 && a < 0.14) for (let j = 0; j < 3; j++) pfLeaf(q, x, y, -0.5 - j * 1.05, 3 + 30 * a, 0.9, [T[1], T[2], T[3]]); continue; }
      const wob = a < 0.25 ? Math.sin(a * 70) * 2 * (1 - a / 0.25) : 0;
      for (let k = 0; k < 17; k++) { const px = Math.round(x - e.dir * (k * 0.5) + wob * k / 17), py = Math.round(y - k); if (k < 11) { fxPx(q, px, py, '#8e5428'); fxPx(q, px + 1, py, '#3a2013'); } else { fxPx(q, px - 1, py + 1, T[2]); fxPx(q, px, py, k % 2 ? T[3] : T[2]); fxPx(q, px + 1, py - 1, T[1]); } }
      if (a < 0.2) for (let j = 0; j < 5; j++) { const an = -Math.PI * (0.15 + 0.7 * j / 4), r = 3 + 9 * easeOut(a / 0.2) * (0.6 + 0.5 * hash2(i, j, sd)); fxPx(q, Math.round(x + Math.cos(an) * r), Math.round(y + Math.sin(an) * r * 0.7 + a * 20), j % 2 ? T[3] : T[2]); }
    }
  },
  // Stoneskin: rough slabs of rock thrust up out of the floor all round them, the tall ones at their back, the low ones in
  // front, leaning in and knocking shut over them one after another; light runs along the seams as they close, and then
  // they crack and drop away in pieces. (e.back: the tall ones, drawn behind the ally)
  aStoneUp(q, e, u, dt) {
    const C = e.ST, X = Math.round(e.x), Y = Math.round(e.y);
    // foot x, foot y, half width, height, lean (the point's x from the foot), when
    const S = e.back ? [[-15, -5, 7, 44, 6, 0.02], [13, -5, 7, 40, -5, 0.05], [-2, -7, 9, 54, 2, 0.09]]
      : [[-19, 0, 6, 27, 8, 0], [19, 0, 6, 25, -8, 0.03], [-10, 4, 7, 15, 3, 0.07], [12, 4, 7, 14, -3, 0.1], [1, 6, 8, 10, 1, 0.13]];
    S.forEach(([fx, fy, w, h, lean, at], i) => {
      const s = dt - at; if (s < 0) return;
      const r = easeOut(clamp(s / 0.1, 0, 1)), shut = easeOut(clamp((dt - 0.2 - at * 0.4) / 0.08, 0, 1)), gone = clamp((dt - 0.56 - i * 0.03) / 0.22, 0, 1); if (gone >= 1) return;
      const H = Math.round(h * r), L = lean * (0.35 + 0.65 * shut), bx = X + fx + Math.sign(lean) * shut, by = Y + fy, drop = gone * gone * 22, seam = clamp(1 - Math.abs(dt - 0.3 - i * 0.02) / 0.12, 0, 1);
      for (let yy = 0; yy < H; yy++) {
        const f = yy / h, jag = Math.round((hash2(yy >> 2, i, e.seed) - 0.5) * 3), ww = Math.max(0, w * (f < 0.62 ? 1 - f * 0.22 : 0.86 * (1 - Math.pow((f - 0.62) / 0.38, 1.3)))), cx = bx + L * f;
        const x0 = Math.round(cx - ww) + (lean > 0 ? jag : 0), x1 = Math.round(cx + ww) + (lean > 0 ? 0 : jag), ridge = Math.round(cx + (hash2(yy >> 3, i, 9) - 0.5) * 3 - 1);
        for (let x = x0; x <= x1; x++) {
          if (gone > 0 && hash2((x - X) >> 2, yy >> 2, e.seed + i) < gone * 1.25) continue;
          const y = Math.round(by - yy + drop * (0.4 + hash2((x - X) >> 2, yy >> 2, 7))); if (y > by) continue;
          const rim = x === x0 || x === x1 || yy === H - 1, crack = Math.abs(x - ridge) < 1;
          fxPx(q, x, y, crack && seam > 0.25 ? (seam > 0.7 ? '#fff0b0' : '#ffb640') : rim ? C[4] : x === x0 + 1 && f > 0.2 ? C[0] : x < ridge ? (hash2(x, yy, 3) < 0.07 ? C[3] : C[1]) : x < x1 - 2 ? C[2] : C[3]);
        }
      }
      // the floor breaking open at its foot
      if (s < 0.22) for (let k = 0; k < 4; k++) { const v = s / 0.22, px = bx + (k - 1.5) * 5 * (0.6 + v), py = by - 26 * v * (1 - v) * (0.6 + hash2(k, i, 5)); fxPx(q, Math.round(px), Math.round(py), C[2]); fxPx(q, Math.round(px) + 1, Math.round(py), C[3]); }
    });
  },
  // Shell Ward: a turtle's shell of light closing over one of them, plate by plate from the crown down: a dome of three
  // rows of scutes, only their ridges drawn solid; a gleam crosses it once, and it goes to its outline and out
  aScute(q, e, u, dt) {
    const C = e.SH, X = Math.round(e.x), RX = 21, H = 52, grow = clamp(dt / 0.2, 0, 1), out = clamp((u - 0.6) / 0.4, 0, 1), gx = -RX + (dt - 0.2) * 190;
    const half = v => RX * Math.sqrt(Math.max(0, 1 - Math.pow(1 - v, 2.4)));          // v: 0 the crown .. 1 the floor
    for (let yy = 0; yy <= H * grow; yy++) {
      const v = yy / H, hw = half(v), y = Math.round(e.y - H + yy), row = v < 0.26 ? 0 : v < 0.62 ? 1 : 2, edge = Math.abs(v - 0.26) < 0.5 / H || Math.abs(v - 0.62) < 0.5 / H, np = [1, 3, 4][row];
      if (yy % 2 === 0 && out <= 0.4) { pfQ(q, 0.25); q.fillStyle = C[2]; q.fillRect(X - Math.round(hw), y, Math.round(hw) * 2 + 1, 1); }
      pfQ(q, out < 0.35 ? 1 : out < 0.7 ? 0.5 : 0.25);
      for (let x = -Math.round(hw); x <= Math.round(hw); x++) {
        const f = hw ? x / hw : 0, cell = (Math.asin(clamp(f, -1, 1)) / Math.PI + 0.5) * np, near = Math.round(cell), rim = Math.abs(x) >= Math.round(hw) - 1, bend = Math.abs(cell - near) * RX * 1.6 / np < 0.7 && near > 0 && near < np;
        const gl = Math.abs(x + yy * 0.35 - 10 - gx) < 3 && dt > 0.2;
        if (!(rim || edge || bend || gl)) continue;
        if (out > 0.2 && !rim && hash2(x, yy, 3) < out) continue;
        fxPx(q, X + x, y, gl && (rim || edge || bend) ? C[0] : rim ? (yy > H * grow - 4 ? C[0] : C[1]) : gl ? C[1] : C[2]);
      }
    }
    q.globalAlpha = 1;
    if (dt > 0.16 && dt < 0.34) pfSpark(q, X, e.y - H, Math.round(9 * (1 - (dt - 0.16) / 0.18)), Math.round(7 * (1 - (dt - 0.16) / 0.18)), [C[3], C[3], C[2], C[1], C[0]]);
  },
  // Falling Star. The stars her four arrows knock up over them: each flies up off the hit, settles with a blink, and thin
  // light joins it to the last; at her last arrow they run together into one point, and that is where it falls from
  aPins(q, e, u, dt, t) {
    const T = e.T, L = e.fin.L, S = [null, [-46, -104], [-18, -126], [14, -112], [44, -132]], join = clamp((t - (L - 0.42)) / 0.2, 0, 1), J = [-78, -176];
    if (t > L - 0.2) return;
    const pos = p => { const k = easeOut(clamp((t - p.t) / 0.22, 0, 1)), j = join * join; return [lerp(lerp(p.x, e.x + S[p.n][0] * e.dir, k), e.x + J[0] * e.dir, j), lerp(lerp(p.y, e.y + S[p.n][1], k) - Math.sin(Math.PI * k) * 8, e.y + J[1], j), k]; };
    const P = e.list.map(pos);
    for (let i = 1; i < P.length; i++) {
      const [x0, y0] = P[i - 1], [x1, y1, k] = P[i]; if (k < 0.98) continue;
      const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)), dr = clamp((t - e.list[i].t - 0.2) / 0.12, 0, 1);
      for (let s = 4; s < (n - 3) * dr; s++) { const f = s / n; if ((s + Math.floor(t * 12)) % 5 === 0) continue; fxPx(q, Math.round(lerp(x0, x1, f)), Math.round(lerp(y0, y1, f) + Math.sin(Math.PI * f) * 3), s % 7 < 2 ? T[3] : T[2]); }
    }
    P.forEach(([x, y, k], i) => {
      const age = t - e.list[i].t, pop = age > 0.2 && age < 0.34 ? 1.6 : 1, s = Math.round((4 + Math.sin(t * 7 + i * 2) * 0.8) * pop * (0.5 + 0.5 * k) + join * 3);
      if (k < 1) for (let m = 1; m < 8; m++) fxPx(q, Math.round(x), Math.round(y + m * 2 * (1 - k)), m < 3 ? T[3] : T[2]);
      for (let j = 0; j < 4; j++) pfLeaf(q, x, y, Math.PI / 4 + j * Math.PI / 2, Math.round(s * 0.6), 1, [T[1], T[2], null]);
      pfSpark(q, x, y, s, s + 1, T);
    });
  },
  // ...the star coming down: a head of white light, and a tail of long blades behind it along the curve it falls on
  aComet(q, e, u, dt) {
    const T = e.T, k = Math.pow(clamp(dt / 0.24, 0, 1), 1.5), at = s => { const f = clamp(s, 0, 1); return [lerp(e.x0, e.x1, f) + Math.sin(Math.PI * f) * 12 * e.dir, lerp(e.y0, e.y1, f * f * 0.45 + f * 0.55)]; };
    const [hx, hy] = at(k), n = 64;
    for (let b = 0; b < 7; b++) {
      const off = (b - 3) * 2.3, len = 0.5 - Math.abs(b - 3) * 0.07 + 0.08 * hash2(b, Math.floor(dt * 30), 4);
      for (let i = 0; i < n; i++) {
        const f = i / n, s = k - f * len; if (s < 0) break;
        if (f > 0.45 && hash2(i >> 1, b, 5) < (f - 0.45) * 1.7) continue;
        const [x, y] = at(s), o = off * (0.6 + f * 1.1), w = Math.round((1 - f) * (b === 3 ? 4 : 2));
        for (let m = -w; m <= w; m++) fxPx(q, Math.round(x + o + m), Math.round(y - Math.abs(o) * 0.8), b === 3 && f < 0.35 ? T[4] : Math.abs(m) === w ? T[2] : f < 0.5 ? T[3] : T[1 + (b % 2)]);
      }
    }
    const R = 7; for (let y = -R; y <= R; y++) { const hw = Math.round(Math.sqrt(R * R - y * y)); for (let x = -hw; x <= hw; x++) fxPx(q, Math.round(hx + x), Math.round(hy + y), x * x + y * y > (R - 2) * (R - 2) ? T[3] : T[4]); }
    pfSpark(q, hx, hy, 15, 13, T);
  },
  // ...where it strikes: a five-pointed star opened flat on the floor, drawn in light along its edges, breaking outward
  aStarFloor(q, e, u, dt) {
    const T = e.T, R = e.R * easeOut(clamp(dt / 0.16, 0, 1)), out = clamp((u - 0.35) / 0.65, 0, 1), pt = i => { const a = -Math.PI / 2 + i * Math.PI / 5 + 0.1, r = i % 2 ? R * 0.42 : R; return [e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * 0.34]; };
    for (let i = 0; i < 10; i++) {
      const [x0, y0] = pt(i), [x1, y1] = pt(i + 1), n = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
      for (let s = 0; s <= n; s++) {
        const f = s / n, x = lerp(x0, x1, f), y = lerp(y0, y1, f); if (hash2(i * 31 + (s >> 2), 2, 6) < out * 1.15) continue;
        const w = dt < 0.1 ? 3 : out < 0.3 ? 2 : 1; for (let m = 0; m < w; m++) { const g = 1 - m * 0.035; fxPx(q, Math.round(e.x + (x - e.x) * g), Math.round(e.y + (y - e.y) * g), m === 0 ? (out < 0.25 ? T[4] : T[3]) : m === 1 ? T[3] : T[2]); }
      }
    }
    // its light lying on the stone inside the points, going out from the rim in
    pfQ(q, out < 0.3 ? 0.5 : 0.25);
    for (let yy = -Math.round(R * 0.14); yy <= R * 0.14; yy++) { const hw = Math.round(R * 0.42 * (1 - out) * Math.sqrt(Math.max(0, 1 - Math.pow(yy / (R * 0.15), 2)))); if (hw > 0) { q.fillStyle = T[2]; q.fillRect(Math.round(e.x) - hw, Math.round(e.y + yy), hw * 2 + 1, 1); } }
    q.globalAlpha = 1;
  },
  // ...standing in it, a tall star; round it the wind thrown outward in long blades that bow over and fall; then the
  // splinter left in the floor, burning down, its motes going up
  aStarfall(q, e, u, dt) {
    const T = e.T, X = Math.round(e.x), Y = Math.round(e.y), g = easeOut(clamp(dt / 0.08, 0, 1)), shut = clamp((dt - 0.12) / 0.26, 0, 1);
    const n = 8;
    for (let i = 0; i < n; i++) {
      const sd = i % 2 ? 1 : -1, m = clamp((i + 0.5) / n + (hash2(i, 9, e.seed) - 0.5) * 0.2, 0, 1), out = easeOut(clamp(dt / 0.42, 0, 1)), dk = clamp((dt - 0.3 - 0.1 * hash2(i, 4, e.seed)) / 0.3, 0, 1); if (dk >= 1) continue;
      const a0 = -Math.PI / 2 + sd * (0.35 + 1.05 * m), L = (30 + 34 * hash2(i, 1, e.seed)) * e.R, r0 = (4 + 46 * out) * e.R;
      let x = X + Math.cos(a0) * r0, y = Y - 4 + Math.sin(a0) * r0 * 0.75, a = a0;
      for (let s = 0; s < L * g * (1 - dk); s++) {
        const f = s / L, w = Math.round((3 + 3 * hash2(i, 3, e.seed)) * Math.sin(Math.PI * Math.pow(Math.min(1, f * 0.92 + 0.08), 1.4)) * (1 - dk)); if (y > Y + 2) break;
        if (f < dk * 1.2 || (dt > 0.2 && f < 0.5 && hash2(s >> 2, i, 7) < (dt - 0.2) * 2.4)) { x += Math.cos(a); y += Math.sin(a); a += sd * (0.02 + 0.03 * out); continue; }
        const nx = -Math.sin(a), ny = Math.cos(a); for (let j = -w; j <= w; j++) fxPx(q, Math.round(x + nx * j), Math.round(y + ny * j), Math.abs(j) === w && w > 0 ? T[1] : f < 0.35 && dt < 0.2 ? T[4] : j === 0 ? T[3] : T[2]);
        x += Math.cos(a); y += Math.sin(a); a += sd * (0.02 + 0.03 * out) * (0.6 + 0.9 * hash2(i, 7, e.seed));
      }
    }
    if (shut < 1) {
      const H = 74 * g * (1 - shut) * e.R, W = 30 * g * (1 - shut * shut) * e.R;
      for (let s = 0; s < H; s++) { const w = Math.round(4.5 * Math.pow(1 - s / H, 1.6) * (1 - shut * 0.6)); for (let j = -w; j <= w; j++) fxPx(q, X + j, Y - 12 - s, Math.abs(j) === w ? (w ? T[3] : T[4]) : T[4]); }
      for (let s = 0; s < W; s++) { const w = Math.round(3.5 * Math.pow(1 - s / W, 1.6)); for (const d of [-1, 1]) for (let j = -w; j <= w; j++) fxPx(q, X + d * s, Y - 12 + j, Math.abs(j) === w ? T[3] : T[4]); }
      for (let s = 0; s < 12 * g; s++) { const w = Math.round(3 * (1 - s / 12)); for (let j = -w; j <= w; j++) fxPx(q, X + j, Y - 12 + s, T[4]); }
    }
    if (dt > 0.3) {
      const k = clamp((dt - 0.3) / (e.life - 0.3), 0, 1), h = Math.round(11 * (1 - k * 0.6));
      if (k < 0.85 || Math.floor(dt * 30) % 2) { for (let s = 0; s < h; s++) { const w = s > h * 0.75 ? 0 : 1; for (let j = -w; j <= w; j++) fxPx(q, X + j + Math.round(s * 0.2), Y - s, j < 0 ? T[4] : j === 0 ? T[3] : T[2]); } if (k < 0.6) pfSpark(q, X + 2, Y - h, Math.round(5 + Math.sin(dt * 18) * 1.5), 4, T); }
      for (let i = 0; i < 9; i++) { const ph = (dt * 0.9 + hash2(i, 5, 2)) % 1; if (ph > 1 - k * 0.6) continue; fxPx(q, Math.round(X + (hash2(i, 6, 2) - 0.5) * 40 + Math.sin(dt * 4 + i) * 2), Math.round(Y - 4 - ph * 46), ph < 0.4 ? T[4] : ph < 0.7 ? T[3] : T[2]); }
    }
  },
  // A thrust's needle (v0.89.0, C07 row 2): a hard line of light out past the point, widest where it went in, and thin
  // cuts fanning off it, each curving out a little more than the last, ragged toward their ends; all of it burning
  // back from the root as it goes.
  pNeedle(q, e, u, dt) {
    const T = e.T, g = easeOut(clamp(dt / 0.05, 0, 1)), L = Math.round(e.len * g), in0 = Math.round(L * clamp((u - 0.3) / 0.7, 0, 1)), Y = Math.round(e.y), seed = e.seed || 1;
    for (let s = in0; s < L; s++) {
      const x = Math.round(e.x + e.dir * s), w = Math.max(0, Math.round(e.w * (1 - s / L) * (1 - u * 0.6)));
      fxPx(q, x, Y, s > L * 0.75 ? T[3] : T[4]);
      for (let j = 1; j <= w; j++) { fxPx(q, x, Y - j, j === w ? T[2] : T[3]); fxPx(q, x, Y + j, j === w ? T[2] : T[3]); }
    }
    const nf = e.w >= 3 ? 4 : 2;
    for (let i = 0; i < nf; i++) {
      const side = i % 2 ? 1 : -1, bend = (5 + (i >> 1) * 6) * side * (e.len > 40 ? 1.4 : 1), s0 = Math.round(L * (0.04 + 0.1 * (i >> 1))), len = Math.round(L * (0.9 - 0.16 * (i >> 1)));
      for (let s = Math.max(s0, in0); s < s0 + len && s < L; s++) {
        const f = (s - s0) / len; if (f > 0.55 && hash2(s, i, seed) < (f - 0.55) * 1.8) continue;
        fxPx(q, Math.round(e.x + e.dir * s), Math.round(Y + side + bend * f * f), f > 0.8 ? T[2] : f > 0.35 ? T[3] : T[4]);
      }
    }
  },
  // A Mark left: a small diamond that snaps shut over the enemy (the gauge over it keeps the count)
  pMark(q, e, u, dt) {
    const T = e.T, r = Math.round(6 * (1 - easeOut(clamp(u / 0.5, 0, 1))) + 2), X = Math.round(e.x), Y = Math.round(e.y);
    if (u > 0.75 && Math.floor(dt * 30) % 2) return;
    for (let i = 0; i <= r; i++) { const c = u < 0.5 ? T[3] : T[4]; fxPx(q, X - r + i, Y - i, c); fxPx(q, X + r - i, Y - i, c); fxPx(q, X - r + i, Y + i, T[2]); fxPx(q, X + r - i, Y + i, T[2]); }
  },
  // One wide cut across them all: a crescent, bright along its outer edge, burning away from the trailing end
  pCrescent(q, e, u, dt) {
    const T = e.T, sweep = clamp(dt / 0.07, 0, 1), gone = clamp((u - 0.35) / 0.65, 0, 1);
    mfxQuarter(q, u < 0.6 ? 1 : 1 - (u - 0.6) / 0.4 * 0.75);
    for (let i = 0; i <= 80; i++) {
      const k = i / 80;
      if (k > sweep || k < gone) continue;
      const a = Math.PI * (1.08 - 1.16 * k), w = Math.round(4 * Math.sin(Math.PI * k) + 1);
      for (let j = 0; j < w; j++) {
        const x = Math.round(e.x + e.dir * Math.cos(a) * -1 * (e.rx - j)), y = Math.round(e.y - Math.sin(a) * (e.ry - j * 0.8) + 10);
        fxPx(q, x, y, j === 0 ? T[4] : j < 2 ? T[3] : T[2]);
      }
    }
    q.globalAlpha = 1;
  },
  // wind off a gale shot: a few broad streaks blown on past the target
  pGust(q, e, u, dt) {
    const T = e.T;
    mfxQuarter(q, u < 0.5 ? 1 : 1 - (u - 0.5) / 0.5);
    for (let i = 0; i < 5; i++) {
      const y = Math.round(e.y - 14 + i * 7 + (hash2(i, e.seed, 1) - 0.5) * 4), L = 14 + hash2(i, e.seed, 2) * 22, x0 = e.x + e.dir * (4 + dt * 240 * (0.7 + 0.5 * hash2(i, e.seed, 3)));
      for (let s = 0; s < L; s++) { fxPx(q, Math.round(x0 - e.dir * s), y, s < 3 ? T[4] : s < L * 0.5 ? T[3] : T[2]); if (s < L * 0.5) fxPx(q, Math.round(x0 - e.dir * s), y + 1, T[2]); }
    }
    q.globalAlpha = 1;
  },
  // The bell's sound (v0.89.0, C09 row 2): rings round the bell one after another, widening, each a circle of arcs
  // with a few gaps, two pixels thick while new, thinning and going out in steps. r: how far the first one reaches.
  pChime(q, e, u, dt) {
    const T = e.T, X = Math.round(e.x), Y = Math.round(e.y);
    for (let n = 0; n < e.n; n++) {
      const s = dt - n * 0.07; if (s < 0) continue;
      const k = s / (e.life - n * 0.07); if (k > 1) continue;
      if (k > 0.65 && (n + Math.floor(dt * 30)) % 2) continue;
      const r = 4 + (e.r || 15) * easeOut(k) * (1 + n * 0.15), N = Math.ceil(r * 6.3), c = k < 0.3 ? T[4] : k < 0.6 ? T[3] : T[2], G = 4 + n * 2;
      for (let i = 0; i < N; i++) {
        const a = i / N * TAU, seg = Math.floor((a / TAU + hash2(n, 1, 7)) * G);
        if (k > 0.12 && hash2(seg, n, 7) < 0.3 + k * 0.2) continue;
        const x = X + Math.round(Math.cos(a) * r), y = Y + Math.round(Math.sin(a) * r * 0.92);
        fxPx(q, x, y, c); if (k < 0.45) fxPx(q, x + Math.round(Math.cos(a)), y + Math.round(Math.sin(a)), k < 0.2 ? T[3] : T[2]);
      }
    }
  },
  // a ball of the lantern's light carried to one of the party, a short tail behind it
  pOrb(q, e, u, dt) {
    const k = clamp(dt / e.fly, 0, 1), T = e.T;
    if (k >= 1) return;
    const P = s => ({ x: Math.round(lerp(e.x0, e.x1, s)), y: Math.round(lerp(e.y0, e.y1, s) - Math.sin(Math.PI * s) * 16) });
    for (let s = 1; s <= 7; s++) { const p = P(Math.max(0, k - s * 0.035)); fxPx(q, p.x, p.y, s < 3 ? T[3] : T[2]); if (s < 4) fxPx(q, p.x, p.y + 1, T[2]); }
    const p = P(k);
    q.fillStyle = T[2]; q.fillRect(p.x - 2, p.y - 1, 5, 3); q.fillRect(p.x - 1, p.y - 2, 3, 5);
    q.fillStyle = T[3]; q.fillRect(p.x - 1, p.y - 1, 3, 3); fxPx(q, p.x, p.y, T[4]);
  },
  // a blessing settling: a ring of light over their head that closes in, turns, and stays a moment
  pHalo(q, e, u, dt) {
    const T = e.T, rx = Math.round(7 + 9 * (1 - easeOut(clamp(u / 0.3, 0, 1)))), X = Math.round(e.x), Y = Math.round(e.y);
    if (u > 0.8 && Math.floor(dt * 30) % 2) return;
    for (let i = 0; i < 28; i++) {
      const a = i / 28 * TAU + dt * 5, x = X + Math.round(Math.cos(a) * rx), y = Y + Math.round(Math.sin(a) * rx * 0.34);
      fxPx(q, x, y, Math.sin(a) > 0 ? (i % 7 === 0 ? T[4] : T[3]) : T[2]);
    }
  },
  // (v0.89.0, C09 row 3) A column of light standing on (x, y): it opens from a line, holds, and narrows away. Streaks of
  // light side by side, each its own height (a ragged top that flickers), brightest in the middle; a splash of rays
  // where it meets the floor, two ribbons of light winding up round it, petals and a flower or two lifted in it.
  // soft: a fainter one, without the ribbons.
  pBeam(q, e, u, dt) {
    const T = e.T, open = u < 0.2 ? easeOut(u / 0.2) : u > 0.6 ? 1 - (u - 0.6) / 0.4 : 1, w = Math.max(0, Math.round(e.w * open)), X = Math.round(e.x), Y = Math.round(e.y), fr = Math.floor(dt * 15), seed = e.seed || 3;
    pfQ(q, (e.soft ? 0.5 : 1) * (u > 0.7 ? 1 - (u - 0.7) / 0.3 * 0.67 : 1));
    for (let x = -w - 1; x <= w + 1; x++) {
      const m = Math.abs(x) / (w + 1), h = Math.round(e.h * (0.6 + 0.4 * hash2(x, fr, seed)) * (1 - m * 0.35));
      q.fillStyle = m > 0.85 ? T[1] : m > 0.55 ? T[2] : x === 0 && w > 2 ? T[4] : T[3];
      q.fillRect(X + x, Y - h, 1, h);
    }
    q.globalAlpha = 1;
    const f = (w + 3) * open, nr = e.soft ? 6 : 10;
    for (let i = 0; i < nr; i++) {
      const side = i % 2 ? 1 : -1, a = side > 0 ? -0.12 - 0.5 * hash2(i, seed, 2) : Math.PI + 0.12 + 0.5 * hash2(i, seed, 2), len = Math.round(f * (0.6 + 0.9 * hash2(i, seed + fr, 3)));
      if (len >= 2) pfLeaf(q, X + side * w * 0.5, Y, a, len, 1, [T[2], T[3], T[4]]);
    }
    q.fillStyle = T[4]; q.fillRect(X - Math.round(f), Y, Math.round(f) * 2 + 1, 1);
    if (e.soft || w < 2) return;
    for (let r = 0; r < 2; r++) for (let s = 0; s < e.h * 0.7 * open; s++) {
      const a = s * 0.09 - dt * 7 + r * Math.PI, front = Math.cos(a) > 0;
      if (!front && s % 2) continue;
      fxPx(q, Math.round(X + Math.sin(a) * (w + 6)), Math.round(Y - 4 - s), front ? (s % 9 < 6 ? T[3] : T[4]) : T[2]);
    }
    for (let i = 0; i < 6; i++) {
      if (u > 0.75 && i % 2) continue;
      const ph = (dt * 0.9 + hash2(i, seed, 5)) % 1, px = X + (hash2(i, seed, 6) - 0.5) * (w * 2 + 22) + Math.sin(dt * 4 + i) * 2, py = Y - 8 - ph * e.h * 0.8;
      if (i < 2) pfFlower(q, px, py, 3, dt * 2 + i, T); else pfLeaf(q, px, py, Math.sin(dt * 5 + i) * 0.8, 3, 0.9, [T[2], T[3], null]);
    }
  },
  // Daybreak: a sun coming up from behind the floor's edge behind the enemies: banded half-disc, rays that
  // lengthen, everything brightest at the moment it breaks (e.at seconds in), then sinking to embers of light
  pDawn(q, e, u, dt, t) {
    const T = e.T, rise = easeOut(clamp(dt / e.at, 0, 1)), after = clamp((dt - e.at) / (e.life - e.at), 0, 1), R = Math.round(20 + 34 * rise), X = Math.round(e.x), Y = Math.round(e.y) - 1;
    mfxQuarter(q, after > 0.5 ? 1 - (after - 0.5) / 0.5 : 0.75);
    for (let y = 0; y <= R; y++) {
      const hw = Math.round(Math.sqrt(R * R - y * y)), band = y / R;
      q.fillStyle = band > 0.75 ? T[2] : band > 0.45 ? T[3] : T[4]; q.fillRect(X - hw, Y - y, hw * 2 + 1, 1);
    }
    q.globalAlpha = 1;
    const n = 11, L = (dt > e.at ? 60 : 24 * rise) * (1 - after);
    for (let i = 0; i < n; i++) {
      const a = Math.PI * (0.06 + 0.88 * i / (n - 1)), l = L * (0.6 + 0.6 * hash2(i, e.seed, 2));
      for (let s = 0; s < l; s += 1) {
        if (hash2(i, s, Math.floor(dt * 20)) < s / l * 0.7) continue;
        const r = R + 4 + s; fxPx(q, Math.round(X + Math.cos(a) * r), Math.round(Y - Math.sin(a) * r), s < l * 0.4 ? T[4] : T[3]);
        if (i % 2 === 0 && s < l * 0.5) fxPx(q, Math.round(X + Math.cos(a) * r) + 1, Math.round(Y - Math.sin(a) * r), T[3]);
      }
    }
  },
});

// ---------------------------------------------------------------- (v0.89.0, plan 42 B3) drawn to the effect sheets
// The duelist's violet (docs/look/art-round2/effects/C07), the archer's shots (C08) and the healer's light (C09), each
// in four steps as their sheet has them: gather, travel, impact, after. Their own shapes, so nothing here leans on the
// mage's effects (js/magefx.js). Whole pixels, short ramps, see-through in quarters, hashed noise only.

// see-through in quarter steps (never a smooth fade)
const pfQ = (q, a) => { q.globalAlpha = Math.max(0, Math.min(1, Math.round(a * 4) / 4)); };
// a leaf or blade from (x, y) along angle a: len long, w half-wide at its widest (a third of the way out), pointed at
// both ends. C: [edge, body, middle line or null]
function pfLeaf(q, x, y, a, len, w, C) {
  const ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca;
  for (let s = 0; s <= len; s++) {
    const k = s / Math.max(1, len), n = Math.round(w * (k < 0.35 ? k / 0.35 : (1 - k) / 0.65));
    for (let j = -n; j <= n; j++) fxPx(q, Math.round(x + ca * s + nx * j), Math.round(y + sa * s + ny * j), Math.abs(j) === n && n > 0 ? C[0] : j === 0 && C[2] ? C[2] : C[1]);
  }
}
// a four-point sparkle: arms rx across and ry up, white in the middle, cooling toward their tips
function pfSpark(q, x, y, rx, ry, T) {
  x = Math.round(x); y = Math.round(y);
  for (let i = -rx; i <= rx; i++) fxPx(q, x + i, y, Math.abs(i) <= rx * 0.3 ? T[4] : Math.abs(i) <= rx * 0.65 ? T[3] : T[2]);
  for (let i = -ry; i <= ry; i++) fxPx(q, x, y + i, Math.abs(i) <= ry * 0.3 ? T[4] : Math.abs(i) <= ry * 0.65 ? T[3] : T[2]);
  if (rx > 3) for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) fxPx(q, x + dx, y + dy, T[3]);
}
// a long thin diamond across (x, y) at angle a: L each way, W half-wide in the middle, a white core in a coloured edge
function pfDiamond(q, x, y, ca, sa, L, W, T, s0 = -L, s1 = L) {
  const nx = -sa, ny = ca;
  for (let s = Math.round(s0); s <= s1; s++) {
    const w = Math.round(W * Math.pow(Math.max(0, 1 - Math.abs(s) / L), 0.8));
    for (let k = -w; k <= w; k++) fxPx(q, Math.round(x + ca * s + nx * k), Math.round(y + sa * s + ny * k), k === 0 ? T[4] : Math.abs(k) === w ? T[2] : T[3]);
  }
}
// a small flower of five petals (the healer's), turned by a
function pfFlower(q, x, y, r, a, T) {
  x = Math.round(x); y = Math.round(y);
  for (let i = 0; i < 5; i++) { const b = a + i / 5 * TAU; pfLeaf(q, x, y, b, r, r > 3 ? 1.2 : 0.8, [T[2], T[3], null]); }
  fxPx(q, x, y, T[4]); if (r > 3) { fxPx(q, x + 1, y, '#ffffff'); fxPx(q, x, y - 1, T[4]); }
}

Object.assign(FX_KINDS, {
  // ---- the duelist (C07)
  // Gather: a glint running down the rapier from the guard to the point, lighting the steel behind it, and at the end
  // a sparkle held on the point. (x0, y0) the guard, (x1, y1) the point; s: the sparkle's size.
  dGlint(q, e, u, dt) {
    const T = e.T, run = easeOut(clamp(u / 0.6, 0, 1)), n = Math.ceil(Math.hypot(e.x1 - e.x0, e.y1 - e.y0));
    pfQ(q, u < 0.7 ? 1 : 0.5);
    for (let s = 0; s <= n * run; s++) { const k = s / Math.max(1, n); fxPx(q, Math.round(lerp(e.x0, e.x1, k)), Math.round(lerp(e.y0, e.y1, k)), run - k < 0.18 ? T[4] : T[3]); }
    q.globalAlpha = 1;
    if (u > 0.88 && Math.floor(dt * 30) % 2) return;
    const x = lerp(e.x0, e.x1, run), y = lerp(e.y0, e.y1, run), S = e.s || 5, rx = Math.round(S * (0.55 + 0.45 * run) + (u > 0.6 ? 2 : 0));
    pfSpark(q, x, y, rx, Math.max(2, Math.round(rx * 0.75)), T);
    if (u > 0.5) for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.8 + dt * 3; fxPx(q, Math.round(x + Math.cos(a) * (rx + 2)), Math.round(y + Math.sin(a) * (rx + 2) * 0.7), T[2]); }
  },
  // Impact: a crossed cut that hangs a moment, violet fire licking out round its middle; then the two cuts split into
  // pieces that slide apart along their own lines and go out in steps (the sheet's last row). r: half its length;
  // a: how steep each cut is; hold: the share of its life it hangs whole.
  dCross(q, e, u, dt) {
    const T = e.T, R = e.r, g = easeOut(clamp(dt / 0.07, 0, 1)), H = e.hold || 0.45, sp = clamp((u - H) / (1 - H), 0, 1), X = Math.round(e.x), Y = Math.round(e.y), seed = e.seed || 1, dir = e.dir || 1;
    const A = (e.a == null ? 34 : e.a) * D2R, W = 1 + R / 16;
    if (sp < 0.4) {
      // the fire round the middle: tongues in every direction, longer along the cuts, flickering at 15 a second
      const nt = e.n || 12, fr = Math.floor(dt * 15);
      pfQ(q, sp < 0.15 ? 1 : 0.5);
      for (let i = 0; i < nt; i++) {
        const a = i / nt * TAU + hash2(i, seed, 3) * 0.5, L = R * (0.22 + 0.3 * hash2(i, seed + fr, 4)) * g * (1 - sp * 1.5), r0 = 2 + R * 0.08;
        if (L >= 2) pfLeaf(q, X + Math.cos(a) * r0, Y + Math.sin(a) * r0 * 0.85, a, L, 0.9 + R * 0.035, [T[1], T[2], i % 3 ? null : T[3]]);
      }
      q.globalAlpha = 1;
      const c = Math.round((1 + R * 0.09) * g * (1 - sp * 2.5));
      for (let yy = -c; yy <= c; yy++) { const hw = c - Math.abs(yy); for (let xx = -hw; xx <= hw; xx++) fxPx(q, X + xx, Y + yy, Math.abs(xx) + Math.abs(yy) < c ? T[4] : T[3]); }
    }
    [A, Math.PI - A].forEach((a, j) => {
      const ca = Math.cos(a) * dir, sa = Math.sin(a), L = R * g;
      if (sp <= 0) { pfDiamond(q, X, Y, ca, sa, L, W, T); return; }
      // split: five pieces of each cut, pushed apart along it and a little off it, thinning, the last ones flickering out
      const n = 5;
      for (let i = 0; i < n; i++) {
        if (hash2(i, j, seed + 7) < sp * 0.9 - 0.15) continue;
        const m = (i + 0.5) / n * 2 - 1, s0 = m * R, push = sp * R * 0.35 * Math.sign(m || 0.5) * (0.5 + hash2(i, j, seed)), off = (hash2(i, j, seed + 2) - 0.5) * 6 * sp;
        const cx = X + ca * (s0 + push) - sa * off, cy = Y + sa * (s0 + push) + ca * off, l = (R / n) * (1 - sp * 0.7) * (1 - Math.abs(m) * 0.4);
        if (sp > 0.7 && Math.floor(dt * 30 + i) % 2) continue;
        pfDiamond(q, cx, cy, ca, sa, l, sp < 0.5 ? 1 : 0, T);
        if (i % 2 === 0 && sp < 0.6) fxPx(q, Math.round(cx - sa * 2), Math.round(cy + ca * 2), T[2]);
      }
    });
  },
  // ---- the archer (C08)
  // Gather: the drawn arrow lit along its length, and blades of green wind curling in round its head, more and wider
  // as the draw goes on. (x, y): the arrow's head; len: the arrow; dir: which way it points.
  aDraw(q, e, u, dt) {
    const T = e.T, P0 = e.at ? e.at() : e, X = Math.round(P0.x), Y = Math.round(P0.y), dir = e.dir, L = e.len || 18, g = easeOut(clamp(u / 0.8, 0, 1));
    // the arrow, lit: a pale shaft, the head bright
    for (let s = 0; s <= L; s++) fxPx(q, X - dir * s, Y, s < 3 ? T[4] : u > 0.5 && s < L * 0.6 ? T[4] : T[3]);
    for (let j = 1; j <= 2; j++) { fxPx(q, X - dir * j, Y - j, T[3]); fxPx(q, X - dir * j, Y + j, T[3]); }
    if (u > 0.3) { for (let j = 1; j <= 2; j++) { fxPx(q, X - dir * (L - 1 + j), Y - j, T[2]); fxPx(q, X - dir * (L - 1 + j), Y + j, T[2]); } }
    // the wind: blades curling back off the head above and below it, like the feathers of a bigger arrow, one more
    // pair and wider as the draw goes on, each drawn out from the head
    const nb = 1 + Math.min(3, Math.floor(g * 3.6));
    for (let j = 0; j < nb; j++) for (const sd of [-1, 1]) {
      const R = 6 + j * 5 + Math.round(3 * g), rev = clamp(g * 3.6 - j, 0, 1), hgt = R * (0.55 + 0.1 * j) * (1 + Math.sin(dt * 9 + j * 2 + sd) * 0.06), x0 = X - dir * (1 + j * 2);
      const n = Math.round(R * 1.7 * rev);
      for (let s2 = 0; s2 <= n; s2++) {
        const k = s2 / (R * 1.7), px = x0 - dir * s2, py = Y + sd * hgt * Math.sin(Math.PI * 0.62 * k) - sd * Math.max(0, k - 0.75) * 3, w = Math.round((1.2 + j * 0.45) * Math.sin(Math.PI * Math.min(1, k * 1.1)));
        if (k > 0.7 && hash2(s2, j, sd + 3) < (k - 0.7) * 2) continue;
        for (let m = -w; m <= w; m++) fxPx(q, Math.round(px), Math.round(py + m), Math.abs(m) === w && w > 0 ? T[1] : k < 0.25 ? T[4] : m === 0 ? T[3] : T[2]);
      }
    }
    if (u > 0.85 && Math.floor(dt * 30) % 2 === 0) pfSpark(q, X + dir, Y, 4, 3, T);
  },
  // Impact: a white star of eight points opening in a burst of green blades, the blades burning back from the middle
  // and the star shrinking away. r: how far it reaches.
  aStar(q, e, u, dt) {
    const T = e.T, R = e.r, X = Math.round(e.x), Y = Math.round(e.y), g = easeOut(clamp(u / 0.35, 0, 1)), out = clamp((u - 0.4) / 0.6, 0, 1), seed = e.seed || 1, n = e.n || 12;
    if (u < 0.12) { pfSpark(q, X, Y, Math.round(R * 0.45), Math.round(R * 0.45), T); return; }
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + (hash2(i, seed, 1) - 0.5) * 0.35, len = R * (i % 2 ? 0.6 : 1) * (0.7 + 0.35 * hash2(i, seed, 2)) * g, r0 = R * 0.18 + out * len * 0.8;
      if (len - (r0 - R * 0.18) < 2 || (out > 0.7 && i % 2)) continue;
      pfLeaf(q, X + Math.cos(a) * r0, Y + Math.sin(a) * r0 * 0.9, a, len - (r0 - R * 0.18), 1 + R * 0.06 * (1 - out), [T[1], T[2], out < 0.4 ? T[3] : null]);
    }
    const s = R * 0.5 * g * (1 - out);
    if (s >= 1.5) {
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + Math.PI / 8 * 0; pfLeaf(q, X, Y, a, Math.round(s * (i % 2 ? 0.55 : 1)), Math.max(1, s * 0.22), [T[3], T[4], T[4]]); }
      const c = Math.round(s * 0.3); q.fillStyle = T[4]; q.fillRect(X - c, Y - c, c * 2 + 1, c * 2 + 1);
    }
  },
  // After: leaves and feathers knocked loose, rocking down, and where it struck a scorch: a flat flare on the floor
  // with one spark standing in it, cooling in steps. (x, y) where it struck; fy: the floor under it.
  aLeaves(q, e, u, dt) {
    const T = e.T, seed = e.seed || 1, n = e.n || 4;
    if (e.fy != null) {
      const w = Math.round((e.w || 14) * (1 - u * 0.5)), X = Math.round(e.x), Y = Math.round(e.fy);
      pfQ(q, u < 0.45 ? 1 : u < 0.75 ? 0.5 : 0.25);
      for (let x = -w; x <= w; x++) {
        if (hash2(x, seed, 9) < Math.abs(x) / w * 0.7) continue;
        fxPx(q, X + x, Y, Math.abs(x) < w * 0.2 ? T[4] : Math.abs(x) < w * 0.5 ? T[3] : T[2]);
        if (Math.abs(x) < w * 0.55 && hash2(x, seed, 8) > 0.3) fxPx(q, X + x, Y + 1, T[1]);
      }
      const h = Math.round(7 * (1 - u)) + 1;
      for (let y = 1; y <= h; y++) fxPx(q, X, Y - y, y < h * 0.5 ? T[4] : T[3]);
      fxPx(q, X - 1, Y - 1, T[3]); fxPx(q, X + 1, Y - 1, T[3]);
      q.globalAlpha = 1;
    }
    for (let i = 0; i < n; i++) {
      const t0 = hash2(i, seed, 1) * 0.08, s = dt - t0; if (s < 0) continue;
      const k = s / (e.life - t0); if (k > 1 || (k > 0.7 && (i + Math.floor(dt * 15)) % 2)) continue;
      const vx = (hash2(i, seed, 2) - 0.5) * 70, x = e.x + vx * s * Math.exp(-s * 2) + Math.sin(s * 5 + i * 2) * 4, y = e.y - 16 * s * Math.exp(-s * 5) * (1 + hash2(i, seed, 3)) + s * (16 + 12 * hash2(i, seed, 4)) + (hash2(i, seed, 5) - 0.5) * 8;
      const a = Math.sin(s * 4 + i) * 0.9 + (i % 2 ? Math.PI * 0.15 : Math.PI * 0.85), len = 6 + Math.round(hash2(i, seed, 6) * 3);
      pfLeaf(q, x - Math.cos(a) * len / 2, y - Math.sin(a) * len / 2, a, len, 1.8, [T[1], T[2], T[4]]);
    }
    for (let i = 0; i < (e.m || 6); i++) { if ((i + Math.floor(dt * 12)) % 3 === 0 || u > 0.8) continue; fxPx(q, Math.round(e.x + (hash2(i, seed, 11) - 0.5) * 34), Math.round(e.y + (hash2(i, seed, 12) - 0.5) * 24 + dt * 6), T[3]); }
  },
  // ---- the healer (C09)
  // Gather: the lantern's light swelling: a round glow in whole-pixel steps, roughest at its edge, brightest round the
  // lantern, a cross of light through it and motes round it. r: how far it swells.
  hLantern(q, e, u, dt) {
    const c0 = e.at ? e.at() : e, T = e.T, X = Math.round(c0.x), Y = Math.round(c0.y), g = easeOut(clamp(u / 0.5, 0, 1)), fade = clamp((u - 0.62) / 0.38, 0, 1), R = e.r * g, seed = e.seed || 1;
    [[1, T[1], 0.5], [0.8, T[2], 0.5], [0.58, T[2], 0.75], [0.38, T[3], 0.75], [0.2, T[4], 1]].forEach(([f, c, a], k) => {
      const r = Math.round(R * f * (1 - fade * 0.3)); if (r < 1 || fade > 0.15 + k * 0.14) return;
      pfQ(q, a); q.fillStyle = c;
      for (let yy = -r; yy <= r; yy++) { const hw = Math.round(Math.sqrt(r * r - yy * yy)), j = hash2(yy, k, seed) < 0.35 ? 1 : 0; q.fillRect(X - hw - j, Y + yy, hw * 2 + 1 + j * 2, 1); }
    });
    q.globalAlpha = 1;
    if (fade > 0.66) return;
    const fl = Math.floor(dt * 15) % 2 ? 1 : 0.85, rx = Math.round(R * 1.2 * fl);
    if (rx >= 2) pfSpark(q, X, Y, rx, Math.round(rx * 0.95), T);
    for (let i = 0; i < 6; i++) { if ((i + Math.floor(dt * 10)) % 3 === 0) continue; const a = hash2(i, seed, 2) * TAU + dt, r = R * (1.05 + 0.25 * hash2(i, seed, 3)); fxPx(q, Math.round(X + Math.cos(a) * r), Math.round(Y + Math.sin(a) * r), i % 2 ? T[4] : T[3]); }
  },
  // After: petals and small flowers drifting down, rocking, the last of them going out in steps. (x, y): where they
  // start; w: how wide they spread; n: how many; fl: how many of them are whole flowers.
  hPetals(q, e, u, dt) {
    const T = e.T, seed = e.seed || 1;
    for (let i = 0; i < e.n; i++) {
      const t0 = hash2(i, seed, 1) * 0.25, s = dt - t0; if (s < 0) continue;
      const k = s / (e.life - t0); if (k > 1 || (k > 0.65 && (i + Math.floor(dt * 15)) % 2)) continue;
      const x = e.x + (hash2(i, seed, 2) - 0.5) * e.w * 2 + Math.sin(s * 3.5 + i * 1.7) * 4, y = e.y + (hash2(i, seed, 3) - 0.5) * 10 + s * (14 + 12 * hash2(i, seed, 4));
      if (i < (e.fl || 0)) { pfFlower(q, x, y, 3, s * 2 + i, T); continue; }
      const a = Math.sin(s * 5 + i) * 0.9 + 0.4;
      pfLeaf(q, x, y, a, 3, 0.9, [T[2], T[3], k < 0.4 ? T[4] : null]);
    }
  },
});
