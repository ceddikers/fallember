'use strict';
// The mage's effects (v0.13.0). Pixel art like every other effect (sprite-library/vfx): whole pixels,
// short hand-picked ramps, see-through in quarters, hashed noise only, so drawing can never change a
// fight. Nothing just appears: a lance of ice grows on her crystal before it flies, frost pushes up out
// of the floor from where it struck, the storm's net is built a node a key, and the mend's light is drawn
// up into the crystal before it falls on the one it heals.
//
// The runes (docs/plan/04 section 4, the rolling reveal): only the next key of a spell is shown, a
// moment before its beat, as a key over her head with a frame closing on it as the beat comes. Cast
// blind, the frame comes with no letter in it. Every key she presses throws its rune into the air at the
// crystal, bright when clean, dim when good, grey and broken when missed or wrong.

const MFX = {
  frost: ['#08222c', '#14606e', '#3cb8c0', '#a8f4ee', '#ffffff'],
  storm: ['#140a30', '#4a2c9a', '#9a7cf4', '#e4dcff', '#ffffff'],
  light: ['#3a2008', '#a8701c', '#f4c860', '#fff0b8', '#ffffff'],
  // (v0.14.1: she is an elemental mage; water, earth and wind join frost and storm)
  water: ['#06183a', '#1a4aa0', '#3a8ae8', '#a8d8ff', '#ffffff'],
  earth: ['#24160a', '#5e3c1c', '#a0703a', '#e0bc84', '#fff2d8'],
  wind: ['#0a2a1c', '#2a7a4a', '#6ad890', '#d0ffe0', '#ffffff'],
  wisp: ['#0a2a30', '#1a8a8c', '#6ae8dc', '#d8fff8', '#ffffff'],
  ash: ['#1a1620', '#3a3644', '#6a6676', '#a8a4b0', '#d8d4dc'],
};
const mfxTones = el => MFX[el] || MFX.wisp;
// each element's light (V.lights), and the order Confluence looses them in
const MFX_LIT = { frost: [150, 240, 240], storm: [180, 150, 255], water: [120, 180, 255], earth: [230, 180, 110], wind: [150, 240, 180], light: [255, 220, 150], wisp: [120, 235, 225] };
const MFX_ELS = ['frost', 'storm', 'water', 'earth', 'wind'];

// The runes: one small sign for each key, drawn in pixels (7 x 7).
const RUNE_ART = {
  q: ['..###..', '.#...#.', '#..#..#', '#.###.#', '#..#..#', '.#...#.', '..###..'],
  w: ['#.....#', '#..#..#', '.#.#.#.', '.#.#.#.', '..#.#..', '..#.#..', '...#...'],
  e: ['#######', '...#...', '..#.#..', '.#...#.', '..#.#..', '...#...', '#######'],
  r: ['...#...', '..###..', '.#.#.#.', '#..#..#', '...#...', '..#.#..', '.#...#.'],
  a: ['...#...', '..#.#..', '.#...#.', '#######', '.#...#.', '..#.#..', '...#...'],
  s: ['.#####.', '#.....#', '.##....', '...#...', '....##.', '#.....#', '.#####.'],
  d: ['#.....#', '.#...#.', '..#.#..', '...#...', '..#.#..', '.#...#.', '#.....#'],
  f: ['#..#..#', '.#.#.#.', '..###..', '#######', '..###..', '.#.#.#.', '#..#..#'],
};

// (v0.14.4) How well her charge went, 0 to 1: every key clean 1, every key good 0.8, every key missed 0
// (t: only the keys pressed by then, for what grows during the charge). Each spell's release is sized by
// it, and below MFX_FIZZLE it fizzles: the user, "if theres a miss it just doesnt go off full power so
// the full animation wouldnt play".
const MFX_FIZZLE = 0.3;
function mfxPower(a, t) {
  const P = a.blows.filter(q => q.input !== 'auto' && (t === undefined || (q.grade && q.L <= t)));
  if (!P.length) return 1;
  return P.reduce((n, q) => n + (q.grade === 'clean' ? 1 : q.grade === 'good' ? 0.8 : 0), 0) / P.length;
}

// (v0.14.8) Frost Lance's lance while she charges it is built a piece a key, at its full size: the
// first key the shaft, the second the barbs along it, the last the head. A missed key's piece is never
// built (the user: "each button press gives you a chunk of it being built, like the base spear, the point
// stuff on the handle and then the last charge is the head of the spear, if any are missed, that section
// doesnt get built"). Each piece grows out from where it starts over a fifth of a second. Held over the
// book, pointed at the enemy. B: how built each piece is, 0 to 1; g: their average.
// (v0.15.2) Every spell of hers is built like this now, a piece a key: how built each key's piece is at
// time t, 0 to 1 (a clean or good press builds it over a fifth of a second from its beat; a missed or
// wrong one never does), and their average (mfxShare: how much of the spell was made).
function mfxBuilt(a, t) {
  return a.blows.filter(q => q.input !== 'auto').map(q => (q.grade === 'clean' || q.grade === 'good') && q.L <= t ? easeOut(clamp((t - q.L) / 0.2, 0, 1)) : 0);
}
function mfxShare(a, t) { const B = mfxBuilt(a, t); return B.length ? B.reduce((n, x) => n + x, 0) / B.length : 1; }

const MFX_LANCE_FLY = 0.26, MFX_LANCE_L = 88, MFX_LANCE_H = 16;
function mfxLanceHeld(V, a, t) {
  const K = mfxBuilt(a, t), mid = K.slice(1, -1);
  const B = [K[0] || 0, mid.length ? mid.reduce((n, x) => n + x, 0) / mid.length : 0, K.length > 1 ? K[K.length - 1] : 0];
  const at = mageCrystalAt(V, a, t), c = V.contactAt(a), tx = at.x + 4, ty = at.y - 8 + Math.round(Math.sin(t * 5) * 1.2);
  const dx = c.x + 14 - tx, dy = c.y - ty, d = Math.hypot(dx, dy) || 1, L = MFX_LANCE_L;
  return { B, g: (B[0] + B[1] + B[2]) / 3, L, H: MFX_LANCE_H, tx, ty, hx: tx + dx / d * L, hy: ty + dy / d * L, cx: dx / d, cy: dy / d };
}

// where a hero's crystal is at fight time t during an action (from the move's own pose keys)
function mageCrystalAt(V, a, t) {
  const v = V.of(a.actor), A = v.art, p = poseAt(actionKeys(a), A.poses, A.rest, t), c = A.crystal(p);
  return { x: a.actor.x + c.x, y: a.actor.y + c.y };
}

// (v0.17.0) Her Echoes (engine.js): what each spell's Echo does, for the menu, and their lights round her
// crystal. An Echo a spell has taken stays up, drawn in close and bright, until that spell has gone off
// (as the hero's Heat stays on his blade through the move: the user, "go away AFTER the character attacks").
// (v0.57.10) each finishes the sentence "With a <element> Echo, ..."
const ECHO_TWIST = { frostLance: "the enemy's next turn also comes later", stormLattice: 'it also hits every other enemy for half damage',
  mend: 'they also get a small stone ward', stoneWard: 'the stones turn to ice and hit back when they break', tailwind: 'they also get 1 Focus',
  spiralWeave: 'each Echo doubles the damage of its own element' };
