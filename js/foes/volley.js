'use strict';
// VOLLEYS (v0.62.0): how a volley looks and sounds (the moves are in js/foes/volley-moves.js; the timing in engine.js).
//
// A shot is set on each beat of the rhythm: it springs off the monster up into the air, rings (its note), flashes, and
// hangs there point first at whoever it will hit, bobbing a little and glowing. About a second after the last is set,
// they go in the same order and the same rhythm: each one draws back a hair, rings the same note, and shoots across.
// The block is on the landing, and the landing rings the note again, so the answer sounds like the call.
// Whole pixels and hashed noise, never random. Loaded after the monsters' own files (index.html, tools/film.html).

// The look of each volley. shot: what is drawn. from(av, dir): where a shot leaves the monster when it is set.
// hang: where the shots hang (cx, cy from the monster's feet; r: the arc's size; up: how far it opens upward).
// pal: the shot's tones, dark to light; edge: its bright edge; glow: its light. f: the ding's root (Hz); scale: steps.
const VL_PENTA = [0, 3, 5, 7, 10, 12, 15, 17];
const VL_LOOK = {
  dwFeathers: { shot: 'feather', len: 17, from: (av, dir) => ({ x: av.x + dir * 6, y: av.y + av.lift - Math.round(((av.p && av.p.hov) || 30) * 1.25) - 22 }),
    hang: { cx: 58, cy: 76, r: 28, open: 1.1 }, pal: ['#0c0a14', '#1e1a2a', '#363046', '#5a5070'], edge: '#e8583e', glow: [255, 90, 70], f: 1175 },
  dwStorm: { shot: 'feather', len: 17, from: (av, dir) => ({ x: av.x + dir * 6, y: av.y + av.lift - Math.round(((av.p && av.p.hov) || 30) * 1.25) - 22 }),
    hang: { cx: 44, cy: 104, r: 44, open: 1.4 }, pal: ['#0c0a14', '#1e1a2a', '#363046', '#5a5070'], edge: '#e8583e', glow: [255, 90, 70], f: 1047 },
};
const VL_POP = 0.16;          // a shot's spring from the monster up to where it hangs
const VL_DRAW = 0.2;          // the next feather pulls back and lights up before release

