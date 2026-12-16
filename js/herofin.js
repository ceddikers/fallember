'use strict';
// (plan 57, docs/plan/57-hero-finishers.md) The hero's finishing hits. The user (2026-12-15): "after pressing the last
// button of an ability, there should always be at least one more hit that ends in like a slow mo/cool animation to really
// make it feel like "ah man i did that" when all the presses are clean ... i know it'll but damage but i think its needed".
// Every press of one of his attacks clean: the engine puts one more blow on the end (fightResolve, js/engine.js), with no
// key of its own. Each move's is a body of its own from the Gravecaller pose sets, struck in slow motion, with an effect
// of its own. The rules part (HERO_FIN, finGap) is read by the engine; the rest is the page's.

// For each move: the blow (def: keys from the moment it lands; wt, str, mag, as any blow), fx (its effect, below), and
// for a hit that leaves him past the enemy, his own way home (tail, end). The damage is about half the last press's.
const HERO_FIN = {
  // Three cuts. Oathbreaker: he turns his back on it, the blade low behind his hip, and unwinds into one huge rising
  // backhand that ends tall on his toes
  heroChain: { fx: 'pillar', def: { wt: 8, str: 0.9, wind: -0.3, sfx: 'windC',
    keys: [[-0.34, 'fnHcG', 0.16], [0, 'fnHcS', 0.05, 'in'], [0.16, 'fnHcF', 0.12, 'out']], slash: { a0: -165, a1: 95, r: 48, w: 12 } } },
  // Quick Slash. Severance: low, the blade level behind him, then gone through it; he stands still behind it with his
  // back to it, and the cut opens late
  quickSlash: { fx: 'sever', def: { wt: 6, str: 0.9, wind: -0.08, sfx: 'brBlink',
    keys: [[-0.3, 'fnQsG', 0.14], [0, 'fnQsS', 0.05, 'in'], [0.14, 'fnQsF', 0.12, 'out']] },
    tail: [[0.42, 'fnQsSt', 0.2], [0.66, 'fnQsTurn', 0.18], [1.06, 'home', 0.4]], end: 1.1 },
  // Rising Ember. Serpent's Lash: up out of the slam's crouch, reared back, then the whole arm thrown out flat from a long
  // low lunge, and it whips back across him
  risingEmber: { fx: 'lash', def: { wt: 9, str: 1.4, mag: 0.35, wind: -0.26, sfx: 'windC',
    keys: [[-0.32, 'fnReG', 0.16], [0, 'fnReS', 0.05, 'in'], [0.14, 'fnReF', 0.1, 'out'], [0.34, 'fnReE', 0.16]] } },          // (no slash: the arm's throw is too wide for the blade's own fire; the whip is its fire)
  // Heartfire. Gravebreaker: he pulls the blade out low, leaps with it over his head, and drives it into the floor
  heartfire: { fx: 'cross', def: { wt: 12, str: 2.2, mag: 0.8, wind: -0.3, sfx: 'windC',
    keys: [[-0.42, 'fnHfG', 0.12], [-0.2, 'fnHfA', 0.14, 'out'], [0, 'fnHfS', 0.05, 'in'], [0.16, 'fnHfF', 0.1, 'out']], slash: { a0: 115, a1: -85, r: 46, w: 12 } } },
  // Cinder Wheel. Crescent Reap: a full turn on the lead foot with the blade out at arm's length
  cinderWheel: { fx: 'wheel', def: { wt: 8, str: 0.8, mag: 0.3, wind: -0.28, sfx: 'windC',
    keys: [[-0.3, 'fnCwG', 0.16], [0, 'fnCwS', 0.06, 'in'], [0.14, 'fnCwF', 0.1, 'out'], [0.32, 'fnCwE', 0.16]], slash: { a0: -175, a1: 10, r: 52, w: 11 } } },
  // Searing Brand. Widow's Line: a fencer's guard, the point on it, then his longest lunge, and he rocks back
  searBrand: { fx: 'brand', def: { wt: 7, str: 0.8, mag: 0.3, wind: -0.1, sfx: 'windA',
    keys: [[-0.3, 'fnSbG', 0.16], [0, 'fnSbS', 0.05, 'in'], [0.14, 'fnSbF', 0.1, 'out'], [0.36, 'fnSbE', 0.18]] } },
  // Blazing Rush. Broken Leash: turned back round to it, low as a hound, he springs flat out through it a third time and
  // lands in a long slide past it
  blazingRush: { fx: 'star', def: { wt: 8, str: 0.85, mag: 0.3, wind: -0.08, sfx: 'brBlink',
    keys: [[-0.36, 'fnBrG', 0.18], [0, 'fnBrS', 0.05, 'in'], [0.16, 'fnBrF', 0.14, 'out']] },
    tail: [[0.44, 'fnBrSt', 0.2], [0.68, 'fnBrTurn', 0.18], [1.08, 'home', 0.4]], end: 1.12 },
  // Phoenix Spiral. Riposte: up out of the slam, wound across his body, one rising backhand right through it, and he
  // finishes tall, off the floor, the blade out behind him
  phoenixSpiral: { fx: 'wings', def: { wt: 10, str: 1.1, mag: 0.45, wind: -0.28, sfx: 'windC',
    keys: [[-0.32, 'fnPsG', 0.16], [0, 'fnPsS', 0.05, 'in'], [0.16, 'fnPsF', 0.12, 'out']], slash: { a0: -150, a1: 100, r: 50, w: 12 } } },
  // Sunbreaker (from where he stands). Umbral Rend: sunk low with the blade at his hip, one pull across that throws a
  // crescent of fire over the burning floor. Thrown THROW before it lands (the blow is when it gets there)
  sunbreaker: { fx: 'crescent', throw: 0.36, def: { wt: 10, str: 1.3, mag: 0.6, wind: -0.62, sfx: 'windC',
    keys: [[-0.66, 'fnSuG', 0.16], [-0.36, 'fnSuS', 0.05, 'in'], [-0.2, 'fnSuF', 0.12, 'out']] } },
  // Backdraft. Feral Pounce: still up in the blast, he springs down on it, the blade trailed, and rakes it across as he
  // lands in a slide
  backdraft: { fx: 'rake', def: { wt: 9, str: 1.0, mag: 0.35, wind: -0.2, sfx: 'windC',
    keys: [[-0.34, 'fnBdG', 0.14], [-0.14, 'fnBdA', 0.12, 'out'], [0, 'fnBdS', 0.05, 'in'], [0.16, 'fnBdF', 0.12, 'out']] } },
  // Wildfire Relay. Bloodwing: bent low with his arms spread like wings, the blade one of them, a spin round through it,
  // and every fire it lit leaps up at once
  wildfire: { fx: 'flare', def: { wt: 8, str: 0.9, mag: 0.3, wind: -0.26, sfx: 'windC',
    keys: [[-0.32, 'fnWrG', 0.16], [0, 'fnWrS', 0.06, 'in'], [0.16, 'fnWrF', 0.1, 'out'], [0.36, 'fnWrE', 0.16]] } },          // (no slash: the spin's blade fire closed into a ring over him)
};
for (const id in HERO_FIN) HERO_FIN[id].def.fin = id;
// How long after the last press the finishing hit lands: his follow-through out, then its own wind-up
function finGap(D, b) {
  const out = Math.max(0, ...b.def.keys.map(k => k[0])), lead = -Math.min(0, ...D.def.keys.map(k => k[0]));
  return Math.max(0.58, out + 0.12 + lead);
}