function echoesShown(V, u) {
  const a = V.F.act;
  let used = [];
  if (a && a.actor === u && (a.echo || a.echoes)) { const fin = a.blows[a.blows.length - 1]; if (fin && fin.at === null) used = a.echoes || [a.echo]; }
  return { have: u.echoes, used };
}
const MageFx = {
  caster: u => !!(ART[KITS[u.kind].art] || {}).caster,

  // Each frame while she acts (View.update): what is timed from the move.
  // (v0.14.3, after the user's reference sheet, docs/reference/magic/spell-sheet-1.webp: every spell in
  // three stages, a charge, a release and an impact, each big enough to read across the stage.)
  act(V, a, t, due, dir) {
    if (!this.caster(a.actor)) return;
    const m = a.move, v = V.of(a.actor), tgt = a.target;
    // her book shines while she casts
    if (due('m-shine', a.t0 + 0.1)) V.lights.push({ follow: v, crystal: true, r: 26, col: MFX_LIT[m.el] || MFX_LIT.wisp, a: 0.22, t0: a.t0 + 0.1, life: (a.blows.length ? a.blows[a.blows.length - 1].def.at : 0.5) + 0.2 });
    if (m.ult && due('m-weave', a.t0)) this.weave = { a, rings: [] };
    a.blows.forEach((b, i) => {
      const d = b.def;
      // Wisp Bolts: each wisp leaves as a comet a moment before it lands
      if (d.bolt && due('m-bolt' + i, b.L - 0.12)) {
        const T = b.L - 0.12, from = this.moteAt(V, a, T, d.from), c = V.contactAt(a), src = a.blows[d.from], ok = !!src && (src.grade === 'clean' || src.grade === 'good');
        Fx.kind('wispComet', { x0: from.x, y0: from.y, x1: c.x, y1: c.y, t0: T, fly: 0.12, life: 0.12, big: ok && d.bolt === 2, ok, seed: i * 13 + 5 });
      }
      // Frost Lance: frost swirls round the book through the whole charge; then the spear crosses the stage
      // (v0.14.6: the lance grows a step with each key and is held at its full size before she throws it,
      // and the throw takes a quarter of a second; the user, "the throw is a bit fast, and it grows from
      // nothing to that size too quick, make it grow in each step/press in a more balanced way")
      if (d.lance) {
        const T0 = a.t0 + 0.4, T1 = b.L - MFX_LANCE_FLY;
        if (due('m-swirl' + i, T0)) Fx.kind('iceSwirl', { act: a, V, t0: T0, life: T1 - T0, seed: 7 });
        if (due('m-lance' + i, T1)) {
          // (nothing built: every key missed, and she throws only a little sliver of ice)
          const H = mfxLanceHeld(V, a, T1), c = V.contactAt(a), none = H.g <= 0;
          Fx.kind('iceSpear', { x0: none ? H.tx + 16 : H.hx, y0: none ? H.ty : H.hy, x1: c.x + 14, y1: c.y, t0: T1, fly: MFX_LANCE_FLY, life: MFX_LANCE_FLY + 0.02, seed: 3,
            L: none ? 16 : H.L, H: none ? 5 : H.H, B: none ? [1, 0, 1] : H.B });
          V.lights.push({ x: H.hx, y: H.hy, r: 20 + 20 * H.g, col: MFX_LIT.frost, a: 0.3 * H.g, t0: T1, life: 0.16 });
          Sfx.play('lance', T1 - t);
        }
      }
      // Tidemend, Stone Ward, Tailwind: their element drawn onto the book through the whole charge
      if (d.mend || d.shell || d.flick) {
        const T0 = a.t0 + 0.5;
        if (due('m-gather' + i, T0)) Fx.kind('lightGather', { act: a, V, t0: T0, life: b.L - T0, seed: 3, tones: d.mend ? MFX.water : d.flick ? MFX.wind : MFX.earth });
      }
      // (v0.15.2) Tidemend, Stone Ward, Tailwind are built a piece a key where they will land (drawFx,
      // this.build): Tidemend a pool round their feet, then a rain cloud over them; Stone Ward stones out
      // of the floor round each of the party, then the tablets, then the gold ring; Tailwind a ring of
      // wind round their feet, then a curl of wind and leaves winding up them.
      if ((d.mend || d.shell || d.flick) && due('m-build' + i, a.t0)) this.build = { a, kind: d.mend ? 'tide' : d.shell ? 'ward' : 'wind', tgt, end: b.L };
      // Tailwind: a curl flicked at them off her fingers (if anything was built to send)
      if (d.flick && mfxShare(a, b.L - 0.12) > 0 && due('m-flick' + i, b.L - 0.12)) {
        const T = b.L - 0.12, from = this.palmAt(V, a, T), tv = V.of(tgt);
        Fx.kind('flick', { x0: from.x, y0: from.y, x1: tgt.x, y1: tgt.y - (tv.art.hitY || 22), t0: T, fly: 0.1, life: 0.12, seed: 3 });
        Sfx.play('quick', T - t);
      }
      // Storm Lattice: the net over the enemy, a node a key; it pulls in on itself just before it drops
      if (d.storm && due('m-net', a.t0 + 0.4)) { const hy = V.artOf(tgt).hitY || 25; this.net = { a, t0: a.t0 + 0.4, x: tgt.x, y: tgt.y - hy - 6, R: Math.max(42, hy + 18) }; }
      if (d.storm && due('m-drop', b.L - 0.08) && this.net && this.net.a === a) this.net.drop = b.L - 0.08;
      // Spiral Weave: the strands leave the book one by one, each a moment before it strikes
      if (d.ult === 'star' && this.weave && this.weave.a === a && due('m-strand' + i, b.L - 0.1)) {
        if (this.weave.beam === undefined) { this.weave.beam = b.L - 0.1; Sfx.play('wispBig', b.L - 0.1 - t); }
      }
    });
  },
  palmAt(V, a, t) {
    const v = V.of(a.actor), A = v.art, p = poseAt(actionKeys(a), A.poses, A.rest, t), h = A.palmAt(p);
    return { x: a.actor.x + h.x, y: a.actor.y + h.y - 1 };
  },

  // A blow of hers has landed (View.on): a press of the charge, or what the charge set off.
  // Her Echoes: small lights circling her crystal, each in its element's colours, the far ones dim. One a
  // spell has taken circles close in and bright until the spell goes off, then bursts. A new one flares in.
  echoSeen: {},
  drawEchoes(q, t, V) {
    for (const u of V.F.units) {
      if (!u.echoMax) continue;
      const v = V.of(u);
      if (!v || u.down) continue;
      const { have, used } = echoesShown(V, u), c = V.bladeAt(v), s = this.echoSeen[u.id] || (this.echoSeen[u.id] = { n: have.length, used: [] });
      if (s.used.length && !used.length) for (const el of s.used) { const C = MFX[el]; Fx.kind('flare', { x: c.x, y: c.y, r: 14, ang: 90, life: 0.2, t0: t }); Fx.sparks({ x: c.x, y: c.y, dx: V.dirOf(u), dy: -0.3, n: 8, speed: 140, t0: t, tones: [C[4], C[3], C[2]] }); }
      if (have.length > s.n || (have.length === s.n && have.length && s.last !== have[have.length - 1])) {
        const C = MFX[have[have.length - 1]];
        Fx.ring({ x: c.x, y: c.y, t0: t, r0: 3, r1: 16, life: 0.3, tones: [C[4], C[3], C[2]] });
      }
      s.n = have.length; s.used = used.slice(); s.last = have[have.length - 1];
      const all = used.map(el => ({ el, used: true })).concat(have.map(el => ({ el, used: false }))), n = all.length;
      const orbs = all.map((o, i) => {
        const a = t * (o.used ? 4 : 2.2) + i * TAU / Math.max(1, n), r = o.used ? 7 : 15;
        return { o, x: Math.round(c.x + Math.cos(a) * r), y: Math.round(c.y - 4 + Math.sin(a) * r * 0.45 + Math.sin(t * 3 + i) * 1.2), s: Math.sin(a) };
      }).sort((p, r) => p.s - r.s);
      // each a small gem of light with a dark edge, so it reads against any wall: bigger and brighter in
      // front, smaller and dimmer behind her
      for (const { o, x, y, s: depth } of orbs) {
        const C = MFX[o.el], far = depth < -0.2 && !o.used, hot = o.used && Math.floor(t * 12) % 2, R = far ? 2 : 3;
        for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
          const d = Math.abs(dx) + Math.abs(dy);
          if (d > R) continue;
          fxPx(q, x + dx, y + dy, d === R ? C[0] : d === R - 1 ? (far ? C[1] : C[2]) : d === 0 ? (hot ? '#ffffff' : far ? C[2] : C[4]) : far ? C[2] : C[3]);
        }
      }
    }
  },

  land(V, e) {
    const a = e.act, b = e.blow, d = b.def, g = e.grade, hit = g === 'clean' || g === 'good', T = e.t, m = a.move;
    // (v0.17.0) the twist an Echo gave the spell, as it goes off: the storm Echo's Focus
    if (b.input === 'auto' && a.echo === 'storm' && d.quicken) V.num(a.target, null, 0, '+1 FOCUS', 'haste', T + 0.35);
    const tones = mfxTones(m.el || 'wisp'), auto = b.input === 'auto';
    if (d.mote) { this.moteLands(V, e); return; }
    if (d.ult === 'charge') { this.chargeLands(V, e); return; }
    if (m.kind === 'cast' && !auto) {
      // every key: its rune thrown up off the book, and a chime
      const at = mageCrystalAt(V, a, T);
      Fx.kind('rune', { x: at.x, y: at.y - 6, key: b.key && SPELL_KEYS.includes(b.key) ? b.key : b.input, g, t0: T, life: 0.5, tones, seed: b.i });
      Sfx.play(hit ? 'runeHit' : 'runeBad', 0, SPELL_KEYS.indexOf(b.input));
      if (hit) V.lights.push({ x: at.x, y: at.y - 4, r: g === 'clean' ? 30 : 20, col: MFX_LIT[m.el] || MFX_LIT.wisp, a: g === 'clean' ? 0.3 : 0.16, t0: T, life: 0.14 });
      V.readout.push({ i: b.i, d: e.d, grade: g, what: 'key ' + b.input.toUpperCase() });
      if (V.readout.length > 3) V.readout.shift();
      if (d.beat) {
        if (this.net && this.net.a === a) (this.net.nodes = this.net.nodes || []).push({ t0: T, g, i: b.i });
        if (hit && this.build && this.build.a === a) this.buildKey(V, a, b, T);
        return;
      }
    }
    if (d.mend) { this.mendLands(V, e); return; }
    if (d.shell) { this.shellLands(V, e); return; }
    if (d.flick) { this.flickLands(V, e); return; }
    // it hits: the shared hit (recoil, numbers, crits), then her own
    V.heroLands(e);
    if (d.ult === 'star') this.starLands(V, e);
    if (d.ult === 'fall') this.knotLands(V, e);
    // (v0.14.4) k: how big the release is, from how well the charge went; fz: most keys missed, it fizzles
    const c = V.contactAt(a), cast = m.kind === 'cast', k = cast ? mfxPower(a) : hit ? 1 : 0.4, fz = cast && k < MFX_FIZZLE, tx = a.target.x, ty = a.target.y;
    const el = fightElement(a.target, d, m);
    if (cast && el !== 1) V.num(a.target, null, 0, el > 1 ? 'WEAK!' : 'RESISTED', el > 1 ? 'weak' : 'resist', T + 0.05);
    if (d.bolt) {
      // a burst of cold light where the comet strikes
      Fx.kind('wispBurst', { x: c.x, y: c.y, t0: T, life: hit ? 0.24 : 0.16, n: hit ? (d.bolt === 2 ? 11 : 8) : 4, r: hit ? (d.bolt === 2 ? 16 : 11) : 5, tones: hit ? MFX.wisp : MFX.ash, seed: b.i * 7 });
      if (hit) V.lights.push({ x: c.x, y: c.y, r: d.bolt === 2 ? 44 : 30, col: MFX_LIT.wisp, a: 0.28, t0: T, life: 0.14 });
      Sfx.play(d.bolt === 2 ? 'wispBig' : 'wisp');
    }
    if (d.lance) {
      // the spear shatters through it: shards, a field of ice spikes bursting up out of the floor round it
      // (each on its own moment, leaning away from the middle), and freezing mist rolling along the floor
      // (fizzled: the little spear breaks on it, a couple of stubs of ice and a breath of frost)
      // (v0.14.9: as big as the lance that was built, a third for each piece; the user, "The bigger it is
      // the bigger the ice explosion should be")
      const k = mfxLanceHeld(V, a, T).g, fz = k <= 0;
      Sfx.play(fz ? 'runeBad' : 'frost');
      const F = MFX.frost, cols = [F[0], F[1], F[2], F[3], F[4], F[4]];
      Fx.kind('shards', { x: c.x, y: c.y, n: fz ? 6 : Math.round(8 + 20 * k), life: fz ? 0.45 : 0.7, t0: T, speed: fz ? 110 : 230, spread: 1.8, ang: -20, cols, floorY: ty + 4 });
      Fx.kind('iceField', { x: tx + 6, y: ty, n: fz ? 2 : Math.round(4 + 13 * k), w: fz ? 8 : 12 + 44 * k, h: fz ? 7 : 10 + 36 * k, t0: T + 0.02, life: fz ? 0.8 : 1.4, seed: (a.t0 * 100) | 0 });
      if (!fz) Fx.kind('frostMist', { x: tx, y: ty, w: 20 + 62 * k, t0: T + 0.04, life: 1.4, seed: 3 });
      Fx.ring({ x: tx, y: ty, t0: T, r0: 6, r1: fz ? 12 : 14 + 44 * k, life: 0.45, tones: [F[4], F[3], F[1]] });
      V.lights.push({ x: c.x, y: c.y, r: 24 + 56 * k, col: MFX_LIT.frost, a: 0.08 + 0.32 * k, t0: T, life: 0.3 });
      V.shake = { t0: T, amp: 1 + 4 * k, dir: 1, len: 0.3 };
    }
    if (d.storm) {
      // the net drops: storm clouds roll in over it, a pillar of lightning comes down through it, and the
      // floor bursts under it
      // (fizzled: no clouds and no pillar, one thin crooked bolt that sputters down onto it)
      // (v0.15.2: as big as the net that was built, a fifth for each node; none built, it fizzles)
      const k = mfxShare(a, T), fz = k <= 0;
      Sfx.play(fz ? 'zap' : 'storm');
      const S = MFX.storm;
      Fx.kind('stormPillar', { x: tx, fy: ty, t0: T - 0.04, life: fz ? 0.4 : 0.7, k, fizzle: fz, seed: 11 });
      Fx.kind('crack', { x: tx, y: ty, r: fz ? 12 : 16 + 48 * k, n: fz ? 3 : 7, life: fz ? 0.7 : 1.2, t0: T, cols: ['#140a30', '#2c1a5a', '#5a3ab0', '#9a7cf4', '#e4dcff', '#ffffff'] });
      if (!fz) Fx.kind('shards', { x: tx, y: ty - 4, n: Math.round(6 + 20 * k), life: 0.7, t0: T, speed: 220, spread: 2.4, ang: -90, cols: [S[0], S[1], S[2], S[3], S[4], S[4]] });
      Fx.sparks({ x: tx, y: ty - 10, dx: 0, dy: -1, n: fz ? 5 : Math.round(6 + 20 * k), speed: fz ? 110 : 220, t0: T, tones: [S[4], S[3], S[2]] });
      Fx.ring({ x: tx, y: ty, t0: T, r0: 6, r1: fz ? 14 : 18 + 46 * k, life: 0.45, tones: [S[4], S[3], S[1]] });
      if (k > 0.5) HeroFx.flashes.push({ t0: T, life: 0.05, col: '#f0eaff', a: 0.17 * k });
      V.lights.push({ x: tx, y: ty - 40, r: 30 + 40 * k, col: MFX_LIT.storm, a: 0.04 + 0.16 * k, t0: T, life: 0.35 });
      V.shake = { t0: T, amp: 1 + 6 * k, down: true, len: 0.36 };
    }
  },

  // A press of Wisp Bolts: a wisp of cold flame drawn up out of the open book to hang over it until she
  // throws it (drawFx); missed, a grey puff and nothing held.
  moteLands(V, e) {
    const a = e.act, b = e.blow, g = e.grade, hit = g === 'clean' || g === 'good', T = e.t, at = mageCrystalAt(V, a, T);
    if (!this.held || this.held.a !== a) this.held = { a, motes: [] };
    if (hit) {
      this.held.motes.push({ i: b.i, n: b.def.mote - 1, g, t0: T });
      Fx.sparks({ x: at.x, y: at.y - 4, dx: 0, dy: -1, n: g === 'clean' ? 6 : 3, speed: 70, t0: T, tones: [MFX.wisp[4], MFX.wisp[3], MFX.wisp[2]] });
      V.lights.push({ x: at.x, y: at.y - 8, r: g === 'clean' ? 26 : 16, col: MFX_LIT.wisp, a: g === 'clean' ? 0.26 : 0.14, t0: T, life: 0.16 });
    } else { Fx.sparks({ x: at.x, y: at.y - 4, dx: 0, dy: -1, n: 4, speed: 40, t0: T, tones: MFX.ash.slice(2) }); Sfx.play('runeBad'); }
    V.readout.push({ i: b.i, d: e.d, grade: g, what: 'wisp ' + b.def.mote });
    if (V.readout.length > 3) V.readout.shift();
  },
  // Where a wisp is: rising out of the book into a fan over it as each is made; once all three are made
  // they circle the book, until each is thrown.
  moteAt(V, a, t, i) {
    const p = mageCrystalAt(V, a, t), H = this.held && this.held.a === a ? this.held : null, mo = H ? H.motes.find(q => q.i === i) : null;
    const n = mo ? mo.n : Math.max(0, a.blows.filter(q => q.def.mote).findIndex(q => q.i === i)), FAN = [[-2, -12], [10, -19], [22, -12]];          // (in front of her, never over her face)
    const rise = mo ? 1 - easeOut(clamp((t - mo.t0) / 0.14, 0, 1)) : 0;
    const fan = { x: p.x + FAN[n][0], y: p.y + FAN[n][1] + rise * 10 };
    const last = a.blows.filter(q => q.def.mote).pop(), tc = last ? last.L + 0.04 : 1e9;
    if (t < tc) return { x: Math.round(fan.x), y: Math.round(fan.y) };
    const k = smooth(clamp((t - tc) / 0.1, 0, 1)), ang = (t - tc) * 8 + n * TAU / 3 - Math.PI / 2;
    return { x: Math.round(lerp(fan.x, p.x + 10 + Math.cos(ang) * 16, k)), y: Math.round(lerp(fan.y, p.y - 14 + Math.sin(ang) * 7, k)) };
  },
  // A key of Spiral Weave: a ring of its element spins up round the book (grey and slow when missed). Its
  // chime, and the cutscene's tally.
  chargeLands(V, e) {
    const a = e.act, b = e.blow, d = b.def, g = e.grade, hit = g === 'clean' || g === 'good', T = e.t;
    Sfx.play(hit ? 'runeHit' : 'runeBad', 0, SPELL_KEYS.indexOf(b.input));
    const U = HeroFx.ult;
    if (U && U.a === a) { if (hit) U.hits++; U.said.push({ t: T, g }); }
    const W = this.weave && this.weave.a === a ? this.weave : null;
    if (W) W.rings.push({ i: b.i, n: W.rings.length, el: d.el, g, t0: T });
    const at = mageCrystalAt(V, a, T), Tn = hit ? mfxTones(d.el) : MFX.ash;
    Fx.sparks({ x: at.x, y: at.y - 2, dx: 0, dy: -1, n: hit ? (g === 'clean' ? 8 : 4) : 3, speed: 90, t0: T, tones: [Tn[4], Tn[3], Tn[2]] });
    if (hit) V.lights.push({ x: at.x, y: at.y, r: g === 'clean' ? 36 : 24, col: MFX_LIT[d.el] || MFX_LIT.wisp, a: g === 'clean' ? 0.3 : 0.16, t0: T, life: 0.2 });
  },

  // (v0.15.2) A key of Tidemend, Stone Ward or Tailwind built its piece: a burst where it appears.
  buildKey(V, a, b, T) {
    const B = this.build, n = a.blows.filter(q => q.input !== 'auto').indexOf(b), u = B.tgt, W = MFX.water, E = MFX.earth;
    if (B.kind === 'tide') {
      if (n === 0) { Fx.ring({ x: u.x, y: u.y, t0: T, r0: 4, r1: 22, life: 0.35, tones: [W[4], W[3], W[1]] }); Fx.kind('shards', { x: u.x, y: u.y - 2, n: 8, life: 0.4, t0: T, speed: 90, spread: 1.4, ang: -90, cols: [W[0], W[1], W[2], W[3], W[4], W[4]], floorY: u.y + 2 }); }
      else V.lights.push({ x: u.x, y: u.y - MFX_CLOUD + 8, r: 40, col: MFX_LIT.water, a: 0.2, t0: T, life: 0.3 });
    } else if (B.kind === 'ward') {
      for (const p of V.F.units.filter(q => q.side === 'hero' && !q.down)) {
        if (n === 0) {
          Fx.kind('rockBurst', { x: p.x, y: p.y, n: 4, t0: T, life: 0.6, seed: 21 + p.id });
          Fx.kind('crack', { x: p.x, y: p.y, r: 20, n: 5, life: 1, t0: T, cols: [E[0], E[1], E[1], E[2], E[3], E[4]] });
          Fx.dust({ x: p.x - 10, y: p.y, dir: -1, n: 4, t0: T }); Fx.dust({ x: p.x + 10, y: p.y, dir: 1, n: 4, t0: T });
        } else if (n === 1) { Fx.dust({ x: p.x - 14, y: p.y, dir: -1, n: 3, t0: T }); Fx.dust({ x: p.x + 14, y: p.y, dir: 1, n: 3, t0: T }); }
        else Fx.ring({ x: p.x, y: p.y - 10, t0: T, r0: 8, r1: 26, ry: 0.24, life: 0.3, tones: [MFX.light[4], MFX.light[3], MFX.light[1]] });
      }
      if (n === 0) { Sfx.play('rock'); V.shake = { t0: T, amp: 2, down: true, len: 0.2 }; }
    } else if (B.kind === 'wind') {
      if (n === 0) { Fx.dust({ x: u.x - 8, y: u.y, dir: -1, n: 3, t0: T }); Fx.dust({ x: u.x + 8, y: u.y, dir: 1, n: 3, t0: T }); }
      Sfx.play('gust');
    }
  },

  // Tidemend lets go (v0.15.2: what was built makes it): the rain falls out of the cloud (none built, no
  // rain, the pool's water surges up round them instead), the pool's ripples run out (none built, one
  // small ring), and green sparks of healing rise off them, more the more was built. Nothing built: a
  // short drizzle from just over them.
  mendLands(V, e) {
    const a = e.act, T = e.t, u = a.target, W = MFX.water, B = mfxBuilt(a, T), pool = (B[0] || 0) >= 1, cloud = (B[1] || 0) >= 1, k = mfxShare(a, T), fz = k <= 0;
    Sfx.play('mend', 0.02);
    if (cloud) Fx.kind('rainColumn', { x: u.x, y: u.y, w: pool ? 20 : 15, n: pool ? 40 : 26, t0: T, life: 0.95, seed: 5, top: u.y - MFX_CLOUD + 10 });
    else if (pool) Fx.kind('waterSwirl', { x: u.x, y: u.y, t0: T, life: 0.6, seed: 5 });
    else Fx.kind('rainColumn', { x: u.x, y: u.y, w: 9, n: 7, t0: T, life: 0.6, seed: 5, top: u.y - 64, thin: true });
    for (let j = 0; j < (pool ? 3 : 1); j++) Fx.ring({ x: u.x, y: u.y, t0: T + 0.1 + j * 0.16, r0: 4, r1: (pool ? 20 : 12) + j * 6, life: 0.45, tones: [W[4], W[3], W[1]] });
    Fx.kind('plusMotes', { x: u.x, y: u.y, w: 14, n: fz ? 3 : Math.round(4 + 8 * k), t0: T + 0.35, life: 0.8, seed: 9 });
    V.lights.push({ x: u.x, y: u.y - 30, r: 24 + 26 * k, col: MFX_LIT.water, a: 0.06 + 0.18 * k, t0: T, life: 0.7 });
    V.num(u, null, 0, '+' + e.heal, 'mend', T + 0.12, { by: a.actor });
  },

  // Stone Ward lets go (v0.15.2): what was built while she charged stays round each of the party as the
  // ward (drawTablets): the stones, the tablets, the gold ring, whichever were made. The ring flashes as
  // it binds them; nothing built, only a little dust.
  shellLands(V, e) {
    const a = e.act, T = e.t, B = mfxBuilt(a, T).map(x => (x >= 1 ? 1 : 0)), k = mfxShare(a, T), G = MFX.light;
    Sfx.play('shell', 0.02);
    this.risen = this.risen || {};
    V.F.units.filter(u => u.side === 'hero' && !u.down).forEach((u, i) => {
      const T1 = T + i * 0.06;
      this.risen[u.id] = { B };
      if (B[2]) Fx.ring({ x: u.x, y: u.y - 10, t0: T1, r0: 26, r1: 34, ry: 0.24, life: 0.35, tones: [G[4], G[3], G[1]] });
      if (k <= 0) { Fx.dust({ x: u.x - 6, y: u.y, dir: -1, n: 2, t0: T1 }); Fx.dust({ x: u.x + 6, y: u.y, dir: 1, n: 2, t0: T1 }); }
      V.lights.push({ x: u.x, y: u.y - 16, r: 20 + 20 * k, col: MFX_LIT.earth, a: 0.06 + 0.12 * k, t0: T1, life: 0.4 });
      V.num(u, null, 0, e.ward, 'ward', T + 0.16 + i * 0.06, { by: a.actor });
    });
    V.shake = { t0: T, amp: 1 + 1.5 * k, down: true, len: 0.25 };
  },
  // A blow meets the tablets (View.enemyLands): chips fly off one; when the ward is used up the tablets
  // topple and break.
  shellHit(V, e, hv, c) {
    const u = e.act.target, gone = !u.ward, E = MFX.earth;
    Fx.kind('shards', { x: c.x, y: c.y, n: gone ? 12 : 6, life: 0.5, t0: e.t, speed: 150, spread: 1.4, ang: 160, cols: [E[0], E[1], E[2], E[2], E[3], E[4]] });
    if (gone) { Fx.kind('rockBurst', { x: u.x, y: u.y, n: 4, t0: e.t, life: 0.6, seed: 33 + u.id, fall: true }); Fx.dust({ x: u.x, y: u.y, dir: -1, n: 5, t0: e.t + 0.2 }); Fx.dust({ x: u.x, y: u.y, dir: 1, n: 5, t0: e.t + 0.2 }); }
    Sfx.play('ward');
    V.lights.push({ x: c.x, y: c.y, r: 24, col: MFX_LIT.earth, a: 0.16, t0: e.t, life: 0.12 });
    V.num(u, c.x, c.y, e.warded, 'warded', e.t + 0.02, { by: e.act.actor });
  },

  // Tailwind: a whirlwind winds up round them, leaves and all, and unwinds upward. (v0.14.4: no streaks
  // blowing off sideways after it, which the user found odd; sized by how well the charge went, and
  // fizzled, only a little gust round their feet.)
  // (v0.15.2: what was built makes it: the curl winds up into the tornado, full with the ring under it,
  // narrower without; the ring alone only flares out round their feet in a gust; nothing built, a little
  // gust)
  flickLands(V, e) {
    const a = e.act, T = e.t, u = a.target, tv = V.of(u), B = mfxBuilt(a, T), ring = (B[0] || 0) >= 1, curl = (B[1] || 0) >= 1, k = mfxShare(a, T);
    if (curl) Fx.kind('tornado', { x: u.x, y: u.y, h: ((tv.art.tall || 40) + 18) * (ring ? 1 : 0.8), n: ring ? 10 : 6, s: ring ? 1 : 0.75, t0: T, life: ring ? 0.85 : 0.7, seed: 17 });
    if (ring) Fx.kind('windRing', { x: u.x, y: u.y, t0: T, life: 0.4, seed: 13, s: curl ? 1.2 : 1.4 });
    if (!curl) Fx.dust({ x: u.x, y: u.y, dir: -1, n: ring ? 4 : 2, t0: T + 0.1 });
    if (!ring && !curl) Fx.kind('windRing', { x: u.x, y: u.y, t0: T, life: 0.4, seed: 13, s: 0.6 });
    V.lights.push({ x: u.x, y: u.y - 24, r: 20 + 20 * k, col: MFX_LIT.wind, a: 0.06 + 0.12 * k, t0: T, life: 0.5 });
    if (e.tempo) V.tempo(e.tempo, T);
  },

  // A strand of Spiral Weave strikes, each element its own way (dim and grey when its key was missed),
  // with WEAK! or RESISTED when it finds one out:
  //   frost: shards and frost out of the floor; storm: violet sparks and a crack; water: a splash thrown
  //   up and out; earth: chips and dust; wind: a green cut across it.
  starLands(V, e) {
    const a = e.act, d = e.blow.def, g = e.grade, hit = g === 'clean' || g === 'good', T = e.t, el = d.el, Tn = mfxTones(el), k = g === 'clean' ? 1 : 0.6;
    if (!hit) Sfx.play('runeBad');
    else Sfx.play({ frost: 'lance', storm: 'zap', water: 'splash', earth: 'rock', wind: 'gust' }[el] || 'wisp');
    const cols = [Tn[0], Tn[1], Tn[2], Tn[3], Tn[4], Tn[4]];
    [a.target].concat((e.splash || []).map(s => s.unit)).forEach((u, j) => {
      const y = u.y - (V.of(u).art.hitY || 25), t0 = T + j * 0.02, x = fightElement(u, d, a.move);
      if (!hit) { Fx.sparks({ x: u.x, y, dx: 0, dy: 1, n: 3, speed: 60, t0, tones: MFX.ash.slice(2) }); return; }
      if (x !== 1) V.num(u, null, 0, x > 1 ? 'WEAK!' : 'RESISTED', x > 1 ? 'weak' : 'resist', T + 0.05);
      if (el === 'frost') {
        Fx.kind('shards', { x: u.x, y, n: Math.round(6 + 8 * k), life: 0.5, t0, speed: 170, spread: 1.6, ang: -90, cols });
        Fx.kind('frostBloom', { x: u.x, y: u.y, n: Math.round(3 + 3 * k), r: 14, t0: t0 + 0.03, life: 0.9, seed: 3 + u.id });
      } else if (el === 'storm') {
        Fx.sparks({ x: u.x, y, dx: 0, dy: -1, n: Math.round(6 + 8 * k), speed: 190, t0, tones: [Tn[4], Tn[3], Tn[2]] });
        Fx.kind('crack', { x: u.x, y: u.y, r: 16, n: 4, life: 0.7, t0, cols: ['#140a30', '#2c1a5a', '#5a3ab0', '#9a7cf4', '#e4dcff', '#ffffff'] });
      } else if (el === 'water') {
        Fx.kind('shards', { x: u.x, y, n: Math.round(8 + 8 * k), life: 0.55, t0, speed: 150, spread: 2.4, ang: -90, cols });
        Fx.ring({ x: u.x, y: u.y, t0, r0: 6, r1: 26, life: 0.4, tones: [Tn[4], Tn[3], Tn[1]] });
      } else if (el === 'earth') {
        Fx.kind('shards', { x: u.x, y, n: Math.round(8 + 8 * k), life: 0.6, t0, speed: 160, spread: 2, ang: -90, cols });
        Fx.dust({ x: u.x, y: u.y, dir: -1, n: 4, t0 }); Fx.dust({ x: u.x, y: u.y, dir: 1, n: 4, t0 });
      } else if (el === 'wind') {
        Fx.slash({ x: u.x, y, dir: -1, t0: t0 - 0.02, a0: 150, a1: -40, r: 18, w: 5, life: 0.2, tones: [Tn[4], Tn[3], Tn[2]] });
        Fx.slash({ x: u.x, y: y + 4, dir: 1, t0: t0 + 0.03, a0: 140, a1: -30, r: 14, w: 4, life: 0.18, tones: [Tn[4], Tn[3], Tn[2]] });
      }
      V.lights.push({ x: u.x, y, r: 30, col: MFX_LIT[el] || MFX_LIT.wisp, a: 0.2 * k, t0, life: 0.14 });
    });
  },
  // The knot of Spiral Weave: the five strands meet in it and it bursts, rays in all five colours. Kept
  // small on purpose: her first ultimate.
  knotLands(V, e) {
    const a = e.act, g = e.grade, hit = g === 'clean' || g === 'good', T = e.t, c = V.contactAt(a);
    Sfx.play('wispBig'); if (hit) Sfx.play('storm', 0.02);
    Fx.kind('wispBurst', { x: c.x, y: c.y, t0: T, life: 0.36, n: 15, r: hit ? 30 : 16, multi: true, seed: 41 });
    MFX_ELS.forEach((el, i) => Fx.ring({ x: c.x, y: c.y, t0: T + i * 0.04, r0: 4, r1: (hit ? 40 : 22) - i * 4, life: 0.4, tones: [MFX[el][4], MFX[el][3], MFX[el][1]] }));
    Fx.star({ x: c.x, y: c.y, t0: T, size: hit ? 10 : 6 });
    HeroFx.flashes.push({ t0: T, life: 0.06, col: '#ffffff', a: hit ? 0.3 : 0.12 });
    V.lights.push({ x: c.x, y: c.y, r: 80, col: [230, 236, 255], a: hit ? 0.4 : 0.18, t0: T, life: 0.4 });
    V.shake = { t0: T, amp: hit ? 5 : 2, len: 0.3 };
    if (V.warp) V.warp.hold = Math.max(V.warp.hold, hit ? 0.14 : 0.06);
  },

  // Her counter (see the hero's in View.enemyLands): every blow turned on her ward, the enemy thrown off
  // balance, and in the slow motion she draws back and throws a lance of ice through it.
  riposte(V, e, hv, av, c, dir) {
    const a = e.act, b = e.blow, t0 = e.t, t1 = t0 + SLOW.hit, adir = -dir;
    hv.react = { kind: 'riposte', t0 };
    av.stagger = { t0, hitAt: SLOW.hit, dir: adir };
    av.hit = null;
    V.warp = { act: a, at: b.L, t0, hold: SLOW.hit + 0.12, catch: 0.14 };
    V.slowmo = Object.assign(V.slowAt(hv, av), { t0, ex: av.x, P: e.slowP, cont: e.slowCont, keep: e.slowKeep, from: e.slowFrom });          // (v0.62.1: the party's counter)
    const R = q => V.realAfter(q);
    Sfx.play('slowmo'); Sfx.real('lance', R(SLOW.hit - 0.06)); Sfx.real('counter', R(SLOW.hit)); Sfx.real('frost', R(SLOW.hit + 0.01)); Sfx.counterVoice('mage', R);          // (v0.57.3: her own slow-motion voice; the hero's fire charge is gone)
    Fx.ring({ x: hv.x, y: hv.y, t0: t0 + 0.06, r0: 36, r1: 6, life: SLOW.prep - 0.06, tones: [MFX.frost[4], MFX.frost[3], MFX.frost[1]] });
    // (her pose at the throw: release, a little after the hit time)
    const A = hv.art, cr = A.crystal(A.poses.release), from = { x: hv.u.x + cr.x, y: hv.u.y + cr.y };
    Fx.kind('iceForm', { fixed: from, t0: t0 + 0.12, life: SLOW.hit - 0.2, seed: 21 });
    const cc = { x: av.x + adir * 12, y: V.hitY ? V.hitY(av, (av.art.hitY || 25) + 8) : av.y - (av.art.hitY || 25) - 8 };
    Fx.kind('iceLance', { x0: from.x, y0: from.y, x1: cc.x, y1: cc.y, t0: t1 - 0.06, fly: 0.06, life: 0.09 });
    Fx.kind('shards', { x: cc.x, y: cc.y, n: 22, life: 0.6, t0: t1, speed: 220, spread: 1.6, ang: -30, cols: [MFX.frost[0], MFX.frost[1], MFX.frost[2], MFX.frost[3], MFX.frost[4], MFX.frost[4]] });
    Fx.kind('frostBloom', { x: av.u.x, y: av.u.y, n: 8, r: 24, t0: t1 + 0.03, life: 1.2, seed: 31 });
    Fx.star({ x: cc.x, y: cc.y, t0: t1, size: 9 });
    av.hit = { t0: t1, amp: 7, dir: adir, hold: SLOW.stopT, fl: 1.15 }; av.flashT = t1; av.lagT = t1 + 0.45;
    if (av.art.hitFx) av.art.hitFx(av, t1 + 0.02, adir, 1.4, cc);
    V.shake = { t0: t1, amp: 6 };
    V.lights.push({ x: cc.x, y: cc.y, r: 70, col: [160, 240, 240], a: 0.5, t0: t1, life: 0.22 });
    if (V.perf && V.perf.act === a) V.perf.e.life = Math.min(V.perf.e.life, t0 - V.perf.e.t0 + 0.3);
    V.num(a.actor, cc.x, cc.y, e.counter, 'counter', t1, { by: a.target });
    V.banner = { text: 'COUNTER!', t0: t0 + 0.04, hit: t1 };
    if (a.actor.down) av.fallT = t1 + 0.1;
  },

  // Her ward, as a blow meets it (View.enemyLands): an arc of cold light in front of her that takes it
  // and breaks into pieces.
  ward(V, e, hv, g) {
    const dir = 1;
    Fx.kind('ward', { x: hv.x + 10, y: hv.y - 20, t0: e.t, life: g === 'clean' ? 0.36 : 0.28, g, seed: e.blow.i });
    Sfx.play('ward');
  },

  // In the effects layer (View.drawFx): what she keeps in the air between presses and blows.
  drawFx(q, t, V) {
    const F = V.F;
    // Wisp Bolts: the wisps over the book until each is thrown, a dotted trail joining them as they circle
    const H = this.held;
    if (H && (!H.a || (H.a.done && t > H.a.lastL + 0.2))) this.held = null;
    else if (H) {
      const up = H.motes.filter(mo => { const bolt = H.a.blows.find(q2 => q2.def.from === mo.i); return !bolt || t < bolt.L - 0.12; });
      const P = up.map(mo => this.moteAt(V, H.a, t, mo.i));
      if (P.length > 1) { mfxQuarter(q, 0.5); for (let j = 0; j < P.length; j++) { const p0 = P[j], p1 = P[(j + 1) % P.length]; for (let s = 1; s < 6; s++) if ((s + Math.floor(t * 20)) % 2) fxPx(q, Math.round(lerp(p0.x, p1.x, s / 6)), Math.round(lerp(p0.y, p1.y, s / 6)), MFX.wisp[2]); } q.globalAlpha = 1; }
      up.forEach((mo, j) => mfxWisp(q, P[j].x, P[j].y, mo.g === 'clean' ? 1 : 0, Math.floor(t * 12) + j * 3, MFX.wisp));
    }
    // (v0.15.2) Tidemend, Stone Ward, Tailwind while she builds them, a piece a key
    const Bd = this.build;
    if (Bd && (!Bd.a || (Bd.a.done && t > Bd.end + 1))) this.build = null;
    else if (Bd && F) {
      const K = mfxBuilt(Bd.a, t);
      if (Bd.kind === 'ward' && t < Bd.end) for (const u of F.units) if (u.side === 'hero' && !u.down && !u.ward) drawTablets(q, V.of(u), 1, t, { B: [K[0] || 0, K[1] || 0, K[2] || 0] });
      if (Bd.kind === 'tide') drawTide(q, Bd.tgt, K, t, Bd.end);
      if (Bd.kind === 'wind' && t < Bd.end) drawWindBuild(q, Bd.tgt, V.of(Bd.tgt), K, t);
    }
    // Stone Ward: what was built circling whoever has the ward, fewer as it is used up
    for (const u of F ? F.units : []) if (u.ward && !u.down) drawTablets(q, V.of(u), u.ward.n / u.ward.max, t, Object.assign({}, (this.risen || {})[u.id] || { B: [1, 1, 1] }, { ice: u.ward.ice }));
    // Spiral Weave: the rings round the book, then the strands
    const W = this.weave;
    if (W && (!W.a || (W.a.done && t > W.a.lastL + 0.4))) this.weave = null;
    else if (W) drawWeave(q, W, t, V);
    // Storm Lattice: the net over its target while she builds it, pulling in as it drops
    const N = this.net;
    if (!N || !N.a || (N.a.done && t > N.a.lastL + 0.1)) { if (N && N.a && N.a.done) this.net = null; return; }
    if (t < N.t0 || (N.drop && t > N.drop + 0.1)) return;
    drawNet(q, N, t);
  },

  // Over the HUD: the rune of the next key over her head, the frame closing on it as its beat comes.
  drawUI(t) {
    const F = App.F, a = F.act;
    if (!a || !this.caster(a.actor) || (a.move.kind !== 'cast' && !a.move.qKeys)) return;          // (v0.85.1: qKeys, her Q Q Q basic attack)
    const V = View, v = V.of(a.actor), top = V.cueSpot();          // (v0.86.1: it stands still)
    const g = UI.g;
    // the spell's name
    const q0 = t - a.t0;
    if (q0 < 2.4) uiText(a.move.name.toUpperCase(), top.x, top.y - 26, { color: HY.cream, edge: 'line', align: 'center', track: 1 });
    const P = a.blows.filter(q => q.input !== 'auto');          // (v0.14.2: what lands by itself has no key)
    // (v0.15.3) the keys over her head, each spell in its own rhythm (moves.js qte; skillfx.js qteDraw)
    qteDraw(t, a, P, { at: top, pips: true });
  },
};