const Volley = {
  // the frequency of beat i's ding
  freq(a, i) {
    const L = VL_LOOK[a.id], st = a.vol.notes ? a.vol.notes[i] || 0 : 0;
    return L.f * Math.pow(2, (VL_PENTA[st] || 0) / 12);
  },
  // where shot i of n hangs: on an arc over the monster, the first set nearest the party and lowest
  hangOf(V, a, i, dir) {
    const L = VL_LOOK[a.id], H = L.hang, av = V.of(a.actor), n = a.blows.length, u = n > 1 ? i / (n - 1) : 0.5;
    const ang = (u - 0.5) * H.open * 2, bob = Math.round(Math.sin(V.F.t * 3.4 + i * 1.7) * 1.2);
    return { x: Math.round(a.actor.x + dir * H.cx - dir * Math.sin(ang) * H.r), y: Math.round(a.actor.y - H.cy + (1 - Math.cos(ang)) * H.r * 0.7 - (a.id === 'dwStorm' ? 0 : 0)) + bob };
  },
  // where shot i strikes: about 20 px up whoever it is aimed at (they are all one height)
  aimOf(V, a, i, dir) {
    const b = a.blows[i], u = (b && b.tgt) || a.target, tv = V.of(u);
    return { x: tv.x - dir * 4, y: tv.y + Math.min(0, tv.lift) - 20 };
  },
  // where shot i is at t, and which way it points; null when it isn't there
  shotAt(V, a, i, t, dir) {
    const S = a.vol, ts = S.sets[i], tf = S.fires[i], b = a.blows[i];
    if (!b || t < ts) return null;
    const hang = this.hangOf(V, a, i, dir), aim = this.aimOf(V, a, i, dir), ang = Math.atan2(aim.y - hang.y, aim.x - hang.x);
    // a volley cut short (the monster fell, or the party): the shots not yet gone drop to the floor
    if (a.done && b.grade === null && t >= (a.vlDrop || (a.vlDrop = t))) {
      const k = t - a.vlDrop;
      if (k > 0.6 || t >= tf) return null;
      return { x: hang.x, y: Math.min(a.actor.y, hang.y + Math.round(160 * k * k)), ang: ang + k * 6, fall: true };
    }
    if (t < ts + VL_POP) {
      // the spring up: from the monster to its place, overshooting and settling
      const from = VL_LOOK[a.id].from(V.of(a.actor), dir), k = (t - ts) / VL_POP, e = 1 - Math.pow(1 - k, 3) * (1 - 2.2 * k * (1 - k));
      return { x: Math.round(lerp(from.x, hang.x, e)), y: Math.round(lerp(from.y, hang.y, e) - Math.sin(k * Math.PI) * 6), ang: lerp(-Math.PI / 2, ang, k), set: k };
    }
    const pull = Settings.motion === 'reduced' ? 3 : 8, draw = Math.min(VL_DRAW, tf - ts - VL_POP);
    if (t < tf - draw) return { x: hang.x, y: hang.y, ang, glowK: clamp(1 - (t - ts - VL_POP) / 0.3, 0, 1) };
    if (t < tf) { const k = (t - (tf - draw)) / draw; return { x: Math.round(hang.x - Math.cos(ang) * pull * k), y: Math.round(hang.y - Math.sin(ang) * pull * k), ang, glowK: k, draw: k }; }
    if (t < b.L) {
      // the shot: from just behind its place to the target, quickening (a straight line; the eye follows it)
      const k = (t - tf) / (b.L - tf), e = k * k * 0.4 + k * 0.6, x0 = hang.x - Math.cos(ang) * pull, y0 = hang.y - Math.sin(ang) * pull;
      return { x: Math.round(lerp(x0, aim.x, e)), y: Math.round(lerp(y0, aim.y, e)), ang, fly: k, x0, y0 };
    }
    return null;
  },

  // Each frame while a volley plays (from the view's act effects): the dings, the lights, the shots leaving and landing.
  act(V, a, t, due, dir) {
    const L = VL_LOOK[a.id];
    if (!L) return;
    const S = a.vol;
    S.sets.forEach((ts, i) => {
      if (!due('vlSet' + i, ts)) return;
      const h = this.hangOf(V, a, i, dir);
      Sfx.play('vlDing', ts - t, this.freq(a, i));
      Sfx.play('vlPop', ts - t, a.id);
      // the ding seen: a small ring round it as it arrives, and its light
      Fx.ring({ x: h.x, y: h.y, t0: ts + VL_POP * 0.8, r0: 2, r1: 11, ry: 1, life: 0.26, tones: ['#ffffff', L.edge, L.pal[2]] });
      Fx.kind('vlGlint', { x: h.x, y: h.y, t0: ts + VL_POP * 0.8, life: 0.16, col: L.edge });
      V.lights.push({ x: h.x, y: h.y, r: 22, col: L.glow, a: 0.34, t0: ts + VL_POP * 0.8, life: 0.3 });
      V.lights.push({ x: h.x, y: h.y, r: 16, col: L.glow, a: 0.2, t0: ts + VL_POP, life: Math.max(0.1, S.fires[i] - ts - VL_POP) });          // (its glow while it hangs)
    });
    S.fires.forEach((tf, i) => {
      const b = a.blows[i];
      if (!b) return;
      if (due('vlFire' + i, tf)) {
        const h = this.hangOf(V, a, i, dir);
        Sfx.play('vlShoot', tf - t, a.id);
        Fx.kind('vlGlint', { x: h.x, y: h.y, t0: tf, life: 0.12, col: '#ffffff' });
        V.lights.push({ x: h.x, y: h.y, r: 18, col: L.glow, a: 0.3, t0: tf, life: 0.16 });
      }
      if (due('vlLand' + i, b.L)) {
        // the landing rings the beat's note again, the answer to the call (the block's own sound goes with it)
        const p = this.aimOf(V, a, i, dir);
        Sfx.play('vlDing', b.L - t, this.freq(a, i) * 0.5);
        Fx.sparks({ x: p.x, y: p.y, dx: dir, dy: -0.5, n: L.shot === 'feather' ? 5 : 7, speed: 110, t0: b.L, life: 0.3, tones: [L.edge, L.pal[3], L.pal[2]] });
        if (L.shot === 'feather') Fx.feather({ x: p.x + dir * 2, y: p.y, t0: b.L + 0.02, floorY: a.target.y + 1, life: 1.6 });
      }
    });
  },

  // Over the stage, in art pixels (View.drawFx): every shot of the volley under way.
  draw(q, t, V) {
    const a = V.F.act;
    if (!a || !a.vol || !VL_LOOK[a.id]) return;
    const L = VL_LOOK[a.id], dir = V.dirOf(a.actor);
    for (let i = 0; i < a.blows.length; i++) {
      const s = this.shotAt(V, a, i, t, dir);
      if (!s) continue;
      // a trail behind it while it flies: its last places, fading
      if (s.fly !== undefined) for (let k = 1; k <= 4; k++) {
        const e = Math.max(0, s.fly - k * 0.09), x = Math.round(lerp(s.x0, this.aimOf(V, a, i, dir).x, e * e * 0.4 + e * 0.6)), y = Math.round(lerp(s.y0, this.aimOf(V, a, i, dir).y, e * e * 0.4 + e * 0.6));
        q.globalAlpha = 0.55 - k * 0.12; q.fillStyle = k < 2 ? L.edge : L.pal[2]; q.fillRect(x, y, 1, 1); q.globalAlpha = 1;
      }
      const hot = s.set !== undefined && s.set > 0.75 || (s.glowK || 0) > 0.6;
      this.drawShot(q, L, s.x, s.y, s.ang, hot);
      if (s.draw) {
        const r = Math.round(1 + 4 * s.draw);
        q.fillStyle = '#fff4cd'; q.fillRect(s.x - r, s.y, 2 * r + 1, 1); q.fillRect(s.x, s.y - r, 1, 2 * r + 1);
      }
      if (s.glowK) { q.globalAlpha = s.glowK * 0.8; q.fillStyle = '#ffffff'; q.fillRect(s.x, s.y, 1, 1); q.globalAlpha = 1; }
    }
  },
  drawShot(q, L, x, y, ang, hot) {
    const ux = Math.cos(ang), uy = Math.sin(ang), wx = -uy, wy = ux, P = L.pal, pts = [];
    const px = (c, ax, ay) => pts.push([Math.round(ax), Math.round(ay), c]);
    {
      // a long dark flight feather, its quill pointed at them: the shaft burns red down its length, the leading vane is
      // edged red, the tip white-hot
      const n = L.len;
      for (let s = n - 1; s >= 0; s--) {
        const cx = x - ux * s, cy = y - uy * s, w = s < 2 ? 0 : Math.round(2.4 * Math.sin(Math.PI * Math.min(1, (s - 1) / (n - 1)) * 0.85 + 0.15));
        for (let k = 1; k <= w; k++) { px(k === w ? P[0] : k === 1 ? P[3] : P[2], cx + wx * k, cy + wy * k); px(k === w ? L.edge : k === 1 ? P[3] : P[1], cx - wx * k, cy - wy * k); }
        px(s < 3 ? (hot || s === 0 ? '#ffffff' : '#ffb0a0') : s === n - 1 ? P[1] : L.edge, cx, cy);
      }
    }
    // a glow round it in its light's colour first, so it reads on the dark (a monster's wing, the night), then the shot
    q.globalAlpha = hot ? 0.6 : 0.38; q.fillStyle = L.edge;
    for (const [ax, ay] of pts) { q.fillRect(ax - 1, ay, 1, 1); q.fillRect(ax + 1, ay, 1, 1); q.fillRect(ax, ay - 1, 1, 1); q.fillRect(ax, ay + 1, 1, 1); }
    q.globalAlpha = 1;
    for (const [ax, ay, c] of pts) { q.fillStyle = c; q.fillRect(ax, ay, 1, 1); }
  },
};

