'use strict';
// The mage's effects (v0.13.0). Pixel art like every other effect (sprite-library/vfx): whole pixels,
// short hand-picked ramps, see-through in quarters, hashed noise only, so drawing can never change a
// fight. Nothing just appears: a lance of ice grows on her crystal before it flies, frost pushes up out
// of the floor from where it struck, the storm's net is built a node a key, and the mend's light is drawn
// up into the crystal before it falls on the one it heals.
//
// The runes (docs/plan/done/04 section 4, the rolling reveal): only the next key of a spell is shown, a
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
// (2026-12-12, the user: "Leaves Frost Echo", then "Consumes Water Echo: ...") each finishes the line "Consumes Water Echo: "
const ECHO_TWIST = { frostLance: 'delays the target if no key is missed', stormLattice: 'hits all other enemies for half damage',
  mend: 'adds a small ward if the ally has none', stoneWard: 'wards hit back when they break', tailwind: 'also gives the ally 1 Focus',
  spiralWeave: 'each element held deals double damage. A Fire Echo has no effect.' };
const echoName = el => el.charAt(0).toUpperCase() + el.slice(1) + ' Echo';
// a spell's Echo lines for its card, one thing each. have: the Echoes she holds now (a fight's card), which light up
// the line they would feed
// (2026-12-30) a move's name, by the move: looked for once, not among all of them for every picture
const MOVE_ID = new WeakMap(), moveIdOf = m => { let k = m && MOVE_ID.get(m); if (m && (k === undefined || MOVES[k] !== m)) { k = Object.keys(MOVES).find(q => MOVES[q] === m); if (k !== undefined) MOVE_ID.set(m, k); } return k; };
function echoLines(m, have = null, any = false) {          // (any: plan 91, Any Echo Will Do)
  const L = [], id = moveIdOf(m);
  if (m.echo) L.push({ s: 'Leaves ' + echoName(m.echo) + ' if no key is missed', short: 'Leaves ' + echoName(m.echo), on: true });          // (short: beside the name on the Skills page, where there is no room for the rest)
  if (m.uses === 'all') L.push({ s: 'Consumes all Echoes: ' + ECHO_TWIST[id], on: !have || have.length > 0, tag: have && have.length ? 'YOU HAVE ' + have.length : '' });
  else if (m.uses) { const got = have && (have.includes(m.uses) || any && have.length > 0); L.push({ s: 'Consumes ' + (any ? 'any Echo' : echoName(m.uses)) + ': ' + (ECHO_TWIST[id] || 'stronger'), on: !have || got, tag: got ? 'READY' : '' }); }
  return L;
}
function echoesShown(V, u) {
  const a = V.F.act;
  let used = [];
  if (a && a.actor === u && (a.echo || a.echoes)) { const fin = a.blows[a.blows.length - 1]; if (fin && fin.at === null) used = a.echoes || [a.upTook || a.echo]; }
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
        Fx.kind('wispComet', { x0: from.x, y0: from.y, x1: c.x, y1: c.y, t0: T, fly: 0.12, life: 0.24, bow: [-15, 13, -24][d.from] || 0, big: ok && d.bolt === 2, ok, seed: i * 13 + 5 });
        Sfx.play('mgWispFly', T - t, ok && d.bolt === 2 ? 1 : 0);          // (2026-12-16: Sophie's sounds)
      }
      // Frost Lance: frost swirls round the book through the whole charge; then the spear crosses the stage
      // (v0.14.6: the lance grows a step with each key and is held at its full size before she throws it,
      // and the throw takes a quarter of a second; the user, "the throw is a bit fast, and it grows from
      // nothing to that size too quick, make it grow in each step/press in a more balanced way")
      if (d.lance) {
        const T0 = a.t0 + 0.4, T1 = b.L - MFX_LANCE_FLY;
        if (due('m-swirl' + i, T0)) { Fx.kind('iceSwirl', { act: a, V, t0: T0, life: T1 - T0, seed: 7 }); Sfx.span('mgFrostCharge', T0 - t, T1 - T0); }
        // (v0.89.0, plan 42: the frost sheet's gather) frost creeping in a ring round her feet, shards up along it a key at a time
        if (due('m-creep' + i, T0 - 0.1)) for (const k of ['frostCreep', 'frostCreepF']) Fx.kind(k, { act: a, x: a.actor.x, y: a.actor.y, r: 22, n: 13, end: T1, t0: T0 - 0.1, life: T1 - T0 + 0.4, seed: 5 });
        if (due('m-lance' + i, T1)) {
          // (nothing built: every key missed, and she throws only a little sliver of ice)
          const H = mfxLanceHeld(V, a, T1), c = V.contactAt(a), none = H.g <= 0;
          Fx.kind('iceSpear', { x0: none ? H.tx + 16 : H.hx, y0: none ? H.ty : H.hy, x1: c.x + 14, y1: c.y, t0: T1, fly: MFX_LANCE_FLY, life: MFX_LANCE_FLY + 0.02, seed: 3,
            L: none ? 16 : H.L, H: none ? 5 : H.H, B: none ? [1, 0, 1] : H.B });
          V.lights.push({ x: H.hx, y: H.hy, r: 20 + 20 * H.g, col: MFX_LIT.frost, a: 0.3 * H.g, t0: T1, life: 0.16 });
          Sfx.play('mgLanceThrow', T1 - t, none ? 0 : H.g);
        }
      }
      // Tidemend, Stone Ward, Tailwind: their element drawn onto the book through the whole charge
      if (d.mend || d.shell || d.flick) {
        const T0 = a.t0 + 0.5;
        // (v0.89.0, plan 42: the sheets' gathers) Tailwind: leaves pulled into a green spiral on the book; Stone Ward: the
        // ground cracking open under her as she charges it (and its light drawn onto the book, as Tidemend's)
        if (due('m-gather' + i, T0)) Sfx.span(d.mend ? 'mgWaterCharge' : d.flick ? 'mgWindCharge' : 'mgEarthCharge', T0 - t, b.L - T0), Fx.kind(d.flick ? 'windSpiral' : 'lightGather', { act: a, V, t0: T0, life: b.L - T0, seed: 3, tones: d.mend ? MFX.water : d.flick ? MFX.wind : MFX.earth });
        if (d.shell && due('m-crack' + i, T0)) Fx.kind('earthCracks', { x: a.actor.x + 2, y: a.actor.y + 1, r: 30, n: 6, slow: true, t0: T0, life: b.L - T0 + 0.5, seed: 4 });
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
        Sfx.play('mgFlick', T - t);
      }
      // Storm Lattice: the net over the enemy, a node a key; it pulls in on itself just before it drops
      if (d.storm && due('m-net', a.t0 + 0.4)) { Sfx.span('mgStormCharge', a.t0 + 0.4 - t, b.L - a.t0 - 0.4); const hy = V.artOf(tgt).hitY || 25; this.net = { a, t0: a.t0 + 0.4, x: tgt.x, y: tgt.y - hy - 6, R: Math.max(42, hy + 18) }; }
      if (d.storm && due('m-drop', b.L - 0.08) && this.net && this.net.a === a) { this.net.drop = b.L - 0.08; Sfx.play('mgNetPull', b.L - 0.08 - t); }
      // Spiral Weave: the strands leave the book one by one, each a moment before it strikes
      if (d.ult === 'star' && this.weave && this.weave.a === a && due('m-strand' + i, b.L - 0.1)) {
        if (this.weave.beam === undefined) { this.weave.beam = b.L - 0.1; Sfx.play('mgBeam', b.L - 0.1 - t); }
      }
    });
  },
  palmAt(V, a, t) {
    const v = V.of(a.actor), A = v.art, p = poseAt(actionKeys(a), A.poses, A.rest, t), h = A.palmAt(p);
    return { x: a.actor.x + h.x, y: a.actor.y + h.y - 1 };
  },

  // (her Echoes, the lights that circle her: js/echofx.js)
  // A blow of hers has landed (View.on): a press of the charge, or what the charge set off.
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
      Fx.kind('rune', { x: at.x, y: at.y - 6, key: b.key && SPELL_KEYS.includes(b.key) ? b.key : b.input, g, t0: T, life: 0.5, tones, el: m.el, seed: b.i });
      Sfx.play(hit ? 'runeHit' : 'runeBad', 0, SPELL_KEYS.indexOf(b.input));
      // (2026-12-16) the element building with each key, over the chime (Tidemend, Stone Ward and Tailwind: in buildKey)
      if (hit && d.beat && (m.name === 'Frost Lance' || m.name === 'Storm Lattice')) Sfx.play(m.name === 'Frost Lance' ? 'mgFrostKey' : 'mgStormKey', 0, a.blows.filter(q => q.def.beat).indexOf(b));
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
    // (WEAK! and RESISTED: js/weakhit.js says them for everybody's blows)
    if (d.bolt) {
      // a burst of cold light where the comet strikes
      if (hit) Fx.kind('mageBreak', { x: c.x, y: c.y, el: 'wisp', r: d.bolt === 2 ? 28 : 15, life: 0.26, t0: T });
      // (v0.89.1, plan 43: the frost breaks on it; it was a round burst of rays)
      if (!hit) Fx.kind('wispBurst', { x: c.x, y: c.y, t0: T, life: 0.16, n: 4, r: 5, tones: MFX.ash, seed: b.i * 7 });
      else Fx.kind('wispFrost', { x: c.x + 2, y: c.y + [-5, 6, 0][d.from], a: [0.35, -0.4, 0][d.from], r: d.bolt === 2 ? 30 : 18, n: d.bolt === 2 ? 11 : 7, t0: T, life: d.bolt === 2 ? 0.75 : 0.5, seed: b.i * 7 });
      if (hit && d.bolt === 2) Fx.kind('frostMist', { x: tx, y: ty, w: 26, t0: T + 0.05, life: 0.8, seed: 3 });
      if (hit) V.lights.push({ x: c.x, y: c.y, r: d.bolt === 2 ? 44 : 30, col: MFX_LIT.wisp, a: 0.28, t0: T, life: 0.14 });
      if (hit) Sfx.play('mgWispHit', 0, d.bolt === 2 ? 1 : 0); else Sfx.play('runeBad');
    }
    if (d.lance) {
      // the spear shatters through it: shards, a field of ice spikes bursting up out of the floor round it
      // (each on its own moment, leaning away from the middle), and freezing mist rolling along the floor
      // (fizzled: the little spear breaks on it, a couple of stubs of ice and a breath of frost)
      // (v0.14.9: as big as the lance that was built, a third for each piece; the user, "The bigger it is
      // the bigger the ice explosion should be")
      const k = mfxLanceHeld(V, a, T).g, fz = k <= 0;
      Sfx.play(fz ? 'runeBad' : 'mgLanceHit', 0, k);
      if (!fz) Fx.kind('mageBreak', { x: c.x, y: c.y, el: 'frost', r: 17 + 34 * k, life: 0.46, t0: T });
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
      Sfx.play(fz ? 'zap' : 'mgLatticeHit', 0, k);
      if (!fz) Fx.kind('mageBreak', { x: tx, y: c.y, el: 'storm', r: 22 + 33 * k, life: 0.48, t0: T });
      const S = MFX.storm;
      Fx.kind('stormPillar', { x: tx, fy: ty, t0: T - 0.04, life: fz ? 0.4 : 0.7, k, fizzle: fz, seed: 11 });
      // (v0.89.0, plan 42: the storm sheet) the burst of violet out of the floor where it strikes, and the sparks left
      // crawling on the floor after it (in place of the floor's crack)
      if (!fz) Fx.kind('stormBurst', { x: tx, y: ty, k, t0: T, life: 0.5, seed: 13 });
      Fx.kind('stormCrawl', { x: tx, y: ty + 1, r: fz ? 14 : 22 + 40 * k, k: fz ? 0 : k, t0: T + 0.05, life: fz ? 0.7 : 1.5, seed: 17 });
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
    if (hit) Sfx.play({ frost: 'mgFrostKey', storm: 'mgStormKey', water: 'mgWaterKey', earth: 'mgEarthKey', wind: 'mgWindKey' }[d.el] || 'mgFrostKey', 0, d.el === 'earth' ? 2 : d.el === 'water' ? 0 : 1);
    const U = HeroFx.ult;
    if (U && U.a === a) U.said.push({ t: T, g });          // (its hits: ultTally, js/skillfx.js)
    const W = this.weave && this.weave.a === a ? this.weave : null;
    if (W) W.rings.push({ i: b.i, n: W.rings.length, el: d.el, g, t0: T });
    const at = mageCrystalAt(V, a, T), Tn = hit ? mfxTones(d.el) : MFX.ash;
    Fx.sparks({ x: at.x, y: at.y - 2, dx: 0, dy: -1, n: hit ? (g === 'clean' ? 8 : 4) : 3, speed: 90, t0: T, tones: [Tn[4], Tn[3], Tn[2]] });
    if (hit) V.lights.push({ x: at.x, y: at.y, r: g === 'clean' ? 36 : 24, col: MFX_LIT[d.el] || MFX_LIT.wisp, a: g === 'clean' ? 0.3 : 0.16, t0: T, life: 0.2 });
  },

  // (v0.15.2) A key of Tidemend, Stone Ward or Tailwind built its piece: a burst where it appears.
  buildKey(V, a, b, T) {
    const B = this.build, n = a.blows.filter(q => q.input !== 'auto').indexOf(b), u = B.tgt, W = MFX.water, E = MFX.earth;
    Sfx.play(B.kind === 'tide' ? 'mgWaterKey' : B.kind === 'ward' ? 'mgEarthKey' : 'mgWindKey', 0, n);          // (2026-12-16) the piece built, in its element
    if (B.kind === 'tide') {
      if (n === 0) { Fx.ring({ x: u.x, y: u.y, t0: T, r0: 4, r1: 22, life: 0.35, tones: [W[4], W[3], W[1]] }); Fx.kind('shards', { x: u.x, y: u.y - 2, n: 8, life: 0.4, t0: T, speed: 90, spread: 1.4, ang: -90, cols: [W[0], W[1], W[2], W[3], W[4], W[4]], floorY: u.y + 2 }); }
      else V.lights.push({ x: u.x, y: u.y - MFX_CLOUD + 8, r: 40, col: MFX_LIT.water, a: 0.2, t0: T, life: 0.3 });
    } else if (B.kind === 'ward') {
      for (const p of V.F.units.filter(q => q.side === 'hero' && !q.down)) {
        if (n === 0) {
          // (v0.89.0, plan 42: the earth sheet) the floor cracks open under them, spikes of rock burst up in front of them
          // and crumble to rubble, and dust rolls out low (the stones that will circle them come up out of it)
          Fx.kind('earthCracks', { x: p.x, y: p.y + 1, r: 26, n: 6, t0: T, life: 1.1, seed: 21 + p.id });
          Fx.kind('earthSpikes', { x: p.x, y: p.y + 2, r: 16, h: 24, n: 5, front: true, t0: T, life: 0.8, seed: 23 + p.id });
          Fx.kind('earthDust', { x: p.x, y: p.y + 3, n: 9, w: 24, s: 1.4, t0: T + 0.05, life: 0.85, seed: 25 + p.id });
          void E;
        } else if (n === 1) Fx.kind('earthDust', { x: p.x, y: p.y + 2, n: 6, w: 16, s: 0.8, t0: T, life: 0.6, seed: 27 + p.id });
        else Fx.ring({ x: p.x, y: p.y - 10, t0: T, r0: 8, r1: 26, ry: 0.24, life: 0.3, tones: [MFX.light[4], MFX.light[3], MFX.light[1]] });
      }
      if (n === 0) { V.shake = { t0: T, amp: 2, down: true, len: 0.2 }; }
    } else if (B.kind === 'wind') {
      if (n === 0) { Fx.dust({ x: u.x - 8, y: u.y, dir: -1, n: 3, t0: T }); Fx.dust({ x: u.x + 8, y: u.y, dir: 1, n: 3, t0: T }); }
    }
  },

  // Tidemend lets go (v0.15.2: what was built makes it): the rain falls out of the cloud (none built, no
  // rain, the pool's water surges up round them instead), the pool's ripples run out (none built, one
  // small ring), and green sparks of healing rise off them, more the more was built. Nothing built: a
  // short drizzle from just over them.
  mendLands(V, e) {
    const a = e.act, T = e.t, u = a.target, W = MFX.water, B = mfxBuilt(a, T), pool = (B[0] || 0) >= 1, cloud = (B[1] || 0) >= 1, k = mfxShare(a, T), fz = k <= 0;
    if (!fz) Fx.kind('mageBlessing', { x: u.x, y: u.y, el: 'water', h: V.of(u).art.tall || 40, k, life: 0.68, t0: T + 0.28 });
    Sfx.play(cloud ? 'mgRain' : 'mgCrown', 0.02, fz ? 0.2 : k); if (cloud && pool) Sfx.play('mgCrown', 0.24, k); Sfx.play('mgHeal', 0.35, fz ? 0 : k);          // (2026-12-16)
    if (cloud) Fx.kind('rainColumn', { x: u.x, y: u.y, w: pool ? 20 : 15, n: pool ? 40 : 26, t0: T, life: 0.95, seed: 5, top: u.y - MFX_CLOUD + 10 });
    else if (pool) Fx.kind('waterSwirl', { x: u.x, y: u.y, t0: T, life: 0.6, seed: 5 });
    else Fx.kind('rainColumn', { x: u.x, y: u.y, w: 9, n: 7, t0: T, life: 0.6, seed: 5, top: u.y - 64, thin: true });
    // (v0.89.1, plan 43: the pool rises in a crown round them as the water reaches it, and one ripple runs out)
    if (pool) for (const back of [true, false]) Fx.kind('tideCrown', { x: u.x, y: u.y + 1, r: 17, back, floor: back, t0: T + 0.24, life: 0.62, seed: 6 });
    Fx.ring({ x: u.x, y: u.y, t0: T + 0.3, r0: 6, r1: pool ? 34 : 14, life: 0.5, tones: [W[4], W[3], W[1]] });
    Fx.kind('plusMotes', { x: u.x, y: u.y, w: 14, n: fz ? 3 : Math.round(4 + 8 * k), t0: T + 0.35, life: 0.8, seed: 9 });
    V.lights.push({ x: u.x, y: u.y - 30, r: 24 + 26 * k, col: MFX_LIT.water, a: 0.06 + 0.18 * k, t0: T, life: 0.7 });
    V.num(u, null, 0, '+' + e.heal, 'mend', T + 0.12, { by: a.actor });
  },

  // Stone Ward lets go (v0.15.2): what was built while she charged stays round each of the party as the
  // ward (drawTablets): the stones, the tablets, the gold ring, whichever were made. The ring flashes as
  // it binds them; nothing built, only a little dust.
  shellLands(V, e) {
    const a = e.act, T = e.t, B = mfxBuilt(a, T).map(x => (x >= 1 ? 1 : 0)), k = mfxShare(a, T), G = MFX.light;
    Sfx.play('mgStoneSet', 0.02, k);          // (2026-12-16)
    this.risen = this.risen || {};
    V.F.units.filter(u => u.side === 'hero' && !u.down).forEach((u, i) => {
      const T1 = T + i * 0.06;
      this.risen[u.id] = { B };
      if (k > 0) Fx.kind('mageBlessing', { x: u.x, y: u.y, el: 'earth', h: V.of(u).art.tall || 40, k, life: 0.48, t0: T1 });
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
    if (gone) { Fx.kind('rockBurst', { x: u.x, y: u.y, n: 4, t0: e.t, life: 0.6, seed: 33 + u.id, fall: true }); Fx.kind('earthDust', { x: u.x, y: u.y + 2, n: 8, w: 22, s: 1, t0: e.t + 0.18, life: 0.8, seed: 35 + u.id }); }          // (v0.89.0: the sheet's dust)
    Sfx.play(gone ? 'mgWardBreak' : 'mgWardChip');          // (2026-12-16: stone, not her frost-glass ward)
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
    if (curl || ring) Fx.kind('mageBlessing', { x: u.x, y: u.y, el: 'wind', h: curl ? (tv.art.tall || 40) + 8 : 16, k, life: 0.55, t0: T });
    Sfx.play('mgTornado', 0, curl ? k : ring ? 0.4 : 0);          // (2026-12-16: it had no sound of its own)
    if (curl) Fx.kind('tornado', { x: u.x, y: u.y, h: ((tv.art.tall || 40) + 18) * (ring ? 1 : 0.8), n: ring ? 10 : 6, s: ring ? 1 : 0.75, t0: T, life: ring ? 0.85 : 0.7, seed: 17 });
    // (v0.89.0, plan 42: the wind sheet's last row) its bands loosening and torn leaves drifting down after it
    if (curl || ring) Fx.kind('leafDrift', { x: u.x, y: u.y, h: (tv.art.tall || 40) + 10, n: curl ? 7 : 4, s: ring ? 1 : 0.75, t0: T + (curl ? 0.6 : 0.3), life: 1.1, seed: 19 });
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
    else Sfx.play('mgStrand', 0, Math.max(0, ['frost', 'storm', 'water', 'earth', 'wind'].indexOf(el)));
    const cols = [Tn[0], Tn[1], Tn[2], Tn[3], Tn[4], Tn[4]];
    [a.target].concat((e.splash || []).map(s => s.unit)).forEach((u, j) => {
      const y = u.y - (V.of(u).art.hitY || 25), t0 = T + j * 0.02, x = fightElement(u, d, a.move);
      if (!hit) { Fx.sparks({ x: u.x, y, dx: 0, dy: 1, n: 3, speed: 60, t0, tones: MFX.ash.slice(2) }); return; }
      WeakHit.show(V, u, el, x, T, a);
      if (el === 'frost') {
        Fx.kind('shards', { x: u.x, y, n: Math.round(6 + 8 * k), life: 0.5, t0, speed: 170, spread: 1.6, ang: -90, cols });
        Fx.kind('frostBloom', { x: u.x, y: u.y, n: Math.round(3 + 3 * k), r: 14, t0: t0 + 0.03, life: 0.9, seed: 3 + u.id });
      } else if (el === 'storm') {
        Fx.sparks({ x: u.x, y, dx: 0, dy: -1, n: Math.round(6 + 8 * k), speed: 190, t0, tones: [Tn[4], Tn[3], Tn[2]] });
        // (v0.89.0, plan 42: small takes of the storm sheet's impact and after)
        Fx.kind('stormBurst', { x: u.x, y: u.y, k: 0.3 * k, t0, life: 0.4, seed: 7 + u.id });
        Fx.kind('stormCrawl', { x: u.x, y: u.y + 1, r: 18, k: 0.3, t0: t0 + 0.05, life: 0.9, seed: 9 + u.id });
      } else if (el === 'water') {
        Fx.kind('shards', { x: u.x, y, n: Math.round(8 + 8 * k), life: 0.55, t0, speed: 150, spread: 2.4, ang: -90, cols });
        Fx.ring({ x: u.x, y: u.y, t0, r0: 6, r1: 26, life: 0.4, tones: [Tn[4], Tn[3], Tn[1]] });
        Fx.kind('waterSpout', { x: u.x + 4, y: u.y + 1, h: 26 + 10 * k, w: 4, t0, life: 0.5, seed: 3 + u.id });          // (v0.89.0)
      } else if (el === 'earth') {
        Fx.kind('shards', { x: u.x, y, n: Math.round(8 + 8 * k), life: 0.6, t0, speed: 160, spread: 2, ang: -90, cols });
        // (v0.89.0, plan 42: the earth sheet) a spike of rock bursting up under it, dust rolling out
        Fx.kind('earthSpikes', { x: u.x + 2, y: u.y + 2, r: 9, h: 22 + 10 * k, n: 4, t0, life: 0.7, seed: 5 + u.id });
        Fx.kind('earthDust', { x: u.x, y: u.y + 3, n: 8, w: 22, s: 1.2, t0: t0 + 0.03, life: 0.8, seed: 7 + u.id });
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
    Sfx.play('mgKnot', 0, hit ? 1 : 0.2);
    // (v0.89.1, plan 43: it comes undone as a pinwheel, an arm for each element whose key was in time; it was a burst of rays
    // and five dotted rings, and a white flash)
    Fx.kind('weaveWheel', { x: a.target.x, y: c.y - 2, floorY: a.target.y, r: hit ? 56 : 26, els: a.blows.filter(b => b.def.el && b.def.beat && (b.grade === 'clean' || b.grade === 'good')).map(b => b.def.el), t0: T, life: 1.05 });
    Fx.ring({ x: a.target.x, y: a.target.y, t0: T + 0.04, r0: 8, r1: hit ? 62 : 24, life: 0.5, tones: [MFX.light[4], MFX.light[3], MFX.light[1]] });
    HeroFx.flashes.push({ t0: T, life: 0.1, col: '#b8c8ff', a: hit ? 0.12 : 0.05 });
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
    Fx.kind('frostBloom', { x: Math.round(av.x), y: Math.round(av.y), n: 8, r: 24, t0: t1 + 0.03, life: 1.2, seed: 31 });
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
      up.forEach((mo, j) => mfxBud(q, P[j].x, P[j].y, mo.g === 'clean' ? 1 : 0, Math.floor(t * 12) + j * 3));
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
    // (v0.89.0, plan 42) and an orb of static gathering on her open book as the net is built, gone as it drops
    if (!N.drop || t < N.drop) { const at = mageCrystalAt(V, N.a, t), k = mfxShare(N.a, t); if (k > 0) mfxStormOrb(q, at.x + 3, at.y - 7, 1.5 + 3 * k * easeOut(clamp((t - N.t0) / 0.3, 0, 1)), Math.floor(t * 15), 3); }
  },

  // Over the HUD: the rune of the next key over her head, the frame closing on it as its beat comes.
  drawUI(t) {
    const F = App.F, a = F.act;
    if (!a || !this.caster(a.actor) || (a.move.kind !== 'cast' && !a.move.qKeys)) return;          // (v0.85.1: qKeys, her Q Q Q basic attack)
    const V = View, v = V.of(a.actor), top = a.move.ally ? { x: 430, y: 152 } : { x: V.cueSpot().x, y: 132 };          // (v0.86.1: it stands still. 2026-12-13: a little lower than the others', for the light's hops over it; on a spell for her own side the camera comes in on her, under that spot, so its keys stand on the open ground to the right)
    const g = UI.g;
    // the spell's name
    const q0 = t - a.t0;
    if (q0 < 2.4 + (a.read || 0)) uiText(a.move.name.toUpperCase(), top.x, top.y + 25, { color: HY.cream, edge: 'line', align: 'center', track: 1 });
    const P = a.blows.filter(q => q.input !== 'auto');          // (v0.14.2: what lands by itself has no key)
    // (v0.15.3) the keys over her head, each spell in its own rhythm (moves.js qte; skillfx.js qteDraw)
    if (P.length) cueBox(top.x - P.length * 12 - 6, top.x + P.length * 12 + 6, top.y - 14, top.y + 27);
    qteDraw(t, a, P, { at: top, hop: true });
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
    // (v0.89.0, plan 42: the storm sheet's gather) each node an orb of violet static with curling threads off it,
    // swelling as it is made
    mfxStormOrb(q, p.x, p.y, big ? 4 + (t - nd.t0) * 20 : 3 + ((f + j) % 4 === 0 ? 1 : 0), f, 7 + j * 5);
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

// Tapered pixel ribbon along a quadratic curve. The two edges catch
// different amounts of light, with a white seam down the middle.
function mfxRibbon(q, T, x, y, cx, cy, ex, ey, width) {
  const steps = Math.ceil(Math.hypot(cx - x, cy - y) + Math.hypot(ex - cx, ey - cy));
  for (let i = 0; i < steps; i++) {
    const t = i / steps, dx = lerp(cx - x, ex - cx, t), dy = lerp(cy - y, ey - cy, t);
    const len = Math.hypot(dx, dy) || 1;
    const px = lerp(lerp(x, cx, t), lerp(cx, ex, t), t);
    const py = lerp(lerp(y, cy, t), lerp(cy, ey, t), t);
    const w = Math.round(width * 4 * t * (1 - t));
    for (let j = -w; j <= w; j++) {
      fxPx(q, Math.round(px - j * dy / len), Math.round(py + j * dx / len),
        T[j === 0 ? 4 : j === w ? 1 : j < 0 ? 3 : 2]);
    }
  }
}

Object.assign(FX_KINDS, {
  // A short, bright contact followed by a hollow silhouette around the target.
  mageBreak(q, e, u) {
    const T = MFX[e.el], x = Math.round(e.x), y = Math.round(e.y);
    const storm = e.el === 'storm', wisp = e.el === 'wisp';
    const reach = e.r * (0.24 + 0.94 * easeOut(u / 0.55) + 0.12 * u);
    const n = storm ? 8 : wisp ? 3 : 6;
    mfxQuarter(q, 1 - smooth((u - 0.58) / 0.42));
    for (let i = 0; i < n; i++) {
      const a = TAU * i / n + (storm ? 0.38 : wisp ? u * 2.8 : -0.25);
      const c = Math.cos(a), s = Math.sin(a);
      const r = reach * (storm && i % 2 ? 0.78 : 1);
      if (wisp) {
        // Three curling comets peel off the last point of contact.
        const start = r * smooth(u);
        mfxRibbon(q, T, x + c * start, y + s * start,
          x + (c + s) * r * 0.84, y + (s - c) * r * 0.84, x + c * r, y + s * r, 2 * (1 - u));
        pfSpark(q, x + c * r, y + s * r, 3, 4, T);
      } else if (storm) {
        // The discharge forks, then jumps between the separated tips.
        const frame = Math.floor(u * 8), b = a + TAU / n;
        const X = Math.round(x + r * c), Y = Math.round(y + r * s);
        const gap = smooth(u / 0.6) * 0.74;
        // Charged nodes hold their position between jumps of the current.
        if (u > 0.08) {
          const size = i % 2 ? 3 : 5;
          for (let j = -size; j <= size; j++) {
            const w = size - Math.abs(j);
            mfxRow(q, X - w, X + w, Y + j, T[1]);
            if (w > 0) mfxRow(q, X - w + 1, X + w - 1, Y + j, T[2]);
          }
          pfSpark(q, X, Y, size + 3, size * 2, T);
        }
        mfxBolt(q, Math.round(x + gap * r * c), Math.round(y + gap * r * s), X, Y, T, i + 17 * frame, u < 0.4 ? 2 : 1);
        if (u > 0.15 && (i + frame) % 2) {
          const next = reach * (i % 2 ? 1 : 0.78);
          mfxBolt(q, X, Y, Math.round(x + next * Math.cos(b)), Math.round(y + next * Math.sin(b)), T, i + frame, 1);
        }
      } else {
        // A six-point frost bloom splits at the joints and sheds its tips.
        const split = smooth((u - 0.32) / 0.68), root = r * smooth(u);
        mfxCrystal(q, x + c * root, y + s * root, a, r - root, 13 * (1 - u), i, T, 0.2);
        for (const side of [-1, 1]) {
          const b = a + side * (0.98 + split * 0.6), joint = r * (0.51 + split * 0.38);
          mfxCrystal(q, x + c * joint, y + s * joint, b, r * 0.43 * (1 - split), 6 * (1 - u), i, T);
        }
        if (u > 0.14) pfSpark(q, x + c * r, y + s * r, 4, 6, T);
      }
    }
    if (u < 0.28) pfSpark(q, x, y, Math.round(reach * (1 - u / 0.28)), Math.round(7 * (1 - u / 0.28)), T);
    q.globalAlpha = 1;
  },

  // Two fronts climb the sides of the recipient, leaving the face clear.
  mageBlessing(q, e, u) {
    const stone = e.el === 'earth', wind = e.el === 'wind';
    const T = stone ? MFX.light : MFX[e.el], w = 12 + 9 * e.k;
    const head = Math.min(1, u / 0.68), tail = smooth((u - 0.24) / 0.76);
    mfxQuarter(q, 1 - smooth((u - 0.7) / 0.3));
    for (const side of [-1, 1]) {
      const open = easeOut(u / 0.44), lift = e.h * smooth(u) * 0.32;
      if (wind) {
        // Swept flight feathers fan upward with the vortex.
        for (let i = 0; i < 3; i++) {
          const dx = side * w, y = e.y - e.h * 0.32 - lift + 5 * i;
          mfxRibbon(q, T, e.x + dx * 0.62, y, e.x + dx * 1.65, y + 2,
            e.x + dx * (0.8 + open * (1.65 - i * 0.35)), y - open * (24 - i * 6), 3 * (1 - tail));
        }
      } else if (stone) {
        // Lock overlapping golden plates into a pointed shield.
        for (let i = 0; i < 3; i++) {
          const dx = side * w * (1.4 - open * 0.32), y = e.y - 6 - i * 10 - lift * 0.4;
          mfxRibbon(q, T, e.x + dx * 0.54, y + 4, e.x + dx * 1.3, y,
            e.x + dx, y - 15 * open, 4 * (1 - tail));
        }
      } else {
        // A pair of cupped water petals lift free of the pool.
        for (let i = 0; i < 2; i++) {
          const dx = side * w * (1.7 - i * 0.48), y = e.y - lift;
          const ex = e.x + dx * open, ey = y - (17 + i * 17) * open;
          mfxRibbon(q, T, e.x, y, ex, y + 6, ex, ey, 4 * (1 - tail));
          mfxBit(q, 'water', ex, ey - 6 * u, 0, 1.2, i, 0);
        }
      }
      let last;
      for (let j = 0; j <= 32; j++) {
        const t = lerp(tail, head, j / 32);
        const bend = stone ? Math.min(1, 0.35 + 4 * t, 5 * (1 - t)) :
          wind ? 0.9 + 0.25 * Math.sin(10 * t) : 0.62 + 0.5 * Math.sin(Math.PI * t);
        const x = Math.round(e.x + side * w * bend), y = Math.round(e.y - (e.h + 4) * t);
        if (last) {
          fxLine(q, last.x + side, last.y, x + side, y, T[1]);
          fxLine(q, last.x, last.y, x, y, T[j > 26 ? 4 : j > 12 ? 3 : 2]);
        }
        if (j === 32) pfSpark(q, x, y, 3, 5, T);
        else if (j % 10 === 4 && u > 0.1 && u < 0.85)
          mfxBit(q, e.el, x + side * 4, y, -1.57, 0.8, j, Math.floor(u * 10));
        last = { x, y };
      }
    }
    q.globalAlpha = 1;
  },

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
    if (ok && MFX_ELS.includes(e.el)) mfxRuneSeal(q, e, x0 + 3, y0 + 3, u);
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
    const pf = u < 0.86 ? 1 : 1 - (u - 0.86) / 0.14;
    mfxQuarter(q, 0.5 * pf);
    for (let y = -4; y <= 4; y++) { const w = e.w * 1.2 * Math.sqrt(1 - (y / 5) * (y / 5)); for (let x = -w; x <= w; x += 2) if ((Math.round(x) + y) % 2 === 0) fxPx(q, Math.round(e.x + x), e.y + y, y < 0 ? T[2] : T[1]); }
    q.globalAlpha = 1;
    // (v0.89.0, plan 42: the frost sheet) frost cracking out across the floor from its root, pale lines that stay
    // till the end, and a white heat at the root as it bursts
    mfxQuarter(q, pf);
    for (let j = 0; j < 4 + Math.round(e.n / 3); j++) {
      const sd = j % 2 ? 1 : -1, P = mfxPath(e.x + sd * 2, e.y + 1, (sd > 0 ? 0 : Math.PI) + (hash2(j, e.seed, 51) - 0.5) * 1.4, (8 + e.w * 0.9) * (0.5 + 0.6 * hash2(j, e.seed, 52)) * easeOut(clamp(dt / 0.14, 0, 1)), 3, 1.2, e.seed * 3 + j, 0.35);
      mfxStroke(q, P, T[1], 1); mfxStroke(q, P, u < 0.5 ? T[4] : T[3]);
    }
    q.globalAlpha = 1;
    if (dt < 0.22) { const r = (5 + e.w * 0.25) * (1 - dt / 0.22); for (let y = -2; y <= 1; y++) mfxRow(q, e.x - r * (1 - Math.abs(y) / 3), e.x + r * (1 - Math.abs(y) / 3), e.y + y - 1, Math.abs(y + 0.5) < 1 ? T[4] : T[3]); }
    // (v0.89.0) the crystals no longer sink away: cracks run up them, then they break into blocks of ice that drop, lie
    // on the frost and melt away (the sheet's last row)
    const crackAt = e.life * 0.5, shatter = e.life * 0.64, ts = dt - shatter;
    // each crystal bursts up on its own moment (narrow as it starts)
    for (const s of S) {
      const g = easeOut(clamp((dt - s.t0) / 0.1, 0, 1)), L = s.len * g;
      if (L < 2) continue;
      if (ts < 0) {
        mfxCrystal(q, s.x, s.y, s.a, L, s.w * (0.55 + 0.45 * g), s.seed);
        if (dt > crackAt && L > 6) {
          const ck = clamp((dt - crackAt) / (shatter - crackAt), 0, 1), cx = Math.cos(s.a), cy = Math.sin(s.a);
          const P = mfxPath(s.x + cx * L * 0.12, s.y + cy * L * 0.12, s.a + (hash2(s.seed, 1, 61) - 0.5) * 0.5, L * 0.75 * easeOut(ck), 2.5, 1.4, s.seed + 61);
          mfxStroke(q, P, T[0]);
          if (P.length > 3) mfxStroke(q, mfxPath(P[2].x, P[2].y, s.a + 0.9, L * 0.25 * ck, 2, 1, s.seed + 62), T[0]);
        }
        continue;
      }
      // the blocks: two or three off each crystal from along its length, dropping (the outer ones thrown out a little)
      const m = L > 14 ? 3 : L > 7 ? 2 : 1, melt = u > 0.84 ? (u - 0.84) / 0.16 : 0;
      for (let j = 0; j < m; j++) {
        const fr = (j + 0.4) / m * 0.85, x0 = s.x + Math.cos(s.a) * L * fr, y0 = s.y + Math.sin(s.a) * L * fr, floor = s.y + Math.round((hash2(s.seed, j, 63) - 0.5) * 4);
        const vx = Math.cos(s.a) * 40 + (hash2(s.seed, j, 64) - 0.5) * 30, tl = Math.sqrt(Math.max(0, (floor - y0) / 170)), tt = Math.min(ts, tl);
        mfxPiece(q, x0 + vx * tt, Math.min(floor, y0 + 170 * tt * tt), (s.len * 0.3 + 3) * (1 - 0.2 * j) * (1 - melt), Math.max(3, s.w * 0.75), s.seed * 5 + j, tt / Math.max(0.01, tl), T);
      }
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
    // (v0.89.0, plan 42: the storm sheet's travel) not a straight pillar any more: one forked bolt, a jagged channel
    // wandering down from the clouds to it (a new path every other frame), a white core in a lavender body with deep
    // violet edges, branches forking off it down and out, each forking again; thinner as it goes
    const ph = f >> 1, grow = easeIn(clamp(dt / 0.06, 0, 1)), y0 = top + 18, bottom = y0 + (e.fy - y0) * grow, n = Math.max(6, Math.round((e.fy - y0) / 8));
    const P = [];
    let wx = e.x + (hash2(ph, 1, e.seed) - 0.5) * 30;
    for (let i = 0; i <= n; i++) {
      const fr = i / n;
      if (i) wx += (hash2(ph * 31 + i, 2, e.seed) - 0.5) * 16;
      P.push({ x: i === n ? e.x : lerp(wx, e.x, Math.pow(fr, 3)), y: lerp(y0, e.fy, fr) });
    }
    const vis = P.filter(p => p.y <= bottom + 0.5), w = u < 0.3 ? (k > 0.6 ? 3 : 2) : u < 0.5 ? 2 : 1;
    for (let j = 0; j < Math.round(2 + 4 * k); j++) {
      const i = 1 + Math.floor(hash2(j, ph, e.seed + 5) * (n - 2)), sd = hash2(j, ph, e.seed + 6) < 0.5 ? -1 : 1, p = P[i];
      if (!p || p.y > bottom || u > 0.65) continue;
      const B = mfxPath(p.x, p.y, Math.PI / 2 + sd * (0.7 + 0.6 * hash2(j, 3, e.seed)), (14 + 30 * hash2(j, 4, e.seed)) * (0.5 + 0.5 * k), 5, 1.1, e.seed + j * 7 + ph);
      mfxVBolt(q, B, 1, S);
      const m = B[Math.floor(B.length / 2)];
      if (m) mfxStroke(q, mfxPath(m.x, m.y, Math.PI / 2 - sd * 0.5, 8 + 8 * hash2(j, 5, ph), 3, 1.2, j + ph), S[2]);
    }
    mfxVBolt(q, vis, w, S);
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
    // (v0.89.0, plan 42: the wind sheet's impact) a whirl of thick bands of wind, not dotted rings: each band a curved
    // stroke round the funnel, thick in its middle and tapering to points, white on its leading edge; the halves behind
    // drawn first and dim; blades of wind flaring up round its foot, leaves flung out of it. At the end the bands loosen,
    // lift and spread out (leafDrift carries them on).
    const T = MFX.wind, grow = easeOut(clamp(dt / 0.2, 0, 1)), out = u > 0.7 ? (u - 0.7) / 0.3 : 0, NB = 8, sz = e.s || 1;
    for (const pass of [false, true]) for (let j = 0; j < NB; j++) {
      const h = j / (NB - 1);
      if (h > grow + 0.01) continue;
      const y = e.y - 3 - h * e.h - out * (6 + h * 12), r = (6 + h * 17) * sz * (1 + out * 0.5), a0 = dt * 15 * (1 - h * 0.3) + j * 1.15, span = 4.2;
      const n = Math.round(r * span * 1.1), thick = (2.6 + h * 2.6) * (1 - out * 0.7);
      for (let i = 0; i <= n; i++) {
        const s = i / n, a = a0 + s * span, front = Math.sin(a) > 0;
        if (front !== pass) continue;
        if (out && hash2(j * 80 + i, Math.floor(dt * 15), e.seed) < out * 0.9) continue;
        const th = Math.sin(Math.PI * Math.pow(s, 0.8)) * thick, x = Math.round(e.x + Math.cos(a) * r), yy = Math.round(y + Math.sin(a) * r * 0.27);
        if (!front) { mfxQuarter(q, 0.5); fxPx(q, x, yy, T[2]); if (th > 1.5) fxPx(q, x, yy - 1, T[1]); q.globalAlpha = 1; continue; }
        fxPx(q, x, yy + 1, T[1]);
        for (let d = 0; d <= th; d += 1) fxPx(q, x, yy - d, d === 0 ? (s > 0.55 ? T[4] : T[3]) : d >= th - 1 ? T[2] : s > 0.62 && d < th * 0.6 ? T[4] : T[3]);
        if (th > 1) fxPx(q, x, Math.round(yy - th - 1), T[1]);
      }
    }
    // blades of wind flaring up out of the floor round its foot
    if (u < 0.7) for (let i = 0; i < 11; i++) {
      const fr = i / 10 - 0.5, bx = e.x + fr * 2 * 15 * sz, H = (3 + 6 * hash2(i, e.seed, 7)) * grow * (1 - u / 0.7) * (1 - Math.abs(fr)), lean = fr * 1.4;
      for (let s = 0; s < H; s++) fxPx(q, Math.round(bx + lean * s), Math.round(e.y + 1 - s), s > H - 2 ? T[4] : s > H * 0.4 ? T[3] : T[2]);
    }
    for (let i = 0; i < e.n; i++) {
      const h = hash2(i, e.seed, 1), r = (6 + h * 17) * sz + 4 + dt * 18, a = dt * 10 + i * 1.7, y = e.y - 4 - h * e.h * grow - out * 16;
      mfxLeaf2(q, e.x + Math.cos(a) * r, y + Math.sin(a) * r * 0.27, i + Math.floor(dt * 12));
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
    // (v0.89.0, plan 42: the wind sheet's travel) a cutting crescent of air, its bright edge forward, a long tail
    // tapering out behind it along its path
    const P = s => ({ x: lerp(e.x0, e.x1, s), y: lerp(e.y0, e.y1, s) - Math.sin(Math.PI * s) * 14 });
    const back = Math.max(0, k - 0.7);
    for (let s = back; s <= k; s += 0.01) {
      const p = P(s), th = (s - back) / Math.max(0.01, k - back) * 2;
      fxPx(q, Math.round(p.x), Math.round(p.y), th > 1.6 ? T[4] : th > 0.8 ? T[3] : T[2]);
      if (th > 0.9) fxPx(q, Math.round(p.x), Math.round(p.y) + 1, T[1]);
      if (th > 1.5) fxPx(q, Math.round(p.x), Math.round(p.y) - 1, T[3]);
    }
    const p = P(k), pp = P(Math.max(0, k - 0.04)), ang = Math.atan2(p.y - pp.y, p.x - pp.x) || 0, R = 9;
    const cx = p.x - Math.cos(ang) * R, cy = p.y - Math.sin(ang) * R;
    for (let s = -1; s <= 1; s += 0.04) {
      const a = ang + s * 1.2, th = 3 * Math.cos(s * Math.PI / 2);
      for (let d = 0; d <= th; d += 0.5) fxPx(q, Math.round(cx + Math.cos(a) * (R - d)), Math.round(cy + Math.sin(a) * (R - d) * 0.9), d < 1 ? T[4] : d < th * 0.6 ? T[3] : T[2]);
      fxPx(q, Math.round(cx + Math.cos(a) * (R - th - 1)), Math.round(cy + Math.sin(a) * (R - th - 1) * 0.9), T[1]);
    }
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

// ---------------------------------------------------------------- (v0.89.0, plan 42 B3) the effect sheets
// Her elements remade after the user's effect sheets (docs/look/art-round2/effects/C02-C06), each in the four stages
// the sheets show: the gather, the travel, the impact, what it leaves behind.
//   frost: frost creeping in a ring of ice shards, the lance, a burst of crystals out of the floor, the crystals
//     cracking and breaking into blocks that melt into frost;
//   storm (violet: a lavender-white core, deep violet edges): an orb with curling static, a forked bolt, a burst of
//     violet light out of the floor with branches, sparks crawling on the floor;
//   water: a column rising off the floor, the curling wave, the crash, a puddle with ripples;
//   earth: the ground cracking, rock spikes bursting up, a dust cloud, rubble settling;
//   wind: leaves pulled into a green spiral, a cutting crescent, a whirl of thick bands, torn leaves drifting.
// Same rules as the rest of this file: whole pixels, short ramps, see-through in quarters, hashed noise only.

const MFX_DUST = ['#3a2c20', '#6a5440', '#94795c', '#bca07c', '#e0cca8'];
// rock (darker than the ward's lit stone, so spikes and rubble read as stone, not gold), and small ice a step lighter
const MFX_ROCK = ['#1a1008', '#3e2814', '#6e4a26', '#a0703a', '#d0a070'];
const MFX_ICE_LIT = ['#14606e', '#3cb8c0', '#a8f4ee', '#e8fffc', '#ffffff'];

// a block of ice or stone (s across) standing on (x, y): a lit top, a front, a shaded side, a dark rim
function mfxCube(q, x, y, s, T) {
  if (s < 1) return;
  const X = Math.round(x), Y = Math.round(y), d = Math.max(1, Math.round(s * 0.45));
  q.fillStyle = T[0]; q.fillRect(X - 1, Y - s - d - 1, s + d + 2, s + d + 2);
  q.fillStyle = T[2]; q.fillRect(X, Y - s, s, s);
  q.fillStyle = T[1]; q.fillRect(X + s, Y - s - d + 1, d, s);
  q.fillStyle = T[3]; q.fillRect(X + 1, Y - s - d, s, d);
  fxPx(q, X + 1, Y - s - d, T[4]); if (s > 2) fxPx(q, X, Y - s, T[3]);
}
// a broken piece of a crystal (or of a rock, in earth's tones), L long and W wide, lying at (x, y) on the floor; while
// it falls (fall: 0 as it breaks off .. 1 as it lands) it tumbles, and it lies where it lands at its own angle
function mfxPiece(q, x, y, L, W, seed, fall, T) {
  if (L < 1.5) return;
  const a0 = (hash2(seed, 1, 91) - 0.5) * 0.9 + (hash2(seed, 2, 91) < 0.5 ? 0 : Math.PI), spin = (hash2(seed, 3, 91) - 0.5) * 7;
  const a = a0 + spin * (1 - Math.min(1, fall)), cx = Math.cos(a), cy = Math.sin(a);
  mfxCrystal(q, x - cx * L * 0.5, y - W * 0.45 - cy * L * 0.5, a, L, W, seed, T, 0.85);
}
// a jagged path from (x, y) heading a, L long, in steps of st, wandering by jit each step (sy: squashed onto the floor)
function mfxPath(x, y, a, L, st, jit, seed, sy = 1) {
  const P = [{ x, y }];
  let d = 0, k = 0;
  while (d < L - 0.01) {
    a += (hash2(seed, k++, 77) - 0.5) * jit;
    const l = Math.min(st, L - d);
    x += Math.cos(a) * l; y += Math.sin(a) * l * sy; d += l;
    P.push({ x, y });
  }
  return P;
}
function mfxStroke(q, P, col, dy = 0, from = 1, to = P.length) {
  for (let i = Math.max(1, from); i < Math.min(to, P.length); i++) skLine(q, Math.round(P[i - 1].x), Math.round(P[i - 1].y) + dy, Math.round(P[i].x), Math.round(P[i].y) + dy, col);
}
// violet lightning along a path: a deep rim, a lavender body and a white core (w: 1 thin, 2 or 3 a strike)
function mfxVBolt(q, P, w, S = MFX.storm) {
  if (w >= 3) { mfxQuarter(q, 0.5); for (const o of [-3, 3]) for (let i = 1; i < P.length; i++) skLine(q, Math.round(P[i - 1].x) + o, Math.round(P[i - 1].y), Math.round(P[i].x) + o, Math.round(P[i].y), S[1]); q.globalAlpha = 1; }
  const rim = w >= 2 ? 2 : 1;
  for (const o of [-rim, rim]) { mfxStroke(q, P.map(p => ({ x: p.x + o, y: p.y })), S[1]); }
  mfxStroke(q, P, S[1], 1);
  if (w >= 2) for (const o of [-1, 1]) mfxStroke(q, P.map(p => ({ x: p.x + o, y: p.y })), S[2]);
  mfxStroke(q, P, w >= 2 ? S[4] : S[3]);
}
// an orb of violet static (r: its radius): a deep halo, a lavender ball with a white heart, and curling threads of
// static jumping off it, a new shape every other frame (f: a frame count)
function mfxStormOrb(q, x, y, r, f, seed) {
  const S = MFX.storm, X = Math.round(x), Y = Math.round(y), R = Math.max(1.5, r);
  mfxQuarter(q, 0.5);
  for (let j = -R - 3; j <= R + 3; j++) for (let i = -R - 3; i <= R + 3; i++) if (i * i + j * j <= (R + 3) * (R + 3) && (i + j) % 2 === 0) fxPx(q, X + i, Y + j, S[1]);
  q.globalAlpha = 1;
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
    const d = Math.sqrt(i * i + j * j) / R;
    if (d > 1) continue;
    fxPx(q, X + i, Y + j, d > 0.8 ? S[2] : d > 0.45 ? S[3] : S[4]);
  }
  fxPx(q, X, Y, '#ffffff');
  // the threads: curling out from its edge, bright at the root
  const n = R > 3 ? 6 : 4, ph = f >> 1;
  for (let s = 0; s < n; s++) {
    let a = s / n * TAU + hash2(seed, s, ph) * 0.8, px = X + Math.cos(a) * R, py = Y + Math.sin(a) * R;
    const segs = 3 + Math.floor(hash2(seed, s + 9, ph) * (2 + R * 0.6)), turn = hash2(seed, s + 5, ph) < 0.5 ? -1 : 1;
    for (let m = 0; m < segs; m++) {
      a += turn * (0.3 + 0.5 * hash2(s, m, seed + ph)) - (hash2(m, s, ph) - 0.5) * 0.6;
      const nx = px + Math.cos(a) * 2.6, ny = py + Math.sin(a) * 2.6;
      skLine(q, Math.round(px), Math.round(py), Math.round(nx), Math.round(ny), m < 1 ? S[3] : m < segs - 1 ? S[2] : S[1]);
      px = nx; py = ny;
    }
  }
}
// a leaf blown in the wind, turning over (f: a frame count): a pointed blade with a lit half and a dark rim
const MFX_LEAVES = [['.##.', '####', '.##.'], ['..#', '.##', '###', '##.', '#..'], ['##..', '####', '..##'], ['#..', '##.', '###', '.##', '..#']];
function mfxLeaf2(q, x, y, f) {
  const T = MFX.wind, L = MFX_LEAVES[((f % 4) + 4) % 4], X = Math.round(x) - 1, Y = Math.round(y) - 1;
  L.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') fxPx(q, X + i, Y + j, j === 0 || i === 0 ? T[3] : j === L.length - 1 ? T[1] : T[2]); });
}

FX_FLOOR.add('frostCreep'); FX_FLOOR.add('stormCrawl'); FX_FLOOR.add('waterPuddle'); FX_FLOOR.add('earthCracks');
Object.assign(FX_KINDS, {
  // FROST, the gather: frost creeping in a ring round her feet, and ice shards pushing up along it, a third of them
  // for each key as it is built (a missed key's never come); the ones in front taller. It goes as she throws.
  // (frostCreepF: the shards in front of her, drawn over her; frostCreep the ring and the shards behind, under her)
  frostCreepF(q, e, u, dt, t) { FX_KINDS.frostCreep(q, e, u, dt, t, true); },
  frostCreep(q, e, u, dt, t, fore) {
    const T = MFX.frost, K = mfxBuilt(e.act, t), fade = t > e.end ? clamp(1 - (t - e.end) / 0.25, 0, 1) : 1;
    if (fade <= 0) return;
    const R = e.r * (1.3 - 0.3 * easeOut(clamp(dt / 0.5, 0, 1))), ry = R * 0.27, show = easeOut(clamp(dt / 0.3, 0, 1));
    mfxQuarter(q, fore ? 0 : fade * show);
    const n = Math.round(R * 6);
    for (let i = 0; i < n; i++) {
      if (hash2(i, e.seed, 1) < 0.16) continue;
      const a = i / n * TAU, x = Math.round(e.x + Math.cos(a) * R), y = Math.round(e.y + Math.sin(a) * ry);
      fxPx(q, x, y, hash2(i, e.seed, 2) < 0.25 ? T[3] : T[1]);
      if (hash2(i, e.seed, 3) < 0.14) { const o = hash2(i, e.seed, 4) < 0.5 ? -1 : 1; fxPx(q, x + o, y + (Math.sin(a) > 0 ? 1 : -1), T[2]); fxPx(q, x + 2 * o, y + (Math.sin(a) > 0 ? 1 : -1), T[1]); }
    }
    q.globalAlpha = 1;
    const S = [];
    for (let i = 0; i < e.n; i++) {
      const a = (i + hash2(i, e.seed, 5) * 0.6) / e.n * TAU, k = K.length ? K[i % K.length] || 0 : 1;
      if (k > 0 && (Math.sin(a) > 0.15) === !!fore) S.push({ a, k, s: Math.sin(a), i });
    }
    S.sort((p, r) => p.s - r.s);
    for (const s of S) {
      const x = e.x + Math.cos(s.a) * R, y = e.y + Math.sin(s.a) * ry, H = (5 + 9 * hash2(s.i, e.seed, 6)) * (0.6 + 0.5 * (s.s + 1) / 2) * easeOut(s.k) * fade;
      if (H < 2) continue;
      mfxCrystal(q, x, y + 1, -Math.PI / 2 + Math.cos(s.a) * 0.55, H, Math.max(3.5, H * 0.48), e.seed * 3 + s.i, MFX_ICE_LIT, 0.5);
    }
    q.globalAlpha = 1;
  },

  // STORM, the impact: a burst of violet light out of the floor, a fan of jagged spikes, tallest in the middle, a
  // white heat at their root, thinning to threads as it dies; branches of lightning thrown up out of it
  stormBurst(q, e, u, dt) {
    const S = MFX.storm, k = e.k, ph = Math.floor(dt * 15), g = easeOut(clamp(dt / 0.07, 0, 1)), die = clamp((u - 0.3) / 0.7, 0, 1);
    if (u > 0.7 && Math.floor(dt * 30) % 2) return;
    const N = 6 + Math.round(4 * k), Hm = (16 + 34 * k) * g;
    // a deep violet glow behind it
    if (u < 0.6) { mfxQuarter(q, 0.5); const gr = Hm * 0.55; for (let y = -gr; y <= 0; y++) { const w = gr * 1.3 * Math.sqrt(1 - (y / gr) * (y / gr)); for (let x = -w; x <= w; x++) if ((Math.round(x) + Math.round(y)) % 2 === 0) fxPx(q, Math.round(e.x + x), Math.round(e.y + y), S[1]); } q.globalAlpha = 1; }
    // the glow on the floor at its root
    const rx = (8 + 18 * k) * (1 - die * 0.6);
    for (let y = -3; y <= 2; y++) { const w = rx * Math.sqrt(1 - (y / 3.5) * (y / 3.5)); mfxRow(q, e.x - w, e.x + w, e.y + y, Math.abs(y) < 1 ? S[4] : Math.abs(y) < 2 ? S[3] : S[2]); }
    const sp = [];
    for (let i = 0; i < N; i++) {
      const fr = (i + 0.5) / N, c = Math.abs(fr - 0.5) * 2;
      sp.push({ i, fr, c, ang: -Math.PI / 2 + (fr - 0.5) * 2.7 + (hash2(i, e.seed, 1) - 0.5) * 0.22, H: Hm * (1 - c * 0.6) * (0.65 + 0.5 * hash2(i, e.seed, 2)) * (1 - 0.5 * die), w: (3 + 5 * k) * (1 - c * 0.45) * (1 - die * 0.8) });
    }
    sp.sort((p, r) => r.c - p.c);          // (the outer ones first, the tall middle ones over them)
    for (const s of sp) {
      const cx = Math.cos(s.ang), cy = Math.sin(s.ang), nx = -cy, ny = cx;
      for (let d = 0; d <= s.H; d += 0.5) {
        const f = d / s.H, jag = (hash2(s.i * 64 + Math.round(d / 2), ph, e.seed) - 0.5) * 2.2 * f, hw = Math.max(0.3, s.w * Math.pow(1 - f, 0.85));
        for (let t = -hw; t <= hw; t += 0.5) {
          const a = Math.abs(t) / hw;
          fxPx(q, Math.round(e.x + cx * d + nx * (t + jag)), Math.round(e.y + cy * d + ny * (t + jag)), a > 0.8 ? S[1] : a > 0.42 ? S[2] : (a > 0.16 || f > 0.55 + 0.3 * (1 - s.c)) ? S[3] : S[4]);
        }
      }
    }
    // the branches: lightning thrown up and out of it, forking
    if (u < 0.8) for (let j = 0; j < 2 + Math.round(3 * k); j++) {
      const sd = j % 2 ? 1 : -1, a = -Math.PI / 2 + sd * (0.35 + 0.75 * hash2(j, e.seed, 4)), L = (14 + 30 * k) * (0.6 + 0.5 * hash2(j, e.seed, 5)) * g;
      const P = mfxPath(e.x + sd * 2, e.y - 3, a, L, 4, 1.3, e.seed * 11 + j * 7 + ph);
      mfxVBolt(q, P, 1, S);
      const m = P[Math.floor(P.length / 2)];
      if (m && hash2(j, ph, 6) < 0.7) mfxStroke(q, mfxPath(m.x, m.y, a + sd * 0.8, L * 0.35, 3, 1.4, j * 5 + ph), S[2]);
    }
  },
  // STORM, what it leaves: sparks crawling along the floor out from where it struck, jumping to new shapes, breaking up
  // and dimming in steps
  stormCrawl(q, e, u, dt) {
    const S = MFX.storm, ph = Math.floor(dt * 12), n = 4 + Math.round(3 * e.k), grow = easeOut(clamp(dt / 0.3, 0, 1));
    for (let j = 0; j < n; j++) {
      const sd = j % 2 ? 1 : -1, a = (sd > 0 ? 0 : Math.PI) + (hash2(j, e.seed, 1) - 0.5) * 0.7, L = e.r * (0.45 + 0.6 * hash2(j, e.seed, 2)) * grow;
      const P = mfxPath(e.x + sd * 3, e.y + Math.round((hash2(j, e.seed, 3) - 0.5) * 6), a, L, 3, 1.5, e.seed * 13 + j * 5 + ph, 0.4);
      for (let i = 1; i < P.length; i++) {
        if (hash2(j * 40 + i, ph, 9) < u * 1.2 - 0.15) continue;
        const c = u < 0.5 ? (i % 3 === 0 ? S[4] : S[3]) : u < 0.75 ? S[3] : S[2];
        if (u < 0.75) skLine(q, Math.round(P[i - 1].x), Math.round(P[i - 1].y) + 1, Math.round(P[i].x), Math.round(P[i].y) + 1, S[1]);
        skLine(q, Math.round(P[i - 1].x), Math.round(P[i - 1].y), Math.round(P[i].x), Math.round(P[i].y), c);
        if (u < 0.8 && hash2(j * 40 + i, ph, 11) < 0.16) { const h = 2 + Math.round(4 * hash2(j, i, ph)); skLine(q, Math.round(P[i].x), Math.round(P[i].y), Math.round(P[i].x) + sd * 2, Math.round(P[i].y) - h, S[2]); fxPx(q, Math.round(P[i].x) + sd * 2, Math.round(P[i].y) - h, S[3]); }
      }
    }
  },

  // WATER, the gather: a column of water rising up off the floor, light running up it and a ragged crown of foam on
  // top, drops thrown off; then it falls back into itself
  waterSpout(q, e, u, dt) {
    const T = MFX.water, f = Math.floor(dt * 20), rise = easeOut(clamp(dt / 0.16, 0, 1)), fall = clamp((u - 0.45) / 0.55, 0, 1), H = Math.round(e.h * rise * (1 - fall * fall)), w = e.w;
    // a ring of foam where it leaves the floor
    for (let i = -w - 4; i <= w + 4; i++) if (hash2(i, f >> 1, e.seed) < 0.7) { fxPx(q, Math.round(e.x + i), e.y, Math.abs(i) > w ? T[3] : T[4]); fxPx(q, Math.round(e.x + i), e.y + 1, T[1]); }
    let top = e.x;
    for (let j = 0; j < H; j++) {
      const fr = j / Math.max(1, H), y = e.y - j, sway = Math.sin(j * 0.3 + dt * 14) * 1.3 * fr, hw = w * (1 - 0.25 * fr) + (j < 3 ? 2 - j * 0.6 : 0);
      const x0 = Math.round(e.x - hw + sway), x1 = Math.round(e.x + hw + sway);
      mfxRow(q, x0, x1, y, T[1]);
      mfxRow(q, x0 + 1, x1 - 1, y, T[2]);
      for (let x = x0 + 2; x < x1 - 1; x++) if (hash2(x - Math.round(e.x), Math.floor((j + dt * 70) / 3), e.seed) < 0.2) fxPx(q, x, y, T[3]);
      fxPx(q, x0 + 1, y, T[3]);
      if (hash2(j, f, e.seed + 3) < 0.15) fxPx(q, x0 + 2, y, T[4]);
      top = (x0 + x1) / 2;
    }
    if (H > 2) for (let i = -w - 2; i <= w + 2; i++) {
      const hh = Math.round(2 + 4 * hash2(i, f >> 1, e.seed + 1) * (1 - Math.abs(i) / (w + 3)));
      for (let s = 0; s < hh; s++) if (hash2(i, s + f, e.seed + 2) < 0.75) fxPx(q, Math.round(top + i), Math.round(e.y - H - s + Math.abs(i) * 0.5), s === hh - 1 ? T[3] : T[4]);
    }
    // drops thrown off its top, falling back
    for (let i = 0; i < 7; i++) {
      const t0 = 0.06 + hash2(i, e.seed, 7) * 0.2, s = dt - t0;
      if (s < 0) continue;
      const vx = (hash2(i, e.seed, 8) - 0.5) * 70, vy = -(30 + 50 * hash2(i, e.seed, 9)), x = Math.round(e.x + vx * s), y = Math.round(e.y - e.h * rise * 0.9 + vy * s + 260 * s * s);
      if (y > e.y) continue;
      fxPx(q, x, y, T[4]); fxPx(q, x, y + 1, T[2]);
    }
  },
  // WATER, what it leaves: a puddle spreading out on the floor, deep blue with a ragged rim of foam, ripples running
  // out from its middle; the foam goes first, then the ripples, and it shrinks and dims in quarters
  waterPuddle(q, e, u, dt) {
    const T = MFX.water, spread = easeOut(clamp(dt / 0.3, 0, 1)), shrink = u > 0.5 ? Math.ceil((1 - (u - 0.5) / 0.5) * 4) / 4 : 1;
    const rx = e.rx * (0.55 + 0.45 * spread) * (0.55 + 0.45 * shrink), ry = rx * 0.24, foam = u < 0.45, f = Math.floor(dt * 8);
    if (shrink <= 0) return;
    mfxQuarter(q, 0.75 * Math.min(1, shrink + 0.25));
    for (let y = -Math.ceil(ry); y <= Math.ceil(ry); y++) {
      const w = rx * Math.sqrt(Math.max(0, 1 - (y / ry) * (y / ry)));
      for (let x = Math.round(-w); x <= Math.round(w); x++) {
        const X = Math.round(e.x + x), Y = Math.round(e.y + y), edge = Math.abs(x) > w - 2.2 || Math.abs(y) > ry - 1.1;
        if (edge && hash2(X, Y, e.seed) < 0.35) continue;
        fxPx(q, X, Y, edge ? (foam ? (hash2(X, Y, f) < 0.5 ? T[4] : T[3]) : T[2]) : hash2(X >> 2, Y, e.seed + 1) < 0.25 ? T[2] : T[1]);
      }
    }
    q.globalAlpha = 1;
    // the ripples
    if (u < 0.85) for (let r = 0; r < 3; r++) {
      const p = (dt * 0.8 + r / 3) % 1, rr = rx * 0.85 * p, a = (1 - p) * (u < 0.6 ? 1 : 1 - (u - 0.6) / 0.25);
      if (rr < 2 || a <= 0) continue;
      mfxQuarter(q, a);
      const n = Math.round(rr * 5);
      for (let i = 0; i < n; i++) { if (i % 6 === 5) continue; const th = i / n * TAU; fxPx(q, Math.round(e.x + Math.cos(th) * rr), Math.round(e.y + Math.sin(th) * rr * 0.24), p < 0.5 ? T[3] : T[2]); }
      q.globalAlpha = 1;
    }
  },

  // EARTH, the gather and the ground under the impact: the floor cracking open from a point, seams running out and
  // forking, lit warm inside while it is fresh, then dark, and gone in quarters (slow: it creeps open over the charge)
  earthCracks(q, e, u, dt) {
    const E = MFX.earth, grow = easeOut(clamp(dt / (e.slow ? 0.7 : 0.22), 0, 1)), glow = clamp(1 - dt / (e.slow ? e.life : 0.7), 0, 1), fade = u < 0.7 ? 1 : Math.ceil((1 - (u - 0.7) / 0.3) * 4) / 4;
    if (fade <= 0) return;
    mfxQuarter(q, fade);
    for (let j = 0; j < e.n; j++) {
      const a = j / e.n * TAU + (hash2(j, e.seed, 1) - 0.5) * 0.8, L = e.r * (0.55 + 0.5 * hash2(j, e.seed, 2)) * grow;
      const P = mfxPath(e.x, e.y, a, L, 3, 0.9, e.seed * 7 + j, 0.32);
      mfxStroke(q, P, E[0], 1);
      for (let i = 1; i < P.length; i++) skLine(q, Math.round(P[i - 1].x), Math.round(P[i - 1].y), Math.round(P[i].x), Math.round(P[i].y), glow > 0.35 ? (i < P.length * 0.45 ? E[4] : E[3]) : glow > 0 ? E[2] : E[1]);
      // a fork or two off it
      for (let k = 0; k < 2; k++) {
        const m = P[Math.floor(P.length * (0.35 + 0.3 * k))];
        if (!m || hash2(j, k, e.seed + 3) < 0.35) continue;
        const F = mfxPath(m.x, m.y, a + (k ? 1 : -1) * (0.5 + 0.4 * hash2(j, k, 5)), L * 0.35, 3, 1, e.seed + j * 3 + k, 0.32);
        mfxStroke(q, F, E[0], 1); mfxStroke(q, F, glow > 0.35 ? E[3] : E[1]);
      }
    }
    // chips knocked loose at its middle
    for (let i = 0; i < 5; i++) { const x = Math.round(e.x + (hash2(i, e.seed, 8) - 0.5) * e.r * 0.8), y = Math.round(e.y + (hash2(i, e.seed, 9) - 0.5) * e.r * 0.25); fxPx(q, x, y, E[2]); fxPx(q, x + 1, y, E[1]); fxPx(q, x, y - 1, E[3]); }
    q.globalAlpha = 1;
  },
  // EARTH, the impact: spikes of rock bursting up out of the floor (e.front: only in front of and beside the one they
  // guard; else in a cluster over the point), each on its own moment, leaning out; they hold, then crumble: shorter in
  // steps, blocks breaking off and dropping to lie as rubble
  earthSpikes(q, e, u, dt) {
    const E = MFX_ROCK, crumble = clamp((u - 0.5) / 0.3, 0, 1), sink = Math.ceil((1 - crumble) * 4) / 4, S = [];
    for (let i = 0; i < e.n; i++) {
      const h = hash2(i, e.seed, 1);
      let x, y, lean;
      if (e.front) { const a = -0.25 + (Math.PI + 0.5) * (i + 0.5) / e.n; x = e.x + Math.cos(a) * e.r; y = e.y + Math.sin(a) * e.r * 0.3; lean = Math.cos(a) * 0.45; }
      else { const off = (i / Math.max(1, e.n - 1) - 0.5) * 2 * e.r * (i ? 1 : 0); x = e.x + off + (h - 0.5) * 4; y = e.y + Math.round((hash2(i, e.seed, 2) - 0.5) * 4); lean = off / Math.max(1, e.r) * 0.5; }
      const mid = e.front ? 1 : 1 - Math.abs(x - e.x) / (e.r + 6) * 0.6;
      S.push({ i, x, y, a: -Math.PI / 2 + lean + (h - 0.5) * 0.2, len: e.h * mid * (0.6 + 0.4 * hash2(i, e.seed, 3)) * (e.front ? 0.55 + 0.45 * Math.abs(Math.cos(-0.25 + (Math.PI + 0.5) * (i + 0.5) / e.n)) : 1), w: Math.max(5, e.h * mid * 0.36), t0: hash2(i, e.seed, 4) * 0.07 });
    }
    S.sort((p, r) => p.y - r.y);
    for (const s of S) {
      const g = easeOut(clamp((dt - s.t0) / 0.08, 0, 1)), L = s.len * g * sink;
      if (L >= 2) mfxCrystal(q, s.x, s.y, s.a, L, s.w * (0.6 + 0.4 * g), s.seed || s.i * 7 + e.seed, E, 0.8);
      // blocks breaking off it as it crumbles: they drop from where they were and lie in a heap
      if (crumble > 0) for (let j = 0; j < 2; j++) {
        const fr = 0.35 + 0.4 * j, x0 = s.x + Math.cos(s.a) * s.len * fr, y0 = s.y + Math.sin(s.a) * s.len * fr, ts = (u - 0.5 - j * 0.06) * e.life;
        if (ts < 0) continue;
        const vx = (hash2(s.i, j, e.seed + 5) - 0.5) * 40, floor = s.y + 1 + j, tl = Math.sqrt(Math.max(0, (floor - y0) / 160)), tt = Math.min(ts, tl);
        const sz = (3 + 3 * hash2(s.i, j, e.seed + 6)) * (u > 0.85 ? 1 - (u - 0.85) / 0.15 : 1);
        mfxPiece(q, x0 + vx * tt, Math.min(floor, y0 + 160 * tt * tt), sz, Math.max(3, sz * 0.9), s.i * 5 + j + e.seed, tt / Math.max(0.01, tl), E);
      }
    }
  },
  // EARTH, the dust: billows of dust rolling out low along the floor to both sides, swelling and lifting, lit on top,
  // gone in quarters
  earthDust(q, e, u, dt) {
    const D = MFX_DUST, P = [];
    for (let i = 0; i < e.n; i++) {
      const sd = i % 2 ? 1 : -1, sp = e.w * (0.4 + 0.8 * hash2(i, e.seed, 1)), r0 = e.s * (2.5 + 3 * hash2(i, e.seed, 2));
      const x = e.x + sd * (3 + hash2(i, e.seed, 3) * 6 + sp * (1 - Math.exp(-4 * dt)) / 1.2), r = r0 * (0.5 + 0.7 * easeOut(clamp(dt / 0.45, 0, 1)));
      P.push({ x, y: e.y - r * 0.75 - (i % 3) * r * 0.5 - dt * (4 + 8 * hash2(i, e.seed, 4)), r, i });
    }
    P.sort((p, r) => p.y - r.y);
    mfxQuarter(q, u < 0.45 ? 1 : 1 - (u - 0.45) / 0.55);
    for (const p of P) {
      const R = p.r;
      for (let y = -R; y <= R; y++) {
        const w = Math.sqrt(Math.max(0, R * R - y * y));
        for (let x = Math.round(p.x - w); x <= Math.round(p.x + w); x++) {
          const Y = Math.round(p.y + y * 0.85), dx = (x - p.x) / R, dy = y / R, rim = w - Math.abs(x - p.x) < 1.2 || y < -R + 1.2;
          if (rim && hash2(x, Y, e.seed + p.i) < 0.4) continue;
          const l = -(dx * 0.5 + dy * 0.85);
          fxPx(q, x, Y, rim ? (y < 0 ? D[2] : D[1]) : l > 0.6 ? D[4] : l > 0.15 ? D[3] : l > -0.4 ? D[2] : D[1]);
        }
      }
    }
    q.globalAlpha = 1;
  },

  // WIND, the gather: leaves pulled into a green spiral at her book, three arms curling into a white heart, wider and
  // brighter as it builds
  windSpiral(q, e, u, dt, t) {
    const T = MFX.wind, at = mageCrystalAt(e.V, e.act, t), k = 0.4 + 0.6 * mfxShare(e.act, t), R = (8 + 12 * easeOut(clamp(dt / 0.45, 0, 1))) * k, cx = at.x + 8, cy = at.y - 10, spin = t * 9;
    for (let arm = 0; arm < 3; arm++) for (let s = 0.12; s <= 1; s += 0.6 / Math.max(6, R * 3)) {
      const r = R * s, a = arm * TAU / 3 + s * 2.8 - spin, th = Math.max(0, (1 - s) * 2.2 + 0.4 - (s < 0.25 ? (0.25 - s) * 6 : 0));
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.78, nx = Math.cos(a), ny = Math.sin(a) * 0.78;
      for (let d = 0; d <= th; d += 0.5) fxPx(q, Math.round(x - nx * d), Math.round(y - ny * d), s < 0.35 ? T[4] : s < 0.62 ? (d < th * 0.5 ? T[4] : T[3]) : s < 0.85 ? T[3] : T[2]);
      if (s > 0.6) fxPx(q, Math.round(x + nx), Math.round(y + ny), T[1]);
    }
    if (u > 0.2) { q.fillStyle = T[3]; q.fillRect(Math.round(cx) - 1, Math.round(cy) - 1, 3, 3); fxPx(q, Math.round(cx), Math.round(cy), '#ffffff'); }
    // leaves drawn in along the arms
    for (let i = 0; i < 4; i++) {
      const s = 1.25 - ((dt * 0.9 + i / 4) % 1), a = (i % 3) * TAU / 3 + s * 2.8 - spin, r = R * s;
      if (s < 0.3) continue;
      mfxLeaf2(q, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.78, i + Math.floor(t * 10));
    }
  },
  // WIND, what it leaves: the whirl's last loose bands spreading out and lifting, breaking up, and torn leaves
  // drifting down
  leafDrift(q, e, u, dt) {
    const T = MFX.wind;
    for (let j = 0; j < 4; j++) {
      const h = j / 3, r = (10 + h * 14) * (e.s || 1) * (1 + 0.5 * dt), y = e.y - 6 - h * e.h * 0.7 - dt * 8, a0 = dt * 5 + j * 1.9, span = 2.2 - u * 1.2;
      mfxQuarter(q, u < 0.4 ? 1 : 1 - (u - 0.4) / 0.6);
      const n = Math.round(r * span * 1.2);
      for (let i = 0; i <= n; i++) {
        if (hash2(j * 50 + i, Math.floor(dt * 10), e.seed) < u * 0.9) continue;
        const s = i / n, a = a0 + s * span, front = Math.sin(a) > 0, th = Math.sin(Math.PI * s) * (1.5 - u);
        const x = Math.round(e.x + Math.cos(a) * r), yy = Math.round(y + Math.sin(a) * r * 0.28);
        fxPx(q, x, yy, front ? (s > 0.7 ? T[3] : T[2]) : T[1]);
        if (th > 0.8) fxPx(q, x, yy - 1, front ? T[3] : T[2]);
      }
    }
    q.globalAlpha = 1;
    for (let i = 0; i < e.n; i++) {
      const sd = i % 2 ? 1 : -1, x = e.x + sd * (8 + hash2(i, e.seed, 1) * 16 + dt * (10 + 20 * hash2(i, e.seed, 2))) + Math.sin(dt * 5 + i) * 4;
      const y = Math.min(e.y, e.y - 10 - hash2(i, e.seed, 3) * e.h * 0.8 + dt * dt * 18 + dt * 10);
      if (u > 0.75 && (i + Math.floor(dt * 15)) % 2) continue;
      mfxLeaf2(q, x, y, i + Math.floor(dt * 8));
    }
  },
});

// ---------------------------------------------------------------- (v0.89.1, plan 43) Wisp Bolts, Tidemend, Spiral Weave
// A held bit of frost: a small bud of three ice crystals floating over her book, rocking, a glint running over it.
// s: 0 a good press, 1 a clean one. f: a frame count (12 a second).
function mfxBud(q, x, y, s, f) {
  const sway = Math.sin(f * 0.55) * 0.16, up = -Math.PI / 2 + sway, L = 11 + 4 * s;
  for (const [d, k, w] of [[-0.75, 0.62, 3], [0.75, 0.62, 3], [0, 1, 5]]) mfxCrystal(q, x + d * 1.5, y, up + d, L * k, w, 40 + Math.round(d * 4), MFX.frost, 0.3);
  fxPx(q, x - 1, y + 1, MFX.frost[2]); fxPx(q, x + 1, y + 1, MFX.frost[2]); fxPx(q, x, y + 2, MFX.frost[1]);
  if (f % 9 < 2) pfSpark(q, x + Math.round(Math.cos(up) * L), y + Math.round(Math.sin(up) * L), 3, 4, MFX.frost);
}
// One bit of an element, going along at angle a (s: its size; i: which; f: a frame count): a splinter of ice, a fork of
// static, a drop, a stone, a leaf.
// Leave the middle clear for the seven-pixel rune. Each spoke carries
// the same elemental piece the player will see again in Spiral Weave.
function mfxRuneSeal(q, e, x, y, u) {
  const clean = e.g === 'clean', el = e.el, T = e.tones;
  const k = u / (clean ? 0.8 : 0.58);
  if (k >= 1) return;
  const n = { frost: 6, storm: 3, earth: 4, water: 4, wind: 3 }[el];
  const bloom = easeOut(k / 0.46), r = 7 + bloom * (clean ? 5 : 3);
  const spin = el === 'wind' ? 3 * k : el === 'water' ? -1.4 * k :
    el === 'earth' ? Math.PI / 4 : el === 'storm' ? 0.25 * Math.floor(k * 6) : 0.35 * bloom;
  const frame = Math.floor(k * 8), fade = 1 - smooth((k - 0.42) / 0.58);
  mfxQuarter(q, fade * (clean ? 1 : 0.75));
  for (let i = 0; i < n; i++) {
    const a = spin + TAU * i / n - Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
    const radius = r + (el === 'water' ? 1.5 * Math.sin(9 * k + i * 3) : 0);
    const px = x + radius * c, py = y + radius * s;
    if (clean) {
      // Cut corners for stone and ice, curved wakes for air and water.
      for (let j = 1; j <= 14; j++) {
        const t = j / 20, b = a + TAU / n;
        let dx = Math.cos(a + t * TAU / n), dy = Math.sin(a + t * TAU / n);
        if (el === 'earth' || el === 'frost') {
          dx = lerp(c, Math.cos(b), t);
          dy = lerp(s, Math.sin(b), t);
        }
        const d = el === 'storm' ? r + 3 * (hash2(i, j >> 1, frame) - 0.5) : r;
        fxPx(q, Math.round(x + dx * d), Math.round(y + dy * d), T[j < 5 ? 3 : 2]);
      }
    }
    const size = (clean ? 0.78 : 0.55) * (0.65 + 0.35 * bloom);
    mfxBit(q, el, px, py, el === 'frost' ? a : a + Math.PI / 2, size, i, frame);
  }
}

function mfxBit(q, el, x, y, a, s, i, f) {
  const T = mfxTones(el), ca = Math.cos(a), sa = Math.sin(a);
  if (el === 'frost') mfxCrystal(q, x - ca * 4.5 * s, y - sa * 4.5 * s, a, 9 * s, 4 * s, i, T, 0.2);
  else if (el === 'storm') {
    const n = Math.round(6 * s);
    for (let j = -n; j <= n; j++) { const o = (Math.abs(((j + f * 3 + i) % 6 + 6) % 6 - 3) - 1.5) * 1.5 * s, X = Math.round(x + ca * j - sa * o), Y = Math.round(y + sa * j + ca * o); fxPx(q, X, Y + 1, T[1]); fxPx(q, X, Y, Math.abs(j) < n * 0.6 ? T[4] : T[2]); }
  } else if (el === 'water') {
    const r = Math.max(1, Math.round(2.4 * s)), X = Math.round(x), Y = Math.round(y);
    for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); mfxRow(q, X - w, X + w, Y + j, T[1]); if (w > 0) mfxRow(q, X - w + 1, X + w - 1, Y + j, j < 0 ? T[3] : T[2]); }
    fxPx(q, X - 1, Y - 1, T[4]);
  } else if (el === 'earth') mfxCube(q, x - 1.5 * s, y + 2 * s, Math.max(2, Math.round((2.6 + 1.2 * hash2(i, 4, 8)) * s)), T);
  else pfLeaf(q, x - ca * 3 * s, y - sa * 3 * s, a + Math.sin(f * 0.6 + i) * 0.7, 7 * s, 1.7 * s, [T[1], T[2], T[3]]);
}
// Spiral Weave (W: MageFx.weave). Each key sets bits of its element circling the open book on a ring of their own, tilted
// its own way; as the beam starts the rings close in on the book and the strands leave it one by one, twisted round one
// another, the near turns broad and the far ones thin, bits of each element carried along it. Each strand that gets there
// goes on round the enemy and winds it in; just before the knot all five are drawn tight.
function drawWeave(q, W, t, V) {
  const a = W.a, at = mageCrystalAt(V, a, t), f = Math.floor(t * 15);
  const close = W.beam === undefined ? 0 : clamp((t - W.beam) / 0.14, 0, 1);
  if (close < 1) for (const r of W.rings) {
    const ok = r.g === 'clean' || r.g === 'good', T = ok ? mfxTones(r.el) : MFX.ash, born = easeOut(clamp((t - r.t0) / 0.2, 0, 1));
    const k = born * (1 - close), rx = (12 + r.n * 3) * k, ry = (4 + r.n * 1.1) * k, tilt = -0.55 + r.n * 0.3, sp = (ok ? 4.6 : 1.5) * (r.n % 2 ? -1 : 1) * (1 + close * 2), ct = Math.cos(tilt), st = Math.sin(tilt);
    const pt = g => ({ x: at.x + Math.cos(g) * rx * ct - Math.sin(g) * ry * st, y: at.y - 9 + Math.cos(g) * rx * st + Math.sin(g) * ry * ct });
    for (let i = 0; i < 40; i++) { const g = i / 40 * TAU + t * sp, front = Math.sin(g) > 0; if (i % 10 > 6 || (!front && i % 2)) continue; const p = pt(g); fxPx(q, Math.round(p.x), Math.round(p.y), front ? (i % 10 === 6 ? T[4] : T[2]) : T[1]); }
    if (ok) for (let i = 0; i < 4; i++) { const g = (i * 10 + (sp > 0 ? 7 : -1)) / 40 * TAU + t * sp, p = pt(g), p2 = pt(g + (sp > 0 ? 0.15 : -0.15)); mfxBit(q, r.el, p.x, p.y, Math.atan2(p2.y - p.y, p2.x - p.x), Math.sin(g) > 0 ? 0.8 : 0.55, i + r.n * 7, f); }
  }
  if (W.beam === undefined || t < W.beam) return;
  const strikes = a.blows.filter(b => b.def.ult === 'star'), knot = a.blows.find(b => b.def.ult === 'fall');
  const c = V.contactAt(a), end = knot ? knot.L : W.beam + 1, gone = clamp((t - end) / 0.14, 0, 1), pull = knot ? smooth(clamp((t - knot.L + 0.2) / 0.2, 0, 1)) : 0;
  if (gone >= 1) return;
  const dx = c.x - at.x, dy = c.y - at.y, Lh = Math.hypot(dx, dy) || 1, nx = -dy / Lh, ny = dx / Lh, dir = Math.sign(dx) || 1, A = V.artOf(a.target), bx = a.target.x;
  const S = strikes.map((b, i) => {
    const src = a.blows[b.def.from], ok = !!src && (src.grade === 'clean' || src.grade === 'good');
    return { b, i, ok, T: ok ? mfxTones(b.def.el) : MFX.ash, h: clamp((t - (b.L - 0.1)) / 0.1, 0, 1) };
  }).filter(s => s.h > 0);
  const phase = (u, i) => u * TAU * 1.7 - t * 11 + i * TAU / 5, pos = (u, i, ok) => { const w = Math.sin(phase(u, i)) * (ok ? 11 : 5) * (1 - 0.3 * pull) * Math.pow(Math.sin(Math.PI * clamp(u, 0, 1)), 0.6); return [at.x + dx * u + nx * w, at.y + dy * u + ny * w]; };
  for (const near of [false, true]) for (const s of S) {          // the far turns first, then the near ones over them
    const N = Math.round(Lh * s.h), T = s.T;
    for (let j = Math.round(Lh * gone); j <= N; j++) {
      const u = j / Lh, cs = Math.cos(phase(u, s.i)); if (cs > 0 !== near) continue;
      const [x, y] = pos(u, s.i, s.ok), X = Math.round(x), Y = Math.round(y), w = s.ok && near ? Math.round(1.2 + 1.6 * cs) : 0;
      if (!near) { fxPx(q, X, Y + 1, T[0]); fxPx(q, X, Y, T[1]); if (s.ok && cs > -0.7) fxPx(q, X, Y - 1, T[2]); continue; }
      fxPx(q, X, Y + w + 1, T[0]); for (let m = -w; m <= w; m++) fxPx(q, X, Y + m, m === w ? T[1] : m === -w ? T[3] : T[2]);
      if (w && (j + f * 4) % 11 < 3) fxPx(q, X, Y - w + 1, T[4]);
    }
    if (s.ok && near) for (let j = 0; j < 7; j++) { const u = ((j + 0.5 * (s.i % 2)) / 7 + t * 1.6) % 1; if (u > s.h || u < gone || Math.cos(phase(u, s.i)) < 0.2) continue; const [x, y] = pos(u, s.i, true), [x2, y2] = pos(u + 0.02, s.i, true); mfxBit(q, s.b.def.el, x, y, Math.atan2(y2 - y, x2 - x), 0.95, j, f); }
    if (s.h < 1 && near) { const [x, y] = pos(s.h, s.i, s.ok); if (s.ok) mfxBit(q, s.b.def.el, x, y, Math.atan2(dy, dx), 1.5, s.i, f); else fxPx(q, Math.round(x), Math.round(y), T[3]); }
  }
  // round the enemy: the near half of each winding (the far half is behind it)
  for (const s of S) {
    const r = clamp((t - s.b.L) / 0.16, 0, 1); if (r <= 0 || !s.ok) continue;
    const rx = lerp((A.hitX || 5) + 17, 8, pull), yc = c.y + lerp((s.i - 2) * 8, (s.i - 2) * 1.5, pull), n = Math.round(54 * r);
    for (let j = 0; j < n; j++) {
      if (gone > 0 && hash2(j >> 2, s.i, 4) < gone) continue;
      const g = Math.PI * (1 - j / 54), x = bx + (c.x - bx) * pull - dir * -Math.cos(g) * rx, y = yc + Math.sin(g) * rx * 0.36 + (s.i % 2 ? 1 : -1) * Math.cos(g) * 4, w = Math.round(2.4 * Math.sin(g));
      fxPx(q, Math.round(x), Math.round(y) + w + 1, s.T[0]); for (let m = -w; m <= w; m++) fxPx(q, Math.round(x), Math.round(y) + m, m === w ? s.T[1] : m === -w ? s.T[3] : s.T[2]);
    }
    for (let j = 0; j < 2; j++) { const g = ((t * 5 + j * 1.6 + s.i) % Math.PI); if (g > Math.PI * r) continue; mfxBit(q, s.b.def.el, bx + (c.x - bx) * pull + Math.cos(Math.PI - g) * dir * rx, yc + Math.sin(g) * rx * 0.36, 0, 0.9, j + s.i, f); }
  }
}
Object.assign(FX_KINDS, {
  // The knot comes undone: a great pinwheel of her five elements, one arm of each, curling open out of the middle as it
  // turns and then torn off from its root outward; what each arm was made of flies on out and falls. r: how wide;
  // els: the elements whose keys were in time.
  weaveWheel(q, e, u, dt) {
    const g = easeOut(clamp(dt / 0.2, 0, 1)), out = clamp((dt - 0.17) / 0.3, 0, 1), spin = -2.6 * easeOut(clamp(dt / e.life, 0, 1)), f = Math.floor(dt * 15), n = 5;
    const pt = (i, k) => { const a = i / n * TAU - 0.6 + spin - k * 2, r = e.r * g * k; return [e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * 0.8]; };
    if (out < 1) for (let i = 0; i < n; i++) {
      const ok = e.els.includes(MFX_ELS[i]), T = ok ? MFX[MFX_ELS[i]] : MFX.ash, N = Math.round(e.r * 2.1);
      for (let j = 0; j < N; j++) {
        const k = j / N; if (k < out * 1.1 || (out > 0 && hash2(j >> 2, i, 5) < out * 0.8)) continue;
        const [x, y] = pt(i, k), [x2, y2] = pt(i, k + 0.02), d = Math.hypot(x2 - x, y2 - y) || 1, nx = -(y2 - y) / d, ny = (x2 - x) / d, w = (ok ? 8 : 3) * e.r / 54 * Math.pow(Math.sin(Math.PI * Math.min(1, k * 0.9 + 0.1)), 0.8) * (1 - out * 0.5);
        for (let m = -w; m <= w; m += 0.8) { const v = m / Math.max(1, w); fxPx(q, Math.round(x + nx * m), Math.round(y + ny * m), v > 0.75 ? T[0] : v > 0.35 ? T[1] : v > -0.35 ? ((j + (i * 5)) % 13 < 2 ? T[3] : T[2]) : v > -0.8 ? T[3] : T[4]); }
      }
    }
    for (let i = 0; i < n; i++) if (e.els.includes(MFX_ELS[i])) for (let j = 0; j < 5; j++) {
      const k = 0.45 + 0.14 * j, s = Math.max(0, dt - 0.16 - 0.03 * (4 - j)), [x, y] = pt(i, k), [x2, y2] = pt(i, k - 0.04), a = Math.atan2(y2 - y, x2 - x) + Math.PI, dd = Math.atan2(y - e.y, x - e.x);
      if (u > 0.7 && (j + f) % 2) continue;
      const fy = e.floorY === undefined ? 1e9 : e.floorY; mfxBit(q, MFX_ELS[i], x + Math.cos(dd) * s * 46, Math.min(fy + j - 2, y + Math.sin(dd) * s * 34 + s * s * 120), a + s * 5, (1.3 - 0.1 * j) * (1 - u * 0.45), i * 9 + j, f);
    }
    if (dt < 0.13) { const r = Math.round(9 * (1 - dt / 0.13) + 2); for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); mfxRow(q, e.x - w, e.x + w, e.y + y, MFX.light[3]); } pfSpark(q, e.x, e.y, r + 9, r + 7, MFX.light); }
  },
  // A bit of frost thrown: a dart of ice with a ribbon of cold air behind it that tapers away, on a bowed path (bow: how far
  // it swings out, up or down), the ribbon gone a tenth of a second after it gets there.
  wispComet(q, e, u, dt) {
    const h = easeIn(clamp(dt / e.fly, 0, 1)), T = e.ok ? MFX.wisp : MFX.ash, tl = clamp((dt - 0.05) / (e.life - 0.05), 0, 1), fr = Math.floor(dt * 30), D = Math.hypot(e.x1 - e.x0, e.y1 - e.y0) || 1, nx = -(e.y1 - e.y0) / D, ny = (e.x1 - e.x0) / D;
    const pt = k => { const o = Math.sin(Math.PI * k) * (e.bow || 0) * (e.ok ? 1 : 0.4); return [lerp(e.x0, e.x1, k) + nx * o, lerp(e.y0, e.y1, k) + ny * o]; };
    const i0 = Math.floor(D * Math.max(tl, e.ok ? 0 : h - 0.08)), i1 = Math.floor(D * h);
    for (let i = i0; i < i1; i++) {
      const v = (i - i0) / Math.max(1, i1 - i0), w = e.ok ? (e.big ? 4.5 : 3.2) * v * v : 0, [x, y] = pt(i / D), o = Math.sin(i * 0.16 - dt * 30) * 2.2 * (1 - v);
      if (v < 0.75 && hash2(i >> 2, fr, e.seed) > 0.3 + v) continue;
      for (let m = -w; m <= w; m++) fxPx(q, Math.round(x + nx * (m + o)), Math.round(y + ny * (m + o)), Math.abs(m) > w - 1 && w > 1 ? T[1] : v > 0.7 && Math.abs(m) < 1 ? T[4] : v > 0.4 ? T[3] : T[2]);
    }
    if (h < 1 && e.ok) { const [x, y] = pt(h), [x2, y2] = pt(Math.min(1, h + 0.03)), a = Math.atan2(y2 - y, x2 - x), L = e.big ? 20 : 14; mfxCrystal(q, x - Math.cos(a) * L * 0.4, y - Math.sin(a) * L * 0.4, a, L, e.big ? 9 : 6, e.seed, MFX.frost, 0.3); }
  },
  // ...and striking: the dart breaks into a flower of ice on it, its splinters unequal and longest the way it was going,
  // sliding out and wasting from their roots; powder curling off; flakes rocking down after. r: how wide; a: which way.
  wispFrost(q, e, u, dt) {
    const T = MFX.frost, g = easeOut(clamp(dt / 0.07, 0, 1)), out = clamp((u - 0.25) / 0.45, 0, 1), n = e.n;
    if (out < 1) {
      for (let i = 0; i < n; i++) {
        const a = e.a + (i / n - 0.5) * TAU + (hash2(i, e.seed, 1) - 0.5) * 0.5, fw = 0.55 + 0.45 * Math.cos(a - e.a), L = e.r * (0.4 + 0.6 * fw) * (0.65 + 0.5 * hash2(i, e.seed, 2)) * g * (1 - out * 0.8), d = 2 + e.r * 0.65 * out;
        mfxCrystal(q, e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, a, L, Math.max(2.5, L * 0.32), e.seed + i, T, 0.4);
      }
      const c = Math.round(e.r * 0.2 * (1 - out)); for (let y = -c; y <= c; y++) { const w = Math.round(Math.sqrt(c * c - y * y)); mfxRow(q, e.x - w, e.x + w, e.y + y, T[4]); }
    }
    for (let i = 0; i < 5; i++) {          // the powder: short curls
      const a0 = e.a + (i - 2) * 0.75 + 0.2, r = e.r * (0.5 + 0.75 * easeOut(u)); if (u > 0.75) break;
      for (let j = 0; j < 12; j++) { if (hash2(j, i, e.seed) < u * 0.9) continue; const a = a0 + j * 0.09, rr = r + j * 0.5; fxPx(q, Math.round(e.x + Math.cos(a) * rr), Math.round(e.y + Math.sin(a) * rr * 0.85), j > 8 ? T[4] : j > 4 ? T[3] : T[2]); }
    }
    for (let i = 0; i < Math.round(n * 0.7); i++) {
      const s = dt - 0.1 - 0.1 * hash2(i, e.seed, 5); if (s < 0 || (u > 0.8 && (i + Math.floor(dt * 15)) % 2)) continue;
      const a = e.a + (hash2(i, e.seed, 6) - 0.5) * 4, x = Math.round(e.x + Math.cos(a) * e.r * 0.8 + Math.sin(s * 6 + i) * 3), y = Math.round(e.y + Math.sin(a) * e.r * 0.6 + s * 40);
      fxPx(q, x, y, T[4]); if (i % 2) { fxPx(q, x - 1, y, T[3]); fxPx(q, x + 1, y, T[3]); fxPx(q, x, y - 1, T[3]); fxPx(q, x, y + 1, T[3]); }
    }
  },
  // Tidemend's rain: fat drops out of the cloud, near ones big and quick and far ones small, each breaking in a little
  // crown on the floor; and two ropes of water let down out of it that wind round them to the pool at their feet, the
  // near turns in front. No edge to it. (top: where it starts; thin: a drizzle, drops only)
  rainColumn(q, e, u, dt) {
    const T = MFX.water, top = e.top === undefined ? -LPAD : e.top, H = e.y - top, n = Math.round(e.n * 0.8);
    if (!e.thin) for (let r = 0; r < 2; r++) {
      const hd = easeIn(clamp((dt - r * 0.05) / 0.26, 0, 1)), tl = clamp((dt - 0.34 - r * 0.05) / 0.4, 0, 1), N = 150;
      for (let i = Math.floor(N * tl); i < N * hd; i++) {
        const k = i / N, a = k * 9 + r * Math.PI - dt * 7, front = Math.sin(a) > 0, R = (3 + (e.w + 2) * Math.pow(k, 1.3)), x = Math.round(e.x + Math.cos(a) * R), y = Math.round(top + H * k + Math.sin(a) * R * 0.26), w = front ? Math.round(1 + 1.6 * Math.sin(a) * Math.min(1, (k - tl) * 5)) : 0;
        if (!front) { fxPx(q, x, y, T[1]); fxPx(q, x + 1, y, T[2]); continue; }
        for (let m = -w; m <= w; m++) fxPx(q, x + m, y, m === w ? T[1] : m === -w ? T[4] : m < 0 ? T[3] : T[2]); fxPx(q, x, y + 1, T[2]);
      }
      if (hd < 1 && hd > 0) pfSpark(q, e.x, top + H * hd, 4, 5, T);
    }
    for (let i = 0; i < n; i++) {
      const z = hash2(i, e.seed, 4), t0 = hash2(i, e.seed, 3) * e.life * 0.62, s = dt - t0; if (s < 0) continue;
      const v = 270 + 190 * z, x = Math.round(e.x + (hash2(i, e.seed, 1) - 0.5) * 2.5 * e.w - s * 14), fl = e.y + Math.round((hash2(i, e.seed, 2) - 0.4) * 9), y = Math.round(top + s * v + s * s * 150);
      if (y < fl) { const L = z > 0.55 ? 7 : 4; for (let j = 0; j < L; j++) fxPx(q, x + (j >> 2), y - j, j === 0 ? T[4] : j < 3 ? T[3] : T[2]); if (z > 0.55) { fxPx(q, x + 1, y, T[2]); fxPx(q, x - 1, y, T[3]); fxPx(q, x + 1, y - 1, T[2]); } continue; }
      const sp = s - (fl - top) / (v + 60); if (sp > 0.2) continue;
      const r = 1 + sp * 26; for (const sd of [-1, 1]) { fxPx(q, Math.round(x + sd * r), Math.round(fl - Math.sin(Math.PI * Math.min(1, sp / 0.18)) * 4), T[4]); if (z > 0.5) fxPx(q, Math.round(x + sd * (r + 2)), fl, T[3]); }
    }
  },
  // the pool drawn up round them as the rain lands: a crown of water, its tongues rising unequal and folding over outward
  tideCrown(q, e, u, dt) {
    const T = MFX.water, n = 7, g = easeOut(clamp(dt / 0.22, 0, 1)), dn = clamp((u - 0.45) / 0.55, 0, 1);
    for (let i = 0; i < n; i++) {
      const a = (i + 0.3) / n * TAU, front = Math.sin(a) > -0.1; if (front === !!e.back) continue;
      const H = (13 + 12 * hash2(i, e.seed, 1)) * g * (1 - dn * dn), R = e.r * (0.75 + 0.25 * g + 0.25 * dn), lean = 0.5 + 0.9 * u;
      for (let s = 0; s < H; s++) { const f = s / H, w = Math.round(4.4 * Math.sqrt(1 - f * f * 0.92)), x = e.x + Math.cos(a) * (R + f * f * 8 * lean), y = e.y + Math.sin(a) * R * 0.28 - s + f * f * f * 7 * lean; mfxRow(q, x - w - 1, x + w, y, front ? T[1] : T[0]); if (w > 0) mfxRow(q, x - w, x + w - 1, y, front ? T[2] : T[1]); fxPx(q, Math.round(x - w), Math.round(y), front ? T[3] : T[2]); if (f > 0.75 && front) fxPx(q, Math.round(x), Math.round(y), T[4]); }
    }
  },
});

