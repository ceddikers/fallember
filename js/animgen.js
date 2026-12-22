'use strict';
// The animation generator (plan 33). The user, 2026-12-09: "make it a vfx and animation generator or make a separate one
// that is fed by the vfx gen". This is the separate one. It reads the same move description the VFX generator does
// (js/vfxgen.js), with two more things on some beats:
//   body:  what the fighter's body does then: 'coil', 'draw', 'cut', 'smear', 'plant', 'tear', 'raise', 'dash', 'stand',
//          or '=name' for a pose the fighter already has (reuse when it makes sense);
//   press: that beat is a blow: { wt, str, mag, inflict, grant, cleanOnly, all, beat, auto, ult, push, sfx }.
// From that it makes the whole move for the game:
//   - the poses, from the fighter's own swings and stances (js/gc/hunter.js), varied a little by the move's seed, and
//     chosen to fit the cut's arc (a falling arc a falling swing, a level arc a level one, a rising arc a rising one);
//   - the timing: a wind-up as long as the blow is heavy (study rule 2), the contact, a follow-through held longer for
//     heavier blows; the walk in and the way home; the press beats;
//   - the move's data (MOVES): blows, lead, tail, presses, the statuses it lays;
//   - the effects: the VFX generator's recipe, cut up by beat, each beat played as the blow it belongs to really lands
//     (so a late press, a hit-stop or the slow-down never knocks the effects out of step), and only if the press landed:
//     a miss puts out a grey puff instead.
// Page and Node: the move's data is made in both (tools run fights in Node); poses and effects on the page only.