// a four-point glint: the beat seen
FX_KINDS.vlGlint = function (q, e, u) {
  const s = Math.round(5 * (1 - u)) + 1;
  q.fillStyle = u < 0.4 ? '#ffffff' : e.col;
  q.fillRect(Math.round(e.x) - s, Math.round(e.y), s * 2 + 1, 1); q.fillRect(Math.round(e.x), Math.round(e.y) - s, 1, s * 2 + 1);
};

// ---------------------------------------------------------------- the voices
Object.assign(SOUNDS, {
  // the beat: a clear bell-like ding at the note's pitch (a set, and the landing an octave down under the block)
  vlDing(S, t, f = 1175) {
    S.ring(t, { f, dur: 0.5, gain: 0.07, parts: [1, 2.76, 5.4], vary: 0.002, air: 0.5 });
    S.tone(t, 0.12, { type: 'triangle', f0: f, gain: 0.035, attack: 0.002 });
  },
  // a shot sprung up off the monster: each its own sound
  vlPop(S, t, id) {
    S.swish(t, { dur: 0.14, f0: 1200, fp: 3600, f1: 2400, q: 2, gain: 0.08, peak: 0.6, pan: 0.2 });
  },
  // a shot let go: a short tearing whoosh
  vlShoot(S, t, id) {
    const feather = id === 'dwFeathers' || id === 'dwStorm';
    S.swish(t, { dur: 0.2, f0: feather ? 1800 : 600, fp: feather ? 5200 : 2400, f1: feather ? 3000 : 1000, q: feather ? 2.4 : 1.2, gain: 0.12, peak: 0.3, pan: 0.6 });
    if (!feather) S.thump(t, { f0: 160, f1: 70, dur: 0.07, gain: 0.12 });
  },
});