// ---------------------------------------------------------------- the effects themselves

function mfxQuarter(q, a) { q.globalAlpha = Math.max(0, Math.round(a * 4) / 4); }

// (v0.14.3) The shapes her spells are drawn with, after the user's reference sheet
// (docs/reference/magic/spell-sheet-1.webp). Whole pixels, short ramps (outline, deep, light, white),
// see-through in quarters only, hashed noise only.

// a row of pixels from x0 to x1 (inclusive) in one colour
function mfxRow(q, x0, x1, y, c) { if (x1 < x0) return; q.fillStyle = c; q.fillRect(Math.round(x0), Math.round(y), Math.round(x1) - Math.round(x0) + 1, 1); }

// A wisp of cold flame standing on (x, y): a teardrop, narrow and swaying at the tip, round at its base,
// outlined, light inside, white low in its heart. s: 0 small, 1 big. f: a frame count (12 a second).
function mfxWisp(q, x, y, s, f, T) {
  const H = 14 + 4 * s, W = 3.6 + 1.2 * s;
  for (let j = 0; j < H; j++) {
    const fr = j / (H - 1), w = W * (fr < 0.62 ? Math.pow(fr / 0.62, 0.8) : 1 - (fr - 0.62) / 0.38 * 0.55);
    const dx = Math.round(Math.sin(f * 0.9 + j * 0.7) * (1 - fr) * 1.6), cy = y - H + j, cx = x + dx;
    mfxRow(q, cx - w - 1, cx + w + 1, cy, T[1]);
    if (w >= 1) mfxRow(q, cx - w + 0.5, cx + w - 0.5, cy, T[2]);
    if (fr > 0.45 && w >= 2) mfxRow(q, cx - w + 1.5, cx + w - 1.5, cy, T[3]);
    if (fr > 0.7) fxPx(q, cx, cy, T[4]);
  }
}

