'use strict';
// The huge one at the shrine (polish, 2026-12-23). After the first fight there, Sophie says "Did you see the huge one? You got her right
// across the eye, and she just flew off!", and the Hunter carries that scar all the way to the nest (area 2). But the fight is two
// ordinary Duskwings and both of them fall: nobody playing had ever seen it. Now the scene opens on it. The last one is down, the light goes
// off the plaza as something far bigger crosses the sun, and she stoops on him out of it. He gets under her and cuts up across
// her face; she's thrown back off the blade, screaming, and beats away over his head toward the hole in the sky. He's still looking after her
// when the girl comes running. About four seconds in front of the talk; the words are as they were.
// Her drawing is the Hunter's own (js/foes/hunter.js), with both eyes good until the cut (huDraw's `whole`).
{
  const S = ShrineAfterScene, base = { timing: S.timing, heroAt: S.heroAt, actors: S.actors, camera: S.camera, sounds: S.sounds, drawFx: S.drawFx };
  const LEN = 4.3, STICK = 0.13, HX = SAP.hero[0], HY0 = SAP.hero[1], EYE = { x: HX + 30, y: HY0 - 68 };
  const Q = n => Object.assign({}, ART.hunterHU.poses[n] || ART.hunterHU.poses.idle), head = p => { const J = ART.hunterHU.joints3(p), c = Math.cos((p.yaw || 0) * D2R), q = J.T(J.H(3.2, -1.5)); return { x: q.x * c, y: q.y }; };
  // time stops for a moment as the blade bites, for both of them
  const W = (t, h) => (t < h ? t : t < h + STICK ? h : t - STICK);
  Object.assign(S, {
    timing() {
      base.timing.call(this);
      // everything the scene had planned comes LEN later
      const T = this.T; for (const k in T) if (typeof T[k] === 'number' && isFinite(T[k])) T[k] += LEN;
      this.S = this.S.map(v => v + LEN); this.E = this.E.map(v => v + LEN); this.out += LEN; this.len += LEN;
      T.shade = 0.5; T.dive = 1.15; T.hit = 2.05; T.off = 2.75; T.sheathe = 4.0;
    },
    heroAt(t) {
      // (his sprite follows his pose a tenth of a second behind, so his keys are set that much early)
      const T = this.T; if (t > T.sheathe + 0.5) return base.heroAt.call(this, t);
      const u = W(t, T.hit), G = GCH.poses, h = T.hit, rest = base.heroAt.call(this, t);
      const HILT = this.flat(GC.stn(12, 0, 1, 0, [3, -4], [-3, 4]), { f: 5, s: -5, u: 58 }, this.SIDE_L, 0.08, { bYaw: 3.0, bPitch: -0.6, twist: 0.25 });
      let p = Object.assign({}, this.keys([[0, G.idle], [T.dive - 0.05, G.idle], [h - 0.48, G.reLow, 0.34], [h - 0.13, G.reLow], [h - 0.06, G.reRise, 0.07, 'in'], [h + 0.02, G.reUp, 0.08, 'out'], [h + 0.5, G.reUp], [h + 0.62, G.reLow, 0.14, 'in'], [h + 0.8, G.reLow], [h + 1.35, G.idle, 0.5], [T.sheathe - 0.12, HILT, 0.4], [T.sheathe + 0.05, HILT], [T.sheathe + 0.45, rest.p, 0.4]], u));
      // pulled back and shaking before it; leaning away after her as she goes over
      const wind = this.ev(u, h - 0.3, h - 0.04, 0.15, 0.03); p.hRu += 0.8 * wind * Math.sin(u * 70); p.leanF -= 0.05 * wind;
      p.leanF -= 0.12 * this.ev(t, T.off + 0.1, T.off + 0.9, 0.3, 0.4);
      // a step into it, and pushed back along the stone by the weight of her
      const x = HX - 6 + 10 * smooth(clamp((u - h + 0.2) / 0.2, 0, 1)) - 9 * (1 - Math.pow(1 - clamp((u - h - 0.02) / 0.4, 0, 1), 3)) + 5 * smooth(clamp((t - T.sheathe) / 0.4, 0, 1));
      return { x, y: HY0, ang: rest.ang * smooth(clamp((t - T.sheathe) / 0.4, 0, 1)), p, sheathed: t >= T.sheathe };
    },
    // his leap: up off the stone into the cut, hanging a moment, and down
    leap(t) { const u = W(t, this.T.hit) - this.T.hit; return u < -0.12 || u > 0.56 ? 0 : u < 0.1 ? 27 * (1 - Math.pow(1 - (u + 0.12) / 0.22, 2)) : u < 0.22 ? 27 : 27 * (1 - Math.pow((u - 0.22) / 0.34, 2)); },
    // her: out of the sun at the top right, down on him; off the blade; over his head and away to the top left
    hugeAt(t) {
      const T = this.T; if (t < T.dive - 0.1 || t > T.off + 1.9) return null;
      const u = W(t, T.hit), h = T.hit, P = [[T.dive - 0.1, 'huStoop'], [h - 0.34, 'huStoop', 0.2], [h, 'huRkTop', 0.34, 'in'], [h + 0.1, 'huSnKnock', 0.1, 'out'], [h + 0.5, 'huSnKnock'], [h + 0.8, 'huHeave', 0.3], [h + 1.2, 'huClimb', 0.4], [h + 2.6, 'huRise', 0.8]];
      const p = Object.assign({}, this.keys(P.map(([a, n, d, e]) => (d ? [a, Q(n), d, e] : [a, Q(n)])), u)); p.adv = 0; p.hov = 30; p.bx = 0; p.yaw = Math.min(p.yaw || 0, 16);
      const q = head(p);          // (where her eye is, so the blade meets it)
      let x, y; const k = clamp((u - T.dive) / (h - T.dive), 0, 1), r = clamp((u - h) / 0.5, 0, 1), o = clamp((u - T.off + STICK) / 1.6, 0, 1);
      if (u <= h) { const e = k * k * (1.6 - 0.6 * k); x = lerp(EYE.x + 300, EYE.x, e); y = lerp(EYE.y - 210, EYE.y, e); }
      else { const b = 1 - (1 - r) * (1 - r); x = EYE.x + 34 * b; y = EYE.y - 34 * b - 8 * Math.sin(Math.PI * r); const e = o * o * (2 - o); x = lerp(x, HX - 330, e); y = lerp(y, -120, e) + 10 * Math.sin(o * 9) * (1 - o); }
      return { p, x: x - q.x, y: y - q.y, eye: { x, y }, cut: t >= h };
    },
    huge(t) {
      const D = this.hugeAt(t); if (!D) return null;
      const B = this.hugeB = this.hugeB || { st: {} }, p = D.p; p.beat = Math.floor(t * 24) / 24;
      const key = Object.values(p).map(v => (typeof v === 'number' ? Math.round(v * 8) : v)).join() + D.cut;
      if (key !== B.key) { ART.hunterHU.draw(p, B.st, { whole: !D.cut, angry: !D.cut }); B.key = key; }
      return { k: 'huge', at: { x: D.x, y: HY0 + 3 }, yDraw: D.y, st: B.st, a: 1, shadow: 0.5 * (1 - clamp((HY0 - 40 - D.eye.y) / 200, 0, 0.9)) };
    },
    actors(t) {
      const A = base.actors.call(this, t), h = this.huge(t), up = this.leap(t); if (h) A.push(h);
      if (up > 0) { const q = A.find(a => a.k === 'hero'); q.yDraw = q.at.y - Math.round(up); q.shadow = 1 - up / 45; }
      return A;
    },
    // her shadow, first a dimness over the whole plaza and then hers, closing in on him
    drawFloor(q, t) {
      const T = this.T, D = clamp((t - T.shade) / (T.hit - T.shade), 0, 1), a = smooth(clamp((t - T.shade) / 0.5, 0, 1)) * (1 - smooth(clamp((t - T.off - 0.3) / 0.9, 0, 1))); if (a < 0.02) return;
      const w = lerp(230, 74, smooth(D)), h = w * 0.2, x = lerp(HX + 170, HX + 46, smooth(D)) + (t > T.off ? -260 * Math.pow(clamp((t - T.off) / 1.4, 0, 1), 2) : 0), y = HY0 + 2, beat = 1 + 0.12 * Math.sin(t * 11);
      q.save(); q.fillStyle = '#080510';
      for (const [k, al] of [[1.25, 0.16], [1, 0.2], [0.7, 0.24]]) { q.globalAlpha = al * a; for (let i = -Math.ceil(h * k); i <= h * k; i += 2) { const c = Math.sqrt(Math.max(0, 1 - (i / (h * k)) ** 2)), ww = w * k * c * (Math.abs(i) < h * k * 0.4 ? beat : 1); q.fillRect(Math.round(x - ww), Math.round(y + i), Math.round(ww * 2), 2); } }
      q.restore();
    },
    drawFx(q, t) {
      if (base.drawFx) base.drawFx.call(this, q, t);
      const T = this.T, h = T.hit, s = t - h; if (s < -0.02 || s > 1.5) return;
      q.save();
      // the cut: one long bright blade of light from low in front of him up through her eye, thinning from its tail
      if (s < 0.42) {
        const out = clamp((s - STICK) / 0.26, 0, 1), cx = HX + 2, cy = HY0 - 44, N = 110;
        for (let i = 0; i <= N; i++) {
          const v = i / N; if (v < out) continue; const a = lerp(0.75, -1.28, v), R = 46 + 8 * Math.sin(v * Math.PI), th = Math.sin(v * Math.PI) * 9 * (1 - out * 0.6) + 1, c = Math.cos(a), n = Math.sin(a);
          for (let d = -th; d <= th * 0.25; d += 1) { const e = d / th; q.globalAlpha = s < 0.05 ? 1 : 0.95 - 0.5 * out; q.fillStyle = s < 0.05 || e > -0.2 ? '#fffaf0' : e > -0.6 ? '#ffd27a' : '#e8662a'; q.fillRect(Math.round(cx + c * (R + d)), Math.round(cy + n * (R + d) * 0.95), 2, 2); }
        }
      }
      // across her eye: a thin line of white, there and gone, then embers and dark drops shaken off it as she's thrown back
      const D = this.hugeAt(Math.min(t, T.off + 1.7)), E = D ? D.eye : EYE;
      if (s < STICK + 0.1) { const L = 34 * (s < 0.03 ? 0.6 : 1), al = 1 - clamp((s - STICK) / 0.1, 0, 1); for (let i = -L; i <= L; i++) { const w = Math.max(1, Math.round(3.4 * (1 - Math.abs(i) / L))); q.globalAlpha = al; q.fillStyle = Math.abs(i) < L * 0.55 ? '#ffffff' : '#ffd8a0'; q.fillRect(Math.round(E.x + i * 0.5), Math.round(E.y - i * 0.9 - w / 2), w, w); } }
      for (let i = 0; i < 16; i++) { const t0 = STICK * 0.6 + i * 0.045, v = s - t0; if (v < 0 || v > 0.7) continue; const P = this.hugeAt(Math.min(h + t0, T.off + 1.7)); if (!P) continue; const vx = (hash2(i, 1, 9) - 0.3) * 90, vy = -30 - hash2(i, 2, 9) * 60, ember = i % 3 !== 0; q.globalAlpha = 1 - v / 0.7; q.fillStyle = ember ? (v < 0.2 ? '#fff0b8' : '#ff8a3a') : '#3a0c14'; const z = v < 0.3 ? 2 : 1; q.fillRect(Math.round(P.eye.x + vx * v), Math.round(P.eye.y + vy * v + 190 * v * v), z, z + (ember ? 0 : 1)); }
      q.restore();
    },
    camera(t) {
      const T = this.T, h = T.hit, end = base.camera.call(this, t); if (t > T.off + 2.6) return end;
      const K = [[0, { x: 300, y: 190, z: 1.75 }], [T.dive, { x: 306, y: 172, z: 1.6 }], [h - 0.05, { x: 284, y: 188, z: 2.0 }], [h + STICK, { x: 286, y: 186, z: 2.12 }], [h + 0.6, { x: 292, y: 178, z: 1.8 }], [T.off + 1.0, { x: 262, y: 164, z: 1.6 }], [T.off + 2.6, end]];
      let i = K.length - 1; while (i > 0 && t < K[i][0]) i--;
      const a = K[i], b = K[Math.min(i + 1, K.length - 1)], k = b === a ? 1 : smooth((t - a[0]) / Math.max(0.01, b[0] - a[0])), sh = t > h && uiMotion() ? 5 * Math.pow(1 - clamp((t - h) / 0.5, 0, 1), 2) : 0;
      return { x: lerp(a[1].x, b[1].x, k) + sh * Math.sin(t * 91), y: lerp(a[1].y, b[1].y, k) + sh * Math.cos(t * 77), z: lerp(a[1].z, b[1].z, k) };
    },
    sounds(t) {
      const T = this.T, h = T.hit; base.sounds.call(this, t);
      this.cue('huBeat0', T.shade, 'huBeat'); this.cue('huCry0', T.dive - 0.25, 'huCry'); this.cue('huDive', T.dive + 0.15, 'dDive');
      this.cue('huSwing', h - 0.12, 'whoosh');
      this.cue('huCut', h, 'crit', () => Fx.dust({ x: HX - 6, y: HY0 + 2, dir: -1, n: 8, t0: h + STICK }));
      this.cue('huScream', h + STICK, 'dScreech');
      this.cue('huLand', h + STICK + 0.56, 'step', () => Fx.dust({ x: HX - 8, y: HY0 + 2, dir: -1, n: 6, t0: h + STICK + 0.56 }));
      this.cue('huFlap1', h + 0.6, 'huBeat', () => { Fx.dust({ x: HX + 40, y: HY0 + 4, dir: 1, n: 7, t0: h + 0.6 }); Fx.dust({ x: HX + 20, y: HY0 + 6, dir: -1, n: 6, t0: h + 0.62 }); });
      this.cue('huFlap2', T.off + 0.5, 'huBeat'); this.cue('huFlap3', T.off + 1.1, 'huBeat'); this.cue('huFar', T.off + 1.5, 'huCry');
      this.cue('huSheathe', T.sheathe, 'ting');
    },
  });
}