// ---------------------------------------------------------------- the page: poses, slow motion, effects, sounds
if (typeof document !== 'undefined') (function heroFin() {
  const { AP, pz, stn } = GC, PI = Math.PI, P = GCH.poses, H = HERO_POSES, more = gcMore;
  // (as js/plus/hero.js: the Gravecaller pose, and a stand-in for the old art)
  const add = (n, q, x, like) => {
    P[n] = gcFlat(q, Object.assign({ adv: 1, air: 0, bk: 0, dz: 0 }, x));
    H[n] = Object.assign({}, H[like] || H.settle, { adv: P[n].adv, air: P[n].air, bk: P[n].bk, dz: P[n].dz });
  };
  const airy = (q, l = 8, r = 5) => q.st ? more(q, { st: { L: { u: l }, R: { u: r } } }) : q;

  // (2026-12-16, the user: "fix the final slow mo hits ... so that the sword swings look natural cause a lot of them are
  // weirdly angled") The pose sets are Gravecaller's, made for a camera looking down on him; from this game's side-on
  // camera a blade turned toward the viewer reads as one stabbed into the floor, and at contact several pointed straight
  // out of the screen, so no blade was on the enemy. aim(q, w, p): the blade turned w round from the line to the enemy
  // (0 at them, + toward the viewer, - away, ±π behind him) and tipped up p. Each cut is now on the enemy at contact,
  // its tip above the floor in every held pose, and a cut round his body passes behind him (w < 0), never out at us.
  const aim = (q, w, p, o) => more(q, Object.assign({ bYaw: w - q.twist, bPitch: p }, o || {}));

  // Three cuts: Oathbreaker. Wound low behind him, up through the bottom and the enemy, and straight up over his shoulder
  add('fnHcG', aim(AP.OATHB.G, 0, -2.9), { coil: 1 }, 'gatherC');
  add('fnHcS', aim(AP.OATHB.S, 0, 0.5), {}, 'cutC');
  add('fnHcF', aim(AP.OATHB.F, 0, 1.75), {}, 'followC');
  // Quick Slash: Severance, through it to its far side (bk past 1), the back turned on it. Level behind him, round the far
  // side of him, level through it, and held low in front
  const qsF = aim(AP.SEVER.F, 0, -0.3);
  add('fnQsG', aim(AP.SEVER.G, -2.5, 0.02), { coil: 1 }, 'qsG');
  add('fnQsS', aim(AP.SEVER.S, -0.1, -0.08), { bk: 0.78 }, 'dash');
  add('fnQsF', qsF, { bk: 1.04 }, 'settle');
  add('fnQsSt', more(qsF, { crouch: 4, hR: { u: 50 } }), { bk: 1.02 }, 'settle');
  add('fnQsTurn', more(qsF, { spin: PI, crouch: 6 }), { bk: 0.98 }, 'settle');
  // Rising Ember: Serpent's Lash (it comes to rest trailed low behind him, not through the floor)
  add('fnReG', AP.LASH.G, { coil: 1 }, 'reLow');
  add('fnReS', AP.LASH.S, {}, 'reRise');
  add('fnReF', AP.LASH.F, {}, 'reUp');
  add('fnReE', aim(AP.LASH.E, -2.9, -0.3), {}, 'settle');
  // Heartfire: Gravebreaker. Drawn out low behind him, lifted behind him into the leap, and over the top into the floor
  // (the last two counted from behind him, w = π, so the blade goes over his head and not round his side)
  add('fnHfG', aim(AP.GRAVE.G, PI, -0.2), { coil: 1 }, 'hfDraw');
  add('fnHfA', airy(aim(AP.GRAVE.A, PI, 1.0), 12, 7), { air: 26, bk: 0.04, coil: 1 }, 'reApex');
  add('fnHfS', aim(AP.GRAVE.S, PI, PI + 1.2), { bk: 0.06 }, 'reSlam');
  add('fnHfF', aim(AP.GRAVE.F, PI, PI + 1.1), { bk: 0.06 }, 'reSlamF');
  // Cinder Wheel: Crescent Reap. One turn: from behind him round his far side, flat through it, on round past us
  add('fnCwG', aim(AP.REAP.G, -3.2, 0.12), { coil: 1 }, 'cwLow');
  add('fnCwS', aim(AP.REAP.S, -0.1, 0.05), {}, 'cwCut');
  add('fnCwF', aim(AP.REAP.F, 0.8, 0.45), {}, 'cwCutF');
  add('fnCwE', aim(AP.REAP.E, 2.6, 0.3), {}, 'settle');
  // Searing Brand: Widow's Line (the point lowered after it, not into the floor)
  add('fnSbG', AP.WLINE.G, { coil: 1 }, 'gatherB');
  add('fnSbS', AP.WLINE.S, {}, 'cutB');
  add('fnSbF', AP.WLINE.F, {}, 'followB');
  add('fnSbE', aim(AP.WLINE.E, 0, -0.15), {}, 'settle');
  // Blazing Rush: Broken Leash, from where the flick left him (bk -0.34, his back to it), turned round, through it. Trailed
  // behind him, round his far side, flat through it, and trailed again as he slides
  add('fnBrG', aim(AP.PROWL.G, -2.88, -0.1), { bk: -0.3, coil: 1 }, 'brCoil');
  add('fnBrS', aim(AP.PROWL.S, -0.2, -0.1), { bk: 0.62 }, 'brPassA');
  add('fnBrF', AP.PROWL.F, { bk: 0.9 }, 'brSkidA');
  add('fnBrSt', aim(AP.SEVER.F, -2.6, -0.3, { crouch: 5 }), { bk: 0.88 }, 'settle');
  add('fnBrTurn', aim(AP.SEVER.F, -2.6, -0.3, { spin: PI, crouch: 6 }), { bk: 0.84 }, 'settle');
  // Phoenix Spiral: Riposte, off the floor at its end. Low behind him, up through it, and on over his head behind him
  add('fnPsG', aim(AP.RIPOSTE.G, 0, -2.95), { bk: 0.08, coil: 1 }, 'reLow');
  add('fnPsS', airy(aim(AP.RIPOSTE.S, 0, 0.55), 4, 2), { bk: 0.08, air: 8 }, 'reRise');
  add('fnPsF', airy(aim(AP.RIPOSTE.F, 0, 2.6), 8, 4), { bk: 0.08, air: 14 }, 'reUp');
  // Sunbreaker: Umbral Rend, where he stands. From his hip behind him, round his far side, out flat at them (the crescent
  // leaves it there), and on a little toward us
  add('fnSuG', aim(AP.REND.G, -2.9, -0.12), { adv: 0, coil: 1 }, 'ready');
  add('fnSuS', aim(AP.REND.S, 0.05, 0.08), { adv: 0 }, 'ready');
  add('fnSuF', aim(AP.REND.F, 0.5, 0.55), { adv: 0 }, 'ready');
  // Backdraft: Feral Pounce, down out of the blast
  add('fnBdG', airy(AP.FERAL.G, 10, 6), { air: 16, coil: 1 }, 'reApex');
  add('fnBdA', airy(AP.FERAL.A, 8, 5), { air: 9, bk: 0.04 }, 'reApex');
  add('fnBdS', AP.FERAL.S, { bk: 0.1 }, 'reSlam');
  add('fnBdF', more(AP.FERAL.S, { crouch: (AP.FERAL.S.crouch || 0) + 2 }), { bk: 0.14 }, 'reSlamF');
  // Wildfire Relay: Bloodwing. The same turn as the Wheel, held high and flat
  add('fnWrG', aim(AP.BWING.G, -3.38, 0.25), { coil: 1 }, 'cwLow');
  add('fnWrS', aim(AP.BWING.S, 0, 0.3), {}, 'cwCut');
  add('fnWrF', aim(AP.BWING.F, 1.2, 0.2), {}, 'cwCutF');
  add('fnWrE', aim(AP.BWING.E, 2.8, 0.25), {}, 'settle');

  // ---- slow motion. As his last press lands with a finishing hit to come, the clock slows while he winds up, snaps
  // back for the cut, all but stops on contact, and eases out while he holds his finish (View.slowmo, as the counters)
  const SLOW_FIN = { rate: 0.3, inT: 0.06, prep: 0.3, hit: 0.42, stop: 0.08, stopT: 0.02, outT: 0.45, zoom: 1.75, punch: 2.0, dark: 0.34 };
  const hl0 = View.heroLands;
  View.heroLands = function (e) {
    const r = hl0.call(this, e), a = e.act;
    if (a.fin && a.fin.from === e.blow) { if (Settings.motion !== 'reduced') finSlow(this, a, e); if (a.fin.D.throw) finThrow(this, a); }
    if (e.blow.fin && a.fin) finLand(this, e);
    return r;
  };
  function finSlow(V, a, e) {
    const b = a.fin.blow, foes = V.F.living('enemy'), wide = a.move.all && foes.length > 1;
    // (from where he strikes; a hit he throws from where he stands is framed on the ones it hits, the throw flying in:
    // framed on him as well, the punch on contact zoomed in on the empty floor between them)
    const xs = wide ? foes.map(u => u.x) : [a.target.x], x0 = Math.min(a.move.ranged ? Infinity : V.strikeAt(a).x, ...xs), x1 = Math.max(...xs);
    const P = wide ? Object.assign({}, SLOW_FIN, { zoom: 1.3, punch: 1.45 }) : SLOW_FIN;
    const cx = wide ? (x0 + x1) / 2 : a.target.x - V.dirOf(a.actor) * (a.move.ranged ? 30 : 18);
    V.slowmo = { t0: Math.max(e.t + 0.05, b.L - P.hit), x: cx, y: a.target.y - 30, ex: a.target.x, hx: cx, P, hold: 0.06 };          // (hold needs hx: where it drifts to while it stays in)
    const lead = V.slowmo.t0 - e.t;
    Sfx.play('slowmo', lead); Sfx.play('cxSwellFire', lead + 0.02, Math.max(0.1, b.L - V.slowmo.t0 - 0.02));          // (2026-12-16: it was played with no length, which threw)
  }
  // a hit thrown from where he stands (Sunbreaker's crescent): it leaves the blade D.throw before the blow and gets to the
  // one it was aimed at as it lands, then goes on through the rest
  function finThrow(V, a) {
    const D = a.fin.D, L = a.fin.blow.L, dir = V.dirOf(a.actor), c = V.contactAt(a), x0 = a.actor.x + dir * 24, sd = (V.F.n || 1) * 7 + 3;
    const foes = V.F.living('enemy'), far = Math.max(...foes.map(q => q.x)) + 150, v = Math.max(60, (c.x - x0) / D.throw), t0 = L - D.throw;
    Fx.kind('finCrescent', { x0, x1: far, y: c.y, dir, t0, life: (far - x0) / v, seed: sd });
    foes.forEach((q, i) => Fx.kind('finFlare', { x: q.x, y: q.y, h: 46, hitBehind: q, t0: t0 + Math.max(0, q.x - x0) / v, life: 0.6, seed: sd + i }));
  }
  function finLand(V, e) {
    const a = e.act, D = a.fin.D, dir = V.dirOf(a.actor), c = V.contactAt(a), u = a.target, t = e.t + 0.01;
    // (no whole-screen flash from the move's own effects, js/skillfx.js: held by the slow motion's stop, it washed the
    // screen out; the blow that wins the fight keeps its own)
    if (!e.finale && typeof HeroFx !== 'undefined' && HeroFx.flashes) HeroFx.flashes = HeroFx.flashes.filter(f => f.t0 < e.t - 1e-6);
    Sfx.play('cxHitHero'); Sfx.play('ignite', 0.04); Sfx.play('cxTailHero', 0.5);
    const foes = V.F.units.filter(q => q.side === 'enemy' && (!q.down || q === u));
    const sd = (V.F.n || 1) * 7 + 3;
    switch (D.fx) {
      case 'pillar': Fx.kind('finPillar', { x: c.x, y: u.y, h: 82, hitBehind: u, t0: t, life: 0.95, seed: sd }); break;
      case 'sever': Fx.kind('finSever', { x0: c.x - 54, x1: c.x + 54, y: c.y, hitBehind: u, t0: t, life: 0.85, seed: sd }); break;
      case 'lash': { const sx = V.strikeAt(a).x;          // (from his leading hand, low in the lunge: on contact the pose is still leaving the wind-up)
        Fx.kind('finLash', { x0: sx + dir * 16, y0: a.actor.y - 15, x1: c.x + dir * 54, y1: c.y - 6, dir, hitBehind: u, t0: t - 0.02, life: 0.55, seed: sd }); break; }
      case 'cross':
        Fx.kind('finCross', { x: u.x, y: u.y, t0: t, life: 1.15, seed: sd });
        Fx.kind('finCrossFire', { x: u.x, y: u.y, hitBehind: u, t0: t, life: 0.9, seed: sd }); break;
      case 'wheel': {
        const far = Math.max(...foes.map(q => q.x)) + 30;
        Fx.kind('finWheel', { x0: c.x - 8, x1: far, y: u.y, t0: t, life: 0.7, seed: sd });
        Fx.kind('finScorch', { x0: c.x - 8, x1: far, y: u.y + 1, t0: t, life: 1.6, go: 0.7, seed: sd });
        foes.forEach((q, i) => { const at = t + 0.7 * clamp((q.x - c.x + 8) / (far - c.x + 8), 0, 1); Fx.kind('finFlare', { x: q.x, y: q.y, h: 26, hitBehind: q, t0: at, life: 0.55, seed: sd + i }); });
        break;
      }
      case 'brand':
        Fx.kind('finBrand', { x: u.x, y: u.y, t0: t, life: 1.5, seed: sd });
        Fx.kind('finPoint', { x: c.x, y: c.y, dir, hitBehind: u, t0: t, life: 0.5, seed: sd }); break;
      case 'star': Fx.kind('finStar', { x: c.x, y: c.y + 2, dir, hitBehind: u, t0: t, life: 0.8, seed: sd }); break;
      case 'wings': Fx.kind('finWings', { x: c.x, y: c.y + 4, dir, hitBehind: u, t0: t, life: 1.0, seed: sd }); break;
      case 'crescent': break;          // (thrown before it lands: finThrow)
      case 'rake': Fx.kind('finRake', { x: c.x, y: c.y, dir, t0: t - 0.02,          /* (in front: raked across him) */ life: 0.7, seed: sd }); break;
      case 'flare':
        foes.forEach((q, i) => Fx.kind('finFlare', { x: q.x, y: q.y, h: q === u ? 40 : 32, hitBehind: q, t0: t + 0.03 * i, life: 0.8, seed: sd + i }));
        Fx.kind('finWings', { x: c.x, y: c.y + 6, dir, hitBehind: u, t0: t, life: 0.7, seed: sd, small: true }); break;
    }
    V.lights.push({ x: c.x, y: c.y, r: 70, col: [255, 170, 100], a: 0.16, t0: t + 0.06, life: 0.45 });
  }

  // ---- the effects. Each is new; all are drawn behind whoever they land on (FX_FLOOR, or hitBehind)
  const RAMP = ['#ffffff', '#fff2c4', '#ffd070', '#ff9a34', '#e8581e', '#a8281a', '#4a0e12'];
  const px = (q, x, y, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
  // a tapered stroke of fire along pts ([x, y, w] each): a white core, gold and orange round it, a dark red rim.
  // fade 0..1 thins it out by a dither
  function stroke(q, pts, fade, seed) {
    const lay = [[1.35, 6], [1.0, 4], [0.62, 2], [0.3, 0]];
    for (const [k, ci] of lay) {
      for (let i = 0; i < pts.length - 1; i++) {
        const [xa, ya, wa] = pts[i], [xb, yb, wb] = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(xb - xa, yb - ya)));
        for (let s = 0; s < n; s++) {
          const f = s / n, x = lerp(xa, xb, f), y = lerp(ya, yb, f), r = lerp(wa, wb, f) * k;
          if (r < 0.35) continue;
          const R = Math.ceil(r);
          for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
            if (dx * dx + dy * dy > r * r + 0.3) continue;
            const hx = Math.round(x + dx), hy = Math.round(y + dy);
            if (fade > 0 && bayer(hx, hy) < fade) continue;
            if (ci === 6 && hash2(hx, hy, seed) < 0.35) continue;
            px(q, hx, hy, RAMP[ci]);
          }
        }
      }
    }
  }
  // embers: n sparks thrown from (x, y), rising (up > 0) or falling, each its own life
  function embers(q, e, dt, n, x, y, spd, up, sd) {
    for (let i = 0; i < n; i++) {
      const L = 0.35 + 0.5 * hash2(i, sd, 1), k = dt / L; if (k >= 1) continue;
      const an = (hash2(i, sd, 2) - 0.5) * 2.4 - PI / 2, v = spd * (0.5 + hash2(i, sd, 3));
      const ex = x + Math.cos(an) * v * dt * (up > 0 ? 0.6 : 1), ey = y + Math.sin(an) * v * dt * (up > 0 ? 1 : 0.4) + (up > 0 ? -up * dt * dt * 20 : 60 * dt * dt);
      px(q, ex, ey, RAMP[k < 0.3 ? 1 : k < 0.6 ? 2 : k < 0.85 ? 3 : 5]);
    }
  }
  // fire standing up out of a source: skBlaze (the game's one coherent fire body, js/skillfx.js)
  const blaze = (q, x0, y0, W, H, src, len, t, seed, wind = 0) => skBlaze(q, x0, y0, W, H, src, { len, t, seed, wind, wisp: 0.8 });
  FX_FLOOR.add('finCross'); FX_FLOOR.add('finWheel'); FX_FLOOR.add('finScorch'); FX_FLOOR.add('finBrand');          // (the crescent is drawn in front: it cuts through them, not behind them)

  Object.assign(FX_KINDS, {
    // Oathbreaker: the rising cut leaves a column of fire standing where it went up, burning down from the top
    finPillar(q, e, u, dt, t) {
      const h = e.h * easeOut(Math.min(1, dt / 0.12)), cool = smooth((u - 0.35) / 0.65), top = e.y - h * (1 - 0.6 * cool);
      blaze(q, e.x - 18, e.y - e.h - 30, 36, e.h + 32, (x, y) => (y > top && y <= e.y && Math.abs(x - e.x) <= 4 - 2 * (y - top) / h) ? 0.95 * (1 - cool) : 0, 22 * (1 - 0.5 * cool), t, e.seed);
      if (dt < 0.1) stroke(q, [[e.x, e.y, 1], [e.x, e.y - e.h * 0.9, 2.4], [e.x, e.y - e.h, 0.5]], dt / 0.1, e.seed);
      embers(q, e, dt, 18, e.x, e.y - e.h * 0.6, 90, 1, e.seed);
    },
    // Severance: one thin white line straight across it; a beat later it splits open into a seam of fire that spills
    finSever(q, e, u, dt) {
      const grow = easeOut(Math.min(1, dt / 0.05)), xa = lerp((e.x0 + e.x1) / 2, e.x0, grow), xb = lerp((e.x0 + e.x1) / 2, e.x1, grow);
      const op = dt < 0.24 ? 0 : easeOut((dt - 0.24) / 0.12), fade = smooth((u - 0.6) / 0.4);
      for (let x = Math.round(xa); x <= xb; x++) {
        const k = Math.abs(x - (e.x0 + e.x1) / 2) / ((e.x1 - e.x0) / 2), d = op * 3.2 * (1 - k * k);
        if (fade > 0 && bayer(x, e.y) < fade) continue;
        if (op <= 0) { px(q, x, e.y, '#ffffff'); if (k < 0.8 && bayer(x, 1) > 0.5) { px(q, x, e.y - 1, RAMP[1]); px(q, x, e.y + 1, RAMP[2]); } continue; }
        for (let y = -Math.ceil(d) - 1; y <= Math.ceil(d) + 1; y++) {
          const a = Math.abs(y), c = a > d + 0.5 ? (hash2(x, y, e.seed) < 0.5 ? null : RAMP[6]) : a > d - 0.6 ? RAMP[1] : a > d * 0.5 ? RAMP[3] : hash2(x >> 1, Math.floor(dt * 14), e.seed) < 0.4 ? RAMP[2] : RAMP[4];
          if (c) px(q, x, e.y + y, c);
        }
      }
      if (op > 0) for (let i = 0; i < 16; i++) {
        const sx = lerp(e.x0 + 10, e.x1 - 10, hash2(i, e.seed, 4)), st = 0.24 + 0.2 * hash2(i, e.seed, 5), k = dt - st; if (k < 0 || k > 0.45) continue;
        px(q, sx + (hash2(i, e.seed, 6) - 0.5) * 20 * k, e.y + 3 + 140 * k * k, RAMP[k < 0.15 ? 1 : k < 0.3 ? 3 : 5]);
      }
    },
    // Serpent's Lash: a whip of fire that snakes out flat past it and cracks at its tip
    finLash(q, e, u, dt) {
      const reach = easeOut(Math.min(1, dt / 0.14)), fade = smooth((u - 0.45) / 0.55), pts = [];
      for (let i = 0; i <= 24; i++) {
        const s = i / 24 * reach, w = Math.sin(s * PI * 2.6 - dt * 22) * 6 * s * (1 - u);
        pts.push([lerp(e.x0, e.x1, s), lerp(e.y0, e.y1, s) + w, 2.6 * (1 - s) + 0.6]);
      }
      stroke(q, pts, fade, e.seed);
      const tip = pts[pts.length - 1];
      if (dt > 0.12 && dt < 0.26) { const k = (dt - 0.12) / 0.14, L = 3 + 9 * easeOut(k); for (let r = 1; r <= L; r++) for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, -0.7]]) if (r < L * (1 - k * 0.5)) px(q, tip[0] + ax * r, tip[1] + ay * r, RAMP[r < 3 ? 0 : r < 6 ? 2 : 4]); }
      embers(q, e, dt - 0.12, 12, tip[0], tip[1], 120, 0, e.seed);
    },
    // Gravebreaker, on the floor: a cross split open where the blade went in, glowing, cooling from its ends
    finCross(q, e, u, dt) {
      const open = easeOut(Math.min(1, dt / 0.1)), cool = smooth((u - 0.3) / 0.7);
      const arm = (ax, ay, L) => { for (let s = -L * open; s <= L * open; s += 0.5) { const k = Math.abs(s) / L, x = e.x + ax * s, y = e.y + ay * s; if (k > 1 - cool * 0.9) continue; if (bayer(Math.round(x), Math.round(y)) < cool * 0.7) continue; px(q, x, y, k < 0.3 ? RAMP[1] : k < 0.65 ? RAMP[3] : RAMP[5]); if (k < 0.7) { px(q, x, y - 1, RAMP[6]); if (k < 0.4) px(q, x, y + 1, RAMP[4]); } } };
      arm(1, 0.16, 30); arm(0.8, -0.3, 22);
    },
    finCrossFire(q, e, u, dt, t) {
      const k = 1 - smooth((u - 0.2) / 0.8), L = 34 * k;
      blaze(q, e.x - 34, e.y - 60, 68, 64, (x, y) => {
        const a = Math.abs(y - e.y - 0.16 * (x - e.x)) < 1.5 && Math.abs(x - e.x) < 28, b = Math.abs(y - e.y + 0.3 * (x - e.x) / 0.8) < 1.5 && Math.abs(x - e.x) < 18;
        return (a || b) && y <= e.y + 1 ? 0.9 * k : 0;
      }, Math.max(2, L), t, e.seed);
    },
    // Crescent Reap: a burning wheel that rolls out along the floor through every one of them
    finWheel(q, e, u, dt, t) {
      const k = smooth(u), cx = lerp(e.x0, e.x1, k), cy = e.y - 15, R = 14, rot = dt * 16, fade = smooth((u - 0.8) / 0.2);
      for (let a = 0; a < TAU; a += 0.045) {
        const x = cx + Math.cos(a) * R * 0.55, y = cy + Math.sin(a) * R, hot = Math.sin(a * 3 - rot) > 0.2;
        if (fade && bayer(Math.round(x), Math.round(y)) < fade) continue;
        px(q, x, y, hot ? RAMP[1] : RAMP[3]); px(q, x - 1, y, RAMP[5]);
      }
      for (let s = 0; s < 4; s++) { const a = rot + s * PI / 2; for (let r = 2; r < R; r++) { const x = cx + Math.cos(a) * r * 0.55, y = cy + Math.sin(a) * r; if (!(fade && bayer(Math.round(x), Math.round(y)) < fade)) px(q, x, y, r < 5 ? RAMP[0] : RAMP[2]); } }
      blaze(q, cx - 16, cy - 36, 32, 52, (x, y) => (Math.abs(Math.hypot((x - cx) / 0.55, y - cy) - R) < 2 && y < cy) ? 0.85 * (1 - fade) : 0, 12, t, e.seed, -0.3);
    },
    // and the floor it went over, scorched and glowing, going dark from the near end
    finScorch(q, e, u, dt) {
      const head = lerp(e.x0, e.x1, smooth(Math.min(1, dt / e.go)));
      for (let x = Math.round(e.x0); x < head; x++) {
        const age = (dt - e.go * (x - e.x0) / (e.x1 - e.x0)) / (e.life - e.go * 0.5); if (age > 1) continue;
        for (let y = -2; y <= 2; y++) { if (Math.abs(y) === 2 && hash2(x, y, e.seed) < 0.6) continue; if (bayer(x, e.y + y) < age) continue; px(q, x, e.y + y, age < 0.15 ? RAMP[2] : age < 0.4 ? RAMP[4] : Math.abs(y) < 2 ? RAMP[5] : RAMP[6]); }
      }
    },
    // Widow's Line: a brand burned into the floor under it, a diamond with a cross through it, that fades from its rim
    finBrand(q, e, u, dt, t) {
      const k = easeOut(Math.min(1, dt / 0.16)), cool = smooth((u - 0.25) / 0.75), rx = 22 * k, ry = 6 * k;
      // (burned in: low flames lick up out of it at first, so it reads as fire on the floor and not as a drawn outline)
      const lick = (1 - smooth(u / 0.55)) * k;
      if (lick > 0.02) blaze(q, e.x - 24, e.y - 26, 48, 34, (x, y) => (Math.abs(x - e.x) / (rx + 1) + Math.abs(y - e.y) / (ry + 1) <= 1 ? 0.85 * lick : 0), 6 + 10 * lick, t, e.seed);
      const edge = (x0, y0, x1, y1, c) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2); for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), y = lerp(y0, y1, i / n); if (bayer(Math.round(x), Math.round(y)) < cool) continue; px(q, x, y, c); px(q, x + 1, y, c); } };          // (two pixels wide)
      const hot = cool < 0.3 ? RAMP[1] : cool < 0.6 ? RAMP[3] : RAMP[5];
      edge(e.x - rx, e.y, e.x, e.y - ry, hot); edge(e.x, e.y - ry, e.x + rx, e.y, hot); edge(e.x + rx, e.y, e.x, e.y + ry, hot); edge(e.x, e.y + ry, e.x - rx, e.y, hot);
      edge(e.x - rx * 0.55, e.y, e.x + rx * 0.55, e.y, RAMP[cool < 0.4 ? 0 : 4]); edge(e.x, e.y - ry * 0.6, e.x, e.y + ry * 0.6, RAMP[cool < 0.4 ? 0 : 4]);
      edge(e.x - rx - 2, e.y + 1, e.x, e.y + ry + 1, RAMP[6]); edge(e.x, e.y + ry + 1, e.x + rx + 2, e.y + 1, RAMP[6]);
    },
    // and where the point went in: a spike of heat out its far side
    finPoint(q, e, u, dt) {
      const L = 10 + 34 * easeOut(Math.min(1, dt / 0.08)), fade = smooth((u - 0.3) / 0.7);
      stroke(q, [[e.x - e.dir * 6, e.y, 3], [e.x + e.dir * L * 0.5, e.y, 2.6], [e.x + e.dir * L, e.y, 0.4]], fade, e.seed);
      embers(q, e, dt, 10, e.x + e.dir * L * 0.7, e.y, 80, 0, e.seed);
    },
    // Broken Leash: a third line, flat across the X; then all of it bursts at once into a star
    finStar(q, e, u, dt) {
      const L = 62 * easeOut(Math.min(1, dt / 0.06)), fade = smooth((u - 0.55) / 0.45);
      if (dt < 0.3) stroke(q, [[e.x - e.dir * L, e.y, 0.5], [e.x, e.y, 2.4], [e.x + e.dir * L, e.y, 0.5]], dt / 0.3 * 0.5, e.seed);
      if (dt >= 0.22) {
        const k = easeOut(Math.min(1, (dt - 0.22) / 0.14));
        for (let i = 0; i < 6; i++) {
          const a = i * PI / 3 + PI / 6 * (i & 1 ? 0.2 : 0), R = (i & 1 ? 26 : 40) * k;
          stroke(q, [[e.x, e.y, 3.2 * (1 - fade)], [e.x + Math.cos(a) * R, e.y + Math.sin(a) * R * 0.85, 0.4]], fade, e.seed + i);
        }
        embers(q, e, dt - 0.22, 22, e.x, e.y, 130, 0, e.seed);
      }
    },
    // Riposte: two wings of fire opening up and out from the cut, feather by feather, and lifting as they go
    finWings(q, e, u, dt) {
      const open = easeOut(Math.min(1, dt / 0.22)), fade = smooth((u - 0.45) / 0.55), s = e.small ? 0.65 : 1, lift = -14 * smooth(u) * s;
      for (const side of [-1, 1]) for (let i = 0; i < 5; i++) {
        // (the wing on his side is shorter and held higher: full size, it was drawn over him)
        const near = side === -(e.dir || 1), a = (-PI / 2) + side * (near ? 0.25 + 0.2 * i : 0.35 + 0.28 * i) * open, L = (34 + 10 * i) * s * open * (near ? 0.62 : 1), bend = side * 0.25;
        const p = []; for (let j = 0; j <= 6; j++) { const f = j / 6, aa = a + bend * f; p.push([e.x + Math.cos(aa) * L * f, e.y + lift + Math.sin(aa) * L * f, 2.2 * (1 - f) + 0.4]); }
        stroke(q, p, Math.max(fade, i * 0.06), e.seed + i * 7 + side);
      }
      embers(q, e, dt, 16, e.x, e.y + lift, 70, 1, e.seed);
    },
    // Umbral Rend: a crescent of fire thrown flat across the floor and through every one of them
    finCrescent(q, e, u, dt) {
      const cx = lerp(e.x0, e.x1, u), fade = smooth((u - 0.62) / 0.38), R = 26;          // (fading out once it is through them)
      const p = []; for (let j = 0; j <= 16; j++) { const a = (-1.1 + 2.2 * j / 16), w = Math.sin(PI * j / 16); p.push([cx + e.dir * Math.cos(a) * R * 0.5, e.y + Math.sin(a) * R, 0.5 + 3.4 * w]); }
      stroke(q, p, fade, e.seed);
      for (let i = 0; i < 14; i++) { const b = hash2(i, e.seed, 1), x = cx - e.dir * (6 + 40 * b), y = e.y + (hash2(i, e.seed, 2) - 0.5) * R * 1.6; if (x * e.dir > e.x0 * e.dir) px(q, x, y, RAMP[b < 0.3 ? 2 : b < 0.7 ? 4 : 6]); }
    },
    // Feral Pounce: three claw marks of fire raked down across it one after another, dripping
    finRake(q, e, u, dt) {
      const fade = smooth((u - 0.5) / 0.5);
      for (let i = 0; i < 3; i++) {
        const k = dt - i * 0.05; if (k <= 0) continue;
        const L = 34 * easeOut(Math.min(1, k / 0.07)), ox = (i - 1) * 7, x0 = e.x + ox - e.dir * 12, y0 = e.y - 18 + i * 2;
        stroke(q, [[x0, y0, 0.4], [x0 + e.dir * L * 0.45, y0 + L * 0.5, 2.4], [x0 + e.dir * L * 0.7, y0 + L * 0.85, 0.4]], fade, e.seed + i);
        embers(q, e, k - 0.06, 5, x0 + e.dir * L * 0.5, y0 + L * 0.6, 40, 0, e.seed + i * 3);
      }
    },
    // the fire on one of them leaping up at once
    finFlare(q, e, u, dt, t) {
      const k = easeOut(Math.min(1, dt / 0.08)) * (1 - smooth((u - 0.3) / 0.7));
      blaze(q, e.x - 22, e.y - e.h - 30, 44, e.h + 32, (x, y) => (y > e.y - e.h * 0.55 && y <= e.y && Math.abs(x - e.x) < 13 - 9 * (e.y - y) / e.h) ? 0.95 * k : 0, Math.max(2, e.h * k), t, e.seed);
    },
  });
})();