// A stone tablet standing on (x, y), w wide (narrow when seen edge-on) and h tall: dark outline, lit
// face, a shaded edge, and when it faces her way, a carved rune in gold that glows (k: how bright).
function mfxTablet(q, x, y, w, h, k) {
  const E = MFX.earth, G = MFX.light, x0 = Math.round(x - w / 2);
  q.fillStyle = E[0]; q.fillRect(x0 - 1, y - h - 1, w + 2, h + 1);
  q.fillStyle = E[2]; q.fillRect(x0, y - h, w, h);
  q.fillStyle = E[1]; q.fillRect(x0 + w - 1, y - h, 1, h); q.fillRect(x0, y - 2, w, 2);
  q.fillStyle = E[3]; q.fillRect(x0, y - h, w - 1, 1);
  if (w >= 6) {
    const cx = Math.round(x) - (w % 2 ? 0 : 1) + (w % 2 ? 0 : 0.5), cy = y - Math.round(h * 0.55), gc = k > 0.6 ? G[3] : G[2];
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; fxPx(q, Math.round(cx + Math.cos(a) * 2.6), Math.round(cy + Math.sin(a) * 2.6), gc); }
    fxPx(q, Math.round(cx), cy, G[4]); fxPx(q, Math.round(cx) - 1, cy, gc); fxPx(q, Math.round(cx) + 1, cy, gc); fxPx(q, Math.round(cx), cy - 1, gc); fxPx(q, Math.round(cx), cy + 1, gc);
    fxPx(q, Math.round(cx), cy - 4, E[1]); fxPx(q, Math.round(cx), cy + 4, E[1]);
  }
}
// (v0.15.2) Tidemend while she builds it, over the one she heals (u), K the pieces built: a pool of
// water spinning round their feet (its first key), then a rain cloud in the air over them (MFX_CLOUD up)
// (its second), dripping a little before it lets go; end: when it lets go (the pool goes then, the cloud
// stays while it rains).
const MFX_CLOUD = 104, MFX_RAINCLOUD = ['#151a2c', '#2a3352', '#45537c', '#7186b0', '#b4c6e4'];
function drawTide(q, u, K, t, end) {
  const T = MFX.water, b0 = K[0] || 0, b1 = K[1] || 0;
  if (b0 > 0 && t < end) {
    for (let i = 0; i < 40; i++) {
      const a = t * 6 + i / 40 * TAU, front = Math.sin(a) > 0;
      if (i % 7 === 6) continue;
      const x = Math.round(u.x + Math.cos(a) * 20 * b0), y = Math.round(u.y + Math.sin(a) * 5 * b0);
      mfxQuarter(q, front ? 1 : 0.5);
      fxPx(q, x, y, front ? (i % 6 === 0 ? T[4] : T[3]) : T[2]); fxPx(q, x, y + 1, T[1]);
    }
    mfxQuarter(q, 0.5);
    for (let i = 0; i < 24; i++) { const a = -t * 4 + i / 24 * TAU; if (i % 3 === 0) continue; fxPx(q, Math.round(u.x + Math.cos(a) * 11 * b0), Math.round(u.y + Math.sin(a) * 2.6 * b0), T[3]); }
    q.globalAlpha = 1;
    // drops flicked up off it
    for (let i = 0; i < 4; i++) { const ph = (t * 1.6 + i * 0.25) % 1, a = hash2(i, 3, 5) * TAU; fxPx(q, Math.round(u.x + Math.cos(a) * (12 + ph * 10) * b0), Math.round(u.y - 2 - Math.sin(Math.PI * ph) * 9), T[3]); }
  }
  const fade = t > end + 0.55 ? 1 - (t - end - 0.55) / 0.3 : 1;
  if (b1 > 0 && fade > 0) {
    // a rain cloud: puffs of slate blue, dark and heavy underneath, lit on top, ragged at the edges,
    // drifting slowly; it swells in from the middle as it is built
    const top = u.y - MFX_CLOUD, C = MFX_RAINCLOUD;
    const puffs = [];
    for (let i = 0; i < 11; i++) puffs.push({ x: u.x + (hash2(i, 5, 41) - 0.5) * 60 * b1 + Math.sin(t * 0.8 + i) * 1.5, y: top + 6 + hash2(i, 6, 41) * 8 - (i < 4 ? 4 : 0), r: (6 + hash2(i, 7, 41) * 8) * b1 });
    puffs.sort((p, r) => p.y - r.y);
    mfxQuarter(q, fade);
    for (const p of puffs) {
      const R = p.r;
      for (let y = -R; y <= R; y++) {
        // (shaded as one body: darker the lower it is in the whole cloud; only each puff's top is lit)
        const w = Math.sqrt(Math.max(0, R * R - y * y)), yy = Math.round(p.y + y * 0.62), f = clamp((yy - (top - 4)) / 26, 0, 1);
        for (let x = Math.round(p.x - w); x <= Math.round(p.x + w); x++) {
          const edge = Math.abs(x - p.x) > w - 1.2 || y < -R + 1.2;
          if (edge && hash2(x, yy, 9) < 0.45) continue;                       // (ragged rim)
          const lit = y < -R * 0.6 && f < 0.5;
          fxPx(q, x, yy, edge ? (f < 0.4 ? C[3] : C[1]) : lit ? (y < -R * 0.8 ? C[4] : C[3]) : f < 0.35 ? C[3] : f < 0.65 ? C[2] : C[1]);
        }
      }
    }
    // the lit tops of the puffs, so the cloud keeps its bumps
    for (const p of puffs) for (let s = 0; s < 20; s++) {
      const a = Math.PI * (1.12 + 0.76 * s / 19), x = Math.round(p.x + Math.cos(a) * (p.r - 0.5)), y = Math.round(p.y + Math.sin(a) * p.r * 0.62);
      if (clamp((y - (top - 4)) / 26, 0, 1) > 0.5 || hash2(x, y, 11) < 0.15) continue;
      fxPx(q, x, y, Math.sin(a) < -0.8 ? C[4] : C[3]);
    }
    // its heavy underside
    mfxQuarter(q, 0.5 * fade);
    mfxRow(q, u.x - 26 * b1, u.x + 26 * b1, top + 14, C[0]);
    q.globalAlpha = 1;
    if (t < end) for (let i = 0; i < 3; i++) {
      const ph = (t * 1.2 + i * 0.33) % 1, x = Math.round(u.x + (hash2(i, 8, 41) - 0.5) * 30 * b1), y = Math.round(top + 14 + ph * 50);
      fxPx(q, x, y, T[3]); fxPx(q, x, y - 1, T[2]);
    }
  }
}
// (v0.15.2) Tailwind while she builds it, round the one she hastens (u, v its view), K the pieces: a
// ring of wind and leaves round their feet (its first key), then a curl of wind winding up them (its
// second), leaves riding it.
function drawWindBuild(q, u, v, K, t) {
  const T = MFX.wind, b0 = K[0] || 0, b1 = K[1] || 0, f = Math.floor(t * 12);
  if (b0 > 0) {
    for (let i = 0; i < 30; i++) {
      const a = t * 12 + i / 30 * TAU, front = Math.sin(a) > 0;
      if (i % 5 === 4) continue;
      mfxQuarter(q, front ? 1 : 0.5);
      fxPx(q, Math.round(u.x + Math.cos(a) * 17 * b0), Math.round(u.y - 2 + Math.sin(a) * 5 * b0), front ? (i % 5 === 0 ? T[4] : T[3]) : T[2]);
    }
    q.globalAlpha = 1;
    for (let i = 0; i < 5; i++) mfxLeaf(q, u.x + Math.cos(t * 9 + i * 1.3) * 15 * b0, u.y - 4 - i * 2 + Math.sin(t * 9 + i) * 4, i + f);
  }
  if (b1 > 0) {
    const H = ((v.art.tall || 40) + 6) * b1;
    for (let s = 0; s <= 70; s++) {
      const h = s / 70, a = h * 3.2 * Math.PI + t * 11, r = 9 + h * 7, front = Math.sin(a) > 0;
      if (h * H < 1) continue;
      const x = Math.round(u.x + Math.cos(a) * r), y = Math.round(u.y - 3 - h * H + Math.sin(a) * r * 0.22);
      mfxQuarter(q, front ? 1 : 0.5);
      fxPx(q, x, y, front ? (s % 8 === 0 ? T[4] : T[3]) : T[2]); fxPx(q, x, y + 1, front ? T[2] : T[1]);
    }
    q.globalAlpha = 1;
    for (let i = 0; i < 3; i++) { const h = (t * 0.8 + i / 3) % 1, a = h * 3.2 * Math.PI + t * 11; mfxLeaf(q, u.x + Math.cos(a) * (12 + h * 7), u.y - 3 - h * H + Math.sin(a) * 3, i + f); }
  }
}

