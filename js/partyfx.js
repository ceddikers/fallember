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
      for (const k of [0.5, 0.25]) if (due('tick' + k, a.answer0 - k)) Sfx.play('ui', a.answer0 - k - t);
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
      Fx.kind('wispBurst', { x: at.x, y: at.y, n: 8, r: 9, tones: T, t0: a.actor.bareAt, life: 0.45 });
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
        Fx.kind('wispBurst', { x: at.x, y: at.y, n: last ? 14 : 6, r: last ? 18 : 8 + k, tones: C, t0: tt, life: last ? 0.4 : 0.24 });
        V.lights.push({ follow: hv, r: 26 + k * 4, col: KITS[a.actor.kind].glow, a: 0.3, t0: tt, life: 0.16 });
        if (last) Fx.ring({ x: hv.x, y: hv.y - 20, t0: tt, r0: 6, r1: 40, life: 0.32, ry: 0.9, tones: [C[4], C[3], C[2]] });
      }
    }
    // (v0.29.2) the flourish at the end of a builder: a glint off the point as he brings it up before his face
    const m = a.move;
    if (m.flourish && a.done && !a.cut && !a.unmask && !a.remask && due('glint', a.lastL + (a.tailLate || 0) + m.flourish)) {          // (v0.57.2: + the tail's wait)
      const tm = a.lastL + (a.tailLate || 0) + m.flourish, at = V.bladeAt(hv);
      Fx.star({ x: at.x, y: at.y - 10, t0: tm, size: 9, life: 0.18 });
      Fx.kind('dShards', { x: at.x, y: at.y - 10, n: 6, r: 10, T, seed: 5, t0: tm, life: 0.3 });
      V.lights.push({ x: at.x, y: at.y - 10, r: 24, col: [230, 210, 255], a: 0.3, t0: tm, life: 0.2 });
      Sfx.play('ting', tm - t);
    }
    // (v0.28.1) a move that spends Marks: once its keys are in and its strike is set, the set piece
    const fb = a.str && a.blows[0].grade ? a.blows.find(q => q.def.reap || q.def.rend || q.def.expose) : null;
    if (fb && !a.spendFx && fb.at === null && a.target.marks > 0) { a.spendFx = true; this.spendSet(V, a, fb, t, dir); }
    // (v0.28.1) the mask set back on: a soft violet glint across it as it touches, and a low chime
    if (a.remask && a.actor.maskAt !== undefined && due('remask', a.actor.maskAt)) {
      const at = { x: hv.x + dir * 2, y: hv.y - 50 }, tm = a.actor.maskAt;
      Fx.kind('wispBurst', { x: at.x, y: at.y, n: 6, r: 8, tones: T, t0: tm, life: 0.4 });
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
        Fx.ring({ x: hv.x, y: hv.y - (d.low ? 12 : 20), t0: b.L - d.twirl, r0: 8, r1: 20, life: d.twirl + 0.06, ry: 0.3, tones: [T[4], T[3], T[2]] });
        Fx.kind('motes', { x: hv.x, y: hv.y - 18, w: 14, n: 8, tones: ['#ffffff', T[3], T[2]], t0: b.L - d.twirl, life: d.twirl + 0.3 });
      }
      if (d.twirl && due('twx' + i, b.L - 0.02)) Fx.kind('dShards', { x: hv.x, y: hv.y - (d.low ? 12 : 20), n: 12, r: 22, r0: 16, T, seed: i + 4, t0: b.L - 0.02, life: 0.3 });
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
      // an arrow leaves the string a moment before it lands (one for every enemy when it strikes them all)
      if (d.arrow && due('arrow' + i, b.L - ARROW_FLY)) {
        const from = this.at(V, a.actor), all = a.move.all ? V.F.living('enemy') : [a.target];
        Sfx.play('twang', b.L - ARROW_FLY - t);
        for (const u of all) {
          const tv = V.of(u), y1 = u.y - (tv.art.hitY || 25) + (d.low ? 12 : 0);
          if (d.rain) Fx.kind('pArrow', { x0: u.x - dir * 46, y0: u.y - 190, x1: u.x - dir * 4, y1, fly: 0.09, t0: b.L - 0.09, life: 0.12, T, seed: i });
          else Fx.kind('pArrow', { x0: from.x, y0: from.y, x1: u.x - dir * 5, y1, fly: ARROW_FLY, t0: b.L - ARROW_FLY, life: ARROW_FLY + 0.03, T, big: !!(d.gale || d.star), seed: i });
        }
      }
      // (shot at the sky: it goes up out of sight, and comes down with the blows after it)
      if (d.sky && due('sky' + i, b.L)) { const from = this.at(V, a.actor); Fx.kind('pArrow', { x0: from.x, y0: from.y, x1: from.x + dir * 60, y1: from.y - 240, fly: 0.16, t0: b.L, life: 0.18, T, seed: i }); }
      // (v0.45.0) her lore, each with its own trace:
      // Gore Shot: dust kicked back from her feet as she lunges, and the heavy arrow punching out the back of its one target
      if (d.gore && due('gore' + i, b.L)) {
        const hv = V.of(a.actor);
        Fx.dust({ x: hv.x, y: hv.y, dir: -dir, n: 8, t0: b.L }); Fx.dust({ x: hv.x - dir * 6, y: hv.y, dir: -dir, n: 5, t0: b.L + 0.04 });
        { const u = a.target; if (u) Fx.kind('pNeedle', { x: u.x - dir * 6, y: u.y - (V.of(u).art.hitY || 25), dir, len: 64, w: 4, T, t0: b.L + 0.02, life: 0.32 }); }
        V.shake = { t0: b.L + 0.02, amp: 3.5, dir, len: 0.24 };
      }
      // Wingbeat: green feathers off her as she hops and flings her arms out, a gust on each of them
      if (d.wing && due('wingup' + i, b.L - 0.3)) { const hv = V.of(a.actor); Fx.kind('motes', { x: hv.x, y: hv.y - 6, w: 20, n: 8, tones: ['#ffffff', T[3], T[2]], t0: b.L - 0.3, life: 0.5 }); Fx.dust({ x: hv.x, y: hv.y, dir: 1, n: 4, t0: b.L - 0.3 }); Fx.dust({ x: hv.x, y: hv.y, dir: -1, n: 4, t0: b.L - 0.3 }); }
      if (d.wing && due('wing' + i, b.L)) {
        const at = this.at(V, a.actor);
        Fx.kind('wispBurst', { x: at.x, y: at.y, n: 14, r: 24, tones: T, t0: b.L, life: 0.4 });
        for (const u of V.F.living('enemy')) Fx.kind('pGust', { x: u.x, y: u.y - (V.of(u).art.hitY || 25), dir, T, t0: b.L + ARROW_FLY * 0.5, life: 0.4 });
      }
      // Stoneskin: the arrow set in the ground at the ally's feet, and stone climbing them in rings
      if (d.stone && due('stone' + i, b.L - 0.1)) { const from = this.at(V, a.actor), tv = V.of(a.target); Fx.kind('pArrow', { x0: from.x, y0: from.y, x1: tv.x + dir * 8, y1: tv.y - 1, fly: 0.1, t0: b.L - 0.1, life: 0.12, T, seed: i }); }
      if (d.stone && due('stoneup' + i, b.L)) {
        const tv = V.of(a.target), ST = ['#fff6e0', '#d8c8a0', '#a08a64', '#5a4a34', '#2a2018'];
        Fx.dust({ x: tv.x, y: tv.y, dir: 1, n: 6, t0: b.L }); Fx.dust({ x: tv.x, y: tv.y, dir: -1, n: 6, t0: b.L });
        for (let k = 0; k < 3; k++) Fx.ring({ x: tv.x, y: tv.y - 4 - k * 12, t0: b.L + k * 0.07, r0: 4, r1: 16, life: 0.3, ry: 0.35, tones: [ST[0], ST[1], ST[2]] });
        Fx.kind('motes', { x: tv.x, y: tv.y - 4, w: 16, n: 8, tones: [ST[0], ST[1], ST[2]], t0: b.L + 0.05, life: 0.55 });
      }
      // Shell Ward: the arrow comes back down as light, and a shell closes over each of them
      if (d.shellw && due('shellw' + i, b.L + 0.3)) {
        const SH = ['#ffffff', '#d8f0ff', '#8ac8e8', '#3a78a8'];
        for (const u of V.F.living('hero')) {
          const tv = V.of(u);
          Fx.kind('pArrow', { x0: tv.x, y0: tv.y - 200, x1: tv.x, y1: tv.y - 30, fly: 0.08, t0: b.L + 0.22, life: 0.1, T, seed: i + u.id });
          Fx.ring({ x: tv.x, y: tv.y - 18, t0: b.L + 0.3, r0: 26, r1: 16, life: 0.32, ry: 1, tones: [SH[0], SH[1], SH[2]] });
          Fx.kind('wispBurst', { x: tv.x, y: tv.y - 18, n: 8, r: 16, tones: SH, t0: b.L + 0.3, life: 0.34 });
          V.lights.push({ x: tv.x, y: tv.y - 18, r: 34, col: [150, 210, 240], a: 0.28, t0: b.L + 0.3, life: 0.3 });
        }
      }
      // the falling star: its light gathers high over them before it comes down
      if (d.star && due('starlit' + i, b.L - 0.5)) {
        V.lights.push({ x: a.target.x, y: a.target.y - 120, r: 70, col: KITS[a.actor.kind].glow, a: 0.3, t0: b.L - 0.5, life: 0.5, grow: true });
        Fx.kind('pGather', { x: a.target.x - dir * 30, y: a.target.y - 170, r: 26, T, t0: b.L - 0.5, life: 0.46 });
      }
      // the dawn coming: light climbs behind the enemies before it breaks
      if (d.dawn && due('dawn' + i, b.L - 0.55)) {
        const E = V.F.living('enemy'), cx = E.length ? E.reduce((n, u) => n + u.x, 0) / E.length : a.target.x;
        Fx.kind('pDawn', { x: cx, y: a.actor.y, t0: b.L - 0.55, life: 1.5, at: 0.55, T, floor: true });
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
        Fx.ring({ x: a.actor.x + V.dirOf(a.actor) * 9, y: a.actor.y, t0: e.t, r0: 3, r1: g === 'clean' ? 30 : 20, life: 0.34, tones: [T[4], T[3], T[2]] });
        V.lights.push({ x: at.x, y: at.y, r: g === 'clean' ? 46 : 32, col: KITS[a.actor.kind].glow, a: g === 'clean' ? 0.4 : 0.25, t0: e.t, life: 0.24 });
      } else Fx.sparks({ x: at.x, y: at.y, dx: 0, dy: -1, n: 3, speed: 40, t0: e.t, tones: [PFX.ash[4], PFX.ash[3], PFX.ash[2]] });
      V.readout.push({ i: e.blow.i, d: e.d, grade: g, what: 'toll' }); if (V.readout.length > 3) V.readout.shift();
      return;
    }
    // any other charge key: a flare at the weapon in their colour
    Sfx.play(g === 'clean' ? 'hitClean' : hit ? 'hitGood' : 'hitMiss');
    if (hit) {
      Fx.kind('wispBurst', { x: at.x, y: at.y, n: g === 'clean' ? 9 : 6, r: g === 'clean' ? 13 : 9, tones: T, t0: e.t, life: 0.26 });
      V.lights.push({ follow: hv, r: g === 'clean' ? 56 : 38, col: KITS[a.actor.kind].glow, a: 0.35, t0: e.t, life: 0.2 });
    } else Fx.sparks({ x: at.x, y: at.y, dx: 0, dy: -1, n: 3, speed: 40, t0: e.t, tones: [PFX.ash[4], PFX.ash[3], PFX.ash[2]] });
  },

  // One of their blows has landed on an enemy (after View.heroLands' own sparks, number and recoil).
  land(V, e) {
    const a = e.act, d = e.blow.def, g = e.grade, hit = g === 'clean' || g === 'good', dir = V.dirOf(a.actor), c = V.contactAt(a), who = this.of(a.actor), T = PFX[who], t = e.t;
    if (d.thrust && hit) {
      // the point goes through: a needle of light out of its back, longer for a lunge
      Fx.kind('pNeedle', { x: c.x - dir * 6, y: c.y + (d.low ? 8 : 0), dir, len: (d.lunge ? 46 : 22) + (g === 'clean' ? 8 : 0), w: d.lunge ? 3 : 2, T, t0: t, life: d.lunge ? 0.26 : 0.16 });
      if (d.lunge) { V.lights.push({ x: c.x, y: c.y, r: 40, col: KITS[a.actor.kind].glow, a: 0.22, t0: t, life: 0.16 }); V.shake = { t0: t, amp: g === 'clean' ? 4.5 : 3, dir, len: 0.28 }; }
    }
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
      Fx.slash({ x: (x0 + x1) / 2 - dir * 26, y: a.actor.y - 20, dir, a0: 150, a1: -50, r: (x1 - x0) / 2 + 40, w: 9, ry: 0.5, t0: t - 0.03, life: 0.28, tones: [T[4], T[3], T[2]] });
    }
    // (v0.27.2) a Mark laid: violet, or golden from the sweep's perfect zone (a gold burst and a chime)
    if (e.marked || e.gilded) Fx.kind('pMark', { x: a.target.x, y: a.target.y - (V.artOf(a.target).tall || 50) - 6, n: Math.max(1, e.marked), T: e.gilded ? GOLD_TONES : T, t0: t + 0.03, life: e.gilded ? 0.4 : 0.3 });
    if (e.gilded) {
      Fx.kind('wispBurst', { x: c.x, y: c.y, n: 9, r: 14, tones: GOLD_TONES, t0: t + 0.01, life: 0.3 });
      V.lights.push({ x: c.x, y: c.y, r: 34, col: [255, 214, 130], a: 0.3, t0: t, life: 0.18 });
      V.num(a.actor, null, 0, 'PERFECT', 'word', t + 0.04);
      Sfx.play('bellHit', 0.02, 3);
    }
    if (e.reaped) {
      // the Marks taken: each bursts where it was cut
      Sfx.play('crit', 0.02);
      for (let i = 0; i < e.reaped; i++) Fx.kind('wispBurst', { x: c.x + (hash2(i, 3, 9) - 0.5) * 22, y: c.y + (hash2(i, 4, 9) - 0.5) * 26, n: 7, r: 9 + e.reaped, tones: T, t0: t + 0.02 + i * 0.03, life: 0.28 });
      V.num(a.target, null, 0, e.reaped + (e.reaped > 1 ? ' MARKS' : ' MARK'), 'word', t + 0.1);
    }
    // (v0.28.0) the Marks opened into Bleed: red runs down from each, and the word; or turned into crits for him
    if (e.bled) {
      for (let i = 0; i < 3; i++) Fx.sparks({ x: c.x + (i - 1) * 8, y: c.y - 6, dx: 0, dy: 1, n: 5, speed: 45, t0: t + 0.04 + i * 0.04, tones: ['#ffd0c0', '#e8503a', '#8a1a22'] });
      V.num(a.target, null, 0, 'BLEED ' + e.bled.dmg + ' x' + e.bled.n, 'word', t + 0.2);
    }
    if (e.exposed) {
      const at = this.at(V, a.actor);
      Fx.kind('wispBurst', { x: at.x, y: at.y, n: 10, r: 14, tones: e.exposed.cdmg ? GOLD_TONES : T, t0: t + 0.08, life: 0.4 });
      V.num(a.actor, null, 0, 'CRIT +' + e.exposed.crit + '%' + (e.exposed.cdmg ? '  CDMG +' + e.exposed.cdmg + '%' : ''), 'word', t + 0.2);
    }
    if (d.arrow) {
      // the arrow strikes: feather-light chips off it, and on a clean shot a ring where it went in
      if (hit) Fx.kind('wispBurst', { x: c.x, y: c.y + (d.low ? 12 : 0), n: g === 'clean' ? 8 : 5, r: (d.star ? 26 : d.gale ? 16 : 10) + (g === 'clean' ? 3 : 0), tones: T, t0: t, life: d.star ? 0.4 : 0.24 });
      if (d.gale && hit) { Fx.dust({ x: a.target.x, y: a.target.y, dir, n: 8, t0: t }); Fx.kind('pGust', { x: c.x, y: c.y, dir, T, t0: t, life: 0.34 }); }
      if (d.star) {
        if (hit) { HeroFx.flashes.push({ t0: t, life: 0.07, col: '#f2ffe0', a: 0.3 }); Fx.ring({ x: a.target.x, y: a.target.y, t0: t, r0: 6, r1: 70, life: 0.5, tones: [T[4], T[3], T[2]] }); V.shake = { t0: t, amp: 5, dir: 0, down: true, len: 0.34 }; }
        Fx.dust({ x: a.target.x, y: a.target.y, dir: 1, n: 8, t0: t }); Fx.dust({ x: a.target.x, y: a.target.y, dir: -1, n: 8, t0: t });
      }
    }
    if (d.light && hit) Fx.kind('wispBurst', { x: c.x, y: c.y, n: 6 + d.light * 2, r: 8 + d.light * 4, tones: T, t0: t, life: 0.26 });
    if (d.dazzle) {
      // the lantern thrown open: white over everything for an instant, a burst at the lantern, one on each of them
      const at = this.at(V, a.actor);
      HeroFx.flashes.push({ t0: t, life: 0.08, col: '#fff6d8', a: 0.4 }, { t0: t + 0.08, life: 0.3, col: '#f0a830', a: 0.14 });
      Fx.kind('wispBurst', { x: at.x, y: at.y, n: 16, r: 34, tones: T, t0: t, life: 0.4 });
      for (const u of V.F.living('enemy')) Fx.kind('wispBurst', { x: u.x, y: u.y - (V.of(u).art.hitY || 25), n: 7, r: 12, tones: T, t0: t + 0.04, life: 0.26 });
      V.lights.push({ x: at.x, y: at.y, r: 120, col: [255, 230, 170], a: 0.5, t0: t, life: 0.3 });
    }
    if (d.dawn) {
      HeroFx.flashes.push({ t0: t, life: 0.1, col: '#fff6d8', a: 0.5 }, { t0: t + 0.1, life: 0.5, col: '#f0a830', a: 0.18 });
      for (const u of V.F.living('enemy').concat(a.target.down ? [a.target] : [])) Fx.kind('pBeam', { x: u.x, y: u.y, h: 150, w: 7, T, t0: t + 0.02, life: 0.5 });
      V.shake = { t0: t, amp: 4, len: 0.4 }; Sfx.play('bell', 0, 3); Sfx.play('thud', 0.02);
    }
    for (const h of e.heals || []) if (h.heal) Fx.kind('motes', { x: h.unit.x, y: h.unit.y - 46, w: 9, n: 8, fall: true, tones: T, t0: t + 0.1, life: 0.7 });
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
    Fx.star({ x: c.x, y: c.y, t0: L, size: 11 + gold * 2 });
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
      if (b.def.pop > 1) Object.assign(V.slowmo, { hold: b.def.pop - P.hit + 0.2, hx: (c.x + X(1.3)) / 2 });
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

  // A blow of theirs laid on the party: a mend, a blessing, the fallen raised. Nothing is struck.
  ally(V, e) {
    const a = e.act, d = e.blow.def, who = d.partner && a.partner ? a.partner : a.actor, T = PFX[this.of(who)], t = e.t, at = this.at(V, who), glow = KITS[who.kind].glow;          // (v0.75.0) a pair move's heal: the partner's
    const mend = (u, n, dt) => {
      Fx.kind('pBeam', { x: u.x, y: u.y, h: 70, w: 5, T, t0: t + dt, life: 0.5, soft: true });
      Fx.kind('motes', { x: u.x, y: u.y - 50, w: 10, n: 12, fall: true, tones: T, t0: t + dt, life: 0.8 });
      V.lights.push({ x: u.x, y: u.y - 22, r: 34, col: glow, a: 0.2, t0: t + dt, life: 0.5 });
      if (n) V.num(u, null, 0, '+' + n, 'glow', t + dt + 0.12, { by: who });
    };
    Fx.kind('wispBurst', { x: at.x, y: at.y, n: 10, r: 16, tones: T, t0: t, life: 0.3 });
    V.lights.push({ x: at.x, y: at.y, r: 60, col: glow, a: 0.4, t0: t, life: 0.3 });
    if (e.heal || d.heal) { Sfx.play('mend', 0.04); mend(a.target, e.heal, 0.06); }
    (e.heals || []).forEach((h, i) => { if (!i) Sfx.play('mend', 0.04); mend(h.unit, h.heal, 0.06 + i * 0.07); });
    if (e.blessed) {
      const u = e.blessed.unit;
      Sfx.play('mend', 0.04);
      Fx.kind('pOrb', { x0: at.x, y0: at.y, x1: u.x, y1: u.y - 40, fly: 0.2, T, t0: t, life: 0.22 });
      Fx.kind('pHalo', { x: u.x, y: u.y - 54, T, t0: t + 0.2, life: 0.7 });
      V.lights.push({ x: u.x, y: u.y - 26, r: 44, col: glow, a: 0.35, t0: t + 0.2, life: 0.5 });
      V.num(u, null, 0, 'BLESSED x' + e.blessed.n, 'word', t + 0.3);
    }
    (e.raised || []).forEach((h, i) => {
      const u = h.unit, v = V.of(u), dt = 0.08 + i * 0.12;
      if (!i) { Sfx.play('mend', 0.04); Sfx.play('bell', 0.1, 3); }
      Fx.kind('pBeam', { x: u.x, y: u.y, h: 170, w: 8, T, t0: t + dt, life: 0.8 });
      Fx.kind('motes', { x: u.x, y: u.y - 4, w: 12, n: 14, tones: T, t0: t + dt, life: 0.9 });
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
    // (v0.27.0, Unbroken Rhythm) the party's streak of clean presses, at the top while it runs
    if (F && F.mods.streakMul && F.streak > 1 && !F.over) {
      const p = View.toUI(AW / 2, 30), n = Math.min(F.mods.streakCap, F.streak);
      uiText(`RHYTHM ${n}  +${Math.round(n * F.mods.streakMul * 100)}%`, Math.round(p.x), Math.round(p.y), { color: n >= F.mods.streakCap ? '#ffffff' : '#ffd27a', edge: 'line', align: 'center' });
    }
    if (a && a.call && !(a.done && t > a.lastL + 0.6)) return this.drawSong(t, a);
    if (a && a.str) return this.drawString(t, a);
    if (!a || !a.move.sweep || a.done && t > a.lastL + 0.5) return;
    const v = View.of(a.actor), top = View.cueSpot(), T = PFX.duelist;
    const cur = a.done ? null : a.blows[a.bi];
    const A = 30, bx = Math.round(top.x), byy = Math.round(top.y - 2), W = F.win, gk = F.mods.glassTight || 1;
    // (v0.28.0) each crossing is judged at its own place on the bar (zone, a share of the half-bar; Tierce moves it):
    // from where the last one was judged the needle runs out to the edge on its side, then back to the next mark,
    // at one speed, reaching it as the blow lands. The first starts from the edge.
    const Ls = a.blows.map(q => q.L), Z = a.blows.map(q => Math.round((q.def.zone || 0) * A)), T0 = 0.5, side = i => (i % 2 ? 1 : -1);
    const seg = i => {
      const s0 = i ? Ls[i - 1] : Ls[0] - T0 / 2, e = side(i) * A, p0 = i ? Z[i - 1] : e, d1 = Math.abs(e - p0), d2 = Math.abs(e - Z[i]);
      return { s0, e, p0, d1, v: (d1 + d2) / (Ls[i] - s0) };
    };
    const needle = tt => {
      const i = Ls.findIndex(L => tt < L);
      if (i < 0) return Z[Z.length - 1];
      const S = seg(i), d = Math.max(0, tt - S.s0) * S.v;
      return d < S.d1 ? S.p0 + Math.sign(S.e - S.p0) * d : S.e + Math.sign(Z[i] - S.e) * (d - S.d1);
    };
    const showBar = cur && t >= Ls[0] - T0 / 2 - 0.15;
    if (!(showBar || a.done)) return;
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
      const cl = Math.max(2, Math.round(v0 * W.clean * k)), pf = Math.max(1, Math.round(v0 * W.clean * k * ((a.move.perfectK || PERFECT_K) + modsOf(F, a.actor).perfectMore)));
      const ge = Math.round(v0 * W.good * k), la = Math.round(v0 * W.late * k);
      band(sd < 0 ? cx - ge : cx - la, sd < 0 ? cx + la : cx + ge, byy - 3, 7, '#3a2c50');          // a good press: a hit, no Mark
      if (cur.def.mark) {
        band(cx - cl, cx + cl, byy - 4, 9, T[1]); band(cx - cl, cx + cl, byy - 3, 7, T[2]);                  // a Mark
        band(cx - pf, cx + pf, byy - 4, 9, '#c07a24'); band(cx - pf, cx + pf, byy - 3, 7, '#ffd27a');        // a golden Mark
        band(cx - pf, cx + pf, byy - 3, 1, '#fff4c8');
      } else { band(cx - cl, cx + cl, byy - 4, 9, '#4a3a66'); band(cx - cl, cx + cl, byy - 3, 7, '#6a5690'); }   // a clean hit, no Mark
    }
    // the marks the needle is judged at: notched above and below, the current one bright, the ones to come dim
    a.blows.forEach((q, i) => {
      if (a.done || i < a.bi) return;
      const x = bx + Z[i], c = i === a.bi ? '#fff4dc' : '#6a5a84';
      if (i > a.bi && Z.slice(a.bi, i).includes(Z[i])) return;
      uiBox(x, byy - 8, 1, 2, c); uiBox(x, byy + 7, 1, 2, c);
    });
    if (a.done) { uiBox(bx, byy - 8, 1, 2, '#6a5a84'); uiBox(bx, byy + 7, 1, 2, '#6a5a84'); }
    // where each Q stopped the needle, for a moment
    for (const q of a.blows) if (q.pressT !== null && t - q.pressT < 0.45) {
      const x = Math.round(bx + needle(q.pressT)), c = q.perfect ? '#ffd27a' : q.grade === 'clean' ? '#e2ccff' : q.grade === 'good' ? '#8a7aa8' : '#e8503a';
      uiBox(x - 1, byy - 8, 3, 1, c); uiBox(x - 1, byy + 8, 3, 1, c);
      if (q.perfect && t - q.pressT < 0.2) uiBox(x - 2, byy - 6, 5, 13, '#fff4c8');
    }
    // the needle: a white blade edged in violet
    if (cur && showBar) { const x = Math.round(bx + needle(t)); uiBox(x - 2, byy - 8, 5, 17, '#0a0607'); uiBox(x - 1, byy - 7, 3, 15, T[3]); uiBox(x, byy - 7, 1, 15, '#ffffff'); }
    // the key, to the left of the bar
    if (cur && showBar) this.keyCap(bx - A - 15, byy, 'Q', 'now');
    // over the bar, the enemy's Marks: golden first, then violet, then the empty places left before his mask comes off
    this.markRow(a.target, a.actor, bx, byy - 15);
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
    UI.g.save(); UI.g.globalAlpha = 1 - fade;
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
        const kx = Math.round(x0 + i * gap), ky = y + dy, r = Math.round(10 + since * 40), C = since < 0.08 ? '#ffffff' : since < 0.16 ? '#fff4c8' : '#ffd27a';
        if (since < 0.06) { uiBox(kx - 7.5, ky - 7.5, 15, 15, '#fffaf0'); uiText(typeof keyLabel === 'function' ? keyLabel(S.keys[i]) : S.keys[i].toUpperCase(), kx, ky + 4, { font: 'M', n: 1, color: '#c07a24', align: 'center' }); }
        if (since > 0.04 && Math.floor(since * 30) % 3 !== 2) {
          uiBox(kx - r, ky - r, 2 * r + 1, 1, C); uiBox(kx - r, ky + r, 2 * r + 1, 1, C); uiBox(kx - r, ky - r, 1, 2 * r + 1, C); uiBox(kx + r, ky - r, 1, 2 * r + 1, C);
        }
        for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const d = Math.round(9 + since * 70); uiBox(kx + sx * d, ky + sy * d, 2, 2, since < 0.13 ? '#fff4c8' : '#c07a24'); }
      }
    }
    // the time: a bar under the keys that drains, violet, red in its last quarter, gold once the string is done
    const left = over ? (done ? 1 : 0) : clamp((b0.L - t) / S.T, 0, 1), bw = w + 4, bxx = x0 - 10;
    uiBox(bxx, y + 12, bw, 4, '#0a0607');
    uiBox(bxx + 1, y + 13, Math.round((bw - 2) * left), 2, done ? '#ffd27a' : left < 0.25 ? (Math.floor(t * 10) % 2 ? '#ff7a5a' : '#e8503a') : PFX.duelist[3]);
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
    const n = a.call.length, span = a.call[n - 1].t - a.call[0].t, W = Math.max(40, span * 56), x0 = top.x - W / 2;
    const xOf = i => Math.round(x0 + (span ? (a.call[i].t - a.call[0].t) / span : 0.5) * W);
    const answering = t >= a.answer0 - 0.5, word = t < a.answer0 - 0.5 ? 'LISTEN' : t < a.answer0 ? (t < a.answer0 - 0.25 ? 'READY' : '· ·') : 'ANSWER';
    uiText(word, Math.round(top.x), Math.round(top.y - 12), { color: answering ? '#ffd27a' : '#b9c0dc', edge: 'line', align: 'center', track: 1 });
    // (2026-12-10, a playtest: cues hard to see on some fields) the bells sit on a dark slab, and an unrung bell is
    // outlined light enough to read on a night sky
    { const X0 = xOf(0) - 9, X1 = xOf(n - 1) + 9, y = Math.round(top.y);
      UI.g.save(); UI.g.globalAlpha *= 0.82; uiBox(X0, y - 9, X1 - X0 + 1, 16, '#0a0607'); UI.g.restore();
      uiBox(X0 + 1, y - 9, X1 - X0 - 1, 1, '#2e2242'); }
    for (let i = 0; i < n; i++) {
      const x = xOf(i), y = Math.round(top.y), b = a.blows[i], rung = t >= a.call[i].t, lit = rung && t - a.call[i].t < 0.25 && !answering;
      let face = '#2a2232', edge = '#8a7e9a';
      if (!answering) { face = lit ? '#fff4c8' : rung ? T[2] : '#2a2232'; edge = rung ? T[3] : '#8a7e9a'; }
      else if (b.grade) { const ok = b.grade === 'clean' || b.grade === 'good'; face = b.grade === 'clean' ? '#ffd27a' : ok ? HY.cream : '#4a4652'; edge = ok ? T[3] : '#c02a30'; }
      else if (b.pressT !== null) { face = '#f4ecdc'; edge = T[3]; }
      // a little bell: a dome and a lip
      uiBox(x - 3, y - 5, 6, 1, edge); uiBox(x - 4, y - 4, 8, 5, edge); uiBox(x - 3, y - 4, 6, 4, face); uiBox(x - 5, y + 1, 10, 2, edge); uiBox(x - 1, y + 3, 2, 1, edge);
      if (answering && b.grade && b.grade !== 'clean' && b.grade !== 'good') for (let k = -4; k <= 4; k++) uiBox(x + k, y - 1 + Math.round(k / 2), 1, 1, '#c02a30');
    }
    // the count-in: two ticks on the beat before the answer
    for (const k of [0.5, 0.25]) if (t >= a.answer0 - k && t < a.answer0 - k + 0.1) uiBox(Math.round(top.x) - 1, Math.round(top.y + 8), 3, 3, '#ffd27a');
    if (t >= a.answer0 - 0.5 && t < a.answer0 - 0.5 + 0.02 && !a.tick1) a.tick1 = 1;
  },
  // Her Resonance mends the lowest of the party as her turn comes (the engine's 'heal' event with glow).
  // (v0.48.0) Item: the bottle leaves the thrower's hand as the throw ends, arcs over and bursts on the one it was for,
  // in its own colours (a rose Potion, a gold Focus Draught, a blue Clearwater, ember Rising Ash).
  item(V, e) {
    const it = e.item, I = POUCH[it.id], a = e.act.actor, u = it.unit, fly = a === u ? 0.2 : 0.32, t1 = e.t + fly;
    const dir = u.x >= a.x ? 1 : -1, T = I.tones;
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
    Fx.kind('motes', { x: u.x, y: u.y - 44, w: 8, n: 6, fall: true, tones: T, t0: e.t + 0.2, life: 0.6 });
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
  // An arrow in flight from (x0, y0) to (x1, y1) in e.fly seconds: a pale shaft with a bright head, a streak
  // of its speed behind it thinning to nothing (big: a second row, and a longer streak).
  pArrow(q, e, u, dt) {
    const k = clamp(dt / e.fly, 0, 1), T = e.T;
    if (k >= 1) return;
    const D = Math.hypot(e.x1 - e.x0, e.y1 - e.y0) || 1, cx = (e.x1 - e.x0) / D, cy = (e.y1 - e.y0) / D, s1 = D * k, L = Math.min(s1, e.big ? 60 : 34);
    for (let s = 0; s < L; s++) {
      const x = Math.round(e.x0 + cx * (s1 - s)), y = Math.round(e.y0 + cy * (s1 - s));
      if (s > 9 && hash2(s, e.seed, 5) < (s - 9) / (L - 8)) continue;          // (the streak breaks up toward its end)
      fxPx(q, x, y, s < 2 ? T[4] : s < 9 ? T[3] : T[2]);
      if (e.big && s < 20) fxPx(q, x - Math.round(cy), y + Math.round(cx) || y + 1, s < 6 ? T[3] : T[2]);
    }
    const hx = Math.round(e.x0 + cx * s1), hy = Math.round(e.y0 + cy * s1);
    fxPx(q, hx, hy, T[4]); fxPx(q, hx + Math.round(cx), hy + Math.round(cy), T[4]);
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
  // (v0.29.0; v0.29.1 to the user's effects sheet) A cut he left hanging in the air as he blinked through: a long
  // thin diamond, widest in the middle and needle-fine at both ends, a white core inside a coloured edge, drawn
  // across in a flash and flickering as it hangs; at e.pop (seconds after it was cut) it flares and shatters into
  // small diamond shards and flecks of gold, flung off either side.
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
    const k = clamp((pk - 0.05) / 0.32, 0, 1), n = 9;
    for (let i = 0; i < n; i++) {
      const s0 = -H + (i + 0.5) * e.len / n, side = hash2(i, 5, e.seed || 1) > 0.5 ? 1 : -1, push = easeOut(k) * (8 + hash2(i, 3, e.seed || 1) * 16) * side;
      const cx = Math.round(e.x + ca * s0 + nx * push), cy = Math.round(e.y + sa * s0 + ny * push), r = k < 0.4 ? 2 : k < 0.75 ? 1 : 0;
      if (k > 0.9 && i % 2) continue;
      for (let d = -r; d <= r; d++) { fxPx(q, cx + d, cy, T[4]); fxPx(q, cx, cy + d * 2, d ? T[3] : T[4]); }
      if (i % 3 === 0) fxPx(q, cx + Math.round(nx * 5 * side), cy + Math.round(ny * 5 * side), '#ffd27a');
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
  // (v0.29.1) a skate's trail: small ice spikes thrown up along the floor, a sparkle over them, dying back
  dFrost(q, e, u, dt) {
    const T = e.T, n = Math.round(Math.abs(e.x1 - e.x0) / 6), dir = Math.sign(e.x1 - e.x0) || 1;
    for (let i = 0; i < n; i++) {
      const born = i / n * 0.25; if (u < born) continue;
      const v = clamp((u - born) / (1 - born), 0, 1), h = Math.round((4 + hash2(i, 8, 5) * 8) * Math.sin(Math.PI * Math.min(1, v * 1.6)));
      const x = Math.round(e.x0 + dir * i * 6);
      for (let y = 0; y < h; y++) { fxPx(q, x + Math.round(y * 0.5 * dir), Math.round(e.y) - y, y > h - 2 ? T[4] : T[3]); if (y < h / 2) fxPx(q, x + Math.round(y * 0.5 * dir) - dir, Math.round(e.y) - y, T[2]); }
      if (i % 3 === 1 && v < 0.6) fxPx(q, x, Math.round(e.y) - h - 3, '#ffffff');
    }
    for (let x = Math.round(Math.min(e.x0, e.x1)); x <= Math.max(e.x0, e.x1); x++) if (u < 0.6 || Math.floor(x / 3) % 2) fxPx(q, x, Math.round(e.y), u < 0.4 ? T[4] : T[3]);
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
  // A thrust's needle: a solid wedge of light out past the point, widest where it went in, burning back from
  // its root as it goes.
  pNeedle(q, e, u, dt) {
    const T = e.T, g = easeOut(clamp(dt / 0.05, 0, 1)), L = Math.round(e.len * g), in0 = Math.round(L * clamp((u - 0.3) / 0.7, 0, 1));
    for (let s = in0; s < L; s++) {
      const x = Math.round(e.x + e.dir * s), w = Math.max(0, Math.round(e.w * (1 - s / L) * (1 - u * 0.6)));
      fxPx(q, x, Math.round(e.y), s > L * 0.7 ? T[3] : T[4]);
      for (let j = 1; j <= w; j++) { fxPx(q, x, Math.round(e.y) - j, j === w ? T[2] : T[3]); fxPx(q, x, Math.round(e.y) + j, j === w ? T[2] : T[3]); }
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
  // The bell's sound: arcs off both sides of the lantern, one after another, widening and thinning
  pChime(q, e, u, dt) {
    const T = e.T;
    for (let n = 0; n < e.n; n++) {
      const s = dt - n * 0.07; if (s < 0) continue;
      const k = s / (e.life - n * 0.07); if (k > 1) continue;
      const r = 5 + 12 * easeOut(k), X = Math.round(e.x), Y = Math.round(e.y);
      if (k > 0.6 && (n + Math.floor(dt * 30)) % 2) continue;
      for (let i = -4; i <= 4; i++) {
        const a = i * 0.16, dx = Math.round(Math.cos(a) * r), dy = Math.round(Math.sin(a) * r), c = k < 0.3 ? T[4] : k < 0.6 ? T[3] : T[2];
        fxPx(q, X + dx, Y + dy, c); fxPx(q, X - dx, Y + dy, c);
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
  // a column of light standing on (x, y): it opens from a line, holds, and narrows away; soft: a fainter one
  pBeam(q, e, u, dt) {
    const T = e.T, open = u < 0.2 ? easeOut(u / 0.2) : u > 0.6 ? 1 - (u - 0.6) / 0.4 : 1, w = Math.max(0, Math.round(e.w * open)), X = Math.round(e.x), Y = Math.round(e.y);
    mfxQuarter(q, (e.soft ? 0.5 : 0.75) * (u > 0.7 ? 1 - (u - 0.7) / 0.3 * 0.67 : 1));
    q.fillStyle = T[1]; q.fillRect(X - w - 1, Y - e.h, w * 2 + 3, e.h);
    q.fillStyle = T[2]; q.fillRect(X - w, Y - e.h, w * 2 + 1, e.h);
    if (w > 1) { q.fillStyle = T[3]; q.fillRect(X - Math.floor(w / 2), Y - e.h, Math.floor(w / 2) * 2 + 1, e.h); }
    if (w > 3) { q.fillStyle = T[4]; q.fillRect(X, Y - e.h, 1, e.h); }
    q.globalAlpha = 1;
    // where it stands: a bright foot spreading on the floor
    const f = Math.round((w + 3) * 2 * open); q.fillStyle = T[4]; q.fillRect(X - f, Y, f * 2 + 1, 1); q.fillStyle = T[3]; q.fillRect(X - f - 3, Y + 1, f * 2 + 7, 1);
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
