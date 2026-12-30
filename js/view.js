'use strict';
// The fight as the player sees it: turns the engine's state and the fight clock into poses, sprites,
// effects and sound. Nothing here feeds back into the engine.

const FREEZE = { clean: 0.09, good: 0.05, miss: 0, wrong: 0 };     // the hold on contact, by timing
// Weight (v0.6.3, the user: "make hits more natural and feel heavier"). How heavy a blow is, about 0 (a
// flick) to 1.6 (the heaviest): from its damage, a burst or a thrust, and the striker's mass. The hold on
// contact, the knockback, the skid, the shake and the thud all grow with it.
// (blowWeight and freezeOf, the weight of a blow and the hold on contact it earns, are in engine.js since v0.57.1)
const SWING = 0.045;                                                // the swing starts this long before the landing
const SMEAR_CLEAR = 0.12;                                           // a smear's old end clears this long after contact
const GHOST_GAP = 0.034, GHOST_ALPHA = [0, 0.5, 0.3, 0.16];         // afterimages: how far apart, and how strong
// The counter (v0.6.2). The user: "give the full counter a cool slow mo effect and zoom in", then "i want
// the counter to be like throwing the enemy off balance and hitting it, like give it some prep". In three
// beats, timed in fight seconds from the last perfect block:
//   break   0 .. prep: the block shoves the attack aside and the enemy reels back off balance, held there
//   prep    he shoves the blade out, draws it back to his hip and coils, while embers gather and a ring
//           closes in on him; the clock runs at SLOW.rate, so this lasts about a second of real time
//   strike  at hit: the clock snaps back to speed, he lunges across and cuts; on contact the whole fight
//           freezes for a moment (SLOW.stop for stopT), the enemy is flung back, and it all eases out
// The camera pushes in on the two of them through the prep, punches in further on the hit, and eases out.
// (v0.28.1) a slow motion can carry its own timings (slowmo.P: the duelist's spending blows, partyfx.js); the
// counter's are SLOW
const SLOW = { rate: 0.28, inT: 0.03, prep: 0.31, hit: 0.34, stop: 0.07, stopT: 0.018, outT: 0.3, zoom: 1.9, punch: 2.15, dark: 0.45 };
const SLOW_COUNTER = SLOW;
// (v0.28.1) whether the duelist's face is bare at time t: from the flick at bareAt, until the mask is put back at maskAt
// (and whether the mask is in his hand: just after it comes off, and as he brings it back up to put it on)
const duelMaskHand = (u, t) => (u.bareAt !== undefined && t >= u.bareAt && t < u.bareAt + (UNMASK_END - UNMASK_AT) - 0.42) || (u.maskAt !== undefined && t >= u.maskAt - (REMASK_AT - REMASK_SHOW) && t < u.maskAt);
const duelBare = (u, t) => u.bareAt !== undefined && t >= u.bareAt && !(u.maskAt !== undefined && t >= u.maskAt);
// The camera between those moments (v0.8.6; the fighters were about 40 pixels tall on a 360 pixel screen,
// with sky over half of it). A fight opens on the whole stage, then the camera comes in on the fighters
// and stays there: z times closer when they fit, their feet on the line `feet` of the screen. While the
// command menu is open it stands so the hero is clear of the menu (heroAt: where he is on the screen);
// when a move starts it eases over to put the two sides either side of the middle. A heavy blow that
// lands punches it in a little. w: how stiff the spring is that carries it from one framing to the next.
const CAM = { z: 1.5, feet: 264, heroAt: 258, w: 7.5 }, PANEL_R = 190;          // (PANEL_R: where the party panel ends, across)

// How a hero answers an enemy's blow, from the moment of the press: a pose for each moment, and how
// far the body is carried (dx back or forward, dy up). life: seconds until it is over.
const REACT = {
  guard: { life: 0.5, keys: [[0, 'idle'], [0.06, 'guard'], [0.38, 'guard'], [0.5, 'idle']] },
  // (r.w: the weight of the blow: a heavier one drives him further back)
  braced: { life: 0.46, keys: [[0, 'braced'], [0.16, 'braced'], [0.3, 'guard'], [0.46, 'idle']], dx: (u, r) => -(4 + 7 * (r.w || 0)) * Math.sin(Math.PI * Math.min(1, u * 2.2)) },
  // (v0.56.0, the user: "can the dodge be a dodge up or down instead of backwards so its a bit easier to tell") a
  // quick sidestep out of the blow's line, up the field (away from you) or down it (toward you), turn and turn about:
  // the whole body and its shadow move (dz), a small lift off the floor as he pushes off, and back to his place
  dodge: { life: 0.72, keys: [[0, 'idle'], [0.05, 'hop'], [0.34, 'hop'], [0.46, 'guard'], [0.72, 'idle']],
    dx: u => -4 * Math.sin(Math.PI * u),
    dz: (u, r) => (r.dir || 1) * 18 * (u < 0.4 ? easeOut(u / 0.4) : u < 0.55 ? 1 : 1 - smooth((u - 0.55) / 0.45)),
    dy: u => (u < 0.4 ? -4 * Math.sin(Math.PI * u / 0.4) : 0) },
  hurt: { life: 0.56, keys: [[0, 'hurt'], [0.26, 'hurt'], [0.56, 'idle']], dx: (u, r) => { const w = r.w || 0, s = Math.max(0, u * 0.56 - (r.hold || 0)), k = 13; return -(7 + 11 * w) * k * s * Math.exp(1 - k * s); } },
  counter: { life: 0.55, keys: [[0, 'guard'], [0.06, 'counter'], [0.28, 'counter'], [0.55, 'idle']], dx: u => 10 * Math.sin(Math.PI * Math.min(1, u * 1.5)) },
  // the counter (see SLOW): shove, draw back and coil, lunge and cut, come back. r.dist: how far the lunge
  // carries him (to the enemy). Timed in fight seconds like the keys.
  riposte: { life: 0.9, keys: [[0, 'braced'], [0.07, 'counter'], [0.17, 'hfDraw'], [0.31, 'hfCoil'], [0.345, 'cutC'], [0.46, 'followC'], [0.66, 'settle'], [0.9, 'idle']],
    dx: (u, r) => { const q = u * 0.9; return q < 0.07 ? 3 * easeOut(q / 0.07) : q < 0.31 ? lerp(3, -6, smooth((q - 0.07) / 0.24)) : q < 0.345 ? lerp(-6, r.dist, easeOut((q - 0.31) / 0.035)) : q < 0.56 ? r.dist : r.dist * (1 - smooth((q - 0.56) / 0.34)); } },
};

// Which drawing a kind of fighter uses. Some enemies have two: the sculpted one (GC, always used in the game) or the old
// flat one (tools may ask for it). Ash has one, ART.heroGC.
const artOf = kind => {
  const a = KITS[kind].art, gc = Settings.enemyLook !== 'old';
  return gc && ART[a + 'GC'] ? a + 'GC' : a;
};