// Stone Ward over one of the party (v: its view), built a piece a key (v0.15.2), R.B = [stones, tablets,
// ring], each 0 to 1 (rising as it is built): three stones circling low round their feet, four tablets
// circling them, a ring of gold at their waist. k: how much of the ward is left (tablets, or the stones
// when there are no tablets, are knocked away as it is used up). Those behind them are dimmer.
function drawTablets(q, v, k, t, R) {
  const B = R.B || [1, 1, 1], G = MFX.light, E = R.ice ? MFX.frost : MFX.earth;      // (ice: the frost Echo's stones, v0.17.0)
  const nT = B[1] > 0 ? Math.max(1, Math.ceil(4 * k)) : 0, nS = B[0] > 0 ? (B[1] > 0 ? 3 : Math.max(1, Math.ceil(3 * k))) : 0;
  const items = [];
  for (let i = 0; i < nT; i++) { const a = t * 0.9 + i * TAU / 4; items.push({ tab: true, a, s: Math.sin(a) }); }
  for (let i = 0; i < nS; i++) { const a = -t * 1.4 + i * TAU / 3 + 0.5; items.push({ tab: false, a, s: Math.sin(a) }); }
  items.sort((p, r) => p.s - r.s);
  const ring = back => {
    if (B[2] <= 0) return;
    mfxQuarter(q, (back ? 0.5 : 0.75) * B[2]);
    const r = 25 * (0.6 + 0.4 * B[2]);
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * TAU, s = Math.sin(a);
      if ((s < 0) !== back || (i + Math.floor(t * 12)) % 3 === 0) continue;
      fxPx(q, Math.round(v.x + Math.cos(a) * r), Math.round(v.y - 10 + s * 6), i % 4 ? G[2] : G[3]);
    }
    q.globalAlpha = 1;
  };
  const one = (o, front) => {
    if (o.tab) {
      const up = B[1], x = v.x + Math.cos(o.a) * 22, y = Math.round(v.y + o.s * 6 + (1 - up) * 19), w = Math.round(3 + 6 * Math.abs(o.s)), h = Math.round(18 * up) || 1;
      mfxTablet(q, x, y, w, h, front ? (B[2] > 0 ? 0.5 + 0.5 * Math.sin(t * 4) : 0.2) : 0.3);
    } else {
      // a stone: a chunk of the floor floating low round their feet, bobbing
      const up = B[0], x = Math.round(v.x + Math.cos(o.a) * 17), y = Math.round(v.y - 1 + o.s * 4 - up * (5 + Math.sin(t * 3 + o.a) * 1.5)), z = 3 + (o.s > 0 ? 1 : 0);
      q.fillStyle = E[0]; q.fillRect(x - 1, y - z - 1, z + 2, z + 2);
      q.fillStyle = E[2]; q.fillRect(x, y - z, z, z);
      q.fillStyle = E[1]; q.fillRect(x + z - 1, y - z, 1, z); q.fillRect(x, y - 1, z, 1);
      fxPx(q, x, y - z, E[3]);
    }
  };
  ring(true);
  for (const o of items) if (o.s < 0) { mfxQuarter(q, 0.5); one(o, false); q.globalAlpha = 1; }
  ring(false);
  for (const o of items) if (o.s >= 0) one(o, true);
}

// Spiral Weave (W: MageFx.weave). Each key spins a ring of its element round the open book, tilted its
// own way; when the beam starts the rings close in on the book and the strands leave it one by one, five
// twisted round one another down to the enemy, each lit until its strike; at the knot they are gone.
function drawWeave(q, W, t, V) {
  const a = W.a, at = mageCrystalAt(V, a, t), f = Math.floor(t * 30);
  const close = W.beam === undefined ? 0 : clamp((t - W.beam) / 0.12, 0, 1);
  for (const r of W.rings) {
    if (close >= 1) break;
    const ok = r.g === 'clean' || r.g === 'good', T = ok ? mfxTones(r.el) : MFX.ash, born = easeOut(clamp((t - r.t0) / 0.12, 0, 1));
    const rx = (10 + r.n * 2.6) * born * (1 - close), ry = (3 + r.n * 0.7) * born * (1 - close), tilt = -0.5 + r.n * 0.28, sp = (ok ? 5 : 1.5) * (r.n % 2 ? -1 : 1);
    for (let i = 0; i < 22; i++) {
      const ang = i / 22 * TAU + t * sp, ex = Math.cos(ang) * rx, ey = Math.sin(ang) * ry, front = Math.sin(ang) > 0;
      if (i % 4 === 3) continue;
      mfxQuarter(q, front ? 1 : 0.5);
      fxPx(q, Math.round(at.x + ex * Math.cos(tilt) - ey * Math.sin(tilt)), Math.round(at.y - 4 + ex * Math.sin(tilt) + ey * Math.cos(tilt)), front ? (i % 4 === 0 ? T[4] : T[3]) : T[2]);
    }
    q.globalAlpha = 1;
  }
  if (W.beam === undefined || t < W.beam) return;
  const strikes = a.blows.filter(b => b.def.ult === 'star'), knot = a.blows.find(b => b.def.ult === 'fall');
  const c = V.contactAt(a), end = knot ? knot.L + 0.12 : W.beam + 1, fade = t > end ? 1 - (t - end) / 0.16 : 1;
  if (fade <= 0) return;
  const dx = c.x - at.x, dy = c.y - at.y, Lh = Math.hypot(dx, dy) || 1, nx = -dy / Lh, ny = dx / Lh;
  strikes.forEach((b, i) => {
    const src = a.blows[b.def.from], ok = !!src && (src.grade === 'clean' || src.grade === 'good'), T = ok ? mfxTones(b.def.el) : MFX.ash;
    const h = clamp((t - (b.L - 0.1)) / 0.1, 0, 1);
    if (h <= 0) return;
    mfxQuarter(q, fade);
    const N = Math.round(Lh * h), amp = ok ? 7 : 4;
    for (let s = 0; s <= N; s++) {
      const u = s / Lh, w = Math.sin(u * TAU * 2.2 - t * 16 + i * TAU / 5) * amp * Math.pow(Math.sin(Math.PI * u), 0.7);
      const x = Math.round(at.x + dx * u + nx * w), y = Math.round(at.y + dy * u + ny * w), front = Math.cos(u * TAU * 2.2 - t * 16 + i * TAU / 5) > 0;
      fxPx(q, x, y + 1, T[1]); fxPx(q, x, y, front ? T[3] : T[2]);
      if (front && (s + f) % 7 === 0) fxPx(q, x, y - 1, T[4]);
    }
    if (h < 1) { const x = Math.round(at.x + dx * h), y = Math.round(at.y + dy * h); q.fillStyle = T[3]; q.fillRect(x - 1, y - 1, 3, 3); fxPx(q, x, y, T[4]); }
    q.globalAlpha = 1;
  });
}

// Storm Lattice's net (N: MageFx.net): five orbs of violet light in a ring round the enemy, one for each
// key, joined edge to edge and point to point into a star by crackling lightning (2 px, jittering 15
// times a second, a pale core); a missed key's orb is never made (a grey puff, v0.15.2), and nothing
// joins where it would be. As it drops, the
// orbs rush in to the middle.
function drawNet(q, N, t) {
  const S = MFX.storm, A = MFX.ash, nodes = N.nodes || [], f = Math.floor(t * 15);
  const pull = N.drop && t > N.drop ? easeIn(clamp((t - N.drop) / 0.08, 0, 1)) : 0, R = N.R * (1 - pull);
  const P = j => ({ x: Math.round(N.x + Math.sin(j * TAU / 5) * R), y: Math.round(N.y - Math.cos(j * TAU / 5) * R * 0.92) });
  const on = j => nodes[j] && (nodes[j].g === 'clean' || nodes[j].g === 'good');
  const bolt = (p0, p1, seed) => {
    const n = Math.max(4, Math.round(Math.hypot(p1.x - p0.x, p1.y - p0.y) / 4)), ux = (p1.x - p0.x), uy = (p1.y - p0.y), L = Math.hypot(ux, uy) || 1;
    let px = p0.x, py = p0.y;
    for (let i = 1; i <= n; i++) {
      const k = i / n, j = i < n ? (hash2(seed, i, f) - 0.5) * 4 : 0, x = Math.round(p0.x + ux * k - uy / L * j), y = Math.round(p0.y + uy * k + ux / L * j);
      skLine(q, px, py + 1, x, y + 1, S[1]); skLine(q, px, py - 1, x, y - 1, S[1]); skLine(q, px, py, x, y, S[3]);
      if (i % 2) fxPx(q, x, y, S[4]);
      px = x; py = y;
    }
  };
  const all = nodes.length >= 5;
  for (let j = 1; j < nodes.length; j++) if (on(j) && on(j - 1)) bolt(P(j - 1), P(j), j * 7);
  if (all && on(4) && on(0)) bolt(P(4), P(0), 41);
  // the star, point to point, once there are nodes enough
  for (let j = 0; j < nodes.length; j++) { const k = (j + 2) % 5; if (k < nodes.length && on(j) && on(k) && (j < k || all)) bolt(P(j), P(k), 60 + j * 3); }
  nodes.forEach((nd, j) => {
    const p = P(j), ok = on(j), T = ok ? S : A, big = t - nd.t0 < 0.1;
    // (v0.15.2) a missed key's node is never made: a grey puff where it would have been, breaking up
    if (!ok) {
      const u = (t - nd.t0) / 0.3;
      if (u < 1) for (let s = 0; s < 8; s++) { if (hash2(s, j, 7) < u) continue; const ang = s / 8 * TAU, r = 2 + u * 7; fxPx(q, Math.round(p.x + Math.cos(ang) * r), Math.round(p.y + Math.sin(ang) * r), A[3]); }
      return;
    }
    mfxQuarter(q, 0.5); q.fillStyle = T[1]; q.fillRect(p.x - 5, p.y - 3, 11, 7); q.fillRect(p.x - 3, p.y - 5, 7, 11); q.globalAlpha = 1;
    q.fillStyle = T[2]; q.fillRect(p.x - 3, p.y - 2, 7, 5); q.fillRect(p.x - 2, p.y - 3, 5, 7);
    q.fillStyle = T[3]; q.fillRect(p.x - 2, p.y - 1, 5, 3); q.fillRect(p.x - 1, p.y - 2, 3, 5);
    fxPx(q, p.x, p.y, T[4]);
    if (ok) { const L = big || (f + j) % 5 === 0 ? 9 : 6; for (let s = 4; s <= L; s++) { fxPx(q, p.x + s, p.y, T[3]); fxPx(q, p.x - s, p.y, T[3]); fxPx(q, p.x, p.y + s, T[3]); fxPx(q, p.x, p.y - s, T[3]); } }
    // a little crackle off each lit orb
    if (ok && (f + j) % 3 === 0) { const ang = hash2(j, f, 5) * TAU; skLine(q, p.x, p.y, Math.round(p.x + Math.cos(ang) * 8), Math.round(p.y + Math.sin(ang) * 8), S[2]); }
  });
}