// (v0.62.0, the counter's impact: view.js counterImpact) speed lines: thin streaks bursting out from the point struck
// toward the edges of the screen, each starting a little out from the middle, racing out and thinning away
FX_KINDS.ctrLines = function (q, e, u) {
  const n = e.n || 20, x = e.x, y = e.y;
  for (let i = 0; i < n; i++) {
    const ang = (i + hash2(i, 3, e.seed) * 0.7) / n * TAU, sp = 0.7 + hash2(i, 5, e.seed) * 0.6;
    const r0 = 14 + u * 220 * sp, len = Math.round((1 - u) * (30 + hash2(i, 7, e.seed) * 50)), ux = Math.cos(ang), uy = Math.sin(ang) * 0.8;
    if (len < 2) continue;
    q.fillStyle = i % 3 ? e.col : '#ffffff';
    for (let s = 0; s < len; s += 1) {
      if (u > 0.4 && s % 2) continue;
      q.fillRect(Math.round(x + ux * (r0 + s)), Math.round(y + uy * (r0 + s)), 1, 1);
    }
  }
};


// ---------------------------------------------------------------- Wing Blade (its basic attack: js/foes/volley-moves.js dwBlade)
// The wing's leading edge, the long arm bone from shoulder to wrist claw, swung like a scythe. A discus thrower's
// turn: it banks away from him with the near wing cocked up and back over its shoulder, hangs there (still drifting,
// the far wing working), then unwinds its whole body, shoulders first, hips and tail after, and the wing follows
// over the top and down through him in one wide arc, carried on low past him before it rights itself.
(function () {
  const WP = ART.duskwingGC && ART.duskwingGC.poses;
  if (!WP) return;
  const w = o => (typeof wyvPose === 'function' ? wyvPose(o) : Object.assign({}, WP.idle, o));
  Object.assign(WP, {
    // arriving high, already turning its shoulder away
    wbBank: w({ adv: 0.94, hov: 34, lean: -18, wing: 70, flap: 0.4, spread: 0.8, neck: -0.4, look: -10, tailA: 0.3, yaw: 8 }),
    // one hard downstroke to hang on: it heaves up and turns further away
    wbBeat: w({ adv: 0.97, hov: 30, lean: -24, wing: 14, flap: 0, spread: 1, neck: -0.6, look: -12, mouth: 0.5, tailA: 0.6, yaw: -22, bx: 2 }),
    // the blade drawn: wing up and back over its shoulder, body wound away, tail coiled the other way
    wbCock: w({ adv: 0.98, hov: 26, lean: -22, wing: 104, flap: 0, spread: 1, neck: -1.0, look: -20, mouth: 0.8, roar: 0.4, tailA: 0.9, tailCurl: 0.4, yaw: -44, bx: 0 }),
    wbCock2: w({ adv: 0.98, hov: 32, lean: -30, wing: 122, flap: 0, spread: 1, neck: -1.1, look: -24, mouth: 1, roar: 0.7, tailA: 1.0, tailCurl: 0.5, yaw: -52, bx: -3 }),
    // the unwinding: the body leads, the wing is still high behind it
    wbTurn: w({ adv: 1, hov: 26, lean: -12, wing: 100, flap: 0, spread: 1, neck: -0.5, look: -16, mouth: 0.9, roar: 0.5, tailA: 0.5, tailCurl: 0.2, yaw: -14, bx: 6 }),
    // the cut: through him, the wing swept down and forward, the body thrown after it
    wbCut: w({ adv: 1, hov: 18, lean: 24, wing: 6, flap: 0, spread: 1, neck: 0.3, look: -10, mouth: 0.6, tailA: -0.6, tailCurl: -0.2, talon: 0.3, yaw: 20, bx: 6 }),
    wbCutF: w({ adv: 1, hov: 12, lean: 18, wing: -40, flap: 0, spread: 0.8, neck: 0.5, look: -6, mouth: 0.4, tailA: -0.9, tailCurl: -0.3, talon: 0.2, trail: 0.6, yaw: 32, bx: 6 }),
    // (the Flurry's way out, banking round from its back to him to face him again)
    lashOut: w({ adv: 0.97, hov: 22, lean: 6, wing: 70, flap: 0.3, spread: 0.6, talon: 0.2, mouth: 0.4, neck: -0.3, look: -10, tailA: -0.3, tailCurl: 0.1, yaw: 140, bx: 18 }),
    lashOut2: w({ adv: 0.8, hov: 34, lean: -12, wing: 50, flap: 0.8, spread: 0.4, talon: 0.2, neck: -0.2, look: -8, tailA: 0.1, yaw: 60, bx: 6 }),
    // righting itself, a beat of the wings to lift off him
    wbRight: w({ adv: 0.96, hov: 26, lean: -10, wing: 64, flap: 0.6, spread: 0.6, neck: 0, look: -6, tailA: 0.2, yaw: 18, bx: 8 }),
  });
  const OP = ART.duskwing && ART.duskwing.poses;
  if (OP && OP !== WP) for (const k in WP) if (/^(wb[A-Z]|lashOut)/.test(k)) { OP[k] = Object.assign({}, WP[k]); for (const c in OP.idle) if (OP[k][c] === undefined) OP[k][c] = 0; }
})();