// (v0.31.0) the words a status puts over a fighter: why it lost its turn, how one ended; and the sparks of each tick
const FX_LOST_WORD = { sleep: 'ASLEEP', frozen: 'FROZEN', stun: 'STUNNED', silence: 'SILENCED', confused: 'LOST TURN', paralyze: 'PARALYZED' };
const FX_END_WORD = { shatter: 'SHATTER', wake: 'AWAKE', fall: 'DOOM', rise: 'REVIVED' };
const FX_TICK_TONES = { poison: ['#e8ffc0', '#7ac83a', '#2e5a14'], burn: ['#fff0b0', '#ff8a2e', '#a8301a'], confused: ['#ffffff', '#ff9ad8', '#b04a90'] };
// where the sweep of his counter's cut is centred, from his feet
const COUNTER_SH = { x: 10, y: -30 };
// Ash's clean hits that flash a drawn crescent as well (all a move's cuts, or these blows); on the rest his fire along the blade is enough
const ASH_CRESCENT = { lastEmber: [3, 4, 5], backdraft: true, wildfire: true, furnace: true };
const View = {
  F: null, vis: [], warp: null, nums: [], lights: [], readout: [], shake: { t0: -9, amp: 0 }, flare: null, banner: null, slowmo: null,

  reset(F) {
    this.F = F; this.wonT = undefined;
    this.sayLines = [];          // (2026-12-10) the lines over heads were kept from fight to fight ("First try" showed twice)
    this.kinSay = this.kinCam = null;          // (2026-12-24) so was what somebody says as they Kindle: the same second of the next fight said it again, and failed if they were not in it
    if (typeof Chimes !== "undefined" && F.units.some(u => u.kind === "healer")) Chimes.want();          // (v0.27.0) her bells, from the music library
    this.vis = F.units.map(u => this.mkVis(u));
    this.plateHit = null; this.warp = null; this.nums = []; this.lights = []; this.readout = []; this.shake = { t0: -9, amp: 0 }; this.flare = null; this.banner = null; this.slowmo = null; this.pcq = null; this.pcCine = null;
    this.cam0 = null; this.camNow = null; this.punch = null; this.impact = null;
    if (typeof HeroFx !== 'undefined') HeroFx.clear();
    // A new fight restarts its clock. A lingering weave or storm must
    // never sample the new occupant of the previous caster's slot.
    if (typeof MageFx !== 'undefined') {
      MageFx.weave = MageFx.held = MageFx.net = MageFx.build = null;
      MageFx.risen = {};
    }
  },
  mkVis(u) { return { u, art: ART[artOf(u.kind)], st: {}, key: '', x: u.x, y: u.y, lift: 0, hit: null, flashT: -9, fallT: null, hpLag: u.hp, lagT: 0, react: null }; },
  of(u) { return this.vis[u.id] || this.vis.find(v => v && v.u === u); },          // (someone just swapped out has no number, but is still on the stage, running off)
  // (v0.61.0) Second Wind: a thin gold halo over each fighter it still guards, bobbing a little and glinting now and then.
  // When it saves them it breaks: the ring flies apart in bits that fall and fade.
  drawHalos(q, t) {
    const F = this.F; if (!F || !F.mods.lastStand) return;
    for (const u of F.units) {
      if (u.side !== 'hero') continue;
      const v = this.of(u); if (!v || !v.art) continue;
      const hx = Math.round(v.x), hy = Math.round(v.y + (v.lift || 0) - (v.art.tall || 46) + 6 + Math.sin(t * 2.2 + u.id) * 1);
      const gone = this.haloGone && this.haloGone[u.id];
      if (!u.stood && !u.down) {
        for (let i = 0; i < 28; i++) {
          const a = i / 28 * TAU, x = Math.round(hx + Math.cos(a) * 7), y = Math.round(hy + Math.sin(a) * 2), front = Math.sin(a) > 0;
          const glint = Math.floor((t * 1.3 + u.id * 0.37) % 3 * 28) === i;
          q.fillStyle = glint ? '#ffffff' : front ? '#ffe08c' : '#b8884a';
          q.globalAlpha = front ? 0.95 : 0.6; q.fillRect(x, y, 1, 1);
        }
        q.globalAlpha = 1;
      } else if (gone != null && t >= gone && t < gone + 0.7) {
        const k = (t - gone) / 0.7;
        for (let i = 0; i < 14; i++) {
          const a = i / 14 * TAU, r = 7 + k * 14, x = Math.round(hx + Math.cos(a) * r), y = Math.round(hy + Math.sin(a) * (2 + k * 6) + k * k * 16);
          q.globalAlpha = 1 - k; q.fillStyle = i % 3 ? '#ffe08c' : '#ffffff'; q.fillRect(x, y, k < 0.4 ? 2 : 1, 1);
        }
        q.globalAlpha = 1;
      }
    }
  },
  // (v0.38.0) a swap: the one leaving runs off the left of the stage (drawn until gone), the one coming runs in from
  // it to the empty place and pulls up there
  swapRun(e) {
    const old = this.vis[e.slot], dur = SWAP_T * 0.9;
    const R = Object.assign(this.mkVis(e.out), { x: old.x, y: old.y, runner: true, run: { t0: e.t, dur: dur * 0.85, from: 0, to: -(e.out.x + 70), away: true } });
    this.vis.push(R);
    this.vis[e.slot] = Object.assign(this.mkVis(e.inn), { run: { t0: e.t + 0.18, dur: dur * 0.82, from: -(e.inn.x + 60), to: 0 } });
    Sfx.play('dash'); Sfx.play('dash', 0.25);
  },
  // how far along its run a runner is (an offset from its place), and the pose of running
  runOff(v, t) { const R = v.run, k = clamp((t - R.t0) / R.dur, 0, 1); return lerp(R.from, R.to, R.away ? Math.pow(k, 1.35) : 1 - Math.pow(1 - k, 1.7)); },
  runPose(v, t) {
    const A = v.art, base = A.poses[A.rest];
    if (!base) return null;
    const ph = Math.abs(this.runOff(v, t) - v.run.from) / 7, s = Math.sin(ph), c = Math.cos(ph), p = Object.assign({}, base);
    // the end of the run in: the last strides slow and it settles into its stance
    const k = clamp((t - v.run.t0) / v.run.dur, 0, 1), on = v.run.away ? 1 : 1 - smooth(clamp((k - 0.82) / 0.18, 0, 1));
    if ('ff' in base) {
      // a stride: the feet pass, each lifting as it swings through, the hips bobbing, leaning into it, arms swinging
      p.ff = lerp(base.ff, 2 + 8 * s, on); p.fb = lerp(base.fb, -1 - 8 * s, on);
      p.ffy = on * Math.max(0, 4 * c); p.fby = on * Math.max(0, -4 * c);
      p.drop = base.drop + on * (0.6 + 1.4 * Math.abs(c)); p.lean = base.lean + on * 3; p.tip = base.tip + on * 5;
      p.rHx = base.rHx - on * 3 * s; p.lHx = base.lHx + on * 3 * s;
    } else if (typeof ANIM62 !== 'undefined' && ANIM62 && 'sLf' in base) {
      // (plan 62, step 10) Ash's sculpted body: a run, not the mage's skip (he has none of the channels above, so he hopped in
      // place while he slid). The feet pass, the one swinging through lifts, the hips lowest when the feet are furthest
      // apart, leaning into it, the arms swinging against the legs
      const mid = (base.sLf + base.sRf) / 2;
      p.sLf = lerp(base.sLf, mid + 10 * s, on); p.sRf = lerp(base.sRf, mid - 10 * s, on);
      p.sLu = on * Math.max(0, 5 * c); p.sRu = on * Math.max(0, -5 * c);
      p.sth = base.sth - on * (0.5 + 1.2 * Math.abs(s)); p.crouch = base.crouch + on * 3;
      p.leanF = (base.leanF || 0) + on * 0.4;
      p.hLf = base.hLf - on * 4 * s; p.hRf = base.hRf + on * 4 * s;
    } else {
      // (the mage, in her long dress: light skipping steps, the body bouncing)
      p.air = (base.air || 0) + on * 3.2 * Math.abs(s); p.drop = (base.drop || 0) + on * 1.2 * (1 - Math.abs(s));
      p.lean = (base.lean || 0) + on * 3; p.tip = (base.tip || 0) + on * 4;
    }
    p.fl = v.run.away ? 1 : 0;
    return p;
  },
  // how a fighter answers a blow (a fighter's art may have its own, like the mage's counter)
  reactOf(v, kind) {
    if (kind === 'pc') return this.pcReact(v);
    return (v.art.react && v.art.react[kind]) || REACT[kind];
  },
  // (2026-12-11) the party's counter: their own counter's poses; the lunge (r.dist) for those who go in, with a leap
  // (r.up) and a step up or down the field (r.z) so they come at it from different places and don't overlap
  pcReact(v) {
    const A = v.art, c = A.pcReact = A.pcReact || {};
    if (c.R) return c.R;
    const base = (A.react && A.react.riposte) || REACT.riposte, life = base.life || 0.9;
    const arc = (q, k) => q < 0.31 ? 0 : q < 0.345 ? k * easeOut((q - 0.31) / 0.035) : q < 0.5 ? k : q < 0.7 ? k * (1 - smooth((q - 0.5) / 0.2)) : 0;
    const walk = (q, k) => q < 0.07 ? 0 : q < 0.345 ? k * smooth((q - 0.07) / 0.275) : q < 0.56 ? k : k * (1 - smooth(clamp((q - 0.56) / 0.34, 0, 1)));
    return (c.R = { life, keys: base.keys,
      dx: (u, r) => r.dist ? REACT.riposte.dx(u * life / 0.9, r) : 0,
      dy: (u, r) => arc(u * life, r.up || 0),
      dz: (u, r) => walk(u * life, r.z || 0) });
  },
  dirOf(u) { return u.side === 'hero' ? 1 : -1; },
  artOf(u) { return ART[KITS[u.kind].art]; },

  // Where an attacker stands to strike (or where it stands, for an attack from afar), and the point
  // on the target where the blow meets it.
  // front: how much further the target's body reaches toward an attacker than the golem's, whose front
  // the heroes' reach was set by
  // (v0.15.0) The arc a hero's blade really sweeps in a blow, for the fire that follows it (the user: "actual
  // flame curved with the sword and not a weird line"). The blade's tip is followed from the wind-up pose
  // through the strike to the follow-through, round the sword shoulder of the strike pose, so the fire
  // lies where the smear does. Kept on the blow's data, since the poses never change in a fight.
  bladeArc(a, d) {
    const P = this.artOf(a.actor);
    if (!P.edge || !d.keys) return null;
    if (d._arc === undefined) {
      const ki = d.keys.findIndex(k => k[0] === 0), K = n => P.poses[n];
      if (ki < 0) return (d._arc = null);
      const hit = K(d.keys[ki][1]), from = ki > 0 ? K(d.keys[ki - 1][1]) : hit, to = ki + 1 < d.keys.length ? K(d.keys[ki + 1][1]) : hit;
      const sh = P.shoulder(hit), pts = [];
      for (let i = 0; i <= 12; i++) pts.push(P.edge(poseMix(from, hit, i / 12)));
      for (let i = 1; i <= 6; i++) pts.push(P.edge(poseMix(hit, to, i / 6)));
      let prev = null, a0 = 0, a1 = 0, rs = 0, w = 0;
      pts.forEach((e, i) => {
        const tip = e[e.length - 1], dx = tip.x - sh.x, dy = -(tip.y - sh.y) / 0.92;
        let ang = Math.atan2(dy, dx) * 180 / Math.PI;
        if (prev !== null) { while (ang - prev > 180) ang -= 360; while (ang - prev < -180) ang += 360; }
        if (i === 0) a0 = ang; a1 = ang; prev = ang;
        const r = Math.hypot(dx, dy); rs += r; w = Math.max(w, r);
      });
      const r = rs / pts.length;
      // too small a sweep (a thrust, a planted blade) is no arc
      d._arc = Math.abs(a1 - a0) < 50 ? null : { sh, a0, a1, r: Math.round((r + w) / 2) };
    }
    if (!d._arc) return null;
    const dir = this.dirOf(a.actor), st = this.strikeAt(a), A = d._arc;
    return { x: st.x + dir * A.sh.x, y: st.y + A.sh.y, a0: A.a0, a1: A.a1, r: A.r, dir };
  },
  // (v0.15.0) The area a hero's blade really sweeps (and the flames reaching on past its tip) in a blow, step by step from the
  // wind-up through the strike to the follow-through, placed where he strikes: the shape his fire burns in.
  bladePath(a, d) {
    const an = artOf(a.actor.kind), P = ART[an], C = d._path = d._path || {};
    if (!P.edge || !d.keys) return null;
    if (C[an] === undefined) {
      const ki = d.keys.findIndex(k => k[0] === 0), K = n => P.poses[n];
      if (ki < 0) return (C[an] = null);
      // (a cut with no wind-up key of its own, like a flurry's, starts from where the blow before it ended)
      const bi = a.blows.findIndex(b => b.def === d), prev = bi > 0 ? a.blows[bi - 1].def.keys : null;
      const hit = K(d.keys[ki][1]), from = ki > 0 ? K(d.keys[ki - 1][1]) : prev ? K(prev[prev.length - 1][1]) : hit, to = ki + 1 < d.keys.length ? K(d.keys[ki + 1][1]) : hit;
      const pts = [], step = p => { const e = P.edge(p), g = e[0], tp = e[e.length - 1], ix = lerp(g.x, tp.x, 0.08), iy = lerp(g.y, tp.y, 0.08); pts.push([ix, iy, tp.x + (tp.x - g.x) * 1.1, tp.y + (tp.y - g.y) * 1.1]); };
      const stroke = P.stroke && this.strokeOn(a) && d.keys[ki][3] === 'in';
      for (let i = 0; i <= 14; i++) step(stroke ? P.stroke(from, hit, Math.sqrt(i / 14)) : poseMix(from, hit, i / 14));
      for (let i = 1; i <= 6; i++) step(poseMix(hit, to, i / 6));
      C[an] = pts;
    }
    if (!C[an]) return null;
    const dir = this.dirOf(a.actor), st = this.strikeAt(a);
    return { dir, k: 14 / 20, pts: C[an].map(p => [st.x + dir * p[0], st.y + p[1], st.x + dir * p[2], st.y + p[3]]) };
  },
  // In this rig the shortest full extension puts the tip 43 pixels from the root.
  // Draw him in reach of the front of the target, including on multi-target cuts.
  strikeReach(a) {
    const m = a.move, b = a.actor.side === 'enemy' && m.wild ? a.blows[this.goingBlow(a)] : null; if (b && b.def.reach != null) return b.def.reach;          // (a wild move's blows can each be struck from their own distance)
    return a.actor.kind === 'hero' && !m.ult && !m.pair && ART[artOf('hero')].stroke ? Math.min(43, m.reach) : m.reach;
  },
  strikeAt(a) {
    if (a.move.planted && !a.move.ranged) return a._plant || (a._plant = this.plantAt(a));
    if (a.move.ranged) return { x: a.actor.x, y: a.actor.y };
    const dir = this.dirOf(a.actor), T = this.goingFor(a), at = u => ({ x: u.x - dir * (this.strikeReach(a) + (this.artOf(u).front || 0)), y: u.y });
    // (2026-12-15, the master's Earth Splitter) m.landOn: struck from the first one's spot, the whole move, whoever is hit
    if (a.move.landOn && a.blows[0] && a.blows[0].tgt) return a._plant || (a._plant = at(a.blows[0].tgt));
    if (!a.multi) return at(T);
    // (2026-12-11) a move on more than one of them: struck from one place (the first one's spot when the move says so, m.noPlant,
    // else reach off the nearest at their middle depth), the body only leaning a third of the way toward the one it hits now;
    // a blow whose body flies to its one (b.def.goes) or a move that walks the row (m.walks) goes to them. It never jumps: a new
    // spot is glided to over a quarter second
    let goal;
    const bi = this.goingBlow(a), b = a.blows[bi], base = a._plant || (a._plant = a.move.noPlant ? at(a.blows[0].tgt || a.target) : this.plantAt(a));
    if (a.move.walks || a.move.goes || (b && b.def && b.def.goes)) goal = at(T);
    else goal = { x: base.x, y: Math.round(base.y + (T.y - base.y) * 0.33) };
    const now = this.F ? this.F.t : 0, G = a._glide;
    if (!G) { a._glide = { fx: goal.x, fy: goal.y, x: goal.x, y: goal.y, t: now }; return goal; }
    if (G.x !== goal.x || G.y !== goal.y) {
      const k = smooth(clamp((now - G.t) / 0.25, 0, 1));
      G.fx = lerp(G.fx, G.x, k); G.fy = lerp(G.fy, G.y, k); G.x = goal.x; G.y = goal.y; G.t = now;
    }
    const k = smooth(clamp((now - G.t) / 0.25, 0, 1)), P = a.move.backs && bi ? a.blows[bi - 1] : null;
    // (2026-12-20) m.backs: a body that's for the same one twice running comes back off them this far and goes in again
    const bk = P && P.tgt === b.tgt ? a.move.backs * Math.sin(Math.PI * clamp((now - P.L - 0.08) / (b.L - P.L - 0.08), 0, 1)) : 0;
    return { x: lerp(G.fx, G.x, k) - dir * bk, y: lerp(G.fy, G.y, k) };
  },
  // (2026-12-15) the move a fighter is drawn in: the one under way, or the one just over while the picture is still behind
  // it (a kill's slow motion puts the drawing a little behind the fight clock; when that kill won the fight, the move used to
  // end on the clock with the hero still out by the enemy, and they jumped home in one frame)
  actOf(v, t) {
    const F = this.F; if (!F) return null;
    if (F.act && F.act.actor === v.u) return F.act;
    const L = F.lastAct;
    if (!L || L.actor !== v.u || v.u.down || !L.done || !isFinite(L.endT) || !this.warp || this.warp.act !== L || L.move.pair || L.move.scene) return null;
    return this.dispTime(L, t) < L.endT - 1e-3 ? L : null;
  },
  // (2026-12-21) the move just over on the clock that is still being drawn (actOf), or null
  shownLast(t) {
    const F = this.F, L = F && !F.act && F.lastAct, v = L && L.actor && this.of(L.actor);
    return v && this.actOf(v, t) === L ? L : null;
  },
  // (2026-12-15) the poses of the jump back home, made once from the fighter's own settle (by the enemy) and home: a crouch,
  // up in the air halfway back (jy lifts the whole body), the landing crouch, and standing. jy in all four, so it eases out
  hopPoses(P) {
    if (!P || P.hopAir) return;
    const S = P.settle || P[Object.keys(P).find(k => (P[k].adv || 0) >= 1)] || P.home, H = P.home || S;
    if (!S || !H) return;
    const at = (o, adv, jy, cr) => { const q = Object.assign({}, o, { adv, jy }); if ('crouch' in q) q.crouch = (q.crouch || 0) + cr; if ('run' in q) q.run = 0; return q; };
    const mid = {}; for (const c in H) mid[c] = c in S ? (S[c] + H[c]) / 2 : H[c];
    P.hopCrouch = at(S, 1, 0, 5); P.hopAir = at(mid, 0.5, 26, -3); P.hopLand = at(H, 0, 0, 6); P.hopStand = at(H, 0, 0, 0);
  },
  goingBlow(a) {
    // (2026-12-20) a wild move that walks: the body stays on the one it just hit for a moment before it goes to the next
    if (a.move.wild && a.move.walks && this.F) { let j = 0; while (a.blows[j + 1] && a.blows[j].L + 0.08 <= this.F.t) j++; return j; }
    let i = a.bi; while (a.blows[i] && a.blows[i + 1] && this.F && a.blows[i].L <= this.F.t) i++; return i; },
  // (2026-12-11) who an enemy's body (and the aim marks) go for now: the next blow's one as soon as the blow before it has
  // landed, not a beat later when it has been judged (the engine moves a.target on then), so it never comes up to one
  // fighter and strikes another
  goingFor(a) {
    if (a.actor.side !== 'enemy' || !this.F) return a.target;
    const i = this.goingBlow(a), u = a.blows[i] && a.blows[i].tgt;
    return u && !u.down && this.F.units.includes(u) ? u : a.target;
  },
  // (v0.63.0, the Road Ogre's Wide Swing) m.planted: one place for the whole move, worked out once: reach off the nearest of
  // the ones its blows strike, at the middle of their depths, so a sweep through them all is swung from where he stands
  plantAt(a) {
    const dir = this.dirOf(a.actor), ts = [...new Set(a.blows.map(b => b.tgt || a.target))];
    const near = ts.reduce((n, u) => (dir * (u.x - n.x) < 0 ? u : n), ts[0]);
    return { x: near.x - dir * (this.strikeReach(a) + (this.artOf(near).front || 0)), y: Math.round(ts.reduce((s, u) => s + u.y, 0) / ts.length) };
  },
  contactAt(a) { const A = this.artOf(a.target); return { x: a.target.x - this.dirOf(a.actor) * (A.hitX || 5), y: a.target.y - (A.hitY || 25) }; },

  // A press from the player, as it happens. During an enemy's attack the hero answers at once, so the
  // press is seen even before the blow decides whether it was in time.
  press(key, t) {
    const a = this.F.act;
    if (!a || a.actor.side === 'hero' || a.done) return;
    const v = this.of(a.target), r = v.react;
    if (r && t - r.t0 < (r.kind === 'dodge' ? 0.4 : 0.2)) return;
    // (v0.56.0) dodges go up the field, then down, turn and turn about
    if (key === 'dodge') v.dodgeN = (v.dodgeN || 0) + 1;
    v.react = { kind: key === 'dodge' ? 'dodge' : 'guard', t0: t, dir: key === 'dodge' && v.dodgeN % 2 === 0 ? -1 : 1 };
    Sfx.play(key === 'dodge' ? 'hop' : 'guardTap');
    // (v0.85.1) the guard comes up with a glint along the blade (or the staff's crystal): the press is seen before the blow decides it
    if (key !== 'dodge' && v.u.side === 'hero') { const bl = this.bladeAt(v); Fx.star({ x: bl.x, y: bl.y, t0: t + 0.04, size: 3, life: 0.09 }); }
  },

  // Called every frame with the fight clock's exact time, after the engine has stepped.
  update(t) {
    const F = this.F; Fx.fr++;
    // (2026-12-10, the balance runs: about 1 run in 8 an event about a benched fighter had no picture, View.of(u) was
    // undefined, and the throw left F.events uncleared, so it threw again every frame and the fight froze.) Each event
    // now fails on its own: its effect is lost, the fight goes on.
    for (const e of F.events) { const a = e.type === 'land' && e.act.actor.side === 'enemy' ? e.act : null, now = a && a.target;
      // (2026-12-12, plan 44) an enemy blow is shown on the one it hit. The engine has already turned a.target to the next
      // blow's one, so in moves that go from fighter to fighter the flinch and the number came up on the next fighter
      if (a && e.blow.struckU) a.target = e.blow.struckU;
      // (2026-12-15) hurt or healed and swapped out in the same instant: its picture is still in its old place until the
      // swap itself is shown, so it is looked up there (its number was lost before)
      const bu = e.unit && e.unit.id < 0 ? e.unit : null, sw = bu && F.events.slice(F.events.indexOf(e) + 1).find(q => q.type === 'swap' && q.out === bu); if (sw) bu.id = sw.slot;
      try { this.on(e); this.fellBy(e); } catch (err) { if (!this.evErr) { this.evErr = 1; console.error('view event ' + e.type, err); } }
      if (sw) bu.id = -1;
      if (a) a.target = now; }
    F.events.length = 0;
    this.lifeCues(t);          // (plan 30) each foe's own entrance and fall: their sounds and effects
    // (v0.57.7) and anyone down whom no blow felled (a reflected blow, a move's cost...) falls a moment later, so every
    // death plays (the stranger's yield and lamp-out keep their own timing)
    for (const v of this.vis) {
      if (!v || !v.u.down || v.fallT !== null || v.u.yielded || (v.art && v.art.ownFall)) { if (v && !v.u.down) v.downSeen = null; continue; }
      if (v.downSeen == null) v.downSeen = t;
      else if (t - v.downSeen > 0.6) { v.fallT = t; Sfx.play('down'); }
    }
    const a = F.act;
    if (a && !(a.pc && t < a.t0 - 0.1)) {          // (v0.74.0: a pair move's scene waits for its charge string)
      // sounds and effects are set off a little ahead and scheduled for their exact moment
      a.fired = a.fired || new Set();
      const due = (key, at) => { if (t + 0.06 < at || a.fired.has(key)) return false; a.fired.add(key); return true; };
      const dir = this.dirOf(a.actor), strike = this.strikeAt(a), P = this.artOf(a.actor), hero = a.actor.side === 'hero';
      if (hero && typeof AbilityAudio !== 'undefined') AbilityAudio.update(a, t, due);
      const dashAt = a.t0 + (a.move.dashAt || 0.13) + (a.dashMore || 0);
      if (hero && !a.move.ranged && due('dash', dashAt)) {
        // the push off, then the skid as he brakes in front of the target
        Sfx.play('dash', dashAt - t);
        Fx.dust({ x: a.actor.x - dir * 4, y: a.actor.y, dir, n: 6, t0: dashAt });
      }
      if (hero && typeof TechniqueFx !== 'undefined') TechniqueFx.act(this, a, t, due);
      if (hero && typeof HeroFx !== 'undefined') HeroFx.act(this, a, t, due, dir, strike);
      if (hero && typeof MageFx !== 'undefined') MageFx.act(this, a, t, due, dir);
      if (a.gB && typeof gatherFx === 'function') gatherFx(this, a, t, due, dir);          // (2026-12-24) a great move's build-up
      if (!hero && P.actFx) P.actFx(this, a, t, due, dir);          // a monster's own effects for its moves
      if (!hero && a.vol && typeof Volley !== 'undefined') Volley.act(this, a, t, due, dir);          // (v0.62.0) a volley's dings, shots and landings
      if (hero && !a.move.ranged && due('skid', dashAt + 0.14)) Fx.dust({ x: strike.x + dir * 8, y: strike.y, dir: -dir, n: 4, t0: dashAt + 0.14 });
      if (!hero && !a.move.ranged) {
        // steps on the way over (each fighter its own: stone feet, hooves, wing beats)
        if (!P.stride) (a.move.lead || []).forEach((k, i) => {
          if (!due('step' + i, a.t0 + k[0])) return;
          Sfx.play(P.stepSfx || 'step', a.t0 + k[0] - t);
          if (!P.floats) Fx.dust({ x: lerp(a.actor.x, strike.x, P.poses[k[1]].adv || 0) + dir * 6, y: a.actor.y, dir: -dir, n: 3, t0: a.t0 + k[0] });
        });
      }
      // (2026-12-15) the jump back home (a.hopBack): a swish as they leave the floor, a step and dust as they land
      if (a.hopBack && a.done) {
        const T0 = a.lastL + (a.tailLate || 0);
        if (due('hopUp', T0 + 0.22)) { Sfx.play('windA', T0 + 0.22 - t); if (!P.floats) Fx.dust({ x: strike.x, y: strike.y, dir: -dir, n: 5, t0: T0 + 0.22 }); }
        if (due('hopDown', T0 + 0.52)) { Sfx.play(P.stepSfx || 'step', T0 + 0.52 - t); if (!P.floats) Fx.dust({ x: a.actor.x, y: a.actor.y, dir: dir, n: 6, t0: T0 + 0.52 }); }
      }
      a.blows.forEach((b, i) => {
        if (a.done && i >= a.bi) return;          // the chain ended before this blow
        const d = b.def;
        if (d.sfx && due(i + 'w', b.L + (d.wind || 0))) Sfx.wind(d.sfx, b.L + (d.wind || 0) - t, d.mote);          // (v0.56.1: drawn out with the battle speed)
        // (v0.85.1) an enemy blow with no sound of its own: a low swish as it winds up, so a block can be timed by ear
        // (only the first blow of a string, or one well apart from the blow before)
        else if (!hero && !d.sfx && a.actor.side === 'enemy' && (i === 0 || b.L - a.blows[i - 1].L > 0.5 + 1e-6) && due(i + 'tell', b.L - 0.3)) Sfx.play('foeTell', Math.max(0, b.L - 0.3 - t));
        if (b.input === 'hold' && !d.pairHold) {
          // the charge: the blade's glow grows until the peak, where it flares (the moment to let go)
          const hv = this.of(a.actor);
          if (due(i + 'glow', b.L + d.wind)) this.lights.push({ follow: hv, r: 30, col: (hero && KITS[a.actor.kind].glow) || [255, 140, 70], a: 0.3, t0: b.L + d.wind, life: -d.wind, grow: true });
          if (due(i + 'flare', b.L)) {
            Sfx.play('flare', b.L - t);
            this.flare = { v: hv, t0: b.L };
            // (plan 17, round 3: the hero's flare light toned down; it whited out the screen for ~0.1 s)
            this.lights.push(P.edge ? { follow: hv, r: 42, col: [255, 214, 160], a: 0.3, t0: b.L - 0.02, life: 0.16 } : { follow: hv, r: 26, col: KITS[a.actor.kind].glow || [255, 230, 190], a: 0.3, t0: b.L - 0.02, life: 0.14 });
          }
        }
        if (d.flashAt !== undefined && due(i + 'f', b.L + d.flashAt)) {
          const c = { x: a.actor.x + dir * 6, y: a.actor.y - 44 };
          this.lights.push({ x: lerp(a.actor.x, strike.x, 1) + dir * 4, y: c.y, r: 60, col: [110, 190, 255], a: 0.5, t0: b.L + d.flashAt - 0.04, life: 0.3 });
        }
        if (d.mark && !hero && due(i + 'm', b.L + d.wind)) {          // (an enemy's: a hero's mark is the duelist's Marks)
          const mt = b.tgt || a.target;
          Fx.mark({ x: mt.x, y: mt.y + 1, t0: b.L + d.wind, life: -d.wind + 0.12 });
          this.lights.push({ x: mt.x, y: mt.y - 2, r: 34, col: [255, 70, 50], a: 0.22, t0: b.L + d.wind, life: -d.wind + 0.12 });
        }
        if (d.poundAt !== undefined && due(i + 'p', b.L + d.poundAt)) {
          const x0 = a.actor.x + dir * 30;
          Sfx.play('gPound', b.L + d.poundAt - t);
          Fx.dust({ x: x0, y: a.actor.y, dir, n: 6, t0: b.L + d.poundAt });
          Fx.wave({ x0, x1: a.target.x + dir * 14, y: a.actor.y, t0: b.L + d.poundAt, dur: -d.poundAt });
          this.shake = { t0: b.L + d.poundAt, amp: 2 };
        }
        if (due(i + 's', b.L - SWING)) {
          if (d.body || d.beat || P.caster || P.noSwing) return;   // struck with the whole body (or a spell, or a charge key): no swing to draw
          Sfx.play(hero ? 'whoosh' : 'gWhoosh', b.L - SWING - t - (hero ? 0 : 0.06));
          if (d.slash && !P.edge) {          // fighters with a smear drawn in the sprite get the arc only on a clean press
            const hitPose = P.poses[d.keys.find(k => k[0] === 0)[1]], sh = P.shoulder(hitPose);
            Fx.slash(Object.assign({ x: strike.x + dir * sh.x, y: strike.y + sh.y, dir, t0: b.L - SWING }, d.slash));
          }
          Fx.dust({ x: strike.x + dir * 6, y: strike.y, dir, n: 3, t0: b.L - SWING });
        }
      });
    }
    // what a monster does standing by that is drawn apart from it (a snort, a scrape, falling grit)
    for (const v of this.vis) if (v.art.idleFx && !v.u.down && !(F.act && F.act.actor === v.u) && v.p) v.art.idleFx(v, t);
    // feathers shed by fliers: one now and then, more when it beats hard; the moment comes from hashed
    // time slots, so it is the same in every replay and never touches the fight
    for (const v of this.vis) {
      if (!v.art.sheds || v.u.down || !v.p) continue;
      const slot = Math.floor(t / 0.9 + v.u.id * 0.31);
      if (slot !== v.shedSlot) {
        v.shedSlot = slot;
        if (hash2(slot, v.u.id, 41) < (this.F.act && this.F.act.actor === v.u ? 0.85 : 0.4)) {
          const top = v.y - (v.p.hov + 18) * 1.25;
          Fx.feather({ x: v.x + (hash2(slot, 2, 41) - 0.3) * 30, y: top + hash2(slot, 3, 41) * 8, floorY: v.y + (hash2(slot, 4, 41) - 0.5) * 10, t0: t, red: hash2(slot, 5, 41) < 0.25 });
        }
      }
    }
    // a flier's downstroke blows the dust on the floor under it out to both sides, when it is low enough
    for (const v of this.vis) {
      if (!v.art.beatAt || v.u.down || !v.p) continue;
      const n = Math.floor(v.art.beatAt(v.p) - 0.3);
      if (n !== v.beatN) {
        if (v.beatN !== undefined && v.p.flap * (1 - v.p.fold) > 0.5 && v.p.hov < 40) { Fx.dust({ x: v.x - 9, y: v.y + 1, dir: 1, n: 2, t0: t }); Fx.dust({ x: v.x + 9, y: v.y + 1, dir: -1, n: 2, t0: t }); }
        v.beatN = n;
      }
    }
    for (const v of this.vis) {
      if (v.u.hp < v.hpLag && t > v.lagT) v.hpLag = Math.max(v.u.hp, v.hpLag - Math.min(0.1, t - v.lagAt || 0) * Math.max(40, v.u.hpMax * 0.35, (v.hpLag - v.u.hp) * 3));          // (the white trail: a whole bar in about 3 s at most, so a boss's catches up too)
      if (v.hpLag < v.u.hp) v.hpLag = v.u.hp;          // healed: no trail
      v.lagAt = t;
      if (v.react && t > v.react.t0 + this.reactOf(v, v.react.kind).life) v.react = null;
    }
    this.touched(t);
    this.nums = this.nums.filter(n => t < n.t0 + n.life);
    if (this.vis.length > F.units.length) this.vis = this.vis.filter((v, i) => i < F.units.length || !v.runner || t < v.run.t0 + v.run.dur);          // (v0.38.0) runners gone off the stage
    // (2026-12-23: a light made afresh every frame, as such effects are: no more of them at once in slow motion or on a fast screen, see Fx.add)
    for (const l of this.lights) if (l.fr == null) l.fr = Fx.fr;
    this.lights = this.lights.filter(l => t < l.t0 + l.life && (l.life > 0.06 || Fx.fr - l.fr < Math.max(1, Math.round(l.life * 60))));
    // (v0.52.0) Kindle: a light in their colour round whoever is kindled, and motes rising off them, renewed a few times a second
    for (const v of this.vis) if (v.u && v.u.kindled && !v.u.down && KINDLE[v.u.kind] && (v.kinT === undefined || t >= v.kinT)) {
      const T = KINDLE[v.u.kind].tones; v.kinT = t + 0.14;
      this.lights.push({ x: v.x, y: v.u.y - 24, r: 26, col: [1, 3, 5].map(i => parseInt(T[2].slice(i, i + 2), 16)), a: 0.14, t0: t, life: 0.2 });
      Fx.kind('motes', { x: v.x, y: v.u.y - 14, w: 10, n: 2, tones: T, t0: t, life: 0.8 });
    }
    // camera shake: a few whole pixels, changing 30 times a second, dying away quickly
    // a blow with a direction (s.dir) judders the camera along its line, heavy and low, a few whole
    // pixels at 30 a second; the random part is smaller then
    const s = Settings.motion === 'reduced' ? Object.assign({}, this.shake, { amp: (this.shake.amp || 0) * 0.35 }) : this.shake, sd = s.dir || 0, len = s.len || 0.22, q = Math.floor((t - s.t0) * 30) / 30, k = clamp(1 - q / len, 0, 1), f = Math.floor(t * 30);
    const osc = sd ? Math.cos(q * 34) * Math.exp(-q * 8) : 0, rnd = sd ? 0.35 : 1;
    Cam.ox = t < s.t0 ? 0 : Math.round(sd * osc * s.amp * 1.3 + (hash2(f, 1, 7) - 0.5) * 2 * s.amp * k * rnd) * APX;
    Cam.oy = t < s.t0 ? 0 : Math.round((s.down ? Math.abs(osc) * s.amp * 0.7 : 0) + (hash2(f, 2, 7) - 0.5) * 2 * s.amp * k * 0.6 * rnd) * APX;
    Cam.zoom = 1 + (t < s.t0 ? 0 : 0.02 * s.amp / 3 * k * k);
    // an ultimate's cutscene or a counter takes the camera: in on a point of the stage, by a zoom
    const ic = typeof introCam === 'function' && introCam(this.F, t);          // (v0.34.0) the opening sweep
    if (ic) { Cam.zoom *= ic.z; Cam.ox -= (ic.x - AW / 2) * APX * Cam.zoom; Cam.oy -= (ic.y - AH / 2) * APX * Cam.zoom; }
    const cam = this.camNow = this.camera(t);
    if (cam) { Cam.zoom *= cam.z; Cam.ox -= (cam.x - AW / 2) * APX * Cam.zoom; Cam.oy -= (cam.y - AH / 2) * APX * Cam.zoom; }
  },

  // (v0.28.1) How far the camera has closed in on the duelist charging a key string (0 .. 1): in as the keys
  // come up, out as the string ends (the strike's own slow motion takes it from there). The stage dims with it.
  strK(t) {
    const F = this.F, a = F && (F.act || F.lastAct);
    if (!a || !a.str || Settings.motion === 'reduced') return 0;
    const S = a.str, b0 = a.blows[0], end = b0.grade ? (b0.pressT !== null ? b0.pressT : b0.L) : Infinity;
    return smooth(clamp((t - (S.t0 - 0.16)) / 0.3, 0, 1)) * (1 - smooth(clamp((t - end - 0.05) / 0.35, 0, 1)));
  },
  // How far into the counter's slow motion the fight is at time t: 0 (none) .. 1 (full): the zoom and the
  // darkness follow it.
  slowK(t) {
    const s = this.slowmo;
    if (!s || t < s.t0) return 0;
    const SLOW = s.P || SLOW_COUNTER, q = t - s.t0, end = SLOW.hit + SLOW.stopT + 0.06 + (s.hold || 0);          // (v0.29.3) hold: it stays in after the hit
    if (q < SLOW.inT) return s.cont ? 1 : easeOut(q / SLOW.inT);          // (v0.62.1) cont: following another (the party's counter)
    if (q < end || s.keep) return 1;          // (keep: the next comes straight after)
    return 1 - smooth(Math.min(1, (q - end) / SLOW.outT));
  },
  // How fast the fight clock runs against real time at fight time t (1 is real time): slowed through the
  // prep, at speed for the lunge, all but stopped on contact, then back to speed.
  // (v0.56.0) times the battle speed (fightPace, Options)
  rate(t) { return this.rate0(t) * (typeof fightPace === 'function' ? fightPace() : 1); },
  rate0(t) {
    const s = this.slowmo;
    if (!s || t < s.t0) return 1;
    const SLOW = s.P || SLOW_COUNTER, q = t - s.t0;
    if (q < SLOW.inT) return s.cont ? SLOW.rate : lerp(1, SLOW.rate, easeOut(q / SLOW.inT));
    if (q < SLOW.prep) return SLOW.rate;
    if (q < SLOW.hit) return lerp(SLOW.rate, 1, (q - SLOW.prep) / (SLOW.hit - SLOW.prep));
    if (q < SLOW.hit + SLOW.stopT) return SLOW.stop;
    return lerp(0.55, 1, smooth(Math.min(1, (q - SLOW.hit - SLOW.stopT) / 0.2)));
  },
  // Real seconds from the start of the counter until fight time t0 + q (to time its sounds).
  realAfter(q) {
    let r = 0;
    for (let x = 0; x < q; x += 0.002) r += 0.002 / this.rate(this.slowmo.t0 + x);
    return r;
  },
  // The camera: the ultimate's cutscene has it first; otherwise the counter's push in on the fighters,
  // which punches in further on the hit. { x, y: the point at the middle of the screen, z: the zoom } or null.
  camera(t) {
    const b = this.baseCam(t);
    let c = { x: b.x, y: b.y, z: b.z };
    // (v0.52.0) Kindle starting: in on them for a moment, and back out
    const kc = this.kinCam && (this.of(this.kinCam.u) || {}).u === this.kinCam.u ? this.kinCam : null;          // (2026-12-12: not one left over from the last fight)
    if (kc && t >= kc.t0 && t < kc.t0 + 1.2 && Settings.motion !== 'reduced') {
      const q = t - kc.t0, k = q < 0.25 ? smooth(q / 0.25) : q > 0.85 ? 1 - smooth((q - 0.85) / 0.35) : 1, v = this.of(kc.u);
      c = { z: lerp(c.z, Math.max(c.z, 1.8), k), x: lerp(c.x, v.x, k), y: lerp(c.y, kc.u.y - 26, k) };
    }
    // a heavy blow landing: in a little, toward the point of contact, and straight back out
    const pn = this.punch;
    if (pn && t >= pn.t0 && t < pn.t0 + 0.7 && Settings.motion !== 'reduced') {
      const k = pn.amp * Math.exp(-(t - pn.t0) * 7);
      c.z *= 1 + k; c.x = lerp(c.x, pn.x, k * 2.2); c.y = lerp(c.y, pn.y, k * 1.4);
    }
    const sk = this.strK(t), sa = this.F && (this.F.act || this.F.lastAct);
    if (sk > 0) { const hv = this.of(sa.actor); c = { z: lerp(c.z, Math.max(c.z, 2.1), sk), x: lerp(c.x, hv.x + 18, sk), y: lerp(c.y, hv.y - 30, sk) }; }
    // (v0.57.4) a foe's set piece with a camera of its own (the rival's ultimate: art.cineCam)
    const ce = sa && sa.actor && sa.actor.side === 'enemy' && this.of(sa.actor) && this.of(sa.actor).art.cineCam;
    if (ce) { const r = ce.call(this.of(sa.actor).art, this, sa, t, c); if (r) c = r; }
    if (sa && sa.gB && typeof gatherCam === 'function') c = gatherCam(this, sa, t, c);
    const h = typeof HeroFx !== 'undefined' && HeroFx.camera(t, this, c);
    if (h) c = h;
    else {
      const s = this.slowmo, k = this.slowK(t);
      if (s && k > 0) {
        const SLOW = s.P || SLOW_COUNTER, q = t - s.t0, pk = q < SLOW.hit ? 0 : Math.exp(-(q - SLOW.hit) * 9);
        let sx = lerp(s.x, s.ex, 0.25 * pk), sz = lerp(SLOW.zoom, SLOW.punch, pk);
        // (v0.29.3) a held ending (Coup's still moment before the burst): it drifts across to frame him and the
        // enemy together (hx) and creeps slowly in
        if (s.hold && q > SLOW.hit) { const h = smooth(Math.min(1, (q - SLOW.hit) / 0.5)), cr = Math.min(1, (q - SLOW.hit) / s.hold); sx = lerp(sx, s.hx, h); sz += 0.3 * smooth(cr) * h; }
        let sy = s.y;
        if (s.path) { const r = s.path(q); sx = r.x; sy = r.y; sz = r.z; }          // (2026-12-11) the party's counter: its own move (partyCounter)
        // (v0.62.1) one counter after another: the camera slides over from the last one's
        if (s.from && q < 0.12) { const f = smooth(q / 0.12); sx = lerp(s.from.x, sx, f); sy = lerp(s.from.y, sy, f); }
        c = { z: lerp(c.z, Math.max(c.z, sz), k), x: lerp(c.x, sx, k), y: lerp(c.y, sy, k) };
      }
    }
    if (!h) c = this.holdHit(this.keepInShot(c, t), t);
    const lc = typeof LevelShow !== 'undefined' && LevelShow.cam(c);          // (v0.41.0) a level shown: in on them
    if (lc) c = lc;
    const hw = AW / 2 / c.z, hh = AH / 2 / c.z;
    return { z: c.z, x: clamp(c.x, hw - LPAD / APX, AW - hw + LPAD / APX), y: clamp(c.y, hh - LPAD / APX, AH - hh + LPAD / APX) };
  },
  // (2026-12-21) The one making a party move, and the one they strike, stay on the screen whatever has the camera: a
  // close shot slides across to keep them (the user: Simon "pops out the other end during some moves" and was lost at
  // the edge, under the scenery), and only if both can't fit does it come out, just as far as it must.
  keepInShot(c, t) {
    const F = this.F, a = F && (F.act || this.shownLast(t));
    if (!a || !a.actor || a.actor.side !== 'hero' || a.move.pair || a.move.scene || Settings.motion === 'reduced') return c;
    const av = this.of(a.actor);
    if (!av || av.fallT != null) return c;
    const b = a.blows && a.blows[Math.min(a.bi, a.blows.length - 1)], tg = (b && b.tgt) || a.target, tv = tg && this.of(tg);          // (2026-12-23: Brace has no target, and this stopped the picture for as long as it lasted)
    const xs = [av.x - 22, av.x + 22];
    // (the one struck only once they are at it: a close shot on them alone, charging a key string, stays close)
    if (tv && tv !== av && tv.u.side !== 'hero' && Math.abs(tv.x - av.x) < 110 && !(tv.u.down && tv.fallT != null && F.t > tv.fallT + this.fallLen(tv))) xs.push(tv.x - 26, tv.x + 26);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), edge = 14;
    let z = c.z, hw = AW / 2 / z;
    if (x1 - x0 + edge * 2 > hw * 2) { z = Math.max(1, AW / (x1 - x0 + edge * 2)); hw = AW / 2 / z; }
    const x = clamp(c.x, x1 + edge - hw, x0 - edge + hw);
    return x === c.x && z === c.z ? c : { x, y: c.y, z };
  },
  // (2026-12-23) Whoever an enemy's blow is about to land on is in the picture as it lands, head to foot, whatever has the camera: a
  // boss's close shot, or a chase after its body, could leave them past the edge or under the bottom of the screen (measured over every
  // move: the Two as One's pull, the Magistrate's Sentence, the Bell Wardens' Peal). It eases across over a quarter of a second.
  holdHit(c, t) {
    const F = this.F, a = F && F.act; if (!a || !a.actor || a.actor.side !== 'enemy' || !a.blows) return c;
    for (const b of a.blows) {
      if (!isFinite(b.L) || t < b.L - 0.5 || t > b.L + 0.4 || (b.def && b.def.beat)) continue; const v = this.of(b.struckU || b.tgt || a.target); if (!v || v.u.side !== 'hero' || v.alpha === 0) continue;
      const w = smooth(clamp((t - b.L + 0.5) / 0.28, 0, 1)) * (1 - smooth(clamp((t - b.L - 0.2) / 0.2, 0, 1))), y = v.y + (v.lift || 0), x0 = v.x - 28, x1 = v.x + 28, y0 = y - 58, y1 = y + 14; if (w <= 0) continue;
      const hw = AW / 2 / c.z, hh = AH / 2 / c.z, x = x1 - x0 > hw * 2 ? (x0 + x1) / 2 : clamp(c.x, x1 - hw, x0 + hw), yy = y1 - y0 > hh * 2 ? (y0 + y1) / 2 : clamp(c.y, y1 - hh, y0 + hh);
      if (x !== c.x || yy !== c.y) c = { z: c.z, x: lerp(c.x, x, w), y: lerp(c.y, yy, w) };
    }
    return c;
  },
  // (2026-12-22) The one whose move it is, and the ones it is about to strike, are never out of focus: the lens softens the
  // top of the picture, and it took whoever was up there with it (Tess at the top of her Hawk Dive, anyone in the far lane).
  // How much of the blur to leave, 1 to 0.1: pulled over a quarter of a second, let go again slowly.
  sharpK(t) {
    const F = this.F, a = F && (F.act || this.shownLast(t)), c = this.camNow; if (!F || !c) return 1;
    let need = 0; const L = this.vis.filter(v => v && v.u.side === 'enemy' && v.fallT !== null && t >= v.fallT && t < v.fallT + this.fallLen(v)).map(v => v.u);          // (one that floats off as it is beaten)
    if (a && a.actor && a.blows) L.push(a.actor, ...(a.blows.filter(b => isFinite(b.L) && t > b.L - 0.4 && t < b.L + 0.5).map(b => b.struckU || b.tgt || a.target)));
    if (L.length) {
      for (const v of this.vis) if (v && v.u.side === 'hero' && (v.lift || 0) < -40) L.push(v.u);          // (and anyone thrown up there)
      for (const u of new Set(L)) { const v = u && this.of(u); if (!v || v.alpha === 0) continue; const y = 360 + (v.y + (v.lift || 0) - (v.p && v.p.by > 30 && v.art.high ? v.p.by : 0) - 40 - c.y) * APX * c.z; need = Math.max(need, smooth(clamp(((520 - y) / 720 - 0.24) / 0.16, 0, 1))); }
    }
    let S = this.sharp0; if (!S || S.F !== F || t < S.t - 1e-6 || t - S.t > 0.5) S = this.sharp0 = { F, t, k: need };
    const dt = t - S.t; S.t = t; S.k += clamp(need - S.k, -1.6 * dt, 4 * dt);
    return 1 - 0.9 * smooth(S.k);
  },
  // (2026-12-22) A shot c that must also have everyone at xs in it (a foe's own close-up, while its blows land on people
  // away from it): across to them, and out only if they can't all fit.
  holdIn(c, xs, edge = 14) {
    const x0 = Math.min(...xs), x1 = Math.max(...xs), z = Math.min(c.z, Math.max(1, AW / (x1 - x0 + edge * 2))), hw = AW / 2 / z;
    return { x: clamp(c.x, x1 + edge - hw, x0 - edge + hw), y: c.y, z };
  },
  hitXs(a) { return [...new Set(a.blows.map(b => b.tgt || a.target).filter(Boolean))].map(u => this.of(u)).filter(Boolean).map(v => v.x - 20); },
  // Where the camera wants to be when nothing special has it (see CAM).
  camTarget(t) {
    const F = this.F, wide = { x: AW / 2, y: AH / 2, z: 1 };
    const shown = F && (F.act || this.shownLast(t));          // (2026-12-21) the move as it is drawn, which can run past the clock's end of it
    if (!F || t < 0.45 || (F.over && !shown)) return (F && F.over && this.fallShot(t)) || wide;
    const up = this.vis.filter(v => !(v.u.side === 'enemy' && v.fallT !== null && t > v.fallT + this.fallLen(v)));
    const hs = up.filter(v => v.u.side === 'hero'), es = up.filter(v => v.u.side === 'enemy');
    if (!hs.length || !es.length) return wide;
    const hx = Math.min(...hs.map(v => v.u.x)), ex = Math.max(...es.map(v => v.u.x)), span = Math.max(60, ex - hx);
    const menu = (F.phase === 'menu' && F.turn && F.turn.side === 'hero') || Settings.motion === 'reduced';
    // (wide: how far the hindmost enemy reaches behind where it stands; its wings must stay on the screen)
    const back = Math.max(...es.filter(v => v.u.x === ex).map(v => v.art.wide || 34)), zm = clamp((AW - 8 - CAM.heroAt) / (span + back), 1, CAM.z);
    let z = zm, x = hx + (AW / 2 - CAM.heroAt) / zm;
    // (plan 16, Thing on the Roof) an enemy that hangs high (art.camTall: art pixels above its feet that must stay seen)
    // keeps the camera from coming in so close that its body leaves the top of the screen
    // (2026-12-23: and a flier that goes up to attack from there, for as long as its move is on: the move's own camTall)
    const tall = Math.max(0, ...es.map(v => Math.max(v.art.camTall || 0, shown && shown.actor === v.u && shown.move.camTall || 0))), zTall = tall ? Math.max(1, 270 / tall) : CAM.z;
    z = Math.min(z, zTall);
    // (no more than 0.3 closer for a move than for the menu, so a wide fight does not pump in and out)
    if (!menu) {
      z = Math.min(CAM.z, (AW - 120) / span, zm + 0.3, zTall); x = (hx + ex) / 2;
      // a move in play: the camera goes most of the way to the two fighters it is between, so an enemy that
      // walks over to the hero does not leave the fight at the edge of the screen
      const a = shown;
      if (a && a.target && !a.move.ranged) x = lerp(x, (this.of(a.actor).x + this.of(this.goingFor(a)).x) / 2, 0.75);
      // (but never so far that the hero or the hindmost enemy, wings and all, leaves the screen)
      // (v0.38.0) and an ally standing low stays right of the party panel (its right edge is about 190 across):
      // out a little if that and the hindmost enemy can't both be on the screen
      const low = hs.filter(v => v.u.y > FIGHT_Y + 12), lx = low.length ? Math.min(...low.map(v => v.u.x)) : null;
      if (lx !== null) z = Math.min(z, Math.max(1, (AW - 4 - PANEL_R) / Math.max(1, ex + back - lx)));
      const hw = AW / 2 / z, lo = ex + back - hw + 4;
      let hi = hx - 34 + hw;
      if (lx !== null) hi = Math.max(lo, Math.min(hi, lx + (AW / 2 - PANEL_R) / z));
      if (lo <= hi) x = clamp(x, lo, hi);
      // (2026-12-11) the user: "every move, while the character is doing something other than going back to their spot,
      // the camera gives them their spotlight as long as it should ... and then make it naturally pan out as they go back.
      // i want the game to feel slick". A party member's move: in on them and the ones they strike, from the start until
      // they turn for home (or, a move from where they stand, until its effects have settled); the spring eases it back
      const S = this.spotOf(a);
      // (2026-12-12: no closer than a giant allows, art.camSpot, or the spotlight is on its knees and its head is off the screen)
      if (S) { z = Math.max(z, Math.min(S.z, ...es.map(v => v.art.camSpot || 9))); x = S.x; }
    }
    const feet = lerp(FIGHT_Y, CAM.feet, Math.min(1, (z - 1) / (CAM.z - 1)));          // (closer than CAM.z, a spotlight: feet stay where they are)
    return { x, y: FIGHT_Y - (feet - AH / 2) / z, z };
  },
  // (2026-12-22) The fight won, and the last of them still falling: the camera stays in on them and the party till they are down (it had
  // gone wide with them halfway there). Out again for one that leaves its spot (it floats off, it is thrown).
  fallShot(t) {
    if (this.F.over !== 'won' || Settings.motion === 'reduced') return null;
    const L = this.vis.filter(v => v && v.u.side === 'enemy' && v.fallT !== null && FALL[v.u.kind] && t < (v.fallFromT === v.fallT ? Math.max(v.fallT, v.fallShownT) : t) + FALL[v.u.kind].len); if (!L.length) return null;
    const xs = this.vis.filter(v => v.u.side === 'hero').map(v => v.u.x - 26).concat(L.map(v => v.u.x + (v.art.wide || 40))), x0 = Math.min(...xs), x1 = Math.max(...xs);
    const off = Math.max(...L.map(v => Math.max(Math.abs(v.x - v.u.x) - 24, v.u.y - v.y - (v.lift || 0) - 24))), tall = Math.max(...L.map(v => v.art.camTall || 0));
    const z = lerp(Math.max(1, Math.min(1.6, AW / (x1 - x0 + 40), tall ? 270 / tall : 9, ...L.map(v => v.art.camSpot || 9))), 1, smooth(clamp(off / 50, 0, 1)));
    const feet = lerp(FIGHT_Y, CAM.feet, Math.min(1, (z - 1) / (CAM.z - 1)));
    return { x: lerp((x0 + x1) / 2, AW / 2, z <= 1 ? 1 : 0), y: FIGHT_Y - (feet - AH / 2) / z, z };
  },
  // (2026-12-11) a party member's spotlight: { x, z } while their move is still theirs, null once they head home
  spotOf(a) {
    const F = this.F;
    if (!a || (a.done && a !== this.shownLast(F.t)) || !a.actor || a.actor.side !== 'hero' || !a.blows || !a.blows.length || Settings.motion === 'reduced') return null;
    const av = this.of(a.actor);
    if (!av) return null;
    // (2026-12-21) the user: "make sure the camera doesnt zoom back out until animations are through". Timed by the move
    // as it is drawn (after a freeze or a slow motion the picture runs behind the fight clock), not the clock itself
    const away = Math.abs(av.x - av.u.x), lastL = Math.max(...a.blows.map(b => b.L)), td = this.dispTime(a, F.t);
    a._far = Math.max(a._far || 0, away);
    // they've gone out and are well on their way back, and the last blow's follow-through and burst have played
    if (td > lastL + 0.55 && a._far > 24 && away < a._far * 0.65) return null;
    // a move from where they stand: until the move itself is over (its effects die out before then)
    if (a._far <= 24 && td > Math.max(lastL + 0.75, isFinite(a.endT) ? a.endT - 0.2 : Infinity)) return null;
    // (a target that falls stays in the shot while its fall plays)
    const ts = [...new Set(a.blows.map(b => b.tgt || a.target).filter(Boolean))].map(u => this.of(u)).filter(v => v && !(v.u.down && (v.fallT == null || F.t > v.fallT + this.fallLen(v))));
    const xs = [av.x].concat(ts.map(v => v.x)), x0 = Math.min(...xs) - 44, x1 = Math.max(...xs) + 54, span = Math.max(120, x1 - x0);
    return { x: (x0 + x1) / 2, z: clamp((AW - 30) / span, 1, CAM.z + 0.45) };
  },
  // The camera's own place: it follows camTarget on a spring with no overshoot, stepped 60 times a second.
  baseCam(t) {
    const T = this.camTarget(t);
    let C = this.cam0;
    if (!C || t < C.t - 1e-6 || t - C.t > 0.5) C = this.cam0 = { t, x: T.x, y: T.y, z: T.z, vx: 0, vy: 0, vz: 0 };
    // (2026-12-11) in briskly, out gently: pulling back (a spotlight ending, a move over) glides out on a softer spring
    const n = Math.min(30, Math.floor((t - C.t) * 60 + 1e-6)), w = T.z < C.z - 0.03 ? CAM.w * 0.6 : CAM.w;
    for (let i = 0; i < n; i++) {
      C.vx += ((T.x - C.x) * w * w - C.vx * 2 * w) / 60; C.x += C.vx / 60;
      C.vy += ((T.y - C.y) * w * w - C.vy * 2 * w) / 60; C.y += C.vy / 60;
      C.vz += ((T.z - C.z) * w * w - C.vz * 2 * w) / 60; C.z += C.vz / 60;
    }
    C.t += n / 60;
    return C;
  },
  // A point of the stage, on the interface's sheet (where the camera shows it).
  // (v0.86.1) Where every press cue stands: one fixed place on the screen, over the middle of the field. The user: "I
  // don't like how the QTE will move around with the character... maybe it's better if the QTE is stationary so that
  // the player doesn't have to move their eyes to follow it". Each cue used to hang over its fighter's head, through the
  // camera, so it slid with every dash, leap and zoom.
  // (2026-12-23: in a move for the party the camera is on the party, and the middle of the screen is whoever is doing it: Celestia's bell stood on
  // her head. To the right of them, where Sophie's keys already were)
  cueSpot() { const m = this.F && this.F.act && this.F.act.move; return m && m.ally && !m.ult && !m.pair ? { x: 430, y: 152 } : { x: Math.round(AW / 2), y: 108 }; },
  toUI(x, y) {
    const c = this.camNow;
    return c ? { x: Math.round(AW / 2 + (x - c.x) * c.z), y: Math.round(AH / 2 + (y - c.y) * c.z) } : { x: Math.round(x), y: Math.round(y) };
  },
  // Where a fighter's name, health and numbers hang: over its head, following it across the stage (and a
  // flier up and down), a little behind, so they glide after it.
  tagOf(v, t) {
    const A = v.art, P = typeof Portraits !== 'undefined' ? Portraits.of(v.u) : null;
    const top = A.floats && v.p ? -(flightHeight(v.p) + (A.tagUp || 46)) * 1.25 : v.u.side === 'hero' ? -(A.tall || 46) : (P ? P.oy : -50) - 8 + (A.tagDown || 0);          // (a hero's sprite has room for his sword and cape in it: by his height instead)
    const to = { x: v.x, y: v.y + Math.min(0, v.lift) + top };
    const g = v.tag;
    if (!g || t < g.t || t - g.t > 0.5) return (v.tag = { x: to.x, y: to.y, t });
    const k = 1 - Math.exp(-(t - g.t) * 16);
    g.x += (to.x - g.x) * k; g.y += (to.y - g.y) * k; g.t = t;
    return g;
  },
  // (2026-12-11) The party's counter, all at once (the user: "instead of each character attacking once at a time, i want
  // them all to attack at the exact same time in a sort of slow mo build up and then hit, with an epic animation").
  // Every shot of a move at the whole party blocked clean. The clock slows and the stage darkens; each of them crouches
  // into their own counter, light in their own colour drawn into them, the camera easing in on all of them and the
  // enemy; then they all go at once and land on the same frame (SLOW.hit): the hero's fire cut low, the duelist's thrust
  // from high, the healer's blow from up the field, the mage's lance and the archer's arrow timed to arrive with them.
  // One impact with every colour in it, one number, a hold, and they come home. (The old one-after-another is gone.)
  pcRoles: {
    // melee: a spot of their own by the enemy (sx: further off it, sy: down the field +, up it -, up: off the floor)
    hero: { melee: true, sx: 0, sy: 8, up: 0, h: 1 },          // h: where it lands, 1 low .. -1 high
    duelist: { melee: true, sx: -12, sy: -2, up: -30, h: -1 },
    healer: { melee: true, sx: 10, sy: -16, up: 0, h: 0 },
    mage: { melee: false, h: -0.5 },
    archer: { melee: false, h: 0.4 },
  },
  partyCounter(e, av, dir) {
    const a = e.act, t0 = e.t, t1 = t0 + SLOW.hit, adir = -dir, b = e.blow;
    const L = e.party.filter(p => !p.unit.down).map(p => ({ u: p.unit, v: this.of(p.unit) })).filter(q => q.v);
    if (!L.length) return;
    // (where the enemy is drawn now, worked out as draw() does: it may have stepped in to swing)
    const inAir = a.move.links ? Math.min(0, av.lift || 0) : 0;          // (2026-12-13, plan 51: he can be up in the air as they all strike; they go up to him)
    const AX = a.move.holdPc || a.move.links ? av.x : (() => { try { const P0 = this.poseOf(av, t0), st = this.strikeAt(a); return Math.round(lerp(av.u.x, st.x, P0.p.adv || 0) + this.pastOf(a, P0.p) + this.hipsOf(av, P0.p)) + (P0.dx || 0); } catch (er) { return av.x; } })();
    const tall = av.art.tall || 60, base = this.hitY(av, Math.min(48, (av.art.hitY || 30) + 10)), off = clamp(tall * 0.16, 8, 26);
    const stop = 34 + Math.max(0, tall - 60) * 0.35;
    const R = q => this.realAfter(q);
    // the camera (the user: "make sure the camera shows them charging up and then zoom out/strafe over to enemy as they
    // get hit"): close on the party while they gather; as they coil it pulls back and slides over, arriving on the enemy
    // as the hit lands, punches in, and eases home with the slow motion's end (slowK). One eased move, no cuts.
    const fit = (x0, x1, y0, y1, zmax) => ({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: clamp(Math.min(AW / (x1 - x0), AH / (y1 - y0)), 1, zmax) });
    const CA = fit(Math.min(...L.map(q => q.v.x - 34)), Math.max(...L.map(q => q.v.x + 34)), Math.min(...L.map(q => q.v.y - 64)), Math.max(...L.map(q => q.v.y + 14)), 2.3);
    const ex0 = Math.min(AX + dir * (stop + 46), AX - 60 - tall * 0.3), ex1 = Math.max(AX + dir * (stop + 46), AX + 50 + tall * 0.3);
    const CB = fit(ex0, ex1, Math.min(base - off - 60, av.y - 90), av.y + 28, 1.9);          // (the impact and the spots they strike from)
    // (2026-12-11, the user: "more slow mo and feel epic ... flash to each char as they do their counter in slow mo but
    // they all hit at once") the build-up as a film: deep slow motion (P.rate); the party together, then a hard cut to
    // each of them in turn, close, as they wind up (drawPcCine: slanted bars, speed lines and a flash in their colour);
    // a cut wide on everyone and the enemy; as they launch it slides over onto the enemy for the hit
    const n = L.length, Qe = 0.27, seg = Math.min(0.07, 0.22 / n), Qs = Qe - n * seg, Q0 = 0.285, Q1 = SLOW.hit;
    const CW = fit(Math.min(ex0, ...L.map(q => q.v.x - 34)), Math.max(ex1, ...L.map(q => q.v.x + 34)), Math.min(base - off - 60, av.y - 90, ...L.map(q => q.v.y - 66)), Math.max(av.y + 28, ...L.map(q => q.v.y + 16)), 1.9);
    const CU = L.map(({ v }) => v), cuAt = v => ({ x: v.x, y: v.y + Math.min(0, v.lift || 0) - 24 });          // (live: they step about as they coil)
    const path = q => {
      if (q < Qs) return CA;
      if (q < Qe) { const i = Math.min(n - 1, Math.floor((q - Qs) / seg)), k = (q - Qs - i * seg) / seg; const c = cuAt(CU[i]); return { x: c.x, y: c.y, z: 3.4 + 0.35 * k }; }
      if (q <= Q0) return CW;
      if (q < Q1) { const k = smooth((q - Q0) / (Q1 - Q0)); return { x: lerp(CW.x, CB.x, k), y: lerp(CW.y, CB.y, k), z: lerp(CW.z, CB.z, k) - 0.25 * Math.sin(Math.PI * k) }; }
      return { x: CB.x, y: CB.y, z: CB.z + 0.18 * Math.exp(-(q - Q1) * 9) };
    };
    const P = Object.assign({}, SLOW, { rate: 0.14, stopT: 0.024, dark: 0.7 });
    this.slowmo = { t0, x: CB.x, y: CB.y, ex: CB.x, P, hold: 0.12, path };
    this.pcCine = { t0, Qs, seg, Qe, L: L.map(({ u }) => this.toneOf(u)), at: L.map(({ v }) => v), flashed: {} };
    this.warp = { act: a, at: b.L, t0, hold: SLOW.hit + 0.24, catch: 0.14, slow: true };
    av.stagger = { t0, hitAt: SLOW.hit, dir: adir }; av.hit = null;
    if (this.perf && this.perf.act === a) this.perf.e.life = Math.min(this.perf.e.life, t0 - this.perf.e.t0 + 0.3);
    Sfx.play('slowmo'); Sfx.real('charge', R(0.06)); Sfx.real('flare', R(SLOW.prep - 0.03));
    const pts = [];
    L.forEach(({ u, v }, i) => {
      const r0 = this.pcRoles[u.kind] || { melee: true, sx: 6, sy: i % 2 ? 14 : -10, up: 0, h: 0 }, T = this.toneOf(u), C = T.map(hexRGB);
      const melee = r0.melee && !v.art.caster, spx = AX + dir * (stop + (r0.sx || 0)), spy = av.y + (r0.sy || 0);
      v.react = { kind: 'pc', t0, dist: melee ? spx - v.x : 0, up: melee ? (r0.up || 0) + inAir : 0, z: melee ? v.y - spy : 0 };
      const dist = v.react.dist;
      const cc = { x: AX + adir * (12 - (r0.h || 0) * 3), y: base + (r0.h || 0) * off };
      pts.push({ u, v, T, cc });
      // the build-up: a ring closing in on each, and light in their own colour drawn into them from round about
      // (the duelist is dark on a dark stage: his light gathers over his back shoulder, clear of him, not on him)
      const dk = u.kind === 'duelist', mid = dk ? { x: v.x + dir * 18, y: v.y - 44 } : { x: v.x, y: v.y - 22 };
      Fx.ring({ x: v.x, y: v.y, t0: t0 + 0.04, r0: 34, r1: 5, life: SLOW.prep - 0.04, tones: [T[4], T[3], T[1]] });
      for (let k = 0; k < 6; k++) {
        const ang = (k / 6) * TAU + i * 0.7, rr = (dk ? 22 : 30) + (k % 2) * 10;
        Fx.kind('pOrb', { x0: mid.x + Math.cos(ang) * rr, y0: mid.y + Math.sin(ang) * rr * 0.8, x1: mid.x, y1: mid.y, fly: SLOW.prep - 0.1 - k * 0.012, T, t0: t0 + 0.05 + k * 0.012, life: SLOW.prep - 0.04 });
      }
      this.lights.push({ follow: v, r: 30, col: C[2], a: 0.3, t0: t0 + 0.05, life: SLOW.prep - 0.02, grow: true });
      Sfx.counterVoice(Sfx.COUNTER_VOICE[u.kind] ? u.kind : 'hero', R);
      // their close-up: the cut in (a whoosh), speed lines round them, a glint where it gathers
      const tc = t0 + Qs + i * seg, gl = u.kind === 'mage' && v.art.crystal && v.art.poses.release ? (() => { const cr = v.art.crystal(v.art.poses.release); return { x: u.x + cr.x, y: u.y + cr.y }; })() : this.bladeAt(v);
      if (!dk) Fx.kind('ctrLines', { x: v.x, y: v.y - 24, t0: tc, life: seg, n: 20, col: T[2], seed: 31 + i * 7 });
      Fx.star({ x: gl.x, y: gl.y, t0: tc + seg * 0.2, size: 7, life: seg * 0.7 });
      this.lights.push({ x: gl.x, y: gl.y, r: 26, col: C[3], a: 0.35, t0: tc, life: seg });
      this.lights.push({ follow: v, r: 44, col: C[3], a: 0.4, t0: tc, life: seg });          // (lit in their own colour while it's their moment)
      this.lights.push({ follow: v, dx: dir * 14, r: 26, col: C[dk ? 2 : 3], a: dk ? 0.6 : 0.45, t0: tc, life: seg });          // (and from behind: a rim in their colour)
      Sfx.real('whoosh', R(Qs + i * seg)); Sfx.real('flare', R(Qs + i * seg + 0.01));
      // each one's own strike, all landing at t1
      const hx = v.x + dist, up = v.react.up, zy = -v.react.z;
      if (u.kind === 'hero') {
        Fx.kind('tongues', { c01: 1, x: v.x, y: v.y + 1, w: 10, n: 5, h: 10, life: SLOW.prep - 0.02, t0: t0 + 0.04, spread: 0.4, follow: v });
        const sh = COUNTER_SH, sx = hx + sh.x, sy = u.y + sh.y + zy + inAir;
        Fx.slash({ x: sx, y: sy, dir: adir, t0: t1 - SWING, a0: 150, a1: -60, r: 50, w: 12, life: 0.3, tones: [EMB[5], EMB[4], EMB[2]] });
        Fx.kind('flameArc', { x: sx, y: sy, r: 56, w: 15, a0: 150, a1: -60, dir: adir, ry: 0.92, sweep: 0.05, h: 46, t0: t1 - SWING, life: 0.55, seed: 77 });
        Fx.cut({ x: cc.x, y: cc.y, dir: adir, t0: t1, ang: -40, len: 40 });
        Sfx.real('whoosh', R(SLOW.hit - 0.03)); Sfx.real('ignite', R(SLOW.hit + 0.03));
      } else if (u.kind === 'mage' && v.art.crystal) {
        const cr = v.art.crystal(v.art.poses.release), from = { x: u.x + cr.x, y: u.y + cr.y };
        Fx.kind('iceForm', { fixed: from, t0: t0 + 0.12, life: SLOW.hit - 0.2, seed: 21 });
        Fx.kind('iceLance', { x0: from.x, y0: from.y, x1: cc.x, y1: cc.y, t0: t1 - 0.06, fly: 0.06, life: 0.09 });
        Fx.kind('shards', { x: cc.x, y: cc.y, n: 18, life: 0.6, t0: t1, speed: 220, spread: 1.6, ang: -30, cols: MFX.frost.concat([MFX.frost[4]]) });
        Sfx.real('lance', R(SLOW.hit - 0.06)); Sfx.real('frost', R(SLOW.hit + 0.01));
      } else if (u.kind === 'archer') {
        const from = { x: v.x - dir * 8, y: v.y - 26 };
        Fx.kind('pArrow', { x0: from.x, y0: from.y, x1: cc.x, y1: cc.y, fly: 0.06, t0: t1 - 0.06, life: 0.09, T, big: true, seed: 3 });
        Fx.kind('wispBurst', { x: cc.x, y: cc.y, n: 10, r: 22, tones: T, t0: t1, life: 0.4 });
        Sfx.real('twang', R(SLOW.hit - 0.06));
      } else if (u.kind === 'duelist') {
        Fx.kind('pNeedle', { x: cc.x + dir * 30, y: cc.y, dir: adir, len: 110, w: 4, T, t0: t1, life: 0.45 });
        Fx.slash({ x: hx - dir * 6, y: u.y - 24 + up + zy, dir: adir, t0: t1 - SWING, a0: 120, a1: -20, r: 30, w: 6, life: 0.22, tones: [T[4], T[3], T[2]] });
        Fx.kind('dShards', { x: cc.x, y: cc.y, n: 10, r: 30, r0: 6, T, seed: 7, t0: t1, life: 0.4 });
      } else {
        Fx.slash({ x: hx - dir * 6, y: u.y - 26 + up + zy, dir: adir, t0: t1 - SWING, a0: 160, a1: -40, r: 34, w: 8, life: 0.26, tones: [T[4], T[3], T[2]] });
        Fx.kind('wispBurst', { x: cc.x, y: cc.y, n: 12, r: 24, tones: T, t0: t1, life: 0.4 });
        if (!melee) Fx.kind('pOrb', { x0: v.x - dir * 8, y0: v.y - 30, x1: cc.x, y1: cc.y, fly: 0.08, T, t0: t1 - 0.08, life: 0.1 });          // (from where she stands: her light thrown in to land with the rest)
        if (u.kind === 'healer') Fx.kind('pBeam', { x: AX, y: av.y, h: 110 + Math.max(0, tall - 60), w: 5, T, t0: t1 + 0.02, life: 0.22 });
      }
      Fx.star({ x: cc.x, y: cc.y, t0: t1, size: 5 });
    });
    // the one impact: every colour in it
    const cx = pts.reduce((n, q) => n + q.cc.x, 0) / pts.length, cy = pts.reduce((n, q) => n + q.cc.y, 0) / pts.length;
    this.impact = { t0: t1, x: cx, y: cy, pc: true };
    Fx.kind('ctrLines', { x: cx, y: cy, t0: t1, life: 0.5, n: 24, col: '#d8d0f0', seed: Math.round(t1 * 97) & 255 });
    pts.forEach(({ T }, j) => {
      Fx.ring({ x: cx, y: cy, t0: t1 + 0.03 * j, r0: 4, r1: 56 + j * 20, ry: 0.92, life: 0.42, tones: [T[4], T[3], T[1]] });
      Fx.sparks({ x: cx, y: cy, dx: adir, dy: -0.7 + j * 0.4, n: 12, speed: 300, t0: t1, life: 0.42, tones: [T[4], T[3], T[2]] });
    });
    Fx.ring({ x: AX, y: av.y + 1, t0: t1 + 0.02, r0: 8, r1: 110, ry: 0.28, life: 0.5, tones: ['#ffffff', '#c8c8d8', '#2a2030'] });
    Fx.sparks({ x: cx, y: cy, dx: -adir, dy: -0.3, n: 10, speed: 160, t0: t1, life: 0.3, tones: ['#ffffff', '#e8e8f0', '#9090a0'] });
    Fx.dust({ x: AX - 14, y: av.y, dir: -1, n: 8, t0: t1 }); Fx.dust({ x: AX + 14, y: av.y, dir: 1, n: 8, t0: t1 });
    av.hit = { t0: t1, amp: 12, dir: adir, hold: SLOW.stopT, fl: 1.2 }; av.flashT = t1; av.lagT = t1 + 0.5;
    if (av.art.hitFx) av.art.hitFx(av, t1 + 0.02, adir, 1.8, { x: cx, y: cy });
    this.shake = { t0: t1, amp: 14, dir: adir };
    this.lights.push({ x: cx, y: cy, r: 90, col: [255, 240, 220], a: 0.22, t0: t1, life: 0.25 });
    Sfx.real('hitClean', R(SLOW.hit)); Sfx.real('counter', R(SLOW.hit)); Sfx.real('crack', R(SLOW.hit + 0.01)); Sfx.real('crit', R(SLOW.hit + 0.02));
    const by = (L.find(q => q.u.kind === 'hero') || L[0]).u;
    this.num(a.actor, cx, cy, e.counter, 'counter', t1, { by });
    this.banner = { text: 'PARTY COUNTER!', t0: t0 + 0.04, hit: t1 };
    if (a.actor.down) av.fallT = t1 + 0.15;
  },
  // (v0.62.1) where a blow meets an enemy's body: up off the floor by up, and up on a flier where it hovers
  hitY(av, up) { return av.y + Math.min(0, av.lift || 0) - (av.art.floats && av.p ? Math.round(((av.p.hov || 0) + (av.art.hitY || 30)) * 1.1) : up); },
  // the counter's slow motion: between the two of them, toward a flier and up to its body so it's in the picture
  slowAt(hv, av) { const fl = !!av.art.floats; return { x: lerp(hv.x, av.x, fl ? 0.62 : 0.5), y: Math.min(hv.y - 30, (hv.y + this.hitY(av, 30)) / 2 - (fl ? 10 : 0)) }; },
  toneOf(u) { return u.kind === 'hero' ? ['#3a1008', '#a0401a', '#ff9a3a', '#ffd27a', '#fff4c8'] : typeof PartyFx !== 'undefined' ? PartyFx.tones(u) : ['#000', '#444', '#888', '#ccc', '#fff']; },
  // One fighter's counter (every blow of an enemy's string blocked perfectly): the mage's frost lance (MageFx.riposte), or
  // the lunge and cut. e may carry the slow motion's own timings (slowP, slowCont, slowKeep, slowFrom: the party's
  // counter, one after another).
  counterOf(e, hv, av, c, dir) {
    if (hv.art.caster && typeof MageFx !== 'undefined') return MageFx.riposte(this, e, hv, av, c, dir);
    const a = e.act, b = e.blow;
    // every blow of the string blocked perfectly: the counter (see SLOW). The break: the block shoves the
    // attack aside and the enemy reels back off balance, its attack held where it was turned
    const t0 = e.t, t1 = t0 + SLOW.hit, adir = -dir;          // adir: away from the hero
    const dist = Math.max(0, Math.abs(av.x - hv.x) - 34);
    hv.react = { kind: 'riposte', t0, dist };
    av.stagger = { t0, hitAt: SLOW.hit, dir: adir };
    av.hit = null;
    this.warp = { act: a, at: b.L, t0, hold: SLOW.hit + 0.12, catch: 0.14, slow: true };
    this.slowmo = Object.assign(this.slowAt(hv, av), { t0, ex: av.x, P: e.slowP, cont: e.slowCont, keep: e.slowKeep, from: e.slowFrom });
    const R = q => this.realAfter(q);
    Sfx.play('slowmo');
    Fx.ring({ x: c.x + 6, y: c.y - 2, t0, r0: 4, r1: 30, life: 0.2, tones: ['#ffffff', '#ffe6a0', '#d8a050'] });
    // the prep: embers gather at his feet and a ring closes in on him; a glint runs up the blade
    if (a.target.kind === 'hero') Sfx.real('charge', R(0.06));          // (v0.57.3: his fire's charge; the others have their own draw)
    Fx.ring({ x: hv.x, y: hv.y, t0: t0 + 0.06, r0: 36, r1: 6, life: SLOW.prep - 0.06, tones: [EMB[4], EMB[3], EMB[1]] });
    Fx.kind('tongues', { c01: 1, x: hv.x, y: hv.y + 1, w: 10, n: 5, h: 10, life: SLOW.prep - 0.02, t0: t0 + 0.04, spread: 0.4, follow: hv });
    this.lights.push({ follow: hv, r: 34, col: [255, 140, 70], a: 0.3, t0: t0 + 0.05, life: SLOW.prep - 0.04, grow: true });
    if (a.target.kind === 'hero') Sfx.real('flare', R(SLOW.prep - 0.03));
    Fx.kind('flare', { x: hv.x - 9, y: hv.y - 14, r: 16, ang: -20, life: 0.06, t0: t0 + SLOW.prep - 0.03 });
    // the strike: he lunges across and cuts down through it; the trail of fire stays along the cut
    // (v0.57.3) and each fighter's own slow-motion strike over it (Sfx.COUNTER_VOICE): the hero keeps his fire
    Sfx.real('hitClean', R(SLOW.hit)); Sfx.real('counter', R(SLOW.hit));
    if (a.target.kind === 'hero') { Sfx.real('whoosh', R(SLOW.hit - 0.03)); Sfx.real('crack', R(SLOW.hit + 0.01)); Sfx.real('ignite', R(SLOW.hit + 0.03)); }
    Sfx.counterVoice(Sfx.COUNTER_VOICE[a.target.kind] ? a.target.kind : 'hero', R);
    const hx = hv.x + dist, sh = COUNTER_SH, sx = hx + sh.x, sy = a.target.y + sh.y;
    const tones = [EMB[5], EMB[4], EMB[2]];
    Fx.slash({ x: sx, y: sy, dir: -dir, t0: t1 - SWING, a0: 150, a1: -60, r: 50, w: 12, life: 0.3, tones });
    Fx.kind('flameArc', { x: sx, y: sy, r: 56, w: 15, a0: 150, a1: -60, dir: -dir, ry: 0.92, sweep: 0.05, h: 46, t0: t1 - SWING, life: 0.55, seed: 77 });
    const cc = { x: av.x + adir * 12, y: this.hitY(av, 40) };          // (v0.62.1: up on a flier's body)
    Fx.cut({ x: cc.x, y: cc.y, dir: -dir, t0: t1, ang: -40, len: 40 });
    Fx.star({ x: cc.x, y: cc.y, t0: t1, size: 9 });
    Fx.sparks({ x: cc.x, y: cc.y, dx: adir, dy: -0.4, n: 24, speed: 200, t0: t1, tones: ['#ffffff', '#ffd27a', '#ff8a3c'] });
    Fx.kind('flare', { x: cc.x, y: cc.y, r: 26, ang: -40, life: 0.18, t0: t1 });
    av.hit = { t0: t1, amp: 7, dir: adir, hold: SLOW.stopT, fl: 1.15 }; av.flashT = t1; av.lagT = t1 + 0.45;
    if (av.art.hitFx) av.art.hitFx(av, t1 + 0.02, adir, 1.4, cc);
    this.shake = { t0: t1, amp: 6 };
    this.lights.push({ x: cc.x, y: cc.y, r: 70, col: [255, 170, 100], a: 0.5, t0: t1, life: 0.22 });
    // (the word comes in as the slow motion starts and goes with it; the last PERFECT makes way)
    if (this.perf && this.perf.act === a) this.perf.e.life = Math.min(this.perf.e.life, t0 - this.perf.e.t0 + 0.3);
    this.num(a.actor, cc.x, cc.y, e.counter, 'counter', t1, { by: a.target });
    this.banner = { text: 'COUNTER!', t0: t0 + 0.04, hit: t1 };
    if (a.actor.down) av.fallT = t1 + 0.1;
  },
  // (v0.62.0) The counter's impact, over whatever each fighter's counter draws (the user: "i think there could be more
  // impact vfx on the counter too, look at clair expedition counters"). On the hit: one frame of the whole stage turned
  // to its negative (the impact frame), then a white flash that fades; speed lines bursting out from the point struck; two
  // shock rings, one upright round the point and one flat along the floor; shards thrown both ways; a harder jolt.
  counterImpact(e, hv, av, dir, at) {
    const t1 = at || e.t + SLOW.hit, adir = -dir, cc = { x: av.x + adir * 12, y: this.hitY(av, Math.min(48, (av.art.hitY || 30) + 10)) };
    const K = KITS[e.act.target.kind], gl = K.glow || [255, 170, 100], hex = '#' + gl.map(c => Math.round(c).toString(16).padStart(2, '0')).join('');
    const tones = e.act.target.kind === 'mage' ? ['#ffffff', '#c8f8ff', '#58b8d8'] : ['#ffffff', '#ffe6a0', hex];
    this.impact = { t0: t1, x: cc.x, y: cc.y };
    Fx.kind('ctrLines', { x: cc.x, y: cc.y, t0: t1, life: 0.5, n: 22, col: tones[1], seed: Math.round(t1 * 97) & 255 });
    Fx.ring({ x: cc.x, y: cc.y, t0: t1, r0: 6, r1: 64, ry: 0.92, life: 0.3, tones });
    Fx.ring({ x: cc.x, y: cc.y, t0: t1 + 0.04, r0: 4, r1: 40, ry: 0.92, life: 0.26, tones: ['#ffffff', tones[2], '#3a1020'] });
    Fx.ring({ x: av.x, y: av.y + 1, t0: t1 + 0.02, r0: 8, r1: 80, ry: 0.28, life: 0.45, tones: [tones[1], tones[2], '#3a1a10'] });
    Fx.sparks({ x: cc.x, y: cc.y, dx: adir, dy: -0.7, n: 18, speed: 320, t0: t1, life: 0.42, tones });
    Fx.sparks({ x: cc.x, y: cc.y, dx: adir, dy: 0.5, n: 12, speed: 260, t0: t1, life: 0.38, tones });
    Fx.sparks({ x: cc.x, y: cc.y, dx: -adir, dy: -0.3, n: 8, speed: 160, t0: t1, life: 0.3, tones });
    Fx.dust({ x: av.x - 12, y: av.y, dir: -1, n: 6, t0: t1 }); Fx.dust({ x: av.x + 12, y: av.y, dir: 1, n: 6, t0: t1 });
    this.shake = { t0: t1, amp: 9, dir: adir };
    this.lights.push({ x: cc.x, y: cc.y, r: 100, col: gl, a: 0.2, t0: t1 + 0.04, life: 0.3 });
  },
  // over the whole stage (main.js render, after the fighters): the impact frame and its white flash
  drawImpact(g, t) {
    this.drawPcCine(g, t);
    const I = this.impact;
    if (!I || t < I.t0) return;
    const q = t - I.t0;
    // (2026-12-11) the party's counter: one sharp frame, no negative and no white wash, so the strikes are seen landing
    if (I.pc) {
      if (!I.drawn) { I.drawn = true; g.save(); g.globalAlpha = 0.28; g.fillStyle = '#fff4e0'; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2); g.restore(); }
      if (q > 0.05) this.impact = null;
      return;
    }
    if (q > 0.13) { this.impact = null; return; }
    g.save();
    if (q < 0.03) {
      // the negative: every colour of the stage turned inside out, and the point struck a white star on it
      g.globalCompositeOperation = 'difference'; g.fillStyle = '#ffffff'; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2);
      // (v0.64.2) dimmed: the stages are dark, so their negative came out a white screen (the frame the user saw after
      // the Full Peal's counter); held down to about the stage's own brightness, it reads as an inverted frame
      g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(5, 4, 12, 0.68)'; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2);
      g.fillStyle = '#ffffff';
      const x = Math.round(I.x), y = Math.round(I.y);
      g.fillRect(x - 40, y, 81, 1); g.fillRect(x, y - 30, 1, 61); g.fillRect(x - 3, y - 3, 7, 7);
      for (let i = 1; i < 18; i++) { g.fillRect(x + i, y - i, 1, 1); g.fillRect(x - i, y + i, 1, 1); g.fillRect(x + i, y + i, 1, 1); g.fillRect(x - i, y - i, 1, 1); }
    } else {
      g.globalAlpha = 0.3 * (1 - (q - 0.03) / 0.1); g.fillStyle = '#fff6e8';
      g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2);
    }
    g.restore();
  },
  // (2026-12-11) the party's counter's close-ups: slanted bars top and bottom with an edge in the fighter's colour,
  // streaks in their colour running across, and one frame of their colour as each cut lands (drawn over the stage, in
  // the part of it the camera shows)
  drawPcCine(g, t) {
    const C = this.pcCine;
    if (!C) return;
    const q = t - C.t0;
    if (q < C.Qs || q >= C.Qe) { if (q >= C.Qe + 0.02 || q < -0.01) { if (q >= C.Qe + 0.02) this.pcCine = null; } return; }
    const i = Math.min(C.L.length - 1, Math.floor((q - C.Qs) / C.seg)), k = (q - C.Qs - i * C.seg) / C.seg, T = C.L[i];
    const cam = this.camera(t) || { x: AW / 2, y: AH / 2, z: 1 }, w = AW / cam.z, h = AH / cam.z, x0 = cam.x - w / 2, y0 = cam.y - h / 2, bh = h * 0.13, sl = h * 0.05;
    g.save();
    const bar = (top) => {
      const yA = top ? y0 - 2 : y0 + h + 2, yB = top ? y0 + bh : y0 + h - bh, d = top ? sl : -sl;
      g.fillStyle = '#05040a'; g.beginPath(); g.moveTo(x0 - 4, yA); g.lineTo(x0 + w + 4, yA); g.lineTo(x0 + w + 4, yB - d); g.lineTo(x0 - 4, yB + d); g.closePath(); g.fill();
      g.strokeStyle = T[3]; g.lineWidth = Math.max(1, 1.4 / cam.z * 1.5); g.beginPath(); g.moveTo(x0 + w + 4, yB - d); g.lineTo(x0 - 4, yB + d); g.stroke();
    };
    bar(true); bar(false);
    // streaks across, in their colour, along the bars and at the edges of the picture
    for (let j = 0; j < 12; j++) {
      const yy = y0 + (j % 2 ? h - bh * 0.6 : bh * 0.4) + (hash2(j, 1, 9 + i) - 0.5) * bh * 0.8 + (j > 7 ? (j % 2 ? -bh * 1.3 : bh * 1.3) : 0);
      const len = w * (0.12 + hash2(j, 2, 9 + i) * 0.25), xx = x0 + ((hash2(j, 3, 9 + i) + k * 1.6) % 1.2) * w - len * 0.5;
      g.globalAlpha = j > 7 ? 0.35 : 0.8; g.fillStyle = j % 3 ? T[2] : '#ffffff'; g.fillRect(xx, yy, len, Math.max(0.5, 1 / cam.z));
    }
    // the cut: one frame of their colour
    if (!C.flashed[i]) { C.flashed[i] = true; g.globalAlpha = 0.3; g.fillStyle = T[3]; g.fillRect(x0 - 4, y0 - 4, w + 8, h + 8); }
    g.restore();
  },
  // (v0.62.0) Who an enemy's move is going for (the user: "the character being targeted should always have some sort of
  // indicator so that we know, if its full party then that should be obvious too"): { units, now, whole }. units: every one
  // of the party a blow still to come is aimed at; now: the next blow's; whole: a move that goes along the whole party.
  aimOf(F) {
    const a = F && F.act;
    if (!a || a.done || a.actor.side !== 'enemy' || !a.blows.length || F.over) return null;
    const hs = F.living('hero'), m = a.move;
    // (2026-12-11) the user: "it's still not obvious who's getting hit most of the time". order: who the blows still to
    // come land on, in turn (the next one first); nextL: when the next one lands, so its ring can close on them in time
    const order = [];
    let ni = a.bi; while (a.blows[ni] && a.blows[ni + 1] && a.blows[ni].L <= F.t) ni++;
    for (let i = ni; i < a.blows.length; i++) { const u = a.blows[i].tgt || a.target; if (u && u.side === 'hero' && !u.down && !order.includes(u)) order.push(u); }
    const nb = a.blows[ni], now = (nb && nb.tgt && !nb.tgt.down ? nb.tgt : null) || a.target, nextL = nb ? nb.L : null;
    // (2026-12-23: 'whole party' was said of any move that can wander along the row, though three hits reach all three of them about one time in seven: only when they do)
    const reach = m.spread && !m.aimEach && (a.reachAll != null ? a.reachAll : (a.reachAll = hs.every(h => a.blows.some(b => b.def && b.def.crash || (b.tgt || a.target) === h))));
    if (reach && hs.length >= 2) return { units: hs, now, whole: true, order, nextL, all: !!(nb && nb.def.crash) };          // (all: the next blow is for every one of them at once; m.aimEach: it picks its own few, so it's them that are marked)
    return order.length ? { units: order, now, whole: false, order, nextL } : null;
  },
  // On the floor under them, under the fighters: a red ring that turns round each one aimed at, the next one's brightest.
  drawAimFloor(q, t) {
    const A = this.aimOf(this.F);
    if (!A || this.slowK(t) > 0) return;
    const a = this.F.act, k = clamp((this.F.t - a.t0) / 0.25, 0, 1), spin = Math.floor(t * 10) / 10;
    const ring = (cx, cy, rx, ry, n, on, col, dim) => {
      for (let i = 0; i < n; i++) {
        const u = i / n, ang = u * TAU + spin * 1.6;
        if (!on && (i % 4) === 3) continue;
        const x = Math.round(cx + Math.cos(ang) * rx * k), y = Math.round(cy + Math.sin(ang) * ry * k);
        q.fillStyle = Math.sin(ang) > 0 ? col : dim; q.fillRect(x, y, 2, 1);
      }
    };
    const pulse = Math.floor(t * 6) % 2, air = this.F.nobSky && this.F.nobSky.off, fy = v => v.y + (air ? v.lift || 0 : 0);          // (plan 51: no road under them just now, so the marks go with them)
    for (const u of A.units) {
      const v = this.of(u), now = u === A.now;
      if (!v) continue;
      ring(v.x, fy(v) + 1, now ? 17 : 13, now ? 5 : 4, now ? 56 : 40, now, now ? (pulse ? '#ff6a4a' : '#ffb0a0') : '#7a1820', now ? '#a01a24' : '#4a0c12');
    }
    // (2026-12-11) no ring closing in on the next one: the user, "i dont want the red circle under the character to tell you
    // when the enemy hits, thats the player's job". The marks say who, never when
    // (2026-12-23) nor one great ring round all of them, nor a WHOLE PARTY sign: the move's line says it (js/foetells.js)
  },
  // Behind the fighters while the counter plays: the stage darkens, deepest at the edges.
  drawSlowBack(g, t) {
    const sa = this.F && (this.F.act || this.F.lastAct), sv = sa && sa.actor && sa.actor.side === 'enemy' && this.of(sa.actor), cd = sv && sv.art.cineDark ? sv.art.cineDark(this, sa, t) : 0;          // (v0.57.4)
    const k = Math.max(this.slowK(t) * (this.slowmo && this.slowmo.P || SLOW).dark, this.strK(t) * 0.32, cd);
    if (k <= 0) return;
    g.save(); g.fillStyle = '#08030a';
    g.globalAlpha = k; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2);
    for (let i = 0; i < 4; i++) {
      const w = 24 + i * 22; g.globalAlpha = k * 0.35;
      g.fillRect(-LPAD, -LPAD, w, AH + LPAD * 2); g.fillRect(AW + LPAD - w, -LPAD, w, AH + LPAD * 2);
    }
    // (2026-12-11) the party's counter: a lighter glow behind the one in close-up, in their colour, so they stand out
    const C = this.pcCine, q = C && t - C.t0;
    if (C && q >= C.Qs && q < C.Qe) {
      const i = Math.min(C.L.length - 1, Math.floor((q - C.Qs) / C.seg)), V = C.at[i], P = { x: V.x, y: V.y + Math.min(0, V.lift || 0) - 26 }, T = C.L[i];
      g.globalAlpha = 1; const gr = g.createRadialGradient(P.x, P.y, 2, P.x, P.y, 46);
      gr.addColorStop(0, T[2] + 'a0'); gr.addColorStop(0.45, T[1] + '70'); gr.addColorStop(1, T[0] + '00');
      g.fillStyle = gr; g.fillRect(P.x - 50, P.y - 50, 100, 100);
    }
    g.restore();
  },
  // An enemy thrown off balance by a counter: knocked back, rocked back on its heels with its head flung up, then it comes
  // back (the hit's own recoil throws it further). Added to its pose like the recoil. (2026-12-23) it starts as the counter
  // reaches it, not on the block: the user, "make sure the boss's hit animation is only played" on the hit, "it looks early".
  // Until then it holds the end of its own attack.
  staggerOf(v, t) {
    const S = v.stagger;
    if (!S || t < S.t0) return null;
    const q = Math.floor((t - S.t0) * 60) / 60, m = v.art.mass || 1;
    if (q > S.hitAt + 0.7) { v.stagger = null; return null; }
    if (q < S.hitAt) return null;
    const out = easeOut(clamp((q - S.hitAt) / 0.05, 0, 1)), back = q < S.hitAt + 0.15 ? 1 : 1 - smooth((q - S.hitAt - 0.15) / 0.55);
    const k = out * back;
    return {
      dx: Math.round(S.dir * 18 / Math.sqrt(m) * k), dy: v.art.floats ? -Math.round(8 * k) : 0,
      tilt: -8 / Math.sqrt(m) * k, head: -12 / Math.sqrt(m) * k, sink: Math.round(3 * k),
    };
  },

  // An enemy broken (its stagger gauge full) at time tb: a crack, a burst of amber, BREAK!, and it reels
  // dazed (see poseOf and drawFx) until its lost turn is over.
  breaks(u, tb) {
    const v = this.of(u), A = v.art, y = u.y - (A.hitY || 25), d = Math.max(0, tb - this.F.t);
    const real = this.slowmo && tb > this.slowmo.t0 ? this.realAfter(tb - this.slowmo.t0) - this.realAfter(Math.max(0, this.F.t - this.slowmo.t0)) : d;
    Sfx.play('crack', real); Sfx.play('thud', real); Sfx.play('flare', real + 0.05);
    Fx.ring({ x: u.x, y: y + 6, t0: tb, r0: 6, r1: 46, life: 0.34, tones: ['#ffffff', '#ffd27a', '#c87a2a'] });
    Fx.sparks({ x: u.x, y, dx: 0, dy: -1, n: 22, speed: 170, t0: tb, tones: ['#ffffff', '#ffd27a', '#ff9a3a'] });
    Fx.star({ x: u.x, y, t0: tb, size: 9 });
    this.lights.push({ x: u.x, y, r: 60, col: [255, 200, 110], a: 0.4, t0: tb, life: 0.3 });
    this.num(u, u.x, y, 'BREAK!', 'break', tb);
    if (tb >= (this.shake.t0 || 0)) this.shake = { t0: tb, amp: 4, dir: 0, len: 0.3 };
    v.dazeT = tb + 0.25;
  },

  // Haste, Slow, or a turn pushed back: a word over the fighter and a ring at its feet, closing in for
  // Haste (gathering speed) and spreading for the other two.
  tempo(e, t) {
    const u = e.unit, v = this.of(u); if (!v) return;          // (someone swapped out: nothing to show it on)
    const top = u.y - (v.art.hitY || 25) - 22, haste = e.kind === 'haste';
    if (e.kind === 'freeze') {
      // (v0.17.0: the water Echo on Frost Lance) frozen: ice over them, its next turn later
      this.num(u, null, top, 'CHILLED', 'slow', t + 0.12); Sfx.play('mgFreeze', 0.08);
      const C = MFX.frost;
      Fx.ring({ x: u.x, y: u.y, t0: t + 0.06, r0: 34, r1: 8, life: 0.4, tones: [C[4], C[3], C[2]] });
      Fx.sparks({ x: u.x, y: u.y - (v.art.hitY || 25), dx: 0, dy: -0.6, n: 16, speed: 90, t0: t + 0.08, tones: [C[4], C[3], C[2]] });
      return;
    }
    // (v0.87.3) a push the rules took some or all of (a boss resists; no one can be pushed more than a turn between its turns)
    if (e.kind === 'push' && typeof glossMet === 'function' && GLOSS.pushFull) glossMet('pushFull');          // the push rules join the glossary
    const pw = e.kind === 'push' && e.n != null && e.n <= 1e-9 ? 'PUSH LIMIT REACHED' : e.kind === 'push' && e.less ? 'PUSHED BACK A LITTLE' : 'TURN PUSHED BACK';
    this.num(u, null, top, haste ? 'HASTE' : e.kind === 'slow' ? 'SLOWED' : pw, haste ? 'haste' : 'slow', t + 0.12);
    Sfx.play(haste ? 'haste' : 'slowed', 0.1);
    Fx.ring({ x: u.x, y: u.y, t0: t + 0.08, r0: haste ? 30 : 6, r1: haste ? 6 : 30, life: 0.36, tones: haste ? ['#ffffff', '#fff2cc', '#ffd27a'] : ['#c8b8d8', '#8a7aa0', '#4a3e5a'] });
    if (haste) Fx.sparks({ x: u.x, y: u.y - 4, dx: 0, dy: -1, n: 8, speed: 120, t0: t + 0.1, tones: ['#ffffff', '#fff2cc', '#ffd27a'] });
  },

  // A number or word over fighter u (drawn by js/nums.js). x, y: where on the stage it starts from (the
  // point of contact), or null to appear in its place. kind: see Nums.spec. o.by: who caused it, whose
  // lettering it is drawn in. Earlier ones over the same fighter make room above it.
  num(u, x, y, text, kind, t, o = {}) {
    let spec = Nums.spec(kind, o.by ? (o.by.kind === 'hero' ? 'hero' : KITS[o.by.kind].art) : null);
    // (v0.85.1) a number's size by how big the hit was for whoever took it: a big share of their health one size up, a
    // scratch one size down
    if (typeof text === 'number' && u && u.hpMax && ['clean', 'good', 'taken', 'blocked', 'counter'].includes(kind)) {
      const f = text / u.hpMax, n = clamp(spec.n + (f >= 0.15 ? 1 : f < 0.03 && spec.n > 1 ? -1 : 0), 1, 3);
      if (n !== spec.n) spec = Object.assign({}, spec, { n, h: spec.h + (n - spec.n) * 11 });
    }
    // BREAK! stands beside the number of the blow that did it, for as long as that number stays
    const with_ = kind === 'break' ? this.nums.filter(n => n.u === u && Math.abs(n.t0 - t) < 0.09 && n.spec.n > 1).pop() : null;
    // (2026-12-23) what comes in under a number with a line below it leaves room for the line: TURN PUSHED BACK looked struck through
    const lined = with_ ? 0 : Math.max(0, ...this.nums.filter(n => n.u === u && t < n.t0 + n.life && !n.lift && n.spec.cut).map(n => n.spec.n * 3));
    if (!with_) for (const n of this.nums) if (n.u === u && t < n.t0 + n.life) { n.liftFrom = n.lift; n.liftT = t; n.lift += spec.h + lined; }
    const e = { u, text: String(text), kind, spec, t0: t, life: with_ ? with_.t0 + with_.life - t : spec.life, lift: 0, h: spec.h, from: x === null ? null : { x, y }, beside: with_ };
    this.nums.push(e);
    return e;
  },
  // A perfect block: one word over the hero for the whole string, counting up ("PERFECT", "PERFECT x2"),
  // where v0.8.5 put a new word on top of the last one.
  perfect(a, t, c, full) {
    a.perfN = (a.perfN || 0) + 1;
    const text = full ? 'ALL BLOCKED' : a.perfN > 1 ? 'CLEAN BLOCK x' + a.perfN : 'CLEAN BLOCK', P = this.perf;          // (v0.86.1: ALL BLOCKED)          // (v0.61.0: was PERFECT; perfect is the duelist's gold zone only)
    if (P && P.act === a && t < P.e.t0 + P.e.life) { P.e.text = text; P.e.bumpT = t; P.e.life = t - P.e.t0 + 0.75; }
    else this.perf = { act: a, e: this.num(a.target, c.x + 6, c.y - 2, text, 'perfect', t) };
  },

  on(e) {
    // (v0.86.0) a party member's weapon hit that plates soaked: the mage's lesson about plates follows (coach.js)
    if (e.type === 'land' && e.act && e.act.actor.side === 'hero' && e.act.target && e.act.target.side === 'enemy' && fightPlate(e.act.target) > 0 && (e.blow.def.str || 0) > (e.blow.def.mag || 0)) this.plateHit = e.act.target.kind;
    if (e.type === 'swap') { this.swapRun(e); return; }
    if (e.type === 'arriveHit') { const S = ARRIVE[e.by.kind]; if (S && S.onHit) S.onHit(this, e); return; }          // (plan 56) an entrance that strikes
    // (v0.59.1) A tester: "felt like the echoes weren't working". Her Echoes say so out loud, over her, in their colour:
    // the one a spell takes and what it adds; the one a spell leaves; and when a missed key leaves none.
    // (v0.59.1) a move's first try: easier timing, said over them; once it is done it is tried for good
    if (e.type === 'act' && e.act && e.act.first) { this.sayLines = (this.sayLines || []).filter(s => s.t0 + s.life > e.t - 1); this.sayLines.push({ u: e.act.actor, text: 'First try: easier timing', t0: e.t, life: 1.6, color: '#fff2cc', plain: true }); }
    if (e.type === 'actEnd' && e.act && e.act.first && typeof Bank !== 'undefined') { (Bank.story.tried = Bank.story.tried || {})[e.act.actor.kind + ':' + e.act.id] = true; Bank.save(); }
    if ((e.type === 'act' || e.type === 'actEnd') && e.act && e.act.actor.echoMax) {
      const a = e.act, u = a.actor, say = (text, el, t0) => { this.sayLines = (this.sayLines || []).filter(s => s.t0 + s.life > e.t - 1); this.sayLines.push({ u, text, t0, life: 1.8, color: el && MFX[el] ? MFX[el][3] : '#d8d0c8', plain: true }); };
      const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
      if (e.type === 'act' && a.echo) { const id = Object.keys(MOVES).find(k => MOVES[k] === a.move); say(cap(a.upTook || a.echo) + ' Echo consumed: ' + (ECHO_TWIST[id] || 'stronger'), a.echo, e.t + 0.1); }
      if (e.type === 'act' && a.echoes && a.echoes.length) say(a.echoes.length + ' Echo' + (a.echoes.length > 1 ? 'es' : '') + ' consumed: each element held deals double damage', a.echoes[0], e.t + 0.1);
      if (e.type === 'actEnd' && a.echoed) say('+ ' + cap(a.echoed) + ' Echo', a.echoed, e.t);
      else if (e.type === 'actEnd' && a.move.echo && !a.cut) say('No Echo: a key was missed', null, e.t);
    }
    // (v0.52.0, plan 15) Kindle: ready, starting (a zoom, a flare, the word and their line) and ending
    if (e.type === 'kinFull') { const T = KINDLE[e.unit.kind].tones; Fx.ring({ x: e.unit.x, y: e.unit.y, t0: e.t, r0: 4, r1: 18, life: 0.35, tones: T }); this.num(e.unit, null, 0, 'KINDLE READY', 'haste', e.t + 0.05); Sfx.play('ignite'); return; }
    if (e.type === 'kindle') {
      const u = e.unit, T = KINDLE[u.kind].tones, v = this.of(u);
      this.kinCam = { u, t0: e.t }; this.kinSay = { u, t0: e.t + 0.35, text: KINDLE[u.kind].says };
      Sfx.play('flare'); Sfx.play('ignite', 0.2);
      Fx.ring({ x: v.x, y: u.y, t0: e.t + 0.15, r0: 6, r1: 40, life: 0.55, tones: T });
      Fx.ring({ x: v.x, y: u.y, t0: e.t + 0.3, r0: 4, r1: 28, life: 0.45, tones: T });
      Fx.sparks({ x: v.x, y: u.y - 26, dx: 0, dy: -1, n: 16, speed: 70, t0: e.t + 0.15, tones: T });
      Fx.kind('motes', { x: v.x, y: u.y - 20, w: 14, n: 14, tones: T, t0: e.t + 0.15, life: 1.0 });
      this.lights.push({ x: v.x, y: u.y - 24, r: 44, col: [1, 3, 5].map(i => parseInt(T[2].slice(i, i + 2), 16)), a: 0.28, t0: e.t + 0.15, life: 0.5 });
      this.num(u, null, 0, 'KINDLED', 'kindle', e.t + 0.2, { by: u });
      return;
    }
    if (e.type === 'veiled') { this.num(e.unit, null, 0, 'HIDDEN', 'word', e.t + 0.2); return; }          // (2026-12-23) Mist Veil: nothing said it had worked
    if (e.type === 'kindleEnd') { this.num(e.unit, null, 0, 'KINDLE OVER', 'slow', e.t + 0.05); return; }
    if (e.type === 'land') {
      if (e.act.actor.side === 'hero') { const bd = e.blow.def;
        if (e.item && typeof PartyFx !== 'undefined') PartyFx.item(this, e);          // (v0.48.0) a bottle from the pouch, whoever threw it
        else if (typeof MageFx !== 'undefined' && MageFx.caster(e.act.actor)) MageFx.land(this, e);
        // (v0.26.0) a blow of the later party members' laid on the party (a mend, a blessing, the fallen raised)
        else if (typeof PartyFx !== 'undefined' && PartyFx.of(e.act.actor) && !bd.beat && (bd.heal || bd.healParty || bd.bless || bd.raise || bd.calm)) { PartyFx.ally(this, e); if (e.act.move.ult && HeroFx.ult && HeroFx.ult.a === e.act) { /* (nothing to tally) */ } if (typeof Boost !== 'undefined') Boost.ally(this, e); }          // (plan 17, Lullaby, Sanctuary: calm, a blow that strikes no one)
        else this.heroLands(e);
        // (2026-12-23) Tess's shields (Shell Ward) say how much they stop, as Sophie's do
        if (e.ward > 0 && !(typeof MageFx !== 'undefined' && MageFx.caster(e.act.actor))) this.F.units.filter(u => u.side === 'hero' && !u.down).forEach((u, i) => this.num(u, null, 0, e.ward, 'ward', e.t + 0.16 + i * 0.06, { by: e.act.actor }));
      }
      else this.enemyLands(e);
      if (typeof CombatAccents !== 'undefined') CombatAccents.land(e);
      // a stagger gauge filled: the break lands with the blow (with a counter's strike, when it comes)
      if (e.broke) this.breaks(e.broke, e.counter ? e.t + SLOW.hit : e.t + 0.02);
    }
    // (v0.25.0) Sunder: plates break off the target (its art throws the shards)
    if (e.type === 'land' && e.sunder) {
      const v = this.of(e.act.target);
      this.num(e.act.target, null, 0, e.sunder > 1 ? e.sunder + ' PLATES BREAK' : 'PLATE BREAKS', 'word', e.t + 0.06);
      Sfx.play('crack', 0.02); Sfx.play('thud', 0.05); this.shake = { t0: e.t + 0.02, amp: 2 };
      if (v.art.onSunder) v.art.onSunder(this, v, e);
    }
    if (e.type === 'plated') Sfx.play('sbPlates');
    if (e.type === 'shut') { Sfx.play('sbPlates'); this.shake = { t0: e.t, amp: 1.5 }; }
    // (v0.17.0) an ice ward broken: the shards hit back at whoever broke it
    if (e.type === 'land' && e.shatter) {
      const at = this.of(e.act.target), c = this.contactAt(e.act), C = MFX.frost;
      Fx.sparks({ x: at.u.x, y: at.u.y - 12, dx: this.dirOf(e.act.target), dy: -0.3, n: 18, speed: 200, t0: e.t + 0.02, tones: [C[4], C[3], C[2]] });
      this.num(e.act.actor, null, 0, e.shatter, 'tick', e.t + 0.12, { by: e.act.target });
      Sfx.play('crack', 0.02);
    }
    if (e.type === 'land' && e.thorn) this.num(e.act.actor, null, 0, e.thorn, 'tick', e.t + 0.14, { by: e.act.target });      // (v0.27.1, Barbed Guard)
    if (typeof inkOn === 'function') inkOn(this, e);          // (plan 44) wet ink left, washed, cut, dropped
    if (typeof sixOn === 'function') sixOn(this, e);          // (plan 44) Six-Shot's cylinder: shut, or its rounds on the floor
    // (plan 27 step 6) Static: a crackle on the one it lands on; thrown back, a bolt from them into the attacker
    if (e.type === 'static') {
      const v = this.of(e.unit), hy = e.unit.y - (v.art.hitY || 25);
      Fx.sparks({ x: e.unit.x, y: hy, dx: 0, dy: -0.5, n: 4 + e.n * 2, speed: 50, t0: e.t + 0.1, tones: ['#ffffff', '#a8c8ff', '#4a6aa8'] });
      this.num(e.unit, null, 0, 'STATIC ' + e.n, 'slow', e.t + 0.12);
    }
    else if (e.type === 'staticBack') {
      const a = this.of(e.unit), b = this.of(e.to), ay = e.unit.y - (a.art.hitY || 25), by = e.to.y - (b.art.hitY || 25);
      const bolts = []; for (let i = 0; i < e.n; i++) bolts.push([e.unit.x, ay - i * 4, e.to.x, by + (i - 1) * 6]);
      Fx.kind('trBolt', { bolts, seed: 61 + e.n, t0: e.t + 0.04, life: 0.34, sp: 1.2, max: 3, forks: 0.35 });
      Fx.sparks({ x: e.to.x, y: by, dx: -this.dirOf(e.unit), dy: -0.3, n: 8 + e.n * 4, speed: 150, t0: e.t + 0.08, tones: ['#ffffff', '#a8c8ff', '#4a6aa8'] });
      this.num(e.to, null, 0, e.dmg, 'tick', e.t + 0.12, { by: e.unit });
      this.num(e.unit, null, 0, 'THROWN BACK', 'haste', e.t + 0.5);          // (after the block's own word, never over it)
      Sfx.play('trCrack', 0.04);
    }
    if (e.type === 'lost') {
      // its turn comes and goes while it lies dazed
      const v = this.of(e.unit), A = v.art;
      this.num(e.unit, null, 0, FX_LOST_WORD[e.why] || 'LOST TURN', e.why ? 'slow' : 'word', e.t);          // (statuses sit with the tempo words, v0.31.0)
      // (paralyze) the body locks: yellow-white sparks crawling over it, twice
      if (e.why === 'paralyze') {
        const hy = e.unit.y - (A.hitY || 25);
        for (const k of [0, 0.22]) Fx.sparks({ x: e.unit.x, y: hy, dx: 0, dy: -0.2, n: 7, speed: 46, t0: e.t + k, tones: ['#ffffff', '#f4e860', '#9a8a20'] });
        Sfx.play('thud');
      }
    }
    else if (e.type === 'recover') {
      // the lost turn is over: it shakes itself and stands up
      const v = this.of(e.unit);
      v.dazeT = null; v.rise = { t0: e.t };
      Sfx.play('step'); Fx.dust({ x: v.u.x, y: v.u.y, dir: 1, n: 4, t0: e.t }); Fx.dust({ x: v.u.x, y: v.u.y, dir: -1, n: 4, t0: e.t });
    }
    else if (e.type === 'act') {
      this.readout = [];
      if (e.act.move === MOVES.brace) {
        const v = this.of(e.act.actor);
        Sfx.play('brace', 0.1);
        Fx.ring({ x: v.u.x, y: v.u.y, t0: e.t + 0.12, r0: 6, r1: 26, life: 0.4, tones: ['#fff4d0', '#ffd27a', '#b88a3c'] });
      }
    }
    else if (e.type === 'heal' && e.glow && typeof PartyFx !== 'undefined') PartyFx.glow(this, e);          // (v0.26.0: the healer's Resonance)
    else if (e.type === 'bleed') {          // (v0.28.0) a Bleed ticking as its turn comes (v0.30.4: on either side)
      this.num(e.unit, null, 0, e.dmg, 'tick', e.t + 0.05, { by: e.by });
      const hy = e.unit.y - (this.of(e.unit).art.hitY || 25);
      Fx.sparks({ x: e.unit.x, y: hy, dx: 0, dy: 1, n: 7, speed: 50, t0: e.t, tones: ['#ffd0c0', '#e8503a', '#8a1a22'] });
      Sfx.play('hitGood');
    }
    // (v0.31.0) the genre's statuses: a word as one is laid, the tick of one, and how one ends
    // (v0.87.4) a status it can't take: said once a fight for each (a burn tried on every hit would say it every hit)
    else if (e.type === 'enemyHaste') this.tempo(e, e.t);
    else if (e.type === 'phasePriority') this.num(e.unit, null, 0, 'PHASE READY', 'haste', e.t + 0.08);
    else if (e.type === 'phaseReset') this.num(e.unit, null, 0, 'ACTS AGAIN', 'haste', e.t + 0.08);
    else if (e.type === 'fxBlocked') { const k = e.unit.id + ':' + e.id + ':' + e.why, S = this.blockedSaid = this.blockedF === this.F && this.blockedSaid ? this.blockedSaid : new Set(); this.blockedF = this.F; if (!S.has(k)) { S.add(k); this.num(e.unit, null, 0, (e.why === 'guard' ? 'RESISTED ' : 'IMMUNE TO ') + GLOSS[e.id].name.toUpperCase(), 'slow', e.t + 0.08); } }
    else if (e.type === 'afflict') { this.num(e.unit, null, 0, GLOSS[e.id].name.toUpperCase() + (e.k > 1 ? ' x' + e.k : ''), FX[e.id].bad ? 'slow' : 'haste', e.t + 0.08); Sfx.play(FX[e.id].bad ? 'thud' : 'ui', 0.08); }
    else if (e.type === 'fxTick') {
      if (e.heal) this.num(e.unit, null, 0, '+' + e.heal, 'heal', e.t + 0.05);
      else if (e.dmg) {
        if (e.id === 'confused') this.num(e.unit, null, 0, 'CONFUSED', 'slow', e.t);
        this.num(e.unit, null, 0, e.dmg, 'tick', e.t + 0.05, { by: e.by });
        const hy = e.unit.y - (this.of(e.unit).art.hitY || 25), T = FX_TICK_TONES[e.id] || FX_TICK_TONES.poison;
        Fx.sparks({ x: e.unit.x, y: hy, dx: 0, dy: e.id === 'burn' ? -1 : 1, n: 6, speed: 40, t0: e.t, tones: T });
        Sfx.play('hitGood');
      }
    }
    else if (e.type === 'fxEnd' && FX_END_WORD[e.how]) {
      this.num(e.unit, null, 0, FX_END_WORD[e.how], e.how === 'rise' ? 'heal' : 'slow', e.t + 0.04);
      if (e.how === 'shatter') { Sfx.play('crack', 0.02); const hy = e.unit.y - (this.of(e.unit).art.hitY || 25); Fx.sparks({ x: e.unit.x, y: hy, dx: 0, dy: -1, n: 10, speed: 70, t0: e.t, tones: ['#ffffff', '#8fd8ff', '#3a78b8'] }); }
      if (e.how === 'rise') Sfx.play('bellHit');
      if (e.how === 'fall') Sfx.play('thud');
    }
    else if (e.type === 'mask' && !e.shown) { this.num(e.unit, null, 0, 'MASK ON', 'word', e.t + 0.05); Sfx.play('ui'); }
    else if (e.type === 'stand') { (this.haloGone || (this.haloGone = {}))[e.unit.id] = e.t; this.num(e.unit, null, 0, 'SECOND WIND', 'heal', e.t + 0.15); Sfx.play('bellHit'); }      // (v0.27.0 boon)
    else if (e.type === 'heal') this.num(e.unit, null, 0, '+' + e.heal, 'heal', e.t + 0.18);      // (gear: Brace that mends)
    else if (e.type === 'over') Sfx.play(e.result === 'won' ? 'win' : 'lose', 0.5 + (this.F.fuWon || 0));
  },

  // (v0.57.7) The user: "if an enemy dies to burn or a special effect, they should still play their death effect". A
  // tick (burn, poison, bleed, confusion), doom or a spent unit that fells it starts its fall just after its number.
  fellBy(e) {
    if (!['fxTick', 'fxEnd', 'bleed', 'spent'].includes(e.type) || !e.unit || !e.unit.down || e.unit.yielded) return;
    const v = this.of(e.unit);
    if (!v || v.fallT !== null) return;
    v.fallT = e.t + 0.25; Sfx.play('down', 0.25);
  },

  // A hero's blow lands on an enemy.
  heroLands(e) {
    // (v0.15.3) a fighter's charge key (Last Ember's two): no blow lands; it flares on the blade
    if (e.blow.def.beat) { HeroFx.chargeKey(this, e); return; }
    if (e.blow.parried && this.of(e.act.target).art.parryFx) { this.of(e.act.target).art.parryFx(this, e); return; }          // (plan 18, rival) an out-of-time cut parried
    // (v0.30.0) an evasive enemy slips the blow: it steps back out of it (no hurt pose, no freeze), MISS over it
    if (e.evaded) {
      const a = e.act, tv = this.of(a.target), dir = this.dirOf(a.actor);
      tv.hit = { t0: e.t, amp: 5.5, dir, fl: 0, up: !!tv.art.floats };
      this.num(a.target, null, 0, 'MISS', 'word', e.t + 0.02);
      Sfx.play('whoosh'); Sfx.play('hitMiss', 0.02);
      Fx.dust({ x: tv.u.x + dir * 4, y: tv.u.y, dir, n: 3, t0: e.t });
      return;
    }
    const a = e.act, g = e.grade, dir = this.dirOf(a.actor), c = this.contactAt(a), tv = this.of(a.target), caster = !!this.artOf(a.actor).caster;
    const KT0 = KITS[a.actor.kind] || {}, KT = e.blow.def.tones ? Object.assign({}, KT0, { tones: e.blow.def.tones }) : KT0, own = !!KT.fx, P0 = this.artOf(a.actor);
    const tones = caster ? { tones: mfxTones(a.move.el).slice(2).reverse() } : own ? { tones: KT.tones } : {};
    const dd = e.blow.def, W = blowWeight(dd), hold = (ANIM63 ? H63.hold(g, W, a, e.blow) : freezeOf(g, W)) + (g === 'clean' && a.actor.side === 'hero' ? 0.03 : 0), landed = g === 'clean' || g === 'good';          // (v0.85.1: a party member's clean hit holds a little longer)
    // (plan 61) a pair move's blow struck by the partner freezes the partner (their track is drawn on the fight's own clock),
    // not the one whose move it is: their clock held and then rushed, skipping the start of their next step (w.part)
    this.warp = { act: a, at: e.blow.L, t0: e.t, hold: e.finale ? hold + 0.28 : hold, catch: 0.08 + 0.04 * W, won: !!e.finale, part: !!(dd.partner && a.move.pair && typeof ANIM59 !== 'undefined' && ANIM59) };
    if (ANIM63 && !e.finale) H63.soften(this.warp, a, e.blow);          // (plan 63) the longer hold made up over the time to the next blow
    if (e.finale) {
      // (v0.85.1) the blow that wins the fight: a longer freeze, a white flash, a wide ring, a hard shake and a crack
      HeroFx.flashes.push({ t0: e.t, life: 0.09, col: '#ffffff', a: 0.45 });
      Fx.ring({ x: c.x, y: c.y, t0: e.t, r0: 6, r1: 46, life: 0.4, tones: ['#ffffff', '#ffe6a0', '#ff9a4a'] });
      Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.5, n: 22, speed: 190, t0: e.t, tones: ['#ffffff', '#fff0b0', '#ffc860'] });
      this.lights.push({ x: c.x, y: c.y, r: 70, col: [255, 240, 210], a: 0.4, t0: e.t, life: 0.3 });
      this.shake = { t0: e.t + 0.28, amp: 4, dir, len: 0.3 };
      Sfx.play('crack'); Sfx.play('thud', 0.02);
    }
    Sfx.play(g === 'clean' ? 'hitClean' : g === 'good' ? 'hitGood' : 'hitMiss');
    // the weight of it: a low thud under a heavy blow, the target thrown back harder (a rising cut lifts
    // it, a falling one drives it down), its feet skidding, and the striker rebounding off the impact
    if (landed && W > 0.45) Sfx.play('thud');
    const rising = dd.slash ? dd.slash.a1 > dd.slash.a0 : false;
    tv.hit = { t0: e.t, amp: (g === 'clean' ? 4 : g === 'good' ? 2.8 : 1.2) * (0.8 + 0.55 * W), dir, up: rising, down: !rising && !!dd.slash };
    if (ANIM63 && landed) H63.enemyHit(this, tv, e, a, W, dir, c);          // (plan 63) thrown harder by heavier blows; the screen and the floor answer heavy ones
    // how far into its hurt pose the blow throws it (see flinchOf): by timing and by weight
    tv.hit.fl = g === 'clean' ? 0.72 + 0.28 * Math.min(1, W) : g === 'good' ? 0.45 + 0.25 * Math.min(1, W) : 0.14;
    // what the blow knocks off it: grit from stone, feathers from a flier
    if (landed && tv.art.hitFx) tv.art.hitFx(tv, e.t + 0.02, dir, g === 'clean' ? 1 : 0.5, c);
    if (landed && W > 0.6 && !this.artOf(a.target).floats) Fx.dust({ x: a.target.x + dir * 4, y: a.target.y, dir, n: Math.round(3 + 4 * W), t0: e.t + hold });
    const planted = a.actor.kind === 'hero' ? !a.move.ult && !a.move.pair && ART[artOf('hero')].stroke : !a.move.pair && !!this.artOf(a.actor).planted;          // (plan 59: and any fighter whose art says so)
    if (landed && !planted && this.of(a.actor)) this.of(a.actor).kick = { t0: e.t + hold, amp: 1.5 + 2.5 * W, dir: -dir };
    tv.flashT = g === 'miss' || g === 'wrong' ? -9 : e.t;
    tv.lagT = e.t + 0.45;
    const heavy = e.blow.def.wt >= 7;
    if (g === 'clean') {
      // a clean press: a bigger slash over the first, a cut line, a star and a shake
      const s = e.blow.def.slash, P = this.artOf(a.actor), strike = this.strikeAt(a);
      const AC = ASH_CRESCENT[a.id], ba = !caster && (a.actor.kind === 'hero' ? !(AC === true || AC && AC.includes(a.blows.indexOf(e.blow))) : this.bladeArc(a, e.blow.def));
      if (s && ba) { /* his fire burns along the blade's own path (HeroFx.act), so no crescent */ }
      else if (s) { const sh = P.shoulder(P.poses[e.blow.def.keys.find(k => k[0] === 0)[1]]); Fx.slash(Object.assign({ x: strike.x + dir * sh.x, y: strike.y + sh.y, dir, t0: e.t - 0.03 }, s, { r: s.r + 2, w: s.w + 1, life: 0.24, tones: ['#ffffff', '#ffd0a0', '#e0503a'] })); }
      if (!caster && !P0.noSwing) Fx.cut({ x: c.x, y: c.y, dir, t0: e.t, ang: s && s.a1 > s.a0 ? 40 : -40, len: heavy ? 30 : 22 });
      Fx.star({ x: c.x, y: c.y, t0: e.t, size: heavy ? 7 : 5 });
      // (plan 57: not on his finishing hit, js/herofin.js: held by its slow motion and zoomed in, it whited the hit out)
      if (HITS_C16 && heavy && !caster && !e.blow.def.fin) Fx.burst(Object.assign({ x: c.x, y: c.y, t0: e.t, r: 10 + 3 * Math.min(1.3, W) }, own && KT.tones ? { tones: ['#ffffff'].concat(KT.tones, [KT.tones[KT.tones.length - 1], '#5a1420', '#2a0c14']).slice(0, 6) } : {}));          // (plan 43, C16 row 2)
      Fx.sparks(Object.assign({ x: c.x, y: c.y, dx: dir, dy: -0.5, n: heavy ? 14 : 10, t0: e.t }, tones));
      this.shake = { t0: e.t, amp: 2 + 2.6 * W, dir, down: !rising, len: 0.2 + 0.12 * W };
      this.lights.push({ x: c.x, y: c.y, r: heavy ? 46 : 36, col: [255, 200, 140], a: 0.26, t0: e.t, life: 0.14 });
    } else if (g === 'good') {
      Fx.sparks(Object.assign({ x: c.x, y: c.y, dx: dir, dy: -0.5, n: 6, speed: 100, t0: e.t }, tones));
      this.shake = { t0: e.t, amp: 1 + 1.4 * W, dir, len: 0.18 + 0.08 * W };
      this.lights.push({ x: c.x, y: c.y, r: 26, col: [255, 200, 140], a: 0.14, t0: e.t, life: 0.1 });
    } else Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.2, n: 2, speed: 60, t0: e.t, tones: ['#d8cfc4', '#a89e9c', '#6f6878'] });
    const d = e.blow.def, hit = g === 'clean' || g === 'good';
    if (d.burst) {
      // the plunging slam: a ring of fire along the floor and stone thrown up
      Fx.ring({ x: a.target.x - dir * 20, y: a.target.y, t0: e.t, r1: hit ? 40 : 24 });
      Fx.dust({ x: a.target.x - dir * 20, y: a.target.y, dir, n: 8, t0: e.t }); Fx.dust({ x: a.target.x - dir * 20, y: a.target.y, dir: -dir, n: 6, t0: e.t });
      Fx.sparks({ x: a.target.x - dir * 20, y: a.target.y - 2, dx: 0, dy: -1, n: hit ? 16 : 6, speed: 150, t0: e.t });
      if (hit) this.shake = { t0: e.t, amp: 5.5, dir, down: true, len: 0.34 };
      this.lights.push({ x: a.target.x - dir * 20, y: a.target.y - 6, r: 60, col: [255, 140, 70], a: hit ? 0.4 : 0.15, t0: e.t, life: 0.22 });
    }
    if (d.pierce) {
      // the thrust runs a streak of fire straight through, along the blade (v0.16.2: it ran at the
      // enemy's chest, above a low thrust; the user: "the ability isnt lined up with where he attacks")
      const path = this.bladePath(a, d), P = path && path.pts[14];
      const y = P ? Math.round((P[1] + P[3]) / 2) : c.y + 2, x0 = P ? P[0] : a.target.x - dir * 64;
      Fx.streak({ x0, x1: a.target.x + dir * (hit ? 58 : 14), y, t0: e.t - 0.02, life: hit ? 0.34 : 0.2 });
      if (hit) { Fx.sparks({ x: a.target.x + dir * 20, y, dx: dir, dy: -0.15, n: 18, speed: 190, t0: e.t }); this.shake = { t0: e.t, amp: g === 'clean' ? 5.5 : 3.5, dir, len: 0.32 }; }
      this.lights.push({ x: a.target.x, y, r: 70, col: [255, 160, 90], a: hit ? 0.45 : 0.15, t0: e.t, life: 0.2 });
    }
    if (e.crit) {
      // a critical hit (v0.8.0), shown apart from a clean press: a white-hot cross-cut on the target, a
      // sharper sound over the hit, a longer hold on contact, and a white-hot number a size larger
      Sfx.play('crit');
      if (!caster && !P0.noSwing) { Fx.cut({ x: c.x, y: c.y, dir, t0: e.t, ang: 48, len: 38, life: 0.2 }); Fx.cut({ x: c.x, y: c.y, dir, t0: e.t + 0.02, ang: -48, len: 38, life: 0.2 }); }
      Fx.star({ x: c.x, y: c.y, t0: e.t, size: 10, life: HITS_C16 ? 0.34 : 0.14 });
      Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.6, n: 12, speed: 210, t0: e.t, tones: ['#ffffff', '#fff2cc', '#ffd27a'] });
      this.lights.push({ x: c.x, y: c.y, r: 58, col: [255, 244, 220], a: 0.42, t0: e.t, life: 0.16 });
      this.warp.hold += 0.035;
      if (this.shake.t0 === e.t) this.shake.amp += 1.5; else this.shake = { t0: e.t, amp: 3.5, dir, len: 0.24 };
    }
    // (an ultimate's single elements show only WEAK! or RESISTED; their damage adds to the cutscene's tally)
    if (dd.ult !== 'star' && !(a.target.side === a.actor.side && !e.dmg)) this.num(a.target, c.x, c.y, e.dmg, e.crit ? 'crit' : g, e.t, { by: a.actor });
    // a heavy blow that lands punches the camera in on it
    if (landed && W > 0.5) this.punch = { t0: e.t, amp: (0.03 + 0.035 * Math.min(1.3, W)) * (g === 'clean' ? 1 : 0.6), x: c.x, y: c.y };
    // (2026-12-15) his last blow pressed clean (a.cleanStand, js/engine.js: he then holds the follow-through a beat). The user:
    // "the attack after a clean button press should feel satisfying". Held a little longer on contact, the camera punched in
    // on it, the shake and a low thud as the hold lets go, the foe thrown back hard, and embers thrown off the cut that drift
    // down while he holds his pose
    if (a.cleanStand && g === 'clean') {
      this.warp.hold += 0.05;
      const fe = e.t + this.warp.hold;
      this.punch = { t0: e.t, amp: 0.075 + 0.02 * Math.min(1.3, W), x: c.x, y: c.y };
      if (!e.finale) this.shake = { t0: fe, amp: 3.5 + 2 * W, dir, down: !rising, len: 0.3 };
      tv.hit.amp *= 1.45; tv.hit.fl = e.blow.def.fin ? Math.min(tv.hit.fl, 0.5) : 1;          // (a finishing hit, js/herofin.js: its slow motion held the full flash so long it washed him out)
      Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.35, n: 16, speed: 170, t0: fe, tones: ['#ffffff', '#ffe6a0', '#ff9a3a'] });
      Fx.sparks({ x: c.x, y: c.y - 4, dx: dir * 0.3, dy: -1, n: 9, speed: 55, t0: fe + 0.06, tones: ['#ffd27a', '#ff8a2a', '#c8401a'] });
      if (!e.blow.def.fin) this.lights.push({ x: c.x, y: c.y, r: 56, col: [255, 200, 150], a: 0.16, t0: e.t, life: this.warp.hold + 0.16 });          // (a finishing hit has its own)
      Sfx.play('thud', this.warp.hold);
      const av = this.of(a.actor); if (av) { av.kick = null; av.glide = planted ? null : { t0: fe, amp: 7, dir, len: a.cleanStand + 0.1 }; }
    }
    if (e.tempo) this.tempo(e.tempo, e.t);
    if (a.move.kind !== 'cast' && e.blow.input !== 'auto') this.readout.push({ i: e.blow.i, d: e.d, grade: g, what: e.blow.input === 'hold' ? 'release' : caster ? (a.move.ult ? 'star ' : 'bolt ') + (e.blow.i + 1) : 'cut' });
    if (this.readout.length > 3) this.readout.shift();
    if (typeof HeroFx !== 'undefined') HeroFx.land(this, e);
    if (typeof Boost !== 'undefined') Boost.land(this, e);          // (2026-12-22) the move's own big shape, js/boost.js
    tv.hit.hold = this.warp ? this.warp.hold : 0;          // the recoil waits out the freeze on contact
    if (a.target.down) { tv.fallT = e.t; Sfx.play('down', 0.05); }
    this.splashLands(e);
  },

  // (v0.14.0) A blow that struck every enemy: the others it struck, each with its own recoil and number
  // (and BREAK! if it filled a gauge), and the party a blow mended (Wishfall's last).
  splashLands(e) {
    const a = e.act, g = e.grade, dir = this.dirOf(a.actor), landed = g === 'clean' || g === 'good', W = blowWeight(e.blow.def);
    (e.splash || []).forEach((s, i) => {
      const u = s.unit, v = this.of(u), T = e.t + 0.03 * (i + 1), c = { x: u.x - dir * 6, y: u.y - (v.art.hitY || 25) };
      v.hit = { t0: T, amp: (g === 'clean' ? 4 : g === 'good' ? 2.8 : 1.2) * (0.8 + 0.55 * W), dir, fl: g === 'clean' ? 0.8 : g === 'good' ? 0.55 : 0.14, hold: 0.04 };
      v.flashT = landed ? T : -9; v.lagT = T + 0.45;
      if (landed && v.art.hitFx) v.art.hitFx(v, T + 0.02, dir, g === 'clean' ? 1 : 0.5, c);
      if (e.blow.def.ult !== 'star') this.num(u, c.x, c.y, s.dmg, e.crit ? 'crit' : g, T, { by: a.actor });
      if (s.broke) this.breaks(u, T + 0.02);
      if (u.down) { v.fallT = T; Sfx.play('down', 0.08); }
    });
    const hb = e.blow.def.partner && a.partner ? a.partner : a.actor;          // (v0.75.0) a pair move's heal shows in the partner's style
    for (const h of e.heals || []) if (h.heal) this.num(h.unit, null, 0, '+' + h.heal, KITS[hb.kind].fx === 'healer' ? 'glow' : 'mend', e.t + 0.25, { by: hb });
  },

  // (2026-12-22) A blow nobody has answered yet waits a moment for a late press (engine.js, F.win.late), and only then
  // is it a hit: the blade was in them for a tenth of a second (more on Assist) before anything happened. Now whoever it
  // touches is thrown into the pose of the hit as it touches them, and held there. The number and the slide back come
  // when it is settled; a late block turns it into the brace.
  touched(t) {
    const a = this.F && this.F.act; if (!a || a.done || !a.blows || a.counter) return;
    const foe = a.actor.side === 'enemy';
    for (let i = a.bi; i < a.blows.length; i++) {
      const b = a.blows[i]; if (t < b.L) break;
      if (b.touch || b.grade || b.def.beat || t > b.L + 0.09) continue;
      const u = b.tgt || a.target, v = u && this.of(u); if (!v || u.down) continue;
      const av = this.of(a.actor), W = blowWeight(b.def, foe && av && av.art.mass || 1);
      if (foe && b.input === 'guard' && u.side === 'hero') {
        b.touch = true;
        v.react = { kind: ANIM63 ? H63.partyReact(H63.cls(W, a, b)) : 'hurt', t0: b.L, w: W, hold: 1 }; v.flashT = b.L;
        if (typeof FoeBoost !== 'undefined') FoeBoost.touch(this, a, b);          // (2026-12-22) the move's own big shape, js/foeboost.js
      } else if (!foe && b.input === 'press' && u.side === 'enemy' && !a.move.charged && !a.move.ranged && !a.move.pair) {
        b.touch = true;
        v.hit = { t0: b.L, amp: 1.2 * (0.8 + 0.55 * W), dir: this.dirOf(a.actor), fl: 0.14 };
      }
    }
  },

  // An enemy's blow lands on a hero: blocked, dodged, countered or taken.
  enemyLands(e) {
    const a = e.act, b = e.blow, g = e.grade, dir = this.dirOf(a.actor), hv = this.of(a.target), av = this.of(a.actor), c = this.contactAt(a);
    if (!hv || !av) return;          // (v0.84.0) its target went to the bench before this was drawn: nothing on the field to show it on
    const dodge = b.key === 'dodge', ok = g === 'clean' || g === 'good', W = blowWeight(b.def, av.art.mass || 1);
    // (v0.86.1) the user: "is there any way to make guards feel better?" Clean blocks in a row build: each one in the
    // string rings a step higher, throws more sparks and holds a little longer (chain n). Blocking every blow of a move
    // cleanly (two or more) ends it with a bigger finish: a longer freeze, a flash, the attacker knocked back, ALL BLOCKED
    const mine = q => q.input === 'guard' && (q.tgt || a.target) === (b.tgt || a.target), cleanG = q => q.grade === 'clean' && q.key === 'act';
    const ours = a.blows.filter(mine), at = ours.indexOf(b), cleanNow = ok && !dodge && g === 'clean';
    let chain = 0; if (cleanNow) { chain = 1; for (let i = at - 1; i >= 0 && cleanG(ours[i]); i--) chain++; }
    const full = cleanNow && ours.length >= 2 && at === ours.length - 1 && ours.every(cleanG);
    this.warp = { act: a, at: b.L, t0: e.t, hold: dodge && ok ? 0.04 : ok ? (ANIM63 ? H63.hold(g, W, a, b) : freezeOf(g, W)) + (cleanNow ? 0.012 * Math.min(4, chain - 1) + (full ? 0.11 : 0) : 0) : ANIM63 ? Math.max(0.05 + 0.06 * W, H63.hold('good', W, a, b)) : 0.05 + 0.06 * W, catch: 0.08 + 0.04 * W };
    // (v0.21.0) the time lost to the freeze used to be made up in a tenth of a second, which skipped the
    // follow-through: the enemy flashed from the blow to its next wind-up. Now it is made up over the whole
    // of what follows (to the next strike, or the flight home), fastest as it comes out of the freeze
    { const w = this.warp, nb = a.done ? null : a.blows[a.blows.indexOf(b) + 1], lim = nb ? nb.L - 0.13 : a.endT - 0.12;
      w.soft = true; w.catch = clamp(lim - (w.t0 + w.hold), w.catch, 0.5); }
    if (ok && !dodge && hv.art.caster && typeof MageFx !== 'undefined') MageFx.ward(this, e, hv, g);
    // (v0.14.0) Lumen Ward's shell took some or all of it
    if (e.warded && typeof MageFx !== 'undefined') MageFx.shellHit(this, e, hv, c);
    if (ok && !dodge && g === 'clean') {
      // a perfect block: the blade turns the blow aside and throws the attacker back a little. Nothing
      // gets through; a bright ring of sparks, a star and a clear ring
      hv.react = { kind: 'braced', t0: e.t, w: W * 0.5 };
      const up = Math.min(4, chain - 1);          // (v0.86.1) how far into a string of clean blocks
      Sfx.play('guardClean', 0, chain);
      { const gv = 'guardVoice' + a.target.kind.charAt(0).toUpperCase() + a.target.kind.slice(1); Sfx.play(SOUNDS[gv] ? gv : 'guardVoiceHero', 0, chain); }          // (plan 42) their own note on top
      Fx.sparks({ x: c.x + 6, y: c.y - 2, dx: -dir, dy: -0.6, n: 16 + 5 * up, speed: 150 + 18 * up, t0: e.t, tones: ['#ffffff', '#fff0b0', '#ffc860'] });
      if (HITS_C16) Fx.spray({ x: c.x + 6, y: c.y - 2, ang: dir > 0 ? 145 : 35, n: 20 + 4 * up, speed: 230 + 20 * up, life: 0.45, t0: e.t });          // (plan 43, C16 row 4)
      Fx.star({ x: c.x + 6, y: c.y - 2, t0: e.t, size: 7 + up });
      Fx.ring({ x: c.x + 6, y: c.y - 2, t0: e.t, r0: 4, r1: 22 + 5 * up, life: 0.24, tones: ['#ffffff', '#ffe6a0', '#d8a050'] });
      if (full) {
        // every blow of it turned aside: the last one rings out, a flash, a wide ring along the floor, the attacker thrown back
        Sfx.play('guardFull', 0.02);
        Fx.ring({ x: c.x + 6, y: c.y - 2, t0: e.t + 0.02, r0: 10, r1: 58, life: 0.4, tones: ['#ffffff', '#ffe6a0', '#d8a050'] });
        Fx.ring({ x: a.target.x, y: a.target.y, t0: e.t + 0.04, r0: 6, r1: 70, ry: 0.3, life: 0.45, tones: ['#fff4c8', '#ffd27a', '#b8803a'] });
        Fx.sparks({ x: c.x + 6, y: c.y - 2, dx: -dir, dy: -0.9, n: 24, speed: 220, t0: e.t + 0.02, tones: ['#ffffff', '#fff0b0', '#ffc860'] });
        this.lights.push({ x: c.x, y: c.y, r: 90, col: [255, 236, 190], a: 0.45, t0: e.t, life: 0.3 });
      }
      Fx.add({ type: 'guardPane', x: c.x + 3, y: c.y - 2, side: -dir, life: 0.5, t0: e.t, tones: GUARD_TONES[a.target.kind] || GUARD_TONES.hero });          // (v0.85.1) the pane of light that took it
      hv.guardT = e.t;          // (and a gold flash on them)
      this.lights.push({ x: c.x, y: c.y, r: 40, col: [255, 236, 190], a: 0.32, t0: e.t, life: 0.14 });
      av.hit = { t0: e.t, amp: (2.2 + 1.2 * W) * (full ? 2 : 1 + 0.12 * up), dir: -dir, hold: this.warp.hold };
      this.shake = { t0: e.t, amp: (1.5 + 1.2 * W) * (full ? 1.8 : 1 + 0.1 * up), dir, len: full ? 0.3 : 0.18 };
      this.perfect(a, e.t, c, full);
    } else if (ok && !dodge) {
      // a good block: the blade takes it, and half gets through
      // a good block: the weight of it drives him back, his heels skidding
      hv.react = { kind: 'braced', t0: e.t, w: W };
      Sfx.play('guardGood');
      if (ANIM63) av.hit = { t0: e.t, amp: 1.2 + 1.4 * W, dir: -dir, hold: this.warp.hold };          // (plan 63) the blow bounces off the block: the attacker is knocked back a little
      if (W > 0.5) { Sfx.play('thud'); Fx.dust({ x: a.target.x - 4, y: a.target.y, dir, n: Math.round(2 + 4 * W), t0: e.t }); }
      if (HITS_C16) Fx.spray({ x: c.x + 6, y: c.y - 2, ang: dir > 0 ? 145 : 35, n: 8, speed: 150, t0: e.t });          // (plan 43, C16 row 4)
      else Fx.sparks({ x: c.x + 6, y: c.y - 2, dx: -dir, dy: -0.6, n: 6, t0: e.t, tones: ['#ffffff', '#fff0b0', '#ffc860'] });
      this.lights.push({ x: c.x, y: c.y, r: 30, col: [HITS_C16 ? 200 : 255, 236, HITS_C16 ? 255 : 190], a: 0.12, t0: e.t, life: 0.12 });
      this.shake = { t0: e.t, amp: 2 + 2 * W, dir, len: 0.2 + 0.08 * W };
      if (e.dmg) this.num(a.target, c.x, c.y, e.dmg, 'blocked', e.t, { by: a.actor });
    } else if (ok) {
      // a dodge: it passes him by
      // (v0.85.1) clean: lines where they were, a puff off the floor and the word
      if (g === 'clean') { Fx.add({ type: 'dodgeLines', x: a.target.x, y: a.target.y, life: 0.3, t0: e.t }); Fx.dust({ x: a.target.x, y: a.target.y, dir, n: 2, t0: e.t }); this.num(a.target, null, 0, 'DODGED', 'haste', e.t + 0.02); }
    } else if (e.warded && !e.dmg) {
      // the ward took all of it: a jolt, no more
      hv.react = { kind: 'braced', t0: e.t, w: W * 0.6 };
      this.shake = { t0: e.t, amp: 1.5 + 1.5 * W, dir, len: 0.18 };
    } else {
      // taken: thrown back by the weight of it, heels skidding, a thud under the cry
      hv.react = { kind: ANIM63 ? H63.partyReact(H63.cls(W, a, b)) : 'hurt', t0: e.t, w: W, hold: 0.05 + 0.06 * W };          // (plan 63: a flinch, the stagger, or thrown, by the blow's weight)
      if (!b.touch) hv.flashT = e.t; hv.lagT = e.t + 0.45;          // (it flashed as it touched them: touched)
      Sfx.play('hurt'); if (W > 0.4) Sfx.play('thud');
      if (W > 0.5) Fx.dust({ x: a.target.x - 4, y: a.target.y, dir, n: Math.round(3 + 4 * W), t0: e.t + 0.08 });
      Fx.sparks({ x: c.x, y: c.y, dx: -dir, dy: -0.5, n: 8, speed: 110, t0: e.t, tones: ['#ffe0d0', '#ff7a5a', '#b8283a'] });
      if (HITS_C16 && W > 0.55) Fx.burst({ hitBehind: a.actor.kind === 'shellbeast' ? a.target : undefined, x: c.x, y: c.y, t0: e.t, r: 8 + 4 * Math.min(1.2, W), life: 0.36, tones: ['#ffffff', '#ffe0d0', '#ff9a7a', '#ff5a4a', '#c8283a', '#6a1424'] });          // (plan 43, C16 row 2)
      this.shake = { t0: e.t, amp: 3 + 2.6 * W, dir, down: true, len: 0.22 + 0.12 * W };
      this.lights.push({ x: c.x, y: c.y, r: 34, col: [255, 120, 100], a: 0.18, t0: e.t, life: 0.14 });
      this.num(a.target, c.x, c.y, e.dmg, 'taken', e.t, { by: b.def.partner && a.partner ? a.partner : a.actor });          // (plan 30) a foe pair move: the partner's blow in its numbers
    }
    if (typeof FoeBoost !== 'undefined') FoeBoost.land(this, e);          // (2026-12-22) js/foeboost.js
    // (v0.57.2) a gust (b.def.gust, the hunter's Wing Buffet): whoever it reaches is shoved back across the floor, a
    // perfect block least, taken most, dust torn off their heels; a dodge steps out of it
    if (b.def.gust && !dodge && !e.counter && hv.react && (hv.react.kind === 'braced' || hv.react.kind === 'hurt')) {
      hv.react.w = (hv.react.w || 0) + (g === 'clean' ? 0.7 : ok ? 1.2 : 1.6);
      Fx.dust({ x: a.target.x, y: a.target.y, dir, n: g === 'clean' ? 3 : 6, t0: e.t + 0.04 });
    }
    if (e.counter && e.party) this.partyCounter(e, av, dir);          // (v0.62.0) the whole party, each in turn
    else if (e.counter) { this.counterOf(e, hv, av, c, dir); this.counterImpact(e, hv, av, dir); }
    if (e.tempo) this.tempo(e.tempo, e.t);
    if (e.heal) this.num(a.target, null, 0, '+' + e.heal, 'heal', e.t + 0.1);                     // (gear: a perfect block that mends)
    this.readout.push({ i: b.i, d: e.d, grade: g, what: dodge ? 'dodge' : 'block' });
    if (this.readout.length > 3) this.readout.shift();
    if (a.target.down) { hv.fallT = e.t; Sfx.play('down', 0.05); }
  },

  // The time an acting fighter's pose is taken from: the fight clock, held on contact while a late
  // press may still come and for the freeze after a hit, then catching up.
  dispTime(a, t) {
    // (plan 62, Crossfire's rework) hand-offs, flight and both rigs share the scene clock
    if (a.move.pair && a.move.pair.weighted) return t;
    // (v0.63.0) a move on its own clock (m.ownClock, the Boomerang Club): the fight clock itself, 30 times a second from
    // its start; no hold on contact and no catching up (the club in flight used to stop on each of them and then dash)
    if (a.move.ownClock) { const hz = a.move.hz || 30; return a.t0 + Math.floor((t - a.t0) * hz + 1e-6) / hz; }
    let td = t;
    const b = a.blows[a.bi], w = this.warp;
    if (!a.done && b && t > b.L) td = b.L;
    if (w && w.act === a && !w.part) {
      // A late judgement plus hitstop can consume a whole rapid follow-up.
      // Finish recovering before the next contact, even on Assist.
      const gap = !a.done && b && b.L > w.t0 && !w.slow ? b.L - w.t0 : Infinity;
      const hold = Math.min(w.hold, gap * 0.4);
      // (v0.57.1) after the last blow nothing waits on the pose, so the catching up is slower: no more than about twice
      // the clock's speed (crammed into 0.1 s, the follow-through and the settle after it used to jump a frame)
      // (2026-12-12) and between two blows, after a counter, as slowly as the next one leaves room for: caught up 0.3 s before it lands
      const cat = a.done && !w.slow ? Math.max(w.catch, Math.min(0.4, (w.t0 + w.hold - w.at) * 1.6)) : w.slow && b && !a.done && b.L > w.at ? clamp(b.L - 0.3 - w.t0 - w.hold, w.catch, 0.45) : w.catch;
      const recovery = Math.min(cat, gap * 0.5);
      if (t < w.t0 + hold) td = Math.min(td, w.at);
      // (v0.63.0) after the last blow nothing waits on the pose, so the time the freeze took is spread evenly over the
      // rest of the move (the follow-through and the trip home used to go by in a few frames after a counter). From the
      // animals of plan 19 (js/foes/fogfang.js animalClock), for every fighter now.
      // (2026-12-12: after a party counter too: frozen a third of a second, it then ran six times as fast)
      else if (a.done && isFinite(a.endT)) {
        // (2026-12-15) the move that won the fight (w.won, from its finale blow): nothing waits on it, so after the freeze it
        // plays at its own speed, from that blow on (decided then, so the pace never changes on the way)
        const fe = w.t0 + w.hold, end = Math.max(a.endT, fe + 0.35), r = w.won ? 1 : Math.max(1, (end - w.at) / (end - fe));
        td = Math.min(td, w.at + (t - fe) * r);
      }
      else if (t < w.t0 + hold + recovery) {
        const u = (t - w.t0 - hold) / recovery;
        // (v0.57.1) eased out: quick as the hold lets go, back to the clock's own speed as it ends (it used to start slow and
        // bunch up at its end, just as the next blow gathers, and the pose jumped there; the counter's keeps its curve)
        td = Math.min(td, !w.slow ? t - (w.t0 + hold - w.at) * (1 - u) * (1 - u) : lerp(w.at, t, smooth(u)));
      }
    }
    // attacks are drawn 30 times a second, counted from the nearest landing so contact is never late
    let L = a.t0, best = 1e9;
    for (const q of a.blows) if (Math.abs(td - q.L) < best) { best = Math.abs(td - q.L); L = q.L; }
    // (2026-12-12) while an enemy's move plays in slow motion, four times as often: thirty a second of a clock at a third of
    // its speed is ten a second to the eye, and it stuttered
    // (plan 61) with the rework, his ultimates and pair moves are drawn as often as the art he is drawn with; his two
    // finished ones stay at the 30 a second they were made at
    const own = a.actor.kind === 'hero' && (!a.move.ult && !a.move.pair || (typeof ANIM59 !== 'undefined' && ANIM59 && a.move.name !== 'Last Ember' && a.move.name !== 'Twin Embers'));
    const art = this.artOf(a.actor), rate = a.actor.kind === 'hero' && !own ? 30 : art.hz || 30;
    const hz = a.actor.side === 'enemy' && this.rate0 && this.rate0(t) < 0.75 ? 120 : rate;          // (hz: an art may ask to be drawn oftener: the Brood Tamer and her drake)
    return L + Math.floor((td - L) * hz + 1e-6) / hz;
  },

  // A reaction's pose and how far it carries the body, at time t.
  reactAt(v, t) {
    // (plan 61) a fighter with the rework is drawn as often as it moves, and blocks, dodges and takes a hit with it too
    const live = typeof ANIM59 !== 'undefined' && ANIM59 && v.art.poses._blend, hz = live ? v.art.hz || 30 : 30;
    const r = v.react, R = this.reactOf(v, r.kind), u = clamp((t - r.t0) / R.life, 0, 1), q = Math.floor((t - r.t0) * hz) / hz, P = v.art.poses;
    let p = P[R.keys[0][1]];
    for (let i = 1; i < R.keys.length; i++) {
      const [t0, a] = R.keys[i - 1], [t1, b] = R.keys[i];
      if (q >= t1) { p = P[b]; continue; }
      const k = smooth((q - t0) / (t1 - t0)), A = P[a], B = P[b], f = live && P._blend(A, B, (q - t0) / (t1 - t0), { pose: b });
      if (f) { p = f; break; }
      p = {}; for (const c in A) p[c] = A[c] + (B[c] - A[c]) * k;
      break;
    }
    return { p: Object.assign({}, p), dx: R.dx ? Math.round(R.dx(u, r)) : 0, dy: R.dy ? Math.round(R.dy(u, r)) : 0, dz: R.dz ? Math.round(R.dz(u, r)) : 0 };
  },

  // A swing's smear at display time td: from the pose the swing began in to the pose now. It is whole
  // through the swing and the freeze on contact, then its old end clears over SMEAR_CLEAR seconds.
  smearAt(a, K, td, A = ART[artOf(a.actor.kind)]) {
    // The smear needs the same pose channels as the sprite drawing it.
    if (!A.edge) return null;
    const n = a.done ? a.bi : a.blows.length;
    for (let i = 0; i < n; i++) {
      const b = a.blows[i];
      // (v0.57.2) a cut that throws its energy (the rival's wave and line) is swung before the blow lands: its smear goes
      // with the swing (its first 'in' key), not the landing
      const thrown = b.def.wave || b.def.line || (b.fin && a.fin && a.fin.D.throw), k0 = thrown ? b.def.keys.find(k => k[3] === 'in') : b.def.keys.find(k => k[0] === 0);
      if (b.def.body || b.def.blink || b.def.item || !k0) continue;          // (v0.48.0: a thrown bottle leaves no sword trail)          // (a blink pass: he is elsewhere; no smear across)
      const L = b.L + k0[0], s0 = L - k0[2];
      if (td < s0 + 1e-6 || td >= L + SMEAR_CLEAR) continue;
      const sample = A.stroke && this.strokeOn(a) ? u => poseAt(K, A.poses, A.rest, lerp(s0, td, u)) : null;
      return { sample, from: poseAt(K, A.poses, A.rest, s0), tail: easeOut(clamp((td - L) / SMEAR_CLEAR, 0, 1)), seed: i * 7 + 3, part: b.def.smear };
    }
    return null;
  },

  // ---- (plan 30) each foe's own entrance and fall (ARRIVE, FALL: core.js) ----
  // A pose from an entrance's or a fall's keys s seconds in, and its offset: { p, dx, dy, alpha }.
  lifePose(S, v, s, base) {
    const A = v.art;
    let p;
    if (S.keys && S.keys.length) { if (!S._K) S._K = S.keys.map(k => ({ t: k[0], pose: k[1] || A.rest, in: k[2] || 0, ease: k[3] })); p = Object.assign({}, poseAt(S._K, A.poses, A.rest, Math.max(0, s))); }
    else p = Object.assign({}, A.poses[base] || A.poses[A.rest]);
    const o = S.at ? S.at(v, s, p) || {} : {};
    return { p, dx: Math.round(o.dx || 0), dy: Math.round(o.dy || 0), alpha: o.alpha == null ? 1 : clamp(o.alpha, 0, 1) };
  },
  // Its entrance now, or null (before it starts it is hidden: arriveAlpha; with `there: true` it is in its first pose, part of the place).
  arriveOf(v, t) {
    const F = this.F, t0 = F.arrive && F.arrive[v.u.id], S = ARRIVE[v.u.kind];
    if (t0 == null || !S || t >= t0 + S.len || v.u.down) return null;
    const L = this.lifePose(S, v, t - t0, v.art.rest);
    v.arriveA = t < t0 && !S.there ? 0 : L.alpha;
    return L;
  },
  arriveAlpha(v, t) {
    const F = this.F, t0 = F.arrive && F.arrive[v.u.id], S = ARRIVE[v.u.kind];
    if (t0 == null || !S || t >= t0 + S.len) return 1;
    return t < t0 && !S.there ? 0 : v.arriveA == null ? 1 : v.arriveA;
  },
  // How long a fallen foe stays before it fades (its own fall's length and lie, or the old 1.2 s).
  fallLen(v) { const S = FALL[v.u.kind]; return S ? S.len + (S.lie == null ? 0.5 : S.lie) : 1.2; },
  // Seconds after the fight was won before the last fall is done (main.js overWait).
  fallsLeft(start) {
    const F = this.F;
    if (!F || !F.over) return 0;
    if (this.overSeen == null || this.overSeenF !== F) { this.overSeen = start ?? F.t; this.overSeenF = F; }
    let end = 0;
    for (const v of this.vis) if (v && v.u.side === 'enemy' && v.fallT !== null && FALL[v.u.kind]) {
      // A move may delay the fall. Missing a draw (e.g. in a background tab)
      // mustn't push the end of that fall ahead on every frame.
      const shown = v.fallFromT === v.fallT ? v.fallShownT : this.actOf(v, F.t) ? F.t : v.fallT;
      end = Math.max(end, Math.max(v.fallT, shown) + FALL[v.u.kind].len + 0.3);
    }
    return Math.max(0, end - this.overSeen);
  },
  // Their cues (sounds, effects), each once, as its moment passes.
  lifeCues(t) {
    const F = this.F;
    for (const v of this.vis) {
      if (!v || v.u.side !== 'enemy') continue;
      const t0 = F.arrive && F.arrive[v.u.id], S = ARRIVE[v.u.kind];
      if (t0 != null && S && S.cues) { v.arrCue = v.arrCue || 0; while (v.arrCue < S.cues.length && t >= t0 + S.cues[v.arrCue][0]) { const c = S.cues[v.arrCue++]; try { c[1](this, v, t0 + c[0]); } catch (e) { console.error(e); } } }
      const FS = FALL[v.u.kind];
      // (timed from when the fall is first shown, as its poses are: felled mid-move, the move plays out first)
      const f0 = v.fallT !== null && v.fallFromT === v.fallT ? Math.max(v.fallT, v.fallShownT) : null;
      if (f0 !== null && FS && FS.cues) { if (v.fallCueT !== v.fallT) { v.fallCueT = v.fallT; v.fallCue = 0; } while (v.fallCue < FS.cues.length && t >= f0 + FS.cues[v.fallCue][0]) { const c = FS.cues[v.fallCue++]; try { c[1](this, v, f0 + c[0]); } catch (e) { console.error(e); } } }
    }
  },

  poseOf(v, t) {
    const F = this.F, A = v.art, a = this.actOf(v, t);
    let p, dx = 0, dy = 0, dz = 0, smear = null;
    // (plan 24) a pair move: the partner acts it out on a pose track of their own (m.pair.keys), where they stand
    const pa = !a && F.act && F.act.partner === v.u && F.act.move.pair && !v.u.down ? F.act : null;
    if (pa) {
      if (!pa.pairK) pa.pairK = pa.move.pair.keys.map(k => ({ t: pa.t0 + k[0], pose: k[1], in: k[2], ease: k[3] }));
      // (plan 60) the track knows whose move it is (so the rework's stroke plays on it), drawn as often as the fighter is
      if (!pa.pairK.move) pa.pairK.move = pa.move;
      const hz = typeof ANIM59 !== 'undefined' && ANIM59 ? A.hz || 30 : 30;
      // (plan 61) the partner's own blow holds them on contact as one of the owner's holds the owner, and the time is made up
      // as the owner's is (quick as the hold lets go, easing back to the clock): the freeze is what gives a hit its weight
      let tp = t; const w = this.warp;
      if (w && w.part && w.act === pa && t >= w.t0) {
        const end = w.t0 + w.hold, cat = Math.max(w.catch, 0.16);
        if (t < end) tp = Math.min(t, w.at); else if (t < end + cat) { const u = (t - end) / cat; tp = t - (end - w.at) * (1 - u) * (1 - u); }
      }
      // (plan 62) Crossfire's partner plays their own blend on the scene clock itself, as the sword flight does
      const sync = pa.move.pair.partnerBlend;
      if (sync) pa.pairK.partnerBlend = sync;
      p = Object.assign({}, poseAt(pa.pairK, A.poses, A.rest, sync ? t : pa.t0 + Math.floor((tp - pa.t0) * hz + 1e-6) / hz));
      v.stanceNow = { ...p }; v.stance = null;
      return { p, dx: 0, dy: 0, dz: 0, smear: null };
    }
    // (plan 62, step 10) one of the party back on their feet (raised, or the fight reset under them): they get up, pushing down
    // first, instead of blending from the kneel to standing in 0.2 s
    if (typeof PFALL62 !== 'undefined' && PFALL62.on && v.u.side === 'hero') {
      if (v.fallT !== null && t >= v.fallT) v.down62 = true;
      else if (v.down62) { v.down62 = false; if (!v.u.down && REACT.rise62) v.react = { kind: 'rise62', t0: t }; }
    }
    if (v.run && t < v.run.t0 + v.run.dur) { const rp = this.runPose(v, t); if (rp) { v.brNow = 'run'; v.brDrawn = Object.assign({}, rp); return { p: rp, dx: 0, dy: 0, smear: null }; } }          // (v0.38.0) running on or off
    let bip = !a && typeof bossIntroPose === 'function' ? bossIntroPose(F, v, t) : null;          // (v0.35.0) a boss's roar on the way in
    const arr = !a ? this.arriveOf(v, t) : null;          // (plan 30) its own entrance
    if (arr) { bip = arr.p; dx += arr.dx; dy += arr.dy; }
    if (bip) p = bip;
    else if (a) {
      // (v0.57.2) A.keysOf: an art may play a move with other poses (the hunter's Snatch, blocked: she wheels home), and its
      // place on the field follows them
      if (a.hopBack) this.hopPoses(A.poses);
      const K = A.keysOf ? A.keysOf(a, actionKeys(a)) : actionKeys(a), td = this.dispTime(a, t);
      p = { ...poseAt(K, A.poses, A.rest, td) };
      // (smoothing pass) a monster eases into its move from the pose it was last drawn in: its idle had swayed it
      // off its rest pose, and the move's first frame used to snap it back
      if (A.poses._sm) {
        if (v.smAct !== a) { v.smAct = a; v.smT0 = t; v.smFrom = v.smDrawn || null; }
        const k = v.smFrom ? smooth((t - v.smT0) / 0.22) : 1;
        if (k < 1) p = poseMix(v.smFrom, p, k);
      }
      smear = this.smearAt(a, K, td, A);
      // (v0.25.0) what it stands in after the move blends in from where the move left it (a pose held between
      // turns, like the shell beast reared up, would otherwise start from the stance before the move)
      v.stanceNow = { ...p }; v.stance = null;
    }
    else if (v.fallT !== null && t >= v.fallT) {
      // (v0.57.1) from the pose it was last drawn in (felled mid-move, it used to be thrown back to its stance first)
      // (and from when it is first shown falling: felled mid-move, the move plays out first)
      // (2026-12-15: from the pose on the screen, v.p; a monster's flinch never updated smDrawn, so a kill mid-flinch fell from its stance in one frame)
      if (v.fallFrom === undefined || v.fallFromT !== v.fallT) { v.fallFromT = v.fallT; v.fallFrom = v.p ? Object.assign({}, v.p) : v.smDrawn || v.brDrawn || null; v.fallShownT = t; }
      const OF = v.u.side === 'enemy' ? FALL[v.u.kind] : null;          // (plan 30) its own fall
      if (OF) { const fs = t - Math.max(v.fallT, v.fallShownT), L = this.lifePose(OF, v, fs, A.poses.kneel ? 'kneel' : A.poses.down ? 'down' : A.rest); p = L.p; dx += L.dx; dy += L.dy; v.fallAlpha = L.alpha;
        if (A.poses._sm && v.fallFrom && fs < 0.16) p = poseMix(v.fallFrom, p, smooth(fs / 0.16)); }          // (a smoothed monster eases into its own fall from the pose it was drawn in)
      else if (typeof PFALL62 !== 'undefined' && PFALL62.on && v.u.side === 'hero') p = PFALL62.fall(A).at(t - Math.max(v.fallT, v.fallShownT), v.fallFrom);          // (plan 62, step 10: js/anim62-react.js) they buckle, hit the floor and settle
      else {
      const k = smooth((t - Math.max(v.fallT, v.fallShownT)) / 0.4), D = A.poses[A.poses.kneel ? 'kneel' : 'down'] || A.poses[A.rest], R0 = Object.assign({}, A.poses[A.rest], v.fallFrom || {});
      p = {}; for (const c in R0) p[c] = R0[c] + (D[c] - R0[c]) * k;
      }
    } else if (v.react && t >= v.react.t0) {
      ({ p, dx, dy, dz } = this.reactAt(v, t));
      // the counter cut smears in the counter's blue
      const q = Math.floor((t - v.react.t0) * 30) / 30;
      // the counter's cut smears in his embers, from the coil
      if ((v.react.kind === 'riposte' || v.react.kind === 'pc') && A.edge && q > 0.31 && q < 0.345 + SMEAR_CLEAR)
        smear = { from: A.poses.hfCoil, tail: easeOut(clamp((q - 0.345) / SMEAR_CLEAR, 0, 1)), seed: 13, tones: ['#ffffff', '#ffe08a', '#ff8a2e', '#5a1410'] };
      else if (v.react.kind === 'counter' && A.edge && q > 0.02 && q < 0.06 + SMEAR_CLEAR)
        smear = { from: A.poses.guard, tail: easeOut(clamp((q - 0.06) / SMEAR_CLEAR, 0, 1)), seed: 11, tones: ['#ffffff', '#bfe6ff', '#4f9cff', '#1c2c6e'] };
    } else if (F.over === 'won' && v.u.side === 'hero' && !v.u.down && typeof VICTORY !== 'undefined' && VICTORY[v.u.kind]) {
      // (v0.27.0) the fight is won: each one standing does their victory, a beat apart, and holds the pose
      // (v0.41.0: set once; it used to be pushed 0.3 s ahead every frame, so the victories never began in a fight)
      if (this.wonT === undefined || t < this.wonT - 0.35 - (F.fuWon || 0)) this.wonT = t + 0.3 + (F.fuWon || 0);          // (a follow-up that wins it lands first)
      const again = typeof LevelShow !== 'undefined' ? LevelShow.againOf(v.u) : null;          // (v0.41.0) a great level: their victory again
      p = vicPose(v.u.kind, again !== null ? again : t - this.wonT - 0.25 * F.units.filter(u => u.side === 'hero').indexOf(v.u));
    } else {
      // standing by: the stance it is in (blended when it changes), then its own idle on top
      const ctx = this.idleCtx(v);
      v.brIdle = 'idle' + (ctx.braced ? 'b' : ctx.ready ? 'r' : '') + (ctx.aimed ? 'a' : '');          // (v0.57.1) its idle's mood: a change eases (below)
      p = this.stanceAt(v, ctx.stance, t);
      if (!(typeof v.brNow === 'string' && v.brNow.startsWith('idle'))) v.idleT0 = t;          // (v0.57.3) when it began standing by: a foe's flourish as it strikes its pose (the rival)
      ctx.since = v.idleT0;
      // (smoothing pass) a monster's idle fades back in over half a second after a move or a hurt, instead of
      // jumping in whole on the first frame
      // stanceAt kept this exact pose before idle moves it. Reuse that
      // snapshot for the transition instead of copying every joint twice.
      const p0 = A.poses._sm ? v.stanceNow : null;
      if (A.idle) A.idle(p, t, v.u.id, ctx);
      if (p0) {
        // (v0.57.1) a change of its idle's mood (aimed at, its turn) eases too, from the pose it was drawn in
        if (v.smBranch !== v.brIdle) { v.smIdleT0 = t; v.smMood = v.smBranch && v.smBranch.startsWith('idle') ? v.smDrawn : null; }
        v.smIdleAt = t;
        const k = smooth((t - v.smIdleT0) / (v.smMood ? 0.25 : 0.5));
        if (k < 1) p = poseMix(v.smMood || p0, p, k);
      }
      else if ('crouch' in p) p.crouch += Math.floor(t * 10 + v.u.id * 3) % 24 < 12 ? 0 : 1;      // breathing
      // broken: slumped forward, head hanging, swaying on its feet (a flier sags in the air), eased in;
      // getting up again eases it back out
      const dz = v.dazeT != null && t >= v.dazeT ? smooth(Math.min(1, (t - v.dazeT) / 0.3)) : v.rise ? 1 - smooth(Math.min(1, (t - v.rise.t0) / 0.35)) : 0;
      if (dz > 0) {
        const sw = Math.sin(t * 2.4 + v.u.id), q = Math.floor(t * 30) / 30;
        if ('tilt' in p) p.tilt += (3 + 1.2 * Math.sin(q * 2.4)) * dz;
        if ('head' in p) p.head += (7 + 2 * Math.sin(q * 3.1)) * dz;
        if ('wing' in p) p.wing += 8 * dz;
        if ('crouch' in p && !A.floats) p.crouch += Math.round(3 * dz);
        dx += Math.round(sw * 2 * dz); if (A.floats) dy += Math.round(6 * dz);
      } else if (v.rise) v.rise = null;
    }
    // (v0.57.1) every other fighter too: when what it is doing changes (into a move or a reaction, back to standing, falling,
    // its victory), the new pose eases in from the one it was last drawn in, instead of being swapped in whole on one frame
    // (an idle's look round, or a hurt, used to snap away). Short, so a block still shows at once: 0.06 s into a reaction,
    // 0.14 s into a move, 0.2 s back to standing. The monsters smoothed above have their own.
    if (!A.poses._sm) {
      const br = a || (bip ? 'intro' : v.fallT !== null && t >= v.fallT ? 'fall' : v.react && t >= v.react.t0 ? v.react : F.over === 'won' && v.u.side === 'hero' ? 'won' : v.brIdle || 'idle');
      if (br !== v.brNow) { v.brNow = br; v.brT0 = t; v.brFrom = br === 'intro' ? null : v.brDrawn || null; v.brDur = a ? 0.14 : br === v.react ? 0.06 : typeof br === 'string' && br.startsWith('idle') || br === 'won' ? 0.2 : 0.15; }
      const k = v.brFrom && t >= v.brT0 ? smooth(clamp((t - v.brT0) / v.brDur, 0, 1)) : 1;
      if (k < 1) p = poseMix(v.brFrom, p, k);
      v.brDrawn = { ...p };
    }
    if (A.poses._sm) { v.smBranch = v.smIdleAt === t ? v.brIdle : 'other'; v.smDrawn = { ...p }; }
    if ('beat' in p) p.beat = Math.floor(t * 24) / 24 + v.u.id * 0.37;          // wings beat on their own clock (24 drawings a second: a downstroke is only a fifth of a second long)
    if ('sway' in p) p.sway = Math.floor(t * 6) % 12;
    if ('tilt' in p) {
      if (v.fallT !== null && t >= v.fallT && !(v.u.side === 'enemy' && FALL[v.u.kind])) p.tilt =-6 * easeOut(clamp((t - Math.max(v.fallT, v.fallFromT === v.fallT ? v.fallShownT : v.fallT)) / 0.4, 0, 1));
    }
    // the striker's rebound off a heavy blow: a small push back after the hold, on a stiff spring
    const kk = v.kick, ks = kk ? Math.floor((t - kk.t0) * 30) / 30 : -1;
    if (kk && ks >= 0) { if (ks > 0.5) v.kick = null; else dx += Math.round(kk.dir * kk.amp * 16 * ks * Math.exp(1 - 16 * ks)); }
    // (2026-12-15) after his clean last blow: the cut's momentum carries him on a few pixels, quick then slowing, and he
    // eases back onto his mark by the time he settles (v.glide, from heroLands)
    const gl = v.glide, gs = gl ? Math.floor((t - gl.t0) * 30) / 30 : -1;
    if (gl && gs >= 0) { if (gs > gl.len) v.glide = null; else { const q = gs / gl.len; dx += Math.round(gl.dir * gl.amp * Math.sin(Math.PI * Math.pow(q, 0.45))); } }
    const rc = this.recoilOf(v, t), sg = this.staggerOf(v, t);
    if (sg) {
      dx += sg.dx; dy += sg.dy;
      if ('tilt' in p && !(v.fallT !== null && t >= v.fallT)) p.tilt += sg.tilt;
      if ('head' in p) p.head += sg.head;
      if ('wing' in p) p.wing += sg.head * 2;
      if ('crouch' in p && !v.art.floats) p.crouch += sg.sink;
    }
    if (rc) {
      dx += rc.dx; dy += rc.dy;
      // (plan 62 step 11) added to the tilt the body already has (a dazed sway), not put in its place: it jumped to 0 on
      // contact and back when the recoil ended
      if ('tilt' in p && !(v.fallT !== null && t >= v.fallT)) p.tilt = (typeof ANIM62 !== 'undefined' && ANIM62 ? p.tilt : 0) + rc.tilt;
      if ('head' in p) p.head += rc.head;
      if ('wing' in p) p.wing += rc.head * 2;
      if ('crouch' in p && !v.art.floats) p.crouch += rc.sink;
    }
    // the flinch: thrown into its own hurt pose on contact, as far as the blow was good
    const fk = this.flinchOf(v, t);
    if (fk > 0) { const H = A.hurt(v.hit, p); for (const c in H) if (c in p) p[c] += (H[c] - p[c]) * Math.min(1, fk); }
    // (plan 17, Riptide) a fighter's own move lifting it off its spot (the mage riding her wave): art.liftOf(p, v, t, a) -> { x, y }
    if (a && A.liftOf) { const L = A.liftOf(p, v, t, a); if (L) { dx += L.x; dy += L.y; } }
    // (plan 16, Thing on the Roof) carried off its spot by someone else's move (snatched up to the roof): the
    // attacker's art.carryOf(v, t, act) -> { x, y }
    const ca = F.act;
    if (ca && ca.actor !== v.u && (ca.target === v.u || (ca.move.carryAll && v.u.side === 'hero'))) { const CA = this.artOf(ca.actor); if (CA && CA.carryOf) { const L = CA.carryOf(v, t, ca); if (L) { dx += L.x; dy += L.y; } } }
    // (plan 18, hunter) carried off by the hunter: off the top of the stage until she brings them back
    else if ((v.u.off && (v.u.side === 'hero' || v.u.toadIn)) || v.toadBack > t) dy -= 900;          // (plan 46: or in the Coal Toad's mouth)
    return { p, dx, dy, dz, smear };
  },

  // What a standing fighter is doing: braced, poised on its turn, aimed at by the player's cursor.
  idleCtx(v) {
    const F = this.F, A = v.art, u = v.u, myTurn = F.phase === 'menu' && F.turn === u;
    const aimed = typeof Menu !== 'undefined' && Menu.mode === 'target' && Menu.targetId() === u.id;
    // (v0.57.2) a foe with a victory pose of its own (art.wonPose, the rival's blade thrown up) strikes it when the party falls
    if (F.over === 'lost' && u.side === 'enemy' && !u.down && A.wonPose && A.poses[A.wonPose]) return { stance: A.wonPose, braced: false, ready: false, aimed: false };
    const stance = u.stance && A.poses[u.stance] ? u.stance : u.brace && A.poses.bracing ? 'bracing' : myTurn && A.poses.ready ? 'ready' : A.rest;   // (u.stance: a pose held between turns, engine.js)
    return { stance, braced: u.brace, ready: myTurn, aimed };
  },
  // The stance, eased over a quarter of a second from wherever it was when it changed.
  stanceAt(v, name, t) {
    const P = v.art.poses;
    if (v.stance !== name) { v.stanceFrom = v.stanceNow || P[name]; v.stance = name; v.stanceT0 = t; }
    const k = smooth((t - v.stanceT0) / 0.25), p = k >= 1 ? { ...P[name] } : poseMix(v.stanceFrom, P[name], k);
    v.stanceNow = { ...p };
    return p;
  },

  // A fighter's cloth and hair (see clothStep): stepped at 60 a second in stage space from wherever the
  // body was to where it is now, so a dash leaves the cape streaming and a stop lets it swing on. What
  // is drawn is taken 30 times a second, like every other change of pose, relative to the feet.
  clothOf(v, p, t) {
    if (!v.art.cloth) return null;
    const spec = v.art.cloth(p, t), ox = v.art.mirror || v.art.clothFlip ? -v.x : v.x, oy = v.y + v.lift;          // (clothFlip: art drawn facing +x and shown flipped, the Master)          // (plan 18, rival: art drawn mirrored has its cloth stepped in a mirrored stage)
    let C = v.cl;
    if (!C || t < C.t - 1e-6 || t - C.t > 0.5) C = v.cl = { t, ch: {}, at: {}, f: -1, snap: null };
    const steps = Math.min(30, Math.floor((t - C.t) * 60 + 1e-6));
    for (const k in spec) {
      const s = spec[k], W = { x: ox + s.at.x, y: oy + s.at.y };
      if (!C.ch[k]) { C.ch[k] = clothRest({ [k]: s })[k].map(q => ({ x: q.x + ox, y: q.y + oy, px: q.x + ox, py: q.y + oy })); C.at[k] = W; }
      const W0 = C.at[k];
      for (let i = 1; i <= steps; i++) {
        const a = i / steps;
        clothStep(C.ch[k], { x: lerp(W0.x, W.x, a), y: lerp(W0.y, W.y, a) }, s, 1 / 60, C.t + i / 60, v.y - 1, lerp(W0.x, W.x, a) + 1);
      }
      C.at[k] = W;
    }
    C.t += steps / 60;
    const f = Math.floor(t * 30);
    let fresh = f !== C.f || !C.snap; if (!fresh) for (const k in spec) if (!C.snap[k]) { fresh = true; break; }          // (2026-12-23: a piece that came in between two snapshots, the Outrider's horse coming loose, was not in it: the picture stopped)
    if (fresh) {
      C.f = f; C.snap = { key: '' };
      for (const k in C.ch) {
        C.snap[k] = C.ch[k].map(q => ({ x: Math.round((q.x - ox) * 2) / 2, y: Math.round((q.y - oy) * 2) / 2 }));
        C.snap.key += C.snap[k].map(q => q.x * 2 + ',' + q.y * 2).join();
      }
    }
    return C.snap;
  },

  // Recoil (v0.5.1, the user: "a bit more recoil, but natural"). A hit holds still through the freeze on
  // contact, then throws the body back fast and lets it come back slower, the way a struck weight moves:
  //   - the push is a struck spring's answer (it peaks a moment after the freeze, then eases home);
  //   - the body rocks back about its feet and settles past upright once;
  //   - the head (or the wings) is flung with it, and the knees give a little;
  //   - heavier monsters (art.mass) move less and come back slower; fliers are knocked up as well as back.
  // The loose parts trail all of it through the follow-through spring, because the body really moves.
  // The flinch (v0.8.6, the user: "more reaction from the enemy when they get hit, some sort of recoil
  // animation"). The push above moves the body; this is the pose. On contact the monster snaps into its
  // own hurt pose (art.hurt: the golem knocked back on its heels with its arms left behind, the Tusker's
  // head whipped up and its front hooves off the floor, the Duskwing thrown belly-up with its wings
  // flung), holds it through the freeze, and eases out of it, slower the heavier it is. 0 .. about 1.
  flinchOf(v, t) {
    const h = v.hit;
    if (!h || !h.fl || v.u.side !== 'enemy' || !v.art.hurt || (v.fallT !== null && t >= v.fallT)) return 0;
    const s = Math.floor((t - h.t0) * 30 + 1e-6) / 30, hold = (h.hold || 0) + 0.07, D = 0.26 * Math.sqrt(v.art.mass || 1) + 0.12;
    if (s < 0 || s > hold + D) return 0;
    // (v0.63.0) thrown into it over three frames, not one: a third of the way at contact, all of it by the third
    // frame (the user: "much smoother animations"); the hold and the slow way out as before
    const into = Math.min(1, (s + 1 / 30) / 0.1);
    return h.fl * into * (s < hold ? 1 : 1 - smooth((s - hold) / D));
  },
  recoilOf(v, t) {
    const h = v.hit;
    if (!h || v.u.side !== 'enemy') return null;
    const s = Math.floor((t - h.t0 - (h.hold || 0)) * 30) / 30;          // (30 times a second, like every other change of pose)
    if (s < 0 || s > 1.2) return s < 0 && t >= h.t0 ? { dx: 0, dy: 0, tilt: 0, head: 0, sink: 0 } : null;
    // (v0.6.3: a slower spring, so a heavy blow throws the body back and it takes its time to return; a
    // rising cut lifts it off its feet a little, a falling one drives it down)
    const m = v.art.mass || 1, w = 11 / Math.sqrt(m), push = w * s * Math.exp(1 - w * s), A = h.amp * 2.5 / m;          // (v0.8.6: thrown back a third further)
    const rock = Math.exp(-4 * s) * Math.sin(12 * s / Math.sqrt(m));
    return {
      dx: Math.round(h.dir * A * push),
      dy: v.art.floats ? -Math.round(A * 0.6 * push) : h.up ? -Math.round(A * 0.3 * push) : 0,
      tilt: -h.amp * 1.7 / m * rock,
      head: -h.amp * 2.4 / Math.sqrt(m) * rock * (h.down ? -0.6 : 1),
      sink: Math.round(h.amp * (h.down ? 0.55 : 0.3) * push),
    };
  },

  // Follow-through (v0.5.0, "enemies still stiff"): a point that chases the body on a spring, so the loose
  // parts of a monster (tail, bristles, mane, moss, tail feathers) trail behind a move, swing past where
  // it stops, and settle. Returned as how far the body is ahead of that point, toward the way it faces,
  // in art pixels (whole half-pixels, so a frame is only redrawn when it shows). Display only: stepped at
  // 60 a second, like the cloth.
  dragOf(v, t) {
    let D = v.dg;
    if (!D || t < D.t - 1e-6 || t - D.t > 0.5) D = v.dg = { t, x: v.x, vx: 0 };
    const n = Math.min(30, Math.floor((t - D.t) * 60 + 1e-6));
    for (let i = 0; i < n; i++) { D.vx += ((v.x - D.x) * 110 - D.vx * 13) / 60; D.x += D.vx / 60; }
    D.t += n / 60;
    return Math.round(clamp((v.x - D.x) * this.dirOf(v.u), -16, 16) * 2) / 2;
  },

  // The stride follows the distance covered, so a planted foot stays where it was put. A fighter with a
  // stride of its own (art.stride: stage pixels to a step) takes a whole, even number of steps to the
  // place it strikes from, so it arrives on the foot its poses expect; carried back (a recoil, the walk
  // home) it steps backward.
  gaitOf(v, a, strike) {
    const A = v.art, d = (v.x - v.u.x) * this.dirOf(v.u);
    if (!A.stride) return Math.round(Math.abs(d) / 15 * 8) / 8;
    const D = a ? Math.abs(strike.x - v.u.x) : 0, n = Math.max(2, 2 * Math.round(D / (2 * A.stride))), L = D > A.stride ? D / n : A.stride;
    return Math.round(d / L * 32) / 32;
  },
  // A flier's wingbeats by the distance it has flown (art.wingStride: stage pixels to a beat), so it rows
  // itself across the stage and back instead of drifting on a clock. Climbing takes beats; falling none.
  flownOf(v, p, t) {
    let f = v.fl;
    if (!f || t < f.t - 1e-6 || t - f.t > 0.5) f = v.fl = { t, x: v.x, h: p.hov || 0, d: 0 };
    f.d += Math.abs(v.x - f.x) + Math.max(0, (p.hov || 0) - f.h) * 1.2;
    f.x = v.x; f.h = p.hov || 0; f.t = t;
    return Math.round(f.d / (v.art.wingStride || 60) * 24) / 24;
  },

  // Afterimages behind a fighter crossing the stage fast: the poses it had a moment ago, where it was,
  // washed crimson and fading in steps. Only for fighters whose art asks for them.
  ghostsOf(v, t) {
    // (v0.69.0) a pair move's partner on a path of the scene's leaves them too, from their own pose track
    const pa = this.F.act && this.F.act.partner === v.u && this.F.act.pairK && this.posHook && this.posHook(v, t) ? this.F.act : null;
    const a = this.actOf(v, t) || pa;
    if (!a || !v.art.ghosts) return [];
    if (a.hopBack) this.hopPoses(v.art.poses);
    const K = pa ? pa.pairK : actionKeys(a), strike = pa ? v.u : this.strikeAt(a), out = [];
    const pn = poseAt(K, v.art.poses, v.art.rest, this.dispTime(a, t)), o0 = this.posHook && this.posHook(v, t), nowX = o0 ? o0.x + this.hipsAlong(v, pn, o0) : Math.round(lerp(v.u.x, strike.x, pn.adv || 0) + this.pastOf(a, pn) + this.hipsOf(v, pn));
    for (let k = 1; k <= 3; k++) {
      const tg = t - k * GHOST_GAP;
      if (tg < a.t0) break;
      const p = Object.assign({}, poseAt(K, v.art.poses, v.art.rest, this.dispTime(a, tg))), adv = p.adv || 0;
      let x = Math.round(lerp(v.u.x, strike.x, adv) + this.pastOf(a, p) + this.hipsOf(v, p)), y = Math.round(lerp(v.u.y, strike.y, adv));
      if (this.posHook) { const o = this.posHook(v, tg); if (o) { x = o.x + this.hipsAlong(v, p, o); y = o.y - o.up; if (o.flip != null) p.fl = o.flip ? 1 : 0; } }
      if (Math.abs(x - nowX) < 5) continue;
      p.flip = (p.fl || 0) > 0.5;
      p.sway = Math.floor(tg * 6) % 12;
      out.push({ k, p, x, y });
    }
    return out;
  },

  // (v0.29.0) how far past the strike point a pose puts its fighter: bk 1 is as far behind the enemy as the
  // strike point is before it (the duelist blinking through and round it)
  pastOf(a, p) { return a && p.bk ? (a.target.x - this.strikeAt(a).x) * 2 * p.bk : 0; },
  // (plan 59) hx: a pose's hips carried forward of where it stands, in pixels, the way it faces (the duelist's weight
  // rides from foot to foot over planted feet; his feet are written back by as much, so they stay where they were)
  // (plan 61) whether a move's sword trail follows the rework's motion: with it on, every move that plays it (the
  // party's ultimates and pair moves too), all but Last Ember's and Twin Embers' (their poses stay as they were) and
  // the enemies' pair moves; before, only an ordinary move did
  strokeOn(a) {
    const m = a.move;
    if (typeof ANIM59 === 'undefined' || !ANIM59) return !m.ult && !m.pair;
    return !(m.pair && m.pair.foe) && !(a.actor.kind === 'hero' && m.ult && (m.name === 'Last Ember' || m.name === 'Twin Embers'));
  },
  // (plan 61) only for an art whose hx is its hips (A.hipsHx): others use hx for a part of their own (Nobody's hips in his own
  // rig, the crawler's neck, the hush owl's head, Six-Shot's hat), and were being moved by it as a whole
  hipsOf(v, p) { return p.hx && v.art.hipsHx ? p.hx * this.dirOf(v.u) * ((p.fl || 0) > 0.5 ? -1 : 1) : 0; },
  // (plan 60) the same on a pair scene's own path, which may turn them round itself
  hipsAlong(v, p, o) { return p.hx && v.art.hipsHx ? Math.round(p.hx * this.dirOf(v.u) * ((o.flip != null ? o.flip : (p.fl || 0) > 0.5) ? -1 : 1)) : 0; },

  draw(g, t) {
    const F = this.F, order = this.vis.slice().sort((a, b) => a.y - b.y);
    for (const v of this.vis) {
      const { p, dx, dy, dz, smear } = this.poseOf(v, t), a = this.actOf(v, t);
      const strike = a ? this.strikeAt(a) : v.u, adv = p.adv || 0;
      v.x = Math.round(lerp(v.u.x, strike.x, adv) + this.pastOf(a, p) + this.hipsOf(v, p)) + dx; v.flip = (p.fl || 0) > 0.5; v.y = Math.round(lerp(v.u.y, strike.y, adv)); v.lift = dy;
      if (p.jy) v.lift -= Math.round(p.jy);          // (plan 17, Hawk Dive) jy: the whole body off the floor, a real jump
      if (p.dz) v.y -= Math.round(p.dz);
      if (dz) v.y -= dz;          // (v0.56.0) the dodge's sidestep, up or down the field          // (plan 17, Phoenix Spiral) dz: set back up the screen (behind the enemy he circles), or below 0 in front of it
      if (v.run) { if (t < v.run.t0 + v.run.dur) { const o = this.runOff(v, t), R = v.run; v.x += Math.round(o); if (R.fy != null) v.y += Math.round(R.fy * o / R.from + R.lane * Math.sin(Math.PI * o / R.from)); } else if (!v.runner) v.run = null; }          // (v0.38.0)
      if (this.posHook) { const o = this.posHook(v, t); if (o) { v.x = o.x + this.hipsAlong(v, p, o); v.y = o.y; v.lift = (v.lift || 0) - o.up; if (o.flip != null) v.flip = o.flip; } }          // (v0.69.0) a pair scene's own paths (js/pairscene.js)
      if (typeof NoSnap !== 'undefined') NoSnap.step(this, v, t, p);          // (plan 79) nobody in the party jumps from one place to another (js/nosnap.js)
      if ('gait' in p) {
        p.gait = this.gaitOf(v, a, strike);          // the stride follows the distance covered
        // (v0.21.0) a fighter that runs on its own strides: dust and a thud as each foot comes down
        if (v.art.stride) {
          const n = Math.round(p.gait + 0.3);
          if (v.gN !== undefined && n !== v.gN && Math.abs(n - v.gN) === 1 && (p.run || 0) > 0.3 && t - (v.gT || -9) > 0.05) {
            const dir = this.dirOf(v.u); v.gT = t;
            Sfx.play(v.art.stepSfx || 'step', 0); Fx.dust({ x: v.x + dir * 8, y: v.y, dir: -dir, n: 4, t0: t });
            if (v.art.stepShake) this.shake = { t0: t, amp: v.art.stepShake };
          }
          v.gN = n;
        }
      }
      if ('fly' in p) p.fly = this.flownOf(v, p, t);                // and a flier's wingbeats the distance flown
      // an enemy that has fallen lies a moment, then fades away
      v.alpha = v.u.side === 'enemy' && v.fallT !== null ? 1 - clamp((t - (FALL[v.u.kind] && v.fallFromT === v.fallT ? Math.max(v.fallT, v.fallShownT) : v.fallT) - this.fallLen(v)) / 0.5, 0, 1) : 1;          // (plan 30: its own fall, from when it is shown)
      if (v.u.side === 'enemy') { if (v.fallT !== null && t >= v.fallT && FALL[v.u.kind] && v.fallAlpha != null) v.alpha *= v.fallAlpha; else if (v.fallT === null) v.alpha *= this.arriveAlpha(v, t); }          // (plan 30)
      if (this.fadeOf) v.alpha *= this.fadeOf(v, t);          // (js/plus/party-kit.js: the ones not in the shot, while two of them are up in the air)
      v.p = p;
      this.tagOf(v, t);
      if ('yaw' in p) p.drag = this.dragOf(v, t);
      if (v.art.state) v.art.state(v, p, t, a);          // (v0.25.0) what of the unit's own state shows on its body (the shell beast's plates)
      // a hit target shudders by a pixel for as long as the freeze lasts
      const w = this.warp;
      if (v.hit && w && (w.act.target === v.u || w.act.actor === v.u) && t >= v.hit.t0 && t < v.hit.t0 + 0.09) v.x += Math.floor(t * 30) % 2 ? 1 : -1;
      const took = v.hurtT != null && Math.abs(v.hurtT - v.flashT) < 0.02, flash = !took && t - v.flashT < 0.05 && t >= v.flashT ? (v.u.side === 'enemy' ? 0.2 : 0.4) : 0;
      const gflash = !flash && v.guardT != null && t >= v.guardT && t - v.guardT < 0.08 ? (t - v.guardT < 0.04 ? 0.5 : 0.25) : 0;          // (v0.85.1) a clean block's gold flash
      const hurt = !flash && !gflash && v.hurtT != null && t >= v.hurtT && t - v.hurtT < 0.24 ? Math.ceil((1 - (t - v.hurtT) / 0.24) * 4) / 4 * 0.48 : 0;          // (2026-12-13) a blow that got through: the body goes red, and fades back in four steps
      const cloth = this.clothOf(v, p, t);
      // a fighter with a rig of its own (the hero built the Gravecaller way) steps it every frame
      const live = v.art.live ? v.art.live(v, p, t, !!a, a) : null;
      const sk = smear ? `|${Math.round(smear.tail * 20)},${smear.seed},` + Object.values(smear.from).map(n => Math.round(n * 4)).join() : '';
      // (v0.52.0) kindled: lit in their colour, pulsing at 10 steps a second
      const kin = !flash && v.u.kindled && !v.u.down && KINDLE[v.u.kind] ? 0.1 + 0.08 * (0.5 + 0.5 * Math.sin(Math.floor(t * 10) / 10 * 7)) : 0;
      const look = '|' + Looks.key(v.u.kind) + '|' + flash + (gflash ? '|g' + gflash : '') + (hurt ? '|h' + hurt.toFixed(2) : '') + (kin ? '|k' + kin.toFixed(2) : '') + sk + (duelBare(v.u, t) ? '|bare' : '') + (duelMaskHand(v.u, t) ? '|mh' : '') + (this.bladeOff && this.bladeOff(v.u, t) ? '|nb' : '');
      const key = (live ? live.key : Object.values(p).map(n => Math.round(n * 4)).join()) + look + (cloth ? '|' + cloth.key : '');
      const hs = this.heldSword ? this.heldSword(v.u, t, p) : null;          // (v0.70.7) someone else's sword in the far hand (a pair move)
      const key2 = key + (hs ? '|hs' + Math.round(hs.ang == null ? 999 : hs.ang) : '');
      if (key2 !== v.key && !(typeof Still !== 'undefined' && Still.waits(this, v, p, t, look, !!(a || smear || flash || gflash || hurt || hs)))) { const pw0 = performance.now(); v.key = key2; v.art.draw(p, v.st, { heroSword: hs, tint: flash ? { color: '#ffffff', a: flash } : gflash ? { color: '#ffe8a8', a: gflash } : hurt ? { color: '#e02a3c', a: hurt, in: true } : kin ? { color: KINDLE[v.u.kind].tones[1], a: kin } : null, smear, cloth, live, bare: duelBare(v.u, t), maskHand: duelMaskHand(v.u, t), noBlade: !!(this.bladeOff && this.bladeOff(v.u, t)) }); if (typeof Still !== 'undefined') Still.drew(this, v, p, t, look, performance.now() - pw0); }          // (u.bare: the duelist with his mask off, for the stance to come)
      v.lit = Light.at(v.x);
      // afterimages, each kept like a sprite until its pose changes
      v.ghosts = this.ghostsOf(v, t);
      v.gst = v.gst || [];
      for (const gh of v.ghosts) {
        const s = v.gst[gh.k] = v.gst[gh.k] || {}, gk = Object.values(gh.p).map(n => Math.round(n * 4)).join();
        if (s.key !== gk) { s.key = gk; v.art.draw(gh.p, s, { tint: { color: v.art.ghostTint || '#9c1a2e', a: 0.62 } }); }
        gh.st = s; gh.flip = gh.p.flip;
      }
    }
    if (this.vis.some(v => v.p && v.p.dz)) order.sort((a, b) => a.y - b.y);          // (plan 17, Phoenix Spiral) someone set back or forward (dz) this frame: drawn in the order they stand now
    if (this.vis.some(v => v.ord && v.ord.t === t)) { const row = v => (v.ord && v.ord.t === t ? v.ord.y : v.y); order.sort((a, b) => row(a) - row(b)); }          // (plan 46, the Doorman) ord: drawn as if it stood on this row, this frame only, so it goes past behind whoever it hits
    for (const v of order) for (const gh of v.ghosts.slice().reverse()) sprDraw(g, gh.st, gh.x, gh.y, { alpha: GHOST_ALPHA[gh.k], flip: gh.flip, roll: gh.p.turn ? gh.p.turn * D2R : 0, piv: 24 + Math.round(gh.p.air || 0) });          // (v0.57.4: a flip's afterimages turned with it)
    for (const v of order) {
      if (v.alpha <= 0) continue;
      if (v.art.floats) floatShadow(g, v.x, v.y, flightHeight(v.p), v.alpha);
      else sprShadow(g, v.st, v.x, v.y, v.lit.sx, v.lit.sy, v.lit.sh * (1 + v.lift / 30) * v.alpha * (v.shK == null ? 1 : v.shK) * (F.nobSky && F.nobSky.off ? 0 : 1));          // (shK: how much floor there is under it, plan 49; nobSky.off: the road is somewhere else, plan 51)
    }
    // (plan 46, the Sawyers) things that stand among the fighters, drawn in their order: { F, t0, t1, y(t), draw(q, t) }, y the floor they stand on
    const props = this.props = (this.props || []).filter(o => o.F === F && t < o.t1), put = y => { for (const o of props) if (o.seen !== t && t >= o.t0 && o.y(t) < y) { o.seen = t; Lens.chunky(q => o.draw(q, t)); } };
    if (props.length) for (const o of props) o.seen = null;
    for (const v of order) if (v.alpha > 0) { if (props.length) put(v.y); if (v.art.drawBack) Lens.chunky(q => v.art.drawBack(q, v, t));          // (plan 21, Sable) what is drawn just behind a fighter: his void orbs and aura
      if (Fx.list.some(e => e.hitBehind === v.u)) Lens.chunky(q => Fx.drawBehind(q, v.u, t));          // (2026-12-13) the bursts that land on them, behind them
      // (plan 31) v.clipY, set by an entrance or fall each frame: nothing of it is drawn below that line (under water)
      const cy = v.clipY; v.clipY = null;
      if (cy != null) { g.save(); g.beginPath(); g.rect(-4000, -4000, 8000, cy + 4000); g.clip(); }
      sprDraw(g, v.st, v.x, v.y + v.lift, { breath: typeof Breath !== 'undefined' ? Breath.of(this, v, t) : 0, cut: v.brh ? v.brh.cut : 0, flip: v.flip, alpha: v.alpha, shade: v.lit.shade, rimL: v.lit.rimL, rimR: v.lit.rimR, roll: v.p && v.p.roll ? v.p.roll * D2R : 0, piv: v.p && v.p.piv });          // (plan 17: roll, a whole-body turn)
      if (cy != null) g.restore();
      if (v.art.drawOver) Lens.chunky(q => v.art.drawOver(q, v, t));          // (plan 51) what goes round a fighter, while it is on this side of him
    }
    if (props.length) put(1e9);
  },

  glows(t) {
    // (v0.29.0) in his slow motion the lights of a contact stack up and the freeze holds them: dimmed, or they wash the screen white
    const dim = this.slowmo && this.slowmo.P === DUEL_SLOW ? 1 - 0.8 * this.slowK(t) : 1;
    const out = this.lights.filter(l => t >= l.t0).map(l => {
      const k = (t - l.t0) / l.life, at = l.follow ? (l.dx != null ? { x: l.follow.x + l.dx, y: l.follow.y + Math.min(0, l.follow.lift || 0) - 28 } : this.bladeAt(l.follow)) : l;          // (dx: on their body, to one side: a rim from behind)
      return { x: at.x, y: at.y, r: l.r * (l.grow ? 0.4 + k * 0.6 : 1), col: l.col, a: l.a * (l.grow ? k : 1 - k) * (l.in ? smooth(clamp((t - l.t0) / l.in, 0, 1)) : 1) * dim };          // (in: seconds it takes to come up, for one that isn't a hit)
    });
    // (2026-12-23) lights on one spot add up only so far: three or four of them on one contact burnt whoever was hit away to white
    for (const l of out) { let s = 0; for (const o of out) { const d = Math.hypot(o.x - l.x, o.y - l.y), R = Math.max(o.r, l.r) * 0.6; if (d < R) s += o.a * (1 - d / R); } l.k = s > 0.5 ? (0.5 + 0.25 * Math.min(1, s - 0.5)) / s : 1; }
    for (const l of out) l.a *= l.k;
    // a braced hero glows faintly gold until his next turn
    for (const v of this.vis) if (v.u.brace && !v.u.down) out.push({ x: v.x, y: v.y - 20, r: 34, col: [255, 214, 140], a: 0.12 + 0.04 * Math.sin(t * 5) });
    lookGlows(this.vis, t, out);
    for (const v of this.vis) if (v.art && v.art.glowOf && v.p) v.art.glowOf(v, t, out);          // (plan 18, stranger) a fighter's own lights: his lantern, his lamps
    if (typeof LevelShow !== 'undefined') LevelShow.glow(out);          // (v0.41.0) the gold light of a great level          // (v0.41.0) the best weapons light the stage a little (js/weapons.js)
    return out;
  },
  // the middle of a fighter's blade (or what it strikes with), on the stage
  bladeAt(v) {
    if (v.art.crystal && v.p) { const c = v.art.crystal(v.p); return { x: v.x + c.x, y: v.y + v.lift + c.y }; }          // (her staff's crystal)
    if (!v.art.edge || !v.p) return { x: v.x, y: v.y - 30 };
    const [a, b] = v.art.edge(v.p);
    return { x: v.x + (a.x + b.x) * 0.5 * (v.flip ? -1 : 1), y: v.y + v.lift + (a.y + b.y) * 0.5 };
  },

  // effects drawn with the others, in art pixels: the embers drawn into a charging blade, and its flare
  drawFx(q, t) {
    lookFx(this.vis, q, t);          // (v0.41.0) embers, motes and stars off the best weapons (js/weapons.js)
    // a broken enemy: three small stars circling over its head
    for (const v of this.vis) {
      if (v.dazeT == null || t < v.dazeT || v.u.down || !v.p) continue;
      const A = v.art, cy = v.y + v.lift - (A.hitY || 25) - 16 - (A.floats ? (v.p.hov || 0) * 0.4 : 0), ft = Math.floor(t * 20) / 20;
      for (let i = 0; i < 3; i++) {
        const ang = ft * 3.4 + i * TAU / 3, sx = Math.round(v.x + Math.cos(ang) * 11), sy = Math.round(cy + Math.sin(ang) * 3), front = Math.sin(ang) > 0;
        q.fillStyle = front ? '#fff6c8' : '#c88a3a'; q.fillRect(sx, sy, 1, 1);
        q.fillStyle = front ? '#ffd27a' : '#8a5a2a'; q.fillRect(sx - 1, sy, 1, 1); q.fillRect(sx + 1, sy, 1, 1); q.fillRect(sx, sy - 1, 1, 1); q.fillRect(sx, sy + 1, 1, 1);
      }
    }
    const a = this.F.act;
    if (a && a.actor.side === 'hero' && !a.done) {
      const b = a.blows[a.bi];
      if (b && b.def.pairHold) {          // (v0.70.0) a pair move's hold is the partner's draw: its own effects (js/pairarcher.js)
      } else
      if (b && b.input === 'hold' && t > b.L + b.def.wind && t < b.L && !this.of(a.actor).art.edge) {
        // (v0.26.0) no blade (the archer's draw): her light gathers on the arrowhead instead, in her colour
        const v = this.of(a.actor), c = this.bladeAt(v), k = clamp((t - b.L - b.def.wind) / -b.def.wind, 0, 1), held = b.holdT !== null && t >= b.holdT, T = (typeof PartyFx !== 'undefined' && PartyFx.tones(a.actor)) || ['#000', '#444', '#888', '#ccc', '#fff'];
        for (let i = 0; i < 14; i++) {
          const ph = ((t * (1.4 + k * 1.6) + hash2(i, 3, 5)) % 1), r = (1 - ph) * (14 + hash2(i, 4, 5) * 10), a0 = hash2(i, 6, 5) * TAU + ph * 2.5;
          q.fillStyle = ph > 0.75 ? T[4] : held ? T[3] : T[2];
          q.fillRect(Math.round(c.x + Math.cos(a0) * r), Math.round(c.y + Math.sin(a0) * r * 0.7), 1, 1);
        }
      } else
      if (b && (b.input === 'hold' || b.def.charge) && t > b.L + b.def.wind && t < b.L) {          // (charge: Heartfire, a press now, keeps its charging blade)
        const v = this.of(a.actor), [e0, e1] = v.art.edge(v.p), k = clamp((t - b.L - b.def.wind) / -b.def.wind, 0, 1), held = b.def.charge ? k > 0.35 : b.holdT !== null && t >= b.holdT;
        // embers spiral in from around him onto the blade, faster and brighter as the peak nears
        for (let i = 0; i < 26; i++) {
          const ph = ((t * (1.4 + k * 1.6) + hash2(i, 3, 5)) % 1), r = (1 - ph) * (26 + hash2(i, 4, 5) * 14), a0 = hash2(i, 6, 5) * TAU + ph * 2.5;
          const s = hash2(i, 7, 5), px = v.x + lerp(e0.x, e1.x, s), py = v.y + lerp(e0.y, e1.y, s), big = k > 0.6 && ph < 0.6 && i % 3 === 0;
          q.fillStyle = ph > 0.75 ? '#fff0c8' : held ? '#ff9a4a' : '#c8583a';
          q.fillRect(Math.round(px + Math.cos(a0) * r), Math.round(py + Math.sin(a0) * r * 0.7), big ? 2 : 1, big ? 2 : 1);
        }
        // the blade's core heats along its length
        const n = Math.round(k * 10);
        for (let i = 0; i < n; i++) {
          const s = 0.15 + i / 10 * 0.8;
          q.fillStyle = i > n - 3 ? '#fff6dc' : '#ffb060';
          q.fillRect(Math.round(v.x + lerp(e0.x, e1.x, s)), Math.round(v.y + lerp(e0.y, e1.y, s)), 1, 1);
        }
      }
    }
    if (typeof HeroFx !== 'undefined') { HeroFx.drawCharge(q, t, this); HeroFx.drawHeat(q, t, this); }
    if (typeof MageFx !== 'undefined') { MageFx.drawFx(q, t, this); MageFx.drawEchoes(q, t, this); }
    this.drawHalos(q, t);          // (v0.61.0) Second Wind
    if (typeof inkDraw === 'function') inkDraw(q, t, this);          // (plan 44) the Ink Master's strokes, hanging by whoever she hit
    if (typeof Volley !== 'undefined') Volley.draw(q, t, this);          // (v0.62.0) a volley's shots
    // the flare: a bright star on the blade at the peak
    const f = this.flare;
    if (f && t >= f.t0 && t < f.t0 + 0.16) {
      const c = this.bladeAt(f.v), u = (t - f.t0) / 0.16, s = Math.round(9 * (1 - u * 0.6));
      q.fillStyle = u < 0.5 ? '#ffffff' : '#ffe2b0';
      q.fillRect(Math.round(c.x) - s, Math.round(c.y), s * 2 + 1, 1); q.fillRect(Math.round(c.x), Math.round(c.y) - s, 1, s * 2 + 1);
      q.fillRect(Math.round(c.x) - 1, Math.round(c.y) - 1, 3, 3);
    }
  },
};

// A hovering fighter's shadow: a soft dark ellipse on the floor under it, smaller the higher it flies.
// Huefin and Stormpatter use h for the same body height in sprite units
// that other fliers call hov. Both the name and shadow follow their pose.
function flightHeight(p) { return p.hov ?? p.h ?? 0; }
function floatShadow(g, x, y, hov, alpha) {
  const M = g.getTransform(), k = M.a, rx = Math.round(clamp(16 - hov * 0.1, 6, 16)), ry = Math.max(2, Math.round(rx * 0.3));
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = `rgba(10,6,20,${(0.42 * alpha * clamp(1.3 - hov / 90, 0.3, 1)).toFixed(3)})`;
  for (let j = -ry; j <= ry; j++) {
    const w = Math.round(rx * Math.sqrt(1 - (j / (ry + 0.5)) ** 2));
    g.fillRect(M.e + (x - w) * k, M.f + (y + j) * k, (w * 2 + 1) * k, k);
  }
  g.restore();
}