// (v0.14.5, after the user's sheet: "give the lance some oomph to it like a jagged icicle design ... make
// the ice that appears on the enemy more complicated than some triangles".) Everything of Frost Lance is
// built from one crystal:
//
// A crystal of ice from its base (bx, by) along ang, L long and W wide at its widest: a long faceted
// prism, narrow at its root, widest at its neck, then a long point. A dark rim; the face toward the sky
// pale with a white edge line, the other face deeper; a white ridge down the middle; planes of light
// running across it inside (chevrons, each crystal its own spacing); its point white.
// (root: how wide it is at its base against its widest, 0.6 for one growing out of the floor, small for
// one pointed at both ends)
function mfxCrystal(q, bx, by, ang, L, W, seed, T = MFX.frost, root = 0.6) {
  if (L < 2) return;
  const cx = Math.cos(ang), cy = Math.sin(ang), nx = -cy, ny = cx;
  const lit = Math.abs(ny) > 0.2 ? -Math.sign(ny) : -Math.sign(nx || 1);          // (which side faces up)
  const per = 6 + Math.floor(hash2(seed, 1, 31) * 4), ph = hash2(seed, 2, 31) * per, neck = 0.25 + 0.25 * hash2(seed, 3, 31);
  for (let s = 0; s <= L; s += 0.5) {
    const f = s / L, hw = W / 2 * (f < neck ? root + (1 - root) * f / neck : Math.pow((1 - f) / (1 - neck), 0.9));
    const X = bx + cx * s, Y = by + cy * s;
    if (hw < 0.6) { fxPx(q, Math.round(X), Math.round(Y), T[4]); continue; }
    for (let t = -hw; t <= hw; t += 0.5) {
      const a = Math.abs(t), up = Math.sign(t) === lit;
      let c;
      if (a > hw - 0.9 || s < 0.9) c = up ? T[1] : T[0];                            // the rim
      else if (up && a > hw - 1.9) c = T[4];                                         // the lit edge
      else if (a < 0.6) c = f > 0.12 ? T[4] : T[3];                                  // the ridge
      else if (f > 0.9) c = up ? T[4] : T[3];                                        // the point
      else if ((s + a * 1.7 + ph) % per < 1) c = up ? T[4] : T[3];                   // a plane of light
      else if (up) c = a < hw * 0.4 ? T[3] : T[2];
      else c = a > hw * 0.45 ? T[1] : T[2];                                          // the face in shadow
      fxPx(q, Math.round(X + nx * t), Math.round(Y + ny * t), c);
    }
  }
}
// The lance, its point at (hx, hy) flying along (cx, cy), L long and H thick: a long core crystal with a
// row of crystals branching off it on both sides, each pointing forward and out, longest at the front, so
// it reads as a jagged spine of ice; those below drawn behind the core, those above in front; a glint at
// its point.
// (v0.14.7, the user: "make the icicle itself more aesthetically pleasing"; the v0.14.5 one, a row of
// broad crystals along a thin core, read as a fish.) Now a spear of ice, back to front:
//  - frost streaming off its tail in thin wisps (f: a frame count, so they flicker);
//  - a shaft: a slim core crystal and two thin splinters bundled along it, all tapering to the tail;
//  - narrow barbs swept forward from behind the head, two or three a side, longest at the front, half
//    hidden behind it;
//  - the head: one broad faceted blade over the front half, the widest and brightest part, with a glint
//    at its point.
// B: how built each of its three pieces is, 0 to 1 (v0.14.8): the shaft (and the frost off it), the
// barbs, the head; each grows out from where it starts, a flare of light at its growing end.
function mfxIcicle(q, hx, hy, cx, cy, L, H, seed, f = 0, B = [1, 1, 1]) {
  const T = MFX.frost, ang = Math.atan2(cy, cx), nx = -cy, ny = cx, tx = hx - cx * L, ty = hy - cy * L;
  const P = (fr, off) => ({ x: tx + cx * L * fr + nx * off, y: ty + cy * L * fr + ny * off });
  const flare = (x, y) => { const X = Math.round(x), Y = Math.round(y); for (let j = -2; j <= 2; j++) { fxPx(q, X + j, Y, Math.abs(j) < 2 ? T[4] : T[3]); fxPx(q, X, Y + j, Math.abs(j) < 2 ? T[4] : T[3]); } };
  const grow = (p, b) => { if (b <= 0) return; mfxCrystal(q, p.x, p.y, p.a, p.len * b, p.w * (0.6 + 0.4 * b), p.seed, T, p.root); if (b < 1) flare(p.x + Math.cos(p.a) * p.len * b, p.y + Math.sin(p.a) * p.len * b); };
  // the frost off its tail
  if (L > 24 && B[0] >= 1) {
    mfxQuarter(q, 0.5);
    for (let w = 0; w < 3; w++) for (let s = 0; s < L * 0.3; s++) {
      if (hash2(s, w + f * 3, seed) < 0.3 + s / (L * 0.3) * 0.5) continue;
      const off = (w - 1) * H * 0.22 + Math.sin(s * 0.35 + f * 0.7 + w * 2) * (1 + s * 0.08);
      fxPx(q, Math.round(tx - cx * s + nx * off), Math.round(ty - cy * s + ny * off), s < 6 ? T[3] : T[2]);
    }
    q.globalAlpha = 1;
  }
  // the shaft's splinters, then the barbs (back to front, so those nearer the head lie over the others),
  // then the shaft's core, then the head over them all
  const splinters = [], barbs = [];
  for (const sd of [-1, 1]) splinters.push({ ...P(0.1, sd * H * 0.2), a: ang + sd * 0.035, len: L * (sd > 0 ? 0.5 : 0.58), w: Math.max(3, H * 0.4), root: 0.2, seed: seed * 5 + (sd > 0 ? 1 : 2) });
  const nb = L > 44 ? 3 : L > 22 ? 2 : 1;
  for (let i = 0; i < nb; i++) for (const sd of [-1, 1]) {
    const h = hash2(i * 2 + (sd > 0 ? 1 : 0), seed, 11), fr = 0.44 - i * 0.12 + (sd > 0 ? 0.03 : 0);
    barbs.push({ ...P(fr, sd * H * 0.15), a: ang + sd * (0.4 + 0.1 * i + 0.08 * h), len: L * (0.27 - 0.045 * i) * (0.9 + 0.2 * h), w: Math.max(3, H * (0.38 - 0.04 * i)), root: 0.3, seed: seed * 7 + i * 2 + (sd > 0 ? 1 : 0) });
  }
  barbs.sort((p, r) => (p.x - tx) * cx + (p.y - ty) * cy - ((r.x - tx) * cx + (r.y - ty) * cy));
  for (const p of splinters) grow(p, B[0]);
  for (const p of barbs) grow(p, B[1]);
  grow({ x: tx, y: ty, a: ang, len: L * 0.78, w: H * 0.62, seed, root: 0.12 }, B[0]);
  const hd = P(0.46, 0);
  grow({ x: hd.x, y: hd.y, a: ang, len: L * 0.54, w: H * 1.15, seed: seed + 3, root: 0.3 }, B[2]);
  if (L > 20 && B[2] >= 1) { const X = Math.round(hx), Y = Math.round(hy); for (let j = 1; j < 4; j++) { fxPx(q, X - Math.round(nx * j), Y - Math.round(ny * j), j < 2 ? T[4] : T[3]); fxPx(q, X + Math.round(nx * j), Y + Math.round(ny * j), j < 2 ? T[4] : T[3]); } }
}
// a small diamond of ice tumbling through the air (f: a frame count, which way it is turned)
function mfxChip(q, x, y, f, big) {
  const T = MFX.frost, X = Math.round(x), Y = Math.round(y), r = big ? 3 : 2, flat = f % 2 === 0;
  for (let j = -r; j <= r; j++) {
    const w = r - Math.abs(j);
    for (let i = -w; i <= w; i++) {
      const px = flat ? X + j : X + i, py = flat ? Y + i : Y + j;
      fxPx(q, px, py, Math.abs(i) === w ? T[1] : j < 0 ? T[4] : T[3]);
    }
  }
}
// a leaf caught in the wind, turning over (f: a frame count)
function mfxLeaf(q, x, y, f) {
  const X = Math.round(x), Y = Math.round(y), T = MFX.wind;
  if (f % 2) { fxPx(q, X, Y, T[3]); fxPx(q, X + 1, Y, T[2]); } else { fxPx(q, X, Y, T[3]); fxPx(q, X, Y + 1, T[1]); }
}

// a jagged bolt from (x0, y0) to (x1, y1), with a fork, in 3 tones
function mfxBolt(q, x0, y0, x1, y1, T, seed, w) {
  const n = Math.max(4, Math.round(Math.hypot(x1 - x0, y1 - y0) / 5));
  let px = x0, py = y0;
  for (let i = 1; i <= n; i++) {
    const k = i / n, jx = i < n ? (hash2(seed, i, 3) - 0.5) * 8 : 0, x = Math.round(lerp(x0, x1, k) + jx), y = Math.round(lerp(y0, y1, k));
    if (w > 1) { skLine(q, px - 1, py, x - 1, y, T[1]); skLine(q, px + 1, py, x + 1, y, T[2]); }
    skLine(q, px, py, x, y, T[3]);
    if (i === Math.round(n / 2) && hash2(seed, 9, 9) < 0.8) skLine(q, x, y, x + (hash2(seed, 4, 4) < 0.5 ? -7 : 7), y + 6, T[2]);
    px = x; py = y;
  }
  fxPx(q, Math.round(x0), Math.round(y0), T[4]);
}