// The cut it leaves: a scythe's crescent swept through the air, pixel by pixel. Revealed from the back of the swing
// to the front as the wing travels (over `sweep` s), then it hangs and is eaten away in quarter steps. Thick in the
// middle, thin at both ends; the outer (leading) edge burns ember, the body is the wing's violet-black, a darker
// lip inside. e.x, e.y the pivot (the shoulder), e.r the radius, e.a0..e.a1 the angles (0 forward, + down), e.dir.
const WB_TONES = ['#0b0612', '#281637', '#4c2b62', '#7c66ac', '#ff8a3a', '#ffd890'];
FX_KINDS.wbScythe = (q, e, u, dt) => {
  const rev = clamp(dt / e.sweep, 0, 1), fade = clamp((dt - e.sweep) / (e.life - e.sweep), 0, 1);
  const span = e.a1 - e.a0, head = e.a0 + span * smooth(rev), n = Math.ceil(Math.abs(span) * e.r * 1.6);
  for (let i = 0; i <= n; i++) {
    const a = e.a0 + span * i / n;
    if ((span > 0 && a > head) || (span < 0 && a < head)) break;
    const k = i / n, thick = Math.max(1, Math.round(e.w * Math.sin(Math.PI * Math.pow(k, 0.8)) * (1 - 0.5 * fade)));
    // the newest stretch of the arc, just behind the wing, is the hottest
    const fresh = rev < 1 ? clamp(1 - (head - a) / (span * 0.35), 0, 1) : 0;
    for (let d = 0; d < thick; d++) {
      const r = e.r - d, x = Math.round(e.x + e.dir * Math.cos(a) * r), y = Math.round(e.y + Math.sin(a) * r * 0.82);
      if (hash2(x, y, e.seed) < fade * 1.2 - 0.1 + (d / thick) * 0.3 * fade) continue;
      const c = d === 0 ? (fresh > 0.4 || fade < 0.2 ? 5 : 4) : d === 1 ? (fade < 0.5 ? 4 : 3) : d >= thick - 1 ? 0 : d < thick * 0.5 ? 3 : 2;
      q.globalAlpha = Math.round((1 - fade * 0.5) * 4) / 4;
      q.fillStyle = WB_TONES[c]; q.fillRect(x, y, 1, 1);
    }
  }
  q.globalAlpha = 1;
};
// where the edge goes through him: a hard white nick along the cut, gone to ember, then nothing; and a few torn
// scraps of the dark (the air it split) thrown on along the swing
FX_KINDS.wbNick = (q, e, u, dt) => {
  const L = e.len, ux = e.dir * Math.cos(e.a), uy = Math.sin(e.a) * 0.82, k = dt / e.life;
  if (k < 0.5) {
    const half = Math.round(L * (k < 0.15 ? 0.5 + k * 3 : 1 - (k - 0.15) * 1.6) / 2);
    for (let s = -half; s <= half; s++) {
      const x = Math.round(e.x + ux * s), y = Math.round(e.y + uy * s), mid = Math.abs(s) < half * 0.4;
      q.fillStyle = k < 0.12 ? '#ffffff' : mid ? '#ffd890' : '#ff8a3a'; q.fillRect(x, y, 1, 1);
      if (k < 0.2 && mid) { q.fillStyle = '#ffd890'; q.fillRect(x, y - 1, 1, 1); }
    }
  }
  for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, e.seed), sp = 70 + 90 * h(1), a = e.a + (h(2) - 0.5) * 0.9, life = 0.22 + 0.2 * h(3), tt = dt - h(4) * 0.05;
    if (tt < 0 || tt > life) continue;
    const x = Math.round(e.x + e.dir * Math.cos(a) * sp * tt), y = Math.round(e.y + Math.sin(a) * sp * tt * 0.82 + 40 * tt * tt), f = tt / life;
    q.fillStyle = f < 0.3 ? '#4c2b62' : f < 0.7 ? '#281637' : '#0b0612';
    q.fillRect(x, y, f < 0.5 ? 2 : 1, 1);
    if (f < 0.25) { q.fillStyle = '#ff8a3a'; q.fillRect(x - e.dir, y, 1, 1); }
  }
};
(function () {
  const art = ART.duskwing; if (!art) return;
  const prev = art.actFx;
  art.actFx = function (V, a, t, due, dir) {
    if (prev) prev.call(this, V, a, t, due, dir);
    if (a.id !== 'dwBlade') return;
    const av = V.of(a.actor), tv = V.of(a.target), b = a.blows[0], ground = a.actor.y + 1;
    if (!b) return;
    // the downstroke it hangs on: dust off the floor both ways
    if (due('wbb', b.L - 0.56)) { Sfx.play('dFlap', b.L - 0.56 - t); Fx.dust({ x: av.x - 12, y: ground, dir: -1, n: 4, t0: b.L - 0.56 }); Fx.dust({ x: av.x + 12, y: ground, dir: 1, n: 4, t0: b.L - 0.56 }); }
    // the blade drawn: a glint runs along the wing's edge up over its shoulder
    if (due('wbg', b.L - 0.3)) V.lights.push({ x: av.x + dir * -6, y: av.y - 96, r: 26, col: [255, 150, 80], a: 0.14, t0: b.L - 0.3, life: 0.26, grow: true });
    // the swing: the whoom, and the crescent through him (its pivot set so the arc passes ~20 px up him)
    if (due('wbs', b.L - 0.1)) {
      Sfx.play('wbSwing', b.L - 0.1 - t);
      const R = 50, aHit = 0.36, hx = tv.x - dir * 4, hy = tv.y - 20;
      Fx.kind('wbScythe', { x: hx - dir * Math.cos(aHit) * R, y: hy - Math.sin(aHit) * R * 0.82, r: R, w: 6, a0: -2.2, a1: 0.95, dir, sweep: 0.14, t0: b.L - 0.1, life: 0.5, seed: 707 });
    }
    if (due('wbh', b.L)) {
      Sfx.play('wbCut', b.L - t); V.shake = { t0: b.L, amp: 3, dir: 1 };
      Fx.kind('wbNick', { x: tv.x - dir * 4, y: tv.y - 20, a: 0.36 + Math.PI / 2 * 0, len: 30, dir, n: 9, t0: b.L, life: 0.5, seed: 709 });
      V.lights.push({ x: tv.x, y: tv.y - 20, r: 30, col: [255, 170, 100], a: 0.3, t0: b.L, life: 0.12 });
      // carried on low past him: the floor swept by the wing's wind
      Fx.dust({ x: tv.x + dir * 8, y: tv.y, dir, n: 6, t0: b.L + 0.04 });
    }
    if (due('wbr', b.L + 0.5)) Sfx.play('dFlap', b.L + 0.5 - t);
  };
})();
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // the blade drawn: leather creaking taut, a low growl through the teeth
  wbDraw(S, t) {
    for (let i = 0; i < 3; i++) S.scrape(t + i * 0.07, { dur: 0.08, f0: 520 + i * 70, f1: 440 + i * 70, q: 4, gain: 0.05, flutter: 40, peak: 0.4 });
    S.tone(t + 0.04, 0.3, { type: 'sawtooth', f0: 92, f1: 78, gain: 0.04, attack: 0.05 });
  },
  // the swing: a deep whoom that tightens into a hiss as the edge comes round
  wbSwing(S, t) {
    S.swish(t, { dur: 0.16, f0: 260, fp: 2200, f1: 3800, q: 1.4, gain: 0.16, peak: 0.85 });
    S.noise(t, 0.14, { filter: 'lowpass', f0: 300, f1: 900, gain: 0.06, attack: 0.08 });
  },
  // the edge through him: a hard leathery crack with a ring of bone under it
  wbCut(S, t) {
    S.burst(t, { dur: 0.02, f: 4200, type: 'highpass', gain: 0.24 });
    S.burst(t, { dur: 0.06, f: 1600, q: 2, gain: 0.14 });
    S.tone(t, 0.16, { type: 'triangle', f0: 1240, f1: 980, gain: 0.04, attack: 0.002 });
    S.thump(t, { f0: 170, f1: 70, dur: 0.12, gain: 0.24 });
    S.swish(t + 0.02, { dur: 0.18, f0: 3000, fp: 2000, f1: 900, q: 1.6, gain: 0.06, peak: 0.1 });
  },
});

// (smoothing pass 2, 2026-12-07, the user: "they could have much smoother animations as whole") its held wind-ups keep
// living: the raised wings and its turn creep on the way they were going (its tail, neck and wing tips already follow
// on their own springs: wyvFollow)
if (ART.duskwingGC && typeof smoothArt === 'function') smoothArt(ART.duskwingGC, { hold: { hov: 1.5, lean: 1.5, wing: 5, yaw: 3 } });