const AnimGen = {
  moves: {},          // id -> { spec, who, beats, blowAt, recipe }

  // ---------------------------------------------------------------- the fighter's body (the hero's, for now)
  // Each returns poses as [name-suffix, Gravecaller pose, extra channels]; times are worked out in build().
  body: {
    hero: {
      bladeFire: true,          // (his cuts burn along the blade: HeroFx's flamePath)
      // which of his swings fits a cut along this arc (degrees: 0 forward, 90 up; a0 where it starts, a1 where it ends)
      swingOf(a0, a1, w) {
        if (a0 > a1) return a0 >= 100 && a1 <= -20 ? (w >= 0.85 ? 'HEAVY' : 'L5') : 'L1';
        return a1 >= 60 ? (a0 <= -100 ? 'RISING' : 'L3') : 'L2';
      },
      make(kind, b, R, vary) {
        const { AP, PP, pz, stn } = GC, M = gcMore;
        // A beat can reuse Ash's hand-keyed poses while the generator still
        // places him along this move's own path (air, spin and distance).
        if (b.poses) return b.poses.map((name, i) => [
          ['G', 'S', 'F'][i], gcPose(GCH.poses[name]), i ? {} : { coil: 1 },
        ]);
        switch (kind) {
          // low and wound up, the blade held level and back: power being drawn in
          case 'coil': return [['C', vary(M(AP.SEVER.G, { crouch: 21 }), 0.6), { coil: 1 }]];
          // the blade raised over his head in both hands, drawing the fire up into it
          case 'draw': return [['D', vary(M(AP.HEAVY.G, { crouch: 6 }), 0.6), { coil: 1 }]];
          // straightening out of it, blade down at his side
          case 'stand': return [['St', vary(M(AP.SEVER.F, {}), 0.4), {}]];
          case 'dash': return [['Da', vary(PP.dash, 0.3), {}]];
          // the blade thrown up to the sky
          case 'raise': return [['Ra', vary(PP.raise, 0.4), {}]];
          // a cut: wind-up, contact, follow-through, from the swing that fits the arc (or the one named: b.swing)
          case 'cut': case 'smear': {
            const arc = b.arc || [150, -40], w = (b.press && b.press.wt || 6) / 10, S = AP[b.swing || this.swingOf(arc[0], arc[1], w)];
            const deep = kind === 'smear' ? { crouch: S.S.crouch + 4, leanF: S.S.leanF + 0.08 } : {};
            return [['G', vary(S.G, 0.8), { coil: 1 }], ['S', vary(M(S.S, deep), 0.5), {}], ['F', vary(M(S.F, deep), 0.5), {}]];
          }
          // the sword driven point-down into the floor: raised, driven, and leaned on
          case 'plant': return [['G', vary(AP.KNELL.G, 0.4), { coil: 1 }], ['S', vary(AP.KNELL.S, 0.3), {}], ['F', vary(AP.KNELL.F, 0.3), {}]];
          // torn up out of the floor and thrown high
          case 'tear': return [['G', vary(M(AP.RISING.G, { crouch: 22 }), 0.5), { coil: 1 }], ['S', vary(AP.RISING.S, 0.5), {}], ['F', vary(AP.RISING.F, 0.4), {}]];
          // through the enemy and out the far side: darting in low, the cut as he passes (bk: how far past it), a skid
          case 'pass': return [['G', vary(M(PP.dash, { hR: { f: -14, s: 14, u: 46 }, bYaw: 2.9, bPitch: -0.1 }), 0.4), {}],
            ['S', vary(M(PP.rush, { twist: -0.4, hR: { f: 26, s: -6, u: 56 }, bYaw: -1.0, bPitch: 0.05 }), 0.4), {}], ['F', vary(M(PP.skid, { crouch: 18 }), 0.4), {}]];
          // a jump: sunk low, then up off the floor (air), rising
          case 'leap': return [['G', vary(M(AP.RISING.G, { crouch: 23 }), 0.4), { coil: 1 }], ['S', vary(AP.RISING.S, 0.4), {}], ['F', vary(AP.RISING.F, 0.4), {}]];
          // held up in the air at the top of a jump, the blade over his head
          case 'hang': return [['H', vary(AP.GRAVE.A, 0.4), { coil: 1 }]];
          // down out of the air with the blade, into the floor: up high, the slam, the squat
          case 'slam': return [['G', vary(AP.GTOLL.G, 0.4), { coil: 1 }], ['S', vary(AP.GTOLL.S, 0.3), {}], ['F', vary(AP.GTOLL.F, 0.3), {}]];
          // down out of the air point first, the sword driven into the floor, onto one knee
          case 'plunge': return [['G', vary(AP.GRAVE.A, 0.4), { coil: 1 }], ['S', vary(AP.GRAVE.S, 0.3), {}], ['F', vary(AP.GRAVE.F, 0.3), {}]];
          // a full spin on the lead foot with the blade out at arm's length
          case 'spin': return [['G', vary(AP.REAP.G, 0.4), { coil: 1 }], ['S', vary(AP.REAP.S, 0.4), {}], ['F', vary(AP.REAP.F, 0.4), {}]];
          // one rising backhand right through, finishing tall with the blade out behind him
          case 'rise': return [['G', vary(AP.RIPOSTE.G, 0.4), { coil: 1 }], ['S', vary(AP.RIPOSTE.S, 0.4), {}], ['F', vary(AP.RIPOSTE.F, 0.4), {}]];
          case 'skid': return [['K', vary(M(PP.skid, { crouch: 16 }), 0.4), {}]];
          case 'land': return [['L', vary(AP.GRAVE.F, 0.3), {}]];
        }
        return null;
      },
    },
  },

  // ---------------------------------------------------------------- a move from its description
  build(id, spec) {
    const who = spec.who, beats = spec.beats, melee = !spec.ranged, R = vxRngAG(spec.seed || 1);
    const blowBeats = beats.map((b, i) => [b, i]).filter(([b]) => b.press);
    const blowAt = blowBeats.map(([b]) => b.at);
    const dashT = melee ? (beats.find(b => b.body === 'dash') || { at: spec.dashAt || 0.26 }).at : Infinity;
    const poses = {}, keys = blowBeats.map(() => []), lead = [], blows = [];
    const page = typeof document !== 'undefined' && typeof GC !== 'undefined';
    const B = this.body[who];
    // (a pose name for this move)
    const nm = (bi, s) => `ag_${id}_${bi}${s}`;
    const vary = (q, k) => gcMore(q, {
      crouch: (q.crouch || 0) + (R() - 0.5) * 6 * k, leanF: (q.leanF || 0) + (R() - 0.5) * 0.12 * k, twist: (q.twist || 0) + (R() - 0.5) * 0.24 * k,
      hR: { u: q.hR.u + (R() - 0.5) * 8 * k }, hL: { u: q.hL.u + (R() - 0.5) * 8 * k },
    });
    // where a body beat's keys go: the blow at or after it (by how far before it), else after the last
    const slot = at => { let i = blowAt.findIndex(t => t >= at - 1e-6); if (i < 0) i = blowAt.length - 1; return [i, at - blowAt[i]]; };
    const put = (at, name, inT, ease) => {
      if (at < blowAt[0] - 1.2 || (!blowAt.length)) { lead.push([at, name, inT].concat(ease ? [ease] : [])); return; }
      const [i, off] = slot(at); keys[i].push([+off.toFixed(3), name, inT].concat(ease ? [ease] : []));
    };
    if (melee) lead.push([0.08, 'ready', 0.07]);
    if (melee && !beats.some(b => b.body === 'dash')) lead.push([dashT, 'dash', 0.16, 'out']);
    // (how a beat moves him: air, how high off the floor; bk, how far past the enemy (1: as far behind it as he stands
    // before it); dz, how far up the screen; spin, turns about himself. A number for all its poses, or one each:
    // [wind-up, contact, follow-through]. Each body's own defaults: a pass carries him through, a leap lifts him...)
    const MOVE0 = { pass: { bk: [0.2, 0.8, 1.12] }, leap: { air: [0, 26, 34] }, hang: { air: 44 }, slam: { air: [48, 0, 0] }, plunge: { air: [40, 0, 0] }, spin: { spin: [0, 0.5, 1] } };
    const chan = (b, k, i, n) => { const v = b[k] != null ? b[k] : (MOVE0[b.body] || {})[k]; return v == null ? 0 : Array.isArray(v) ? v[Math.min(v.length - 1, n === 1 ? v.length - 1 : i)] : v; };
    for (const [bi, b] of beats.entries()) {
      if (!b.body) continue;
      const adv = melee && b.at >= dashT - 1e-6 ? 1 : 0, moved = ['air', 'bk', 'dz', 'spin'].some(k => b[k] != null);
      if (b.body[0] === '=' && !moved) { put(b.at, b.body.slice(1), b.hold || 0.1); continue; }
      if (b.body === 'dash' && !moved) { put(b.at, 'dash', 0.16, 'out'); continue; }
      let made = page && B ? (b.body[0] === '=' || b.body === 'dash' ? [['P', b.body === 'dash' ? 'dash' : b.body.slice(1), {}]] : B.make(b.body, b, R, vary)) : null;
      const w = b.press ? (b.press.wt || 6) / 10 : 0.5, names = (made || [['S']]).map(m => m[0]);
      if (made) made.forEach(([s, q, x], i) => {
        const air = chan(b, 'air', i, made.length), sp = chan(b, 'spin', i, made.length);
        // (in the air his feet come up under him)
        if (typeof q !== 'string') { if (sp) q = gcMore(q, { spin: (q.spin || 0) + sp * 2 * Math.PI }); if (air > 6 && q.st) q = gcMore(q, { st: { L: { u: (q.st.L.u || 0) + 8 }, R: { u: (q.st.R.u || 0) + 5 } } }); }
        poses[nm(bi, s)] = [q, Object.assign({ adv, air, bk: chan(b, 'bk', i, made.length), dz: chan(b, 'dz', i, made.length) }, x)];
      });
      if (names.length === 1) { put(b.at, nm(bi, names[0]), b.hold || 0.14, b.ease || 'out'); continue; }
      // wind-up (longer and deeper the heavier the blow), contact, follow-through (held longer when heavy)
      const wind = b.wind != null ? b.wind : 0.1 + 0.08 * w;
      put(b.at - wind - 0.02, nm(bi, 'G'), b.windIn || wind, 'out');
      put(b.at, nm(bi, 'S'), b.strikeIn || 0.045, 'in');
      put(b.at + 0.1 + 0.04 * w, nm(bi, 'F'), 0.07 + 0.04 * w, 'out');
    }
    for (const L of keys) L.sort((a, b) => a[0] - b[0]);
    // the blows
    let lastPose = melee ? 'settle' : 'ready';
    blowBeats.forEach(([b, bi], i) => {
      const p = b.press, d = { at: b.at, input: p.auto ? 'auto' : 'press', wt: p.wt || 0, wind: p.wind != null ? p.wind : -0.14, keys: keys[i] };
      if (p.beat) d.beat = true;
      for (const k of ['str', 'mag', 'inflict', 'grant', 'cleanOnly', 'all', 'ult', 'push', 'burst']) if (p[k] !== undefined) d[k] = p[k];
      d.sfx = p.sfx || (p.beat ? 'flare' : d.wt >= 10 ? 'windC' : i % 2 ? 'windB' : 'windA');
      if (b.arc && !p.beat) d.slash = { a0: b.arc[0], a1: b.arc[1], r: 40, w: 8 + (d.wt >= 10 ? 3 : 0) };
      // (a blow with no body of its own, like a spread that lands by itself: he holds where the last one left him)
      if (!keys[i].some(k => k[0] === 0)) {
        const before = keys[i].filter(k => k[0] < 0);
        d.keys = [...before, [0, before.length ? before[before.length - 1][1] : lastPose, 0.04], ...keys[i].slice(before.length)];
      }
      lastPose = d.keys[d.keys.length - 1][1];
      blows.push(d);
    });
    const m = MOVES[id] = Object.assign({
      name: spec.name, who, kind: spec.kind || 'press', cost: spec.cost, delay: spec.delay || 1, el: spec.el, noCut: true,
      hint: spec.hint, note: spec.note, lead, blows,
      tail: [[0.34, melee ? 'settle' : 'ready', 0.16], [0.7, 'home', 0.3]], end: 0.74,
      cutTail: [[0.34, melee ? 'settle' : 'ready', 0.16], [0.7, 'home', 0.3]], cutEnd: 0.74,
    }, melee ? { reach: spec.reach || 50, dashAt: Math.max(0.1, dashT - 0.1) } : { ranged: true }, spec.move || {});
    if (!m.cost) delete m.cost;
    const G = this.moves[id] = { id, spec, who, beats, blowAt, blowBeats: blowBeats.map(x => x[1]), poses, recipe: null };
    if (page) this.pagePart(G);
    return m;
  },

  // ---------------------------------------------------------------- the page: poses in, the effects recipe made
  pagePart(G) {
    const P = GCH.poses;
    for (const n in G.poses) {
      const [q, x] = G.poses[n];
      P[n] = typeof q === 'string' ? Object.assign({}, P[q], x) : gcFlat(q, x);
    }
    if (typeof VfxGen !== 'undefined') G.recipe = VfxGen.make(G.spec);
    // (a fighter whose blade burns along its real path, the hero: the generator's crescent would only double it)
    const B = this.body[G.who];
    if (G.recipe && B && B.bladeFire) G.recipe.cues = G.recipe.cues.filter(c => !(c.part === 'vgArc' && G.beats[c.b] && G.beats[c.b].body));
    // which blow each beat's effects belong to: the blow it lands with (a shot: as it arrives), and how far from it
    G.anchor = G.beats.map((b, bi) => {
      if (b.anchor != null) return [b.anchor, b.at - G.blowAt[b.anchor]];
      const when = b.at + (b.do === 'shot' && b.hit !== false ? b.fly || 0.22 : 0);
      let i = -1;
      for (let k = 0; k < G.blowAt.length; k++) if (G.blowAt[k] <= when + 0.06) i = k;
      return i < 0 ? [-1, b.at] : [i, b.at - G.blowAt[i]];
    });
  },

  // where things are, for the VFX generator's play(): feet of the one acting, the target, each enemy, each ally
  places(V, a) {
    const hv = V.of(a.actor), es = V.F.living('enemy').sort((p, q) => Math.abs(p.x - a.actor.x) - Math.abs(q.x - a.actor.x)), ps = V.F.living('hero');
    const at = (on, i) => on === 'self' ? { x: hv.x, y: a.actor.y, vis: hv } : on === 'target' ? { x: a.target.x, y: a.target.y }
      : on === 'all' ? (es[i] || a.target) : on === 'party' ? (ps[i] || a.actor) : on === 'ally' ? a.target
      : on === 'foes' ? { x: es.reduce((s, u) => s + u.x, 0) / Math.max(1, es.length), y: es.reduce((s, u) => s + u.y, 0) / Math.max(1, es.length) } : { x: a.target.x, y: a.target.y };
    return [at, on => (on === 'party' ? ps.length : es.length) || 1];
  },
  play(G, V, a, which, T0) {
    if (!G.recipe) return;
    const [at, n] = this.places(V, a);
    VfxGen.play(VfxGen.only(G.recipe, which), at, n, T0, V.dirOf(a.actor));
  },

  // each frame while the move plays: the beats that come before a blow lands (wind-ups, gathering, shots on the way)
  act(G, V, a, t, due) {
    if (!G.recipe) return;
    VfxGen.update(t);
    // a press beat with slow: the fight slows round that blow (the hero's moves' own slow-down, js/plus/hero.js)
    G.blowBeats.forEach((bi, i) => {
      const b = G.beats[bi];
      if (!b.slow || (a.done && i >= a.bi)) return;
      const L = a.blows[i].L, P = AG_SLOW;
      if (due('agslow' + i, L - P.hit - 0.02)) {
        const x = (b.slow.on === 'self' ? V.of(a.actor).x : a.target.x) + (b.slow.dx || 0) * V.dirOf(a.actor), y = a.target.y + (b.slow.dy == null ? -30 : b.slow.dy);
        V.slowmo = { t0: L - P.hit, P, x, y, ex: a.target.x };
        if (typeof Sfx !== 'undefined') Sfx.play('slowmo', Math.max(0, L - P.hit - V.F.t));
      }
    });
    G.anchor.forEach(([i, off], bi) => {
      if (i >= 0 && off >= 0) return;          // (played as its blow lands: land)
      if (i >= 0 && a.done && i >= a.bi) return;          // (cut short: that blow never comes)
      const T = i < 0 ? a.t0 + off : a.blows[i].L + off;
      if (due('ag' + bi, T)) this.play(G, V, a, new Set([bi]), T - G.beats[bi].at);
    });
  },
  // a blow lands (or a charge key is answered): the beats that go with it, if it landed; a grey puff if not
  land(G, V, e) {
    const a = e.act, i = e.blow.i, g = e.grade, hit = g === 'clean' || g === 'good', d = e.blow.def;
    if (!hit) {
      const p = this.places(V, a)[0](d.beat ? 'self' : 'target', 0);
      Fx.sparks({ x: p.x, y: p.y - 22, dx: 0, dy: -1, n: 5, speed: 50, t0: e.t, tones: ['#b8b0b8', '#7c7480', '#4a4450'] });
      return;
    }
    const which = new Set();
    G.anchor.forEach(([k, off], bi) => {
      if (k !== i || off < 0) return;
      const b = G.beats[bi];
      // (a status shows only if it was laid: a clean-only one needs a clean press)
      if (b.do === 'status' && d.cleanOnly && g !== 'clean') return;
      which.add(bi);
    });
    if (which.size) this.play(G, V, a, which, e.t - G.blowAt[i]);
  },
};
const AG_SLOW = { rate: 0.32, inT: 0.06, prep: 0.2, hit: 0.26, stop: 0.08, stopT: 0.04, outT: 0.4, zoom: 1.75, punch: 2.0, dark: 0.36 };
function vxRngAG(seed) { let s = ((seed * 2654435761) >>> 0) || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

// ---------------------------------------------------------------- the page: its moves play through the generator
if (typeof document !== 'undefined' && typeof HeroFx !== 'undefined') (function animGenHooks() {
  const mine = a => a && a.actor && AnimGen.moves[a.id] && AnimGen.moves[a.id].who === a.actor.kind ? AnimGen.moves[a.id] : null;
  const act1 = HeroFx.act, land1 = HeroFx.land, key1 = HeroFx.chargeKey;
  HeroFx.act = function (V, a, t, due, dir, strike) {
    const G = mine(a);
    if (!G) return act1.apply(this, arguments);
    // (the fight's own parts of a move still run: an ultimate's cut-in and bars, his burning cuts along the blade; his old
    // ultimate's call, charge and fall effects don't: the generator makes this one's)
    act1.call(this, V, a, t, (k, at) => (/^u-/.test(k) ? false : due(k, at)), dir, strike);
    AnimGen.act(G, V, a, t, due);
  };
  HeroFx.land = function (V, e) {
    const G = mine(e.act); if (!G) return land1.apply(this, arguments);
    // (2026-12-23) its total, as every other ultimate's: Furnace Heart hit 27 times and never said what it did
    const U = this.ult; if (e.act.move.ult && U && U.a === e.act) U.tally(e);
    AnimGen.land(G, V, e);
  };
  HeroFx.chargeKey = function (V, e) { const G = mine(e.act); if (!G) return key1.apply(this, arguments); AnimGen.land(G, V, e); };
})();