Object.assign(FX_KINDS, {
  // ice growing on the crystal: chips drawn in from round it, freezing into a spike that lengthens
  iceForm(q, e, u, dt, t) {
    const at = e.fixed || mageCrystalAt(e.V, e.act, t), T = MFX.frost, L = Math.round(3 + 9 * u);
    for (let i = 0; i < 10; i++) {
      const ph = (u * 1.6 + hash2(i, e.seed, 2)) % 1, r = (1 - ph) * (10 + hash2(i, e.seed, 3) * 8), a = hash2(i, e.seed, 4) * TAU;
      fxPx(q, Math.round(at.x + Math.cos(a) * r), Math.round(at.y + Math.sin(a) * r * 0.8), ph > 0.7 ? T[4] : T[2]);
    }
    // the spike, pointing at the enemy
    for (let s = 0; s < L; s++) { const w = s < L - 2 ? 1 : 0; q.fillStyle = s > L - 3 ? T[4] : T[3]; q.fillRect(Math.round(at.x + 1 + s), Math.round(at.y - s * 0.25) - w, 1, 1 + w * 2); fxPx(q, Math.round(at.x + 1 + s), Math.round(at.y - s * 0.25) + w + 1, T[1]); }
  },
  // the lance in flight: a long spike of ice, a pale wake behind it
  iceLance(q, e, u, dt) {
    const k = clamp(dt / e.fly, 0, 1), T = MFX.frost, x = lerp(e.x0, e.x1, k), y = lerp(e.y0, e.y1, k);
    if (k >= 1) return;
    const ang = Math.atan2(e.y1 - e.y0, e.x1 - e.x0), cx = Math.cos(ang), cy = Math.sin(ang);
    for (let s = -18; s <= 4; s++) {
      const px = Math.round(x + cx * s), py = Math.round(y + cy * s), w = s > -12 ? (s > 1 ? 0 : 1) : 0;
      q.fillStyle = s > 0 ? T[4] : s > -12 ? T[3] : T[2]; q.fillRect(px, py - w, 1, 1 + w * 2);
      if (w) { fxPx(q, px, py + 2, T[1]); fxPx(q, px, py - 2, T[1]); }
    }
    for (let s = 1; s < 8; s++) if (hash2(s, Math.floor(dt * 60), 7) > 0.4) fxPx(q, Math.round(x - cx * (18 + s * 3)), Math.round(y - cy * (18 + s * 3) + (hash2(s, 2, 8) - 0.5) * 3), T[s < 4 ? 3 : 2]);
  },
  // frost pushing up out of the floor round where the lance struck: crystals, each on its own moment,
  // straining up, leaning away from the middle, then cracking and gone in quarters
  frostBloom(q, e, u, dt) {
    const T = MFX.frost;
    for (let i = 0; i < e.n; i++) {
      const a = (i / e.n) * TAU + hash2(i, e.seed, 1), r = e.r * (0.4 + 0.6 * hash2(i, e.seed, 2)), x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r * 0.3;
      const t0 = hash2(i, e.seed, 3) * 0.2, g = clamp((dt - t0) / 0.18, 0, 1), H = Math.round((4 + 8 * hash2(i, e.seed, 4)) * easeOut(g)), lean = Math.cos(a) * 0.5;
      if (g <= 0) continue;
      mfxQuarter(q, u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3);
      for (let s = 0; s < H; s++) {
        const px = Math.round(x + lean * s), py = Math.round(y - s), w = s < H * 0.5 ? 1 : 0;
        q.fillStyle = s > H - 2 ? T[4] : T[3]; q.fillRect(px - w, py, 1 + w, 1);
        fxPx(q, px + 1, py, T[1]);
      }
    }
    q.globalAlpha = 1;
  },
  // a rune thrown up off the crystal: bright when clean, dim when good, grey and breaking when missed
  rune(q, e, u, dt) {
    const art = RUNE_ART[e.key] || RUNE_ART[SPELL_KEYS[(e.seed || 0) % 8]], ok = e.g === 'clean' || e.g === 'good', T = ok ? e.tones : MFX.ash;
    if (!art) return;
    const lift = Math.round(easeOut(Math.min(1, dt / 0.3)) * 8), x0 = Math.round(e.x - 3), y0 = Math.round(e.y - 3 - lift);
    mfxQuarter(q, u < 0.5 ? 1 : 1 - (u - 0.5) * 2);
    art.forEach((row, j) => { for (let i = 0; i < 7; i++) {
      if (row[i] !== '#') continue;
      if (!ok && hash2(i, j, e.seed) < u * 1.4) continue;          // a broken rune comes apart
      const bx = x0 + i + (!ok ? Math.round((hash2(i, j, 5) - 0.5) * u * 8) : 0), by = y0 + j;
      fxPx(q, bx + 1, by + 1, T[0]); fxPx(q, bx, by, e.g === 'clean' && u < 0.3 ? T[4] : T[3]);
    } });
    q.globalAlpha = 1;
  },
  // the mend's light gathering onto the crystal: motes from all round, drawn in faster as it builds
  lightGather(q, e, u, dt, t) {
    const at = mageCrystalAt(e.V, e.act, t), T = e.tones || MFX.light;
    for (let i = 0; i < 18; i++) {
      const ph = (dt * (1 + u * 1.5) + hash2(i, e.seed, 2)) % 1, r = (1 - ph) * (16 + hash2(i, e.seed, 3) * 14), a = hash2(i, e.seed, 4) * TAU + ph * 1.5;
      fxPx(q, Math.round(at.x + Math.cos(a) * r), Math.round(at.y + Math.sin(a) * r * 0.8), ph > 0.7 ? T[4] : ph > 0.35 ? T[3] : T[2]);
    }
  },
  // motes rising from the floor round (x, y)
  motes(q, e, u, dt) {
    for (let i = 0; i < e.n; i++) {
      const t0 = hash2(i, e.seed, 1) * 0.3, s = dt - t0;
      if (s < 0) continue;
      // (fall: drifting down onto (x, y) from above, as light rains on the party)
      const x = Math.round(e.x + (hash2(i, e.seed, 2) - 0.5) * e.w * 2 + Math.sin(s * 6 + i) * 1.5), y = Math.round(e.fall ? e.y + s * (30 + 20 * hash2(i, e.seed, 3)) : e.y - 4 - s * (30 + 20 * hash2(i, e.seed, 3)));
      const k = s / (e.life - t0);
      if (k > 1 || (k > 0.6 && (i + Math.floor(dt * 20)) % 2)) continue;
      fxPx(q, x, y, e.tones[k < 0.3 ? 4 : k < 0.6 ? 3 : 2]);
    }
  },
  // (v0.14.3) a wisp thrown as a comet: a bright head and a long tail of cold flame that flickers and
  // thins; a wisp that fizzled flies grey
  wispComet(q, e, u, dt) {
    const k = clamp(dt / e.fly, 0, 1), T = e.ok ? MFX.wisp : MFX.ash;
    if (k >= 1) return;
    const x = lerp(e.x0, e.x1, easeIn(k)), y = lerp(e.y0, e.y1, easeIn(k)) - Math.sin(Math.PI * k) * 6;
    // (v0.15.2: a wisp that was never made flies as a short grey sliver, no head)
    const ang = Math.atan2(e.y1 - e.y0, e.x1 - e.x0), cx = Math.cos(ang), cy = Math.sin(ang), L = Math.min(e.big ? 46 : e.ok ? 34 : 12, Math.hypot(x - e.x0, y - e.y0)), fr = Math.floor(dt * 60);
    if (!e.ok) { for (let s = 0; s < L; s++) if (s < 4 || hash2(s, fr, e.seed) > s / L) fxPx(q, Math.round(x - cx * s), Math.round(y - cy * s), s < 3 ? T[3] : T[2]); return; }
    for (let s = 0; s < L; s++) {
      const px = Math.round(x - cx * s), py = Math.round(y - cy * s + Math.sin(s * 0.5 + fr) * (s / L) * 1.5);
      if (s > 8 && hash2(s, fr, e.seed) < s / L * 0.6) continue;
      const c = s < 3 ? T[4] : s < 12 ? T[3] : T[2];
      fxPx(q, px, py, c);
      if (s < (e.big ? 16 : 10)) { fxPx(q, px, py - 1, s < 5 ? T[3] : T[2]); fxPx(q, px, py + 1, T[1]); }
    }
    const X = Math.round(x), Y = Math.round(y), r = e.big ? 2 : 1;
    q.fillStyle = T[1]; q.fillRect(X - r - 1, Y - r - 1, r * 2 + 3, r * 2 + 3);
    q.fillStyle = T[3]; q.fillRect(X - r, Y - r, r * 2 + 1, r * 2 + 1);
    fxPx(q, X, Y, T[4]); if (e.big) { fxPx(q, X + 1, Y, T[4]); fxPx(q, X, Y - 1, T[4]); }
  },
  // a burst of light: rays shooting out from a hot middle and burning back from their inner ends, a ring
  // breaking up behind them (multi: each ray in one of her five elements)
  wispBurst(q, e, u, dt) {
    const g = easeOut(clamp(dt / 0.08, 0, 1));
    for (let i = 0; i < e.n; i++) {
      const T = e.multi ? MFX[MFX_ELS[i % 5]] : e.tones, a = i / e.n * TAU + hash2(i, e.seed, 1) * 0.4, L = e.r * (0.6 + 0.6 * hash2(i, e.seed, 2)) * g, in0 = L * clamp((u - 0.2) / 0.8, 0, 1);
      for (let s = Math.floor(in0); s < L; s++) fxPx(q, Math.round(e.x + Math.cos(a) * s), Math.round(e.y + Math.sin(a) * s), s < L * 0.4 ? T[4] : s < L * 0.75 ? T[3] : T[2]);
    }
    const T = e.multi ? MFX.light : e.tones;
    if (u < 0.3) { q.fillStyle = T[3]; q.fillRect(Math.round(e.x) - 2, Math.round(e.y) - 2, 5, 5); fxPx(q, Math.round(e.x), Math.round(e.y), '#ffffff'); }
    if (u > 0.15 && u < 0.7) for (let i = 0; i < 20; i++) { if (hash2(i, e.seed, 4) < u) continue; const a = i / 20 * TAU, r = e.r * 0.9 * easeOut(u); fxPx(q, Math.round(e.x + Math.cos(a) * r), Math.round(e.y + Math.sin(a) * r * 0.8), T[3]); }
  },
  // Frost Lance's charge: ribbons of frost sweeping round the open book, wider as it builds, shards of
  // ice spinning in a spiral through them, and at the end the spear's point forming on the book
  iceSwirl(q, e, u, dt, t) {
    // (v0.14.4: smaller and slower to grow with each key missed so far)
    const pn = mfxPower(e.act, t), at = mageCrystalAt(e.V, e.act, t), T = MFX.frost, R = (8 + 12 * u) * lerp(0.55, 1, pn);
    for (let r = 0; r < 2; r++) {
      const a0 = t * 7 + r * Math.PI;
      for (let i = 0; i < 20; i++) {
        const a = a0 + i * 0.11, x = at.x + 4 + Math.cos(a) * R, y = at.y - 6 + Math.sin(a) * R * 0.55, lead = i > 15;
        fxPx(q, Math.round(x), Math.round(y), lead ? T[4] : i > 8 ? T[3] : T[2]);
        if (i > 6) fxPx(q, Math.round(x), Math.round(y) + 1, i > 13 ? T[3] : T[1]);
      }
    }
    for (let i = 0; i < 9; i++) {
      const a = t * 4 + i * 0.7, r = R * (0.5 + 0.6 * hash2(i, e.seed, 1)) + Math.sin(t * 3 + i) * 3, x = Math.round(at.x + 4 + Math.cos(a) * r), y = Math.round(at.y - 6 + Math.sin(a) * r * 0.6);
      fxPx(q, x, y - 1, T[3]); fxPx(q, x - 1, y, T[2]); fxPx(q, x + 1, y, T[2]); fxPx(q, x, y + 1, T[2]); fxPx(q, x, y, T[4]);
    }
    // the lance itself, grown a step a key (mfxLanceHeld)
    const H = mfxLanceHeld(e.V, e.act, t);
    if (H.g > 0) mfxIcicle(q, H.hx, H.hy, H.cx, H.cy, H.L, H.H, 3, Math.floor(t * 15), H.B);
  },
  // the spear in flight: huge and jagged, two swooshes of frost behind it, shards shed along its path
  iceSpear(q, e, u, dt) {
    const k = clamp(dt / e.fly, 0, 1), T = MFX.frost;
    if (k >= 1) return;
    const ang = Math.atan2(e.y1 - e.y0, e.x1 - e.x0), cx = Math.cos(ang), cy = Math.sin(ang), ek = easeIn(k), hx = lerp(e.x0, e.x1, ek), hy = lerp(e.y0, e.y1, ek);
    // (e.s: its size, from how well the charge went; small, it has no swooshes)
    // (v0.14.6: it flies at the size it was held at, e.L by e.H)
    const sz = e.L / MFX_LANCE_L, L = e.L, back = Math.hypot(hx - e.x0, hy - e.y0), sw = 90 * sz;
    // the swooshes: crescents of frost along the path behind it
    if (sz > 0.5) for (const sd of [-1, 1]) for (let s = 10; s < Math.min(back, sw); s += 1) {
      const w = Math.sin(s / sw * Math.PI) * 10 * sz * sd, x = Math.round(hx - cx * s - cy * w), y = Math.round(hy - cy * s + cx * w);
      if (hash2(s, sd + 3, Math.floor(dt * 60)) < 0.25) continue;
      fxPx(q, x, y, s < 40 ? T[3] : T[2]);
    }
    for (let i = 0; i < Math.round(6 * sz); i++) { const s = 20 + i * 12 + hash2(i, 9, 2) * 6; if (s > back) break; fxPx(q, Math.round(hx - cx * s), Math.round(hy - cy * s + 3 + hash2(i, 3, 7) * 6 + dt * 40), T[3]); }
    mfxIcicle(q, hx, hy, cx, cy, L, e.H, 3, Math.floor(dt * 30), e.B);
  },
  // Frost Lance's impact: spikes of ice bursting up out of the floor across the target, the tallest near
  // the middle, each straining up on its own moment and leaning away from the middle, lit on one face and
  // shadowed on the other, over a patch of frost; at the end they sink back in quarters
  // (v0.14.5) Clusters of crystals (mfxCrystal) instead of single spikes: each a tall one and two or
  // three more fanning out from its root at their own angles; the biggest cluster in the middle, with the
  // lance's own crystal standing out of it back toward her; diamonds of ice thrown up tumbling round them.
  iceField(q, e, u, dt) {
    const T = MFX.frost, S = [], up = -Math.PI / 2;
    const cluster = (x, y, H, lean, t0, m, sd) => {
      for (let j = 0; j < m; j++) {
        const h = hash2(j, sd, 21), side = j % 2 ? 1 : -1;
        S.push({ x: x + (j ? side * (1 + 3 * h) : 0), y: y + (j ? Math.round((hash2(j, sd, 22) - 0.5) * 5) : 0), a: up + lean + (j ? side * (0.32 + 0.38 * h) : 0),
          len: H * (j ? 0.42 + 0.32 * hash2(j, sd, 23) : 1), w: Math.max(3, H * (j ? 0.24 : 0.3)), t0: t0 + j * 0.03, seed: sd * 7 + j });
      }
    };
    // the middle, and the lance's crystal leaning back out of it toward her (she is to the left)
    cluster(e.x, e.y + 1, e.h * 1.15, 0.05, 0, e.n > 6 ? 4 : 2, e.seed);
    if (e.n > 6) S.push({ x: e.x - 2, y: e.y - 2, a: -Math.PI + 0.62, len: e.h * 1.35, w: Math.max(4, e.h * 0.26), t0: 0.01, seed: e.seed + 99 });
    const nc = Math.max(0, Math.round((e.n - 4) / 3));
    for (let c = 0; c < nc; c++) {
      let off = ((c + 0.5) / nc * 2 - 1) * e.w + (hash2(c, e.seed, 1) - 0.5) * 8;
      if (Math.abs(off) < 7) off = Math.sign(off || 1) * 7;
      const d = Math.min(1, Math.abs(off) / e.w), H = e.h * (1 - 0.5 * d) * (0.6 + 0.4 * hash2(c, e.seed, 3));
      cluster(e.x + off, e.y + Math.round((hash2(c, e.seed, 2) - 0.5) * 7), H, Math.sign(off) * (0.12 + 0.45 * d), d * 0.1 + hash2(c, e.seed, 4) * 0.04, 2 + Math.floor(hash2(c, e.seed, 5) * 2.5), e.seed + 10 + c);
    }
    S.sort((p, r) => p.y - r.y);
    // the frost patch under them
    mfxQuarter(q, u < 0.8 ? 0.5 : 0.5 * (1 - (u - 0.8) / 0.2));
    for (let y = -4; y <= 4; y++) { const w = e.w * 1.2 * Math.sqrt(1 - (y / 5) * (y / 5)); for (let x = -w; x <= w; x += 2) if ((Math.round(x) + y) % 2 === 0) fxPx(q, Math.round(e.x + x), e.y + y, y < 0 ? T[2] : T[1]); }
    q.globalAlpha = 1;
    const sink = u > 0.78 ? Math.ceil((1 - (u - 0.78) / 0.22) * 4) / 4 : 1;
    // each crystal bursts up on its own moment (narrow as it starts), and at the end they sink in quarters
    for (const s of S) {
      const g = easeOut(clamp((dt - s.t0) / 0.1, 0, 1)), L = s.len * g * sink;
      if (L < 2) continue;
      mfxCrystal(q, s.x, s.y, s.a, L, s.w * (0.55 + 0.45 * g), s.seed);
    }
    // diamonds of ice thrown up out of it, tumbling and falling back
    const nChip = Math.round(e.n * 0.8);
    for (let i = 0; i < nChip; i++) {
      const t0 = 0.02 + hash2(i, e.seed, 41) * 0.08, s = dt - t0;
      if (s < 0 || s > 0.8) continue;
      const vx = (hash2(i, e.seed, 42) - 0.45) * 150, vy = -(70 + 120 * hash2(i, e.seed, 43));
      const x = e.x + (hash2(i, e.seed, 44) - 0.5) * e.w + vx * s, y = e.y - 8 - hash2(i, e.seed, 45) * e.h * 0.6 + vy * s + 240 * s * s;
      if (y > e.y || (s > 0.55 && (i + Math.floor(dt * 20)) % 2)) continue;
      mfxChip(q, x, y, i + Math.floor(dt * 12), hash2(i, e.seed, 46) < 0.35);
    }
  },
  // freezing mist rolling out along the floor from where it struck, in dithered quarters
  frostMist(q, e, u, dt) {
    const T = MFX.frost, f = Math.floor(dt * 8);
    mfxQuarter(q, 0.5 * (u < 0.6 ? 1 : 1 - (u - 0.6) / 0.4));
    for (let y = -7; y <= 3; y++) {
      const w = e.w * (0.6 + 0.4 * easeOut(Math.min(1, dt / 0.4))) * (1 - Math.abs(y + 2) / 8);
      for (let x = -w; x <= w; x += 1) {
        const X = Math.round(e.x + x + Math.sign(x) * dt * 14);
        if (hash2(X >> 1, y, f + e.seed) < 0.55) continue;
        fxPx(q, X, e.y + y, y < -3 ? T[3] : T[4]);
      }
    }
    q.globalAlpha = 1;
  },
  // Storm Lattice comes down: storm clouds rolling in at the top of the screen, a pillar of lightning from
  // them to the floor with a white core and jagged edges, forks thrown off it, gone in a flicker
  // (v0.14.4: e.k sizes it, fewer clouds, a thinner pillar and fewer forks the worse the charge went;
  // e.fizzle: one thin crooked bolt sputtering down onto it from just over it, no clouds)
  stormPillar(q, e, u, dt) {
    const S = MFX.storm, f = Math.floor(dt * 30), top = -LPAD, k = e.k === undefined ? 1 : e.k;
    if (e.fizzle) {
      if (u > 0.6 || f % 3 === 2) return;
      mfxBolt(q, e.x + (hash2(f >> 1, 1, e.seed) - 0.5) * 8, e.fy - 70, e.x, e.fy, [S[0], S[1], MFX.ash[3], S[2], S[3]], e.seed + (f >> 1), 1);
      return;
    }
    // the clouds
    mfxQuarter(q, u < 0.7 ? 0.75 : 0.75 * (1 - (u - 0.7) / 0.3));
    for (let i = 0; i < Math.round(4 + 12 * k); i++) {
      const cx = e.x + (hash2(i, e.seed, 1) - 0.5) * (60 + 110 * k), cy = top + 6 + hash2(i, e.seed, 2) * 22, r = 9 + hash2(i, e.seed, 3) * 12;
      for (let y = -r; y <= r; y++) { const w = Math.sqrt(r * r - y * y); mfxRow(q, cx - w, cx + w, cy + y * 0.6, y > r * 0.4 ? S[1] : S[0]); }
    }
    q.globalAlpha = 1;
    if (u > 0.55 && f % 2) return;
    const W = 2 + 5 * k, w = u < 0.3 ? W : Math.max(1, W * (1 - (u - 0.3) / 0.7)), grow = easeIn(clamp(dt / 0.05, 0, 1)), bottom = top + (e.fy - top) * grow;
    for (let y = top + 20; y <= bottom; y++) {
      const off = Math.round((hash2(Math.floor(y / 5), f >> 1, e.seed) - 0.5) * 4);
      mfxRow(q, e.x + off - w - 1, e.x + off + w + 1, y, S[1]);
      mfxRow(q, e.x + off - w, e.x + off + w, y, S[2]);
      if (w > 2) mfxRow(q, e.x + off - w + 2, e.x + off + w - 2, y, S[3]);
      mfxRow(q, e.x + off - 1, e.x + off + 1, y, S[4]);
    }
    if (u < 0.6) for (let j = 0; j < Math.round(1 + 5 * k); j++) {
      const y0 = lerp(top + 30, e.fy - 10, hash2(j, f >> 1, e.seed + 5)), sd = j % 2 ? 1 : -1;
      mfxBolt(q, e.x, y0, e.x + sd * (18 + hash2(j, 3, e.seed) * 26), y0 + 14 + hash2(j, 4, e.seed) * 18, S, e.seed + j * 7 + (f >> 1), 1);
    }
  },
  // Tidemend's first stage: water swirling up round their feet, crests catching the light, drops flung off
  waterSwirl(q, e, u, dt) {
    const T = MFX.water, grow = easeOut(clamp(dt / 0.2, 0, 1));
    for (let k = 0; k < 44; k++) {
      const a = dt * 10 + k * 0.28, r = 20 - k * 0.16, lift = k * 0.5 * grow, front = Math.sin(a) > 0;
      const x = Math.round(e.x + Math.cos(a) * r * grow), y = Math.round(e.y - lift + Math.sin(a) * 5 * grow);
      mfxQuarter(q, front ? 1 : 0.5);
      fxPx(q, x, y, k % 5 === 0 && front ? T[4] : front ? T[3] : T[2]); fxPx(q, x, y + 1, T[1]);
    }
    q.globalAlpha = 1;
    for (let i = 0; i < 8; i++) { const a = hash2(i, e.seed, 1) * TAU, s = dt * 50; fxPx(q, Math.round(e.x + Math.cos(a) * (18 + s)), Math.round(e.y - 6 - s * 0.6 + dt * dt * 120), T[3]); }
  },
  // Tidemend's rain: a column coming down on them from the top of the screen, faint and see-through, with
  // hard edges and streaks of falling water and glints in it, fading in quarters
  // (e.top: where it starts, else the top of the screen; e.thin: a drizzle, drops only, no column)
  rainColumn(q, e, u, dt) {
    const T = MFX.water, top = e.top === undefined ? -LPAD : e.top, H = e.y - top, grow = easeIn(clamp(dt / 0.12, 0, 1)), fade = u < 0.7 ? 1 : Math.ceil((1 - (u - 0.7) / 0.3) * 4) / 4;
    const bottom = top + H * grow;
    if (!e.thin) {
      mfxQuarter(q, 0.25 * fade);
      for (let y = top; y <= bottom; y++) if (y % 2 === 0) mfxRow(q, e.x - e.w, e.x + e.w, y, T[2]);
      mfxQuarter(q, 0.5 * fade);
      for (let y = top; y <= bottom; y++) { fxPx(q, Math.round(e.x - e.w), y, T[3]); fxPx(q, Math.round(e.x + e.w), y, T[3]); }
    }
    mfxQuarter(q, fade);
    for (let i = 0; i < e.n; i++) {
      const x = Math.round(e.x + (hash2(i, e.seed, 1) - 0.5) * 2 * (e.w - 2)), len = 6 + Math.round(hash2(i, e.seed, 2) * 8);
      const y = Math.round(top + ((dt * 300 + hash2(i, e.seed, 3) * H) % H));
      if (y > bottom) continue;
      for (let s = 0; s < len; s++) fxPx(q, x, y - s, s === 0 ? T[4] : s < 4 ? T[3] : T[2]);
    }
    if (!e.thin) for (let i = 0; i < 6; i++) { if ((Math.floor(dt * 10) + i) % 3) continue; const x = Math.round(e.x + (hash2(i, e.seed, 7) - 0.5) * 2 * e.w), y = Math.round(top + hash2(i, Math.floor(dt * 10), e.seed) * H * 0.9); fxPx(q, x, y, T[4]); fxPx(q, x - 1, y, T[3]); fxPx(q, x + 1, y, T[3]); fxPx(q, x, y - 1, T[3]); fxPx(q, x, y + 1, T[3]); }
    q.globalAlpha = 1;
  },
  // green sparks of healing, little crosses rising off them and going out
  plusMotes(q, e, u, dt) {
    const T = MFX.wind;
    for (let i = 0; i < e.n; i++) {
      const t0 = hash2(i, e.seed, 1) * 0.35, s = dt - t0;
      if (s < 0 || s > e.life - t0) continue;
      const k = s / (e.life - t0), x = Math.round(e.x + (hash2(i, e.seed, 2) - 0.5) * e.w * 2), y = Math.round(e.y - 8 - hash2(i, e.seed, 3) * 30 - s * 24);
      if (k > 0.7 && (i + Math.floor(dt * 20)) % 2) continue;
      const c = k < 0.4 ? T[4] : T[3];
      fxPx(q, x, y, c); fxPx(q, x - 1, y, T[2]); fxPx(q, x + 1, y, T[2]); fxPx(q, x, y - 1, T[2]); fxPx(q, x, y + 1, T[2]);
    }
  },
  // blocks of stone thrown up out of the floor round (x, y), tumbling back down and breaking (fall: they
  // only drop and break, the ward's tablets toppling)
  rockBurst(q, e, u, dt) {
    const E = MFX.earth;
    for (let i = 0; i < e.n; i++) {
      const sd = i % 2 ? 1 : -1, vx = sd * (14 + 30 * hash2(i, e.seed, 1)), vy = e.fall ? 0 : -(80 + 70 * hash2(i, e.seed, 2)), sz = 4 + Math.round(5 * hash2(i, e.seed, 3));
      const x0 = e.x + sd * (6 + 10 * hash2(i, e.seed, 4)), y0 = e.fall ? e.y - 14 - 6 * hash2(i, e.seed, 5) : e.y, x = Math.round(x0 + vx * dt), y = Math.round(Math.min(e.y, y0 + vy * dt + 320 * dt * dt));
      if (y >= e.y && dt > 0.15) { if (hash2(i, Math.floor(dt * 20), e.seed) < 0.5) { fxPx(q, x - 2, e.y - 1, E[2]); fxPx(q, x + 2, e.y, E[1]); } continue; }
      q.fillStyle = E[0]; q.fillRect(x - 1, y - sz - 1, sz + 2, sz + 2);
      q.fillStyle = E[2]; q.fillRect(x, y - sz, sz, sz);
      q.fillStyle = E[1]; q.fillRect(x + sz - 1, y - sz, 1, sz); q.fillRect(x, y - 1, sz, 1);
      fxPx(q, x, y - sz, E[3]);
    }
  },
  // Tailwind's first stage: a ring of wind round their feet, leaves caught in it
  windRing(q, e, u, dt) {
    const T = MFX.wind, grow = easeOut(clamp(dt / 0.15, 0, 1)) * (e.s || 1);          // (e.s: its size)
    for (let i = 0; i < 30; i++) {
      const a = dt * 12 + i / 30 * TAU, front = Math.sin(a) > 0;
      if (i % 5 === 4) continue;
      mfxQuarter(q, front ? 1 : 0.5);
      fxPx(q, Math.round(e.x + Math.cos(a) * 17 * grow), Math.round(e.y - 2 + Math.sin(a) * 5 * grow), front ? (i % 5 === 0 ? T[4] : T[3]) : T[2]);
    }
    q.globalAlpha = 1;
    for (let i = 0; i < Math.round(6 * (e.s || 1)); i++) mfxLeaf(q, e.x + Math.cos(dt * 9 + i) * 15 * grow, e.y - 4 - i * 2 + Math.sin(dt * 9 + i) * 4, i + Math.floor(dt * 12));
  },
  // Tailwind's whirlwind: a funnel of wind round them, wider at the top, rings of it spinning fast (the
  // half behind them dim), leaves flying round in it; at the end it unwinds upward
  tornado(q, e, u, dt) {
    // (e.s: how wide, from how well the charge went)
    const T = MFX.wind, grow = easeOut(clamp(dt / 0.2, 0, 1)), out = u > 0.75 ? (u - 0.75) / 0.25 : 0, N = 5, sz = e.s || 1;
    for (let j = 0; j < N; j++) {
      const h = j / (N - 1), y = e.y - 2 - h * e.h * grow - out * 20, r = (8 + h * 14) * sz, a0 = dt * 18 + j * 0.6;
      if (h < out) continue;
      for (let i = 0; i < 9; i++) {
        const a = a0 + i * 0.36, front = Math.sin(a) > 0;
        mfxQuarter(q, (front ? 1 : 0.5) * (1 - out));
        fxPx(q, Math.round(e.x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * 0.22), front ? (i > 11 ? T[4] : T[3]) : T[2]);
      }
    }
    // three broad ribbons of wind spiralling up through it, 2 px, bright in front and dim behind
    for (let rb = 0; rb < 3; rb++) for (let s = 0; s <= 90; s++) {
      const h = s / 90, a = h * 4 * Math.PI + dt * 14 + rb * TAU / 3, r = (8 + h * 14) * sz, front = Math.sin(a) > 0;
      if (h < out || h > grow) continue;
      const x = Math.round(e.x + Math.cos(a) * r), y = Math.round(e.y - 2 - h * e.h - out * 20 + Math.sin(a) * r * 0.22);
      mfxQuarter(q, (front ? 1 : 0.5) * (1 - out));
      fxPx(q, x, y, front ? (s % 9 === 0 ? T[4] : T[3]) : T[2]); fxPx(q, x, y + 1, front ? T[2] : T[1]);
    }
    q.globalAlpha = 1;
    for (let i = 0; i < e.n; i++) {
      const h = hash2(i, e.seed, 1), r = (8 + h * 14) * sz + 3, a = dt * 10 + i * 1.7, y = e.y - 4 - h * e.h * grow - out * 20;
      if (h < out) continue;
      mfxLeaf(q, e.x + Math.cos(a) * r, y + Math.sin(a) * r * 0.22, i + Math.floor(dt * 12));
    }
  },
  // wind streaming off behind them as the whirlwind goes: long streaks blowing back, and leaves
  windStreaks(q, e, u, dt) {
    const T = MFX.wind;
    mfxQuarter(q, u < 0.5 ? 1 : 1 - (u - 0.5) / 0.5);
    for (let i = 0; i < 7; i++) {
      const y = Math.round(e.y - 4 - hash2(i, e.seed, 1) * e.h), L = 18 + hash2(i, e.seed, 2) * 30, x0 = e.x - 6 - dt * 220 * (0.7 + 0.5 * hash2(i, e.seed, 3));
      for (let s = 0; s < L; s++) fxPx(q, Math.round(x0 - s), y + (s > L * 0.6 ? 1 : 0), s < 3 ? T[4] : s < L * 0.5 ? T[3] : T[2]);
    }
    q.globalAlpha = 1;
    for (let i = 0; i < 3; i++) mfxLeaf(q, e.x - 10 - dt * 160 - i * 12, e.y - 10 - i * 9 + Math.sin(dt * 10 + i) * 3, i + Math.floor(dt * 12));
  },
  // Tailwind's curl, flicked at the one she hastens: a little whirl of wind and a trail behind
  flick(q, e, u, dt) {
    const k = clamp(dt / e.fly, 0, 1), T = MFX.wind;
    if (k >= 1) return;
    const P = s => ({ x: Math.round(lerp(e.x0, e.x1, s)), y: Math.round(lerp(e.y0, e.y1, s) - Math.sin(Math.PI * s) * 14) });
    for (let s = 1; s <= 8; s++) { const p = P(Math.max(0, k - s * 0.04)); if (hash2(e.seed, s, Math.floor(dt * 60)) > 0.3) fxPx(q, p.x, p.y, T[s < 3 ? 3 : 2]); }
    const p = P(k);
    for (let j = 0; j < 7; j++) { const a = dt * 40 + j * 0.8, d = 1.5 + j * 0.4; fxPx(q, Math.round(p.x + Math.cos(a) * d), Math.round(p.y + Math.sin(a) * d * 0.8), j > 4 ? T[2] : T[3]); }
    fxPx(q, p.x, p.y, T[4]);
  },
  // her ward: an arc of cold light before her that takes the blow and breaks
  ward(q, e, u, dt) {
    const T = MFX.frost, n = 16, br = u > 0.35;
    for (let i = 0; i < n; i++) {
      const a = -1.1 + 2.2 * i / (n - 1), x = Math.round(e.x + Math.cos(a) * 8 + (br ? (hash2(i, e.seed, 1) - 0.3) * u * 14 : 0)), y = Math.round(e.y + Math.sin(a) * 14 + (br ? hash2(i, e.seed, 2) * u * 10 : 0));
      if (br && hash2(i, e.seed, 3) < (u - 0.35) * 1.8) continue;
      fxPx(q, x, y, e.g === 'clean' && u < 0.2 ? T[4] : T[3]); fxPx(q, x - 1, y, T[1]);
    }
  },
});
