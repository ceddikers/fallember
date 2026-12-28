'use strict';
// THE LAST MOMENT OF AREA 1 (2026-12-14): after the party has gone, the Stranger in the room at the back of the Abbey
// (js/fields-vault.js), with every cold sword he has kept, and one lantern under a grey cloth. It was the last picture of
// area1End (js/foes/stranger.js) and was never painted, so players saw the stand-in. Who is in the lantern is not said.
//   - he stands by the table and tells it who came; he bows his head at "the way you used to";
//   - he takes the top of the cloth and lifts it: a deep red light comes up over him, the table and the nearest swords;
//   - he lays the cloth back down, and the room goes back to one candle.
const VaultScene = Object.assign(Object.create(SceneC), {
  LINES0: [
    { id: 'came', who: 'stranger', mood: 'smile', text: 'You\'d have liked the boy. Came all the way up here and asked me for directions, just as polite as you please.' },
    { id: 'boy', who: 'stranger', mood: 'sad', text: 'He holds his sword the way you used to. Elbow sticking right out. I nearly corrected him.' },
    { id: 'yet', who: 'stranger', mood: 'lantern', text: 'I promised him I\'d tell him everything. I do wish you\'d wake up and help me with that.' },
  ],
  NAMES: castTags({ stranger: 'THE STRANGER' }), RIGHT: { stranger: true },
  prep2() { const h = this.here; this.here = k => k === 'stranger' || h(k); this.SCRIPT = this.cast(this.LINES0); },
  field() { return 'vault'; },
  timing() {
    const T = this.T;
    // Leave the red lantern alone on screen for a beat. Don't cover it with a caption.
    this.wait = (i, t) => i === 0 ? Math.max(t, 2.6) : t + (this.SCRIPT[i].id === 'boy' ? 0.6 : 4.7);
    this.times(0, 0);
    T.take = this.E_('boy') + 0.4; T.lift = T.take + 0.8;
    T.cover = this.E_('yet') - 0.4; T.down = T.cover + 1.1;
    this.out = Math.max(this.E_('yet'), T.down) + 1.2; this.len = this.out + 1.8;
  },
  AT: [294, 250],

  open(t) { const T = this.T; return this.up(t, T.lift, 1.3) * (1 - this.up(t, T.cover, 1.1)); },
  hold(t) { const T = this.T; return this.up(t, T.take - 0.4, 0.9) * (1 - this.up(t, T.down + 0.1, 1.0)); },
  himPose(t) {
    const p = Object.assign({}, KS_POSES.idle), h = this.hold(t), o = this.open(t), T = this.T, q = Math.floor(t * 12) / 12;
    const sad = this.up(t, this.S_('boy') - 0.2, 0.8) * (1 - this.up(t, T.take - 0.2, 0.8));
    p.drop = (p.drop || 0) + 0.5 + 0.5 * Math.sin(q * 1.5); p.sl = 90 + 3 * Math.sin(q * 1.2); p.lg = 0.4 + 0.05 * Math.sin(q * 1.3);
    p.tip = (p.tip || 0) + 5 + 9 * sad - 3 * o; p.lean = (p.lean || 0) + 2 * sad + 4 * h;
    // the free hand out to the top of the cloth, and up with it
    p.lEx = lerp(p.lEx, 13, h); p.lEy = lerp(p.lEy, -38 - 8 * o, h); p.lHx = lerp(p.lHx, 37, h); p.lHy = lerp(p.lHy, -35 - 19 * o, h);
    return p;
  },
  handAt(t) { const p = this.himPose(t), G = ksRig(p); return { x: this.AT[0] + G.handL.x, y: this.AT[1] + G.handL.y, rig: G }; },
  actors(t) {
    const A = ART.stranger, S = this.seats.him = this.seats.him || { v: { x: this.AT[0], y: this.AT[1], lift: 0, art: A }, st: {} }, p = this.himPose(t);
    const cloth = View.clothOf(S.v, p, t), key = Object.values(p).map(n => (typeof n === 'number' ? Math.round(n * 4) : n)).join() + (cloth ? '|' + cloth.key : '');
    if (key !== S.key) { A.draw(p, S.st, { cloth }); S.key = key; }
    return [{ k: 'him', at: { x: this.AT[0], y: this.AT[1] }, st: S.st, a: 1, pose: p }];
  },
  heroAt: null,
  // on the table: the lantern (iron, a red light in it), and the cloth over it, going up and off it in his hand
  drawFx(q, t) {
    const [lx, ly] = VAULT.lamp, o = this.open(t), px = (x, y, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
    // the candle's flame
    { const [cx, cy] = VAULT.candle, f = Math.sin(t * 9) * Math.sin(t * 4.3), y = cy - 1; px(cx, y, '#fff4c8'); px(cx, y - 1, '#ffe090'); px(cx + (f > 0.4 ? 1 : 0), y - 2, '#ffb84a'); if (f > -0.4) px(cx + (f > 0.4 ? 1 : 0), y - 3, '#f07a2a'); }
    const puls = 0.5 + 0.5 * Math.sin(t * 1.7), RED = ['#3a0810', '#7a1018', '#c8241c', '#ff5a30', '#ffb080'];
    for (let j = 0; j <= 18; j++) {
      const y = ly - j, w = j < 2 ? 6 : j < 15 ? 5 : j < 17 ? 6 - (j - 15) : 2;
      for (let i = -w; i <= w; i++) {
        const bar = j < 2 || j > 14 || Math.abs(i) === w || i === 0;
        if (bar) { px(lx + i, y, i < -w / 2 ? '#5a4650' : i > w / 2 ? '#1c1420' : '#34283a'); continue; }
        const d = Math.hypot(i / 4.5, (j - 8) / 6.5) - 0.12 * puls; px(lx + i, y, RED[d < 0.3 ? 4 : d < 0.55 ? 3 : d < 0.8 ? 2 : 1]);
      }
    }
    // the cloth: hung from its top; on the lantern it is a bell with its hem on the table, in his hand it falls to a fold
    const H = this.handAt(t), k = smooth(clamp(o * 1.15, 0, 1)), top = { x: lerp(lx - 1, H.x, k), y: lerp(ly - 21, H.y + 1, k) };
    const L = lerp(21, 24, k), G = ['#26222e', '#46404e', '#6a6270', '#8e8490', '#b8aca8'];
    for (let j = 0; j <= L; j++) {
      const u = j / L, w = lerp(u < 0.16 ? 3 + 28 * u : 7.4 + 2.6 * u, 2 + 3.4 * u, k), sw = k * (Math.sin(t * 2.2 - u * 2.4) * 1.2 * u) * (0.4 + 0.6 * Math.abs(Math.sin(t * 0.8)));
      for (let i = -Math.round(w); i <= Math.round(w); i++) {
        const fold = Math.sin(i * lerp(0.95, 1.5, k) + u * 1.6 + 0.6), e = i / Math.max(1, w);
        if (j === Math.floor(L) && fold < -0.2) continue;          // (a ragged hem)
        let c = 2 + (fold > 0.45 ? 1 : fold < -0.5 ? -1 : 0) + (e > 0.55 ? 1 : 0) - (e < -0.7 ? 1 : 0);
        const y = top.y + j, x = top.x + i + sw;
        // the red under it: through the weave while it covers the lantern, on its near side as it goes up
        const g = Math.hypot(e * 1.1, (u - 0.62) * 2.4) + 0.12 * (1 - puls);
        if (k < 0.5 && g < 0.95) px(x, y, (g < 0.5 ? ['#5a1c22', '#8e342e', '#c0563e', '#d87a58', '#e89c78'] : ['#341c28', '#5e3238', '#84504e', '#a0746c', '#c09a8c'])[clamp(c, 0, 4)]);
        else if (k >= 0.5 && u > 0.5 && c >= 2) px(x, y, c > 2 ? '#e08a70' : '#a05a54');
        else px(x, y, G[clamp(c, 0, 4)]);
      }
    }
    // (his fingers over the top of it)
    if (this.hold(t) > 0.6) { for (let i = -1; i <= 2; i++) px(H.x + i, H.y, '#d8b090'); px(H.x - 1, H.y + 1, '#a87a64'); px(H.x + 1, H.y + 1, '#a87a64'); }
  },
  glows(t) {
    const o = this.open(t), [lx, ly] = VAULT.lamp, [cx, cy] = VAULT.candle, p = this.himPose(t), G = ksRig(p), b = 0.85 + 0.15 * Math.sin(t * 1.7), f = 0.9 + 0.1 * Math.sin(t * 9) * Math.sin(t * 4.3);
    return [{ x: cx, y: cy - 4, r: 26, col: [255, 180, 90], a: 0.3 * f }, { x: this.AT[0] + G.lamp.x, y: this.AT[1] + G.lamp.y, r: 30, col: KS_LIGHT, a: 0.2 },
      { x: lx, y: ly - 8, r: 20 + 44 * o, col: [255, 54, 34], a: (0.1 + 0.34 * o) * b }];
  },
  lights(t) { const o = this.open(t), [lx, ly] = VAULT.lamp, p = this.himPose(t), G = ksRig(p); return [{ x: lx, y: ly - 8, r: 60 + 130 * o, col: [255, 50, 34], a: 0.08 + 0.75 * o }, { x: this.AT[0] + G.lamp.x, y: this.AT[1] + G.lamp.y, r: 90, col: KS_LIGHT, a: 0.35 }]; },
  focusAt() { return 470; },
  camera(t) {
    const T = this.T;
    return A2S.cam([[0, { x: 372, y: 110, z: 1.7 }], [this.S_('came') + 2.5, { x: 330, y: 186, z: 1.75 }], [this.S_('boy'), { x: 330, y: 188, z: 1.8 }], [T.take, { x: 326, y: 212, z: 2.3 }], [T.lift + 1.6, { x: 328, y: 214, z: 2.4 }], [T.cover, { x: 328, y: 214, z: 2.4 }], [this.len, { x: 330, y: 176, z: 1.6 }]], t);
  },
  sounds() { const T = this.T; this.cue('lift', T.lift, 'sgHush'); this.cue('down', T.cover + 0.5, 'sgHush'); },
});
Object.assign(ANIM_SCENES, { abbeyVault: VaultScene });
if (typeof Music !== 'undefined' && Music.SCENES) Object.assign(Music.SCENES, { abbeyVault: 'lantern' });

// The two meetings in the hall share their lines with the illustrated version.
// Celestia goes forward to ask a favour. He steps across the party's path and
// stays there until the fight is over. When he moves aside she stays behind.
const AbbeyHallScene = Object.assign(Object.create(SceneC), {
  NAMES: VaultScene.NAMES, RIGHT: VaultScene.RIGHT,
  EXTRA: ['stranger'], LINES0: [], toward: SceneB.toward,
  field() { return 'abbey'; },
  song() { return 'lantern'; },
  prep2() {
    const lines = CUTSCENES[this.hallId][0].lines;
    this.SCRIPT = this.cast(lines.filter(l => (!l.with || this.here(l.with)) && (!l.without || !this.here(l.without))));
    this.kinds = ['mage', 'duelist', 'archer', 'healer', 'stranger'].filter(k => this.here(k));
  },
  timing() {
    const T = this.T;
    this.wait = (i, t) => i ? t : this.afterDuel ? 1.72 : 2.68;
    this.times(0, 0);
    if (this.afterDuel) {
      T.aside = this.atId('word', 'word') + 0.24;
      T.near = this.S_('talk') - 0.52;
      T.join = this.S_('tonight') + 0.45;
    } else {
      T.ask = this.S_('doors') - 0.38;
      T.bar = this.S_('bar') - 0.48;
      T.tell = this.atId('verse', 'sang') - 0.44;
      T.ready = this.E_('sorry') - 0.44;
    }
    this.out = this.E[this.LINES.length - 1] + (this.afterDuel ? 1.46 : 1.15);
    this.len = this.out + 1.1;
  },
  floor: { mage: [213, 260], duelist: [182, 233], archer: [250, 226], healer: [288, 220], hero: [284, 262] },
  place(k, t) {
    const T = this.T;
    if (k === 'stranger') {
      const w = this.afterDuel ? this.walk(t, T.aside, [[388, 255], [412, 238]], 18) :
        this.walk(t, T.bar, [[416, 235], [388, 255]], 21);
      return this.at0([w.x, w.y], -1, w);
    }
    const [x, y] = this.floor[k];
    let w = this.afterDuel ? { x, y, on: 0, gone: 0 } :
      this.walk(t, { hero: 0, mage: 0.32, duelist: 0.51, archer: 0.18, healer: 0.15 }[k], [[x - 62, y + 3], [x, y]], 26);
    let dir = 1;
    if (this.afterDuel) {
      if (k === 'healer' && t >= T.near) w = this.walk(t, T.near, [[x, y], [338, 228]], 20);
      if (k === 'archer' && t > T.join) w = this.walk(t, T.join, [[x, y], [312, 215]], 23);
    } else {
      if (k === 'healer') {
        if (t >= this.S_('window') + 0.24 && t < this.S_('songs') + 0.52) dir = -1;
        if (t >= T.ask) w = this.walk(t, T.ask, [[x, y], [324, 230]], 23);
        if (t >= T.ready) w = this.walk(t, T.ready, [[324, 230], [308, 226]], 20);
      }
      if (k === 'hero' && t >= this.S_('come')) w = this.walk(t, this.S_('come'), [[x, y], [308, 266]], 23);
      if (k === 'mage' && t >= this.S_('arm')) w = this.walk(t, this.S_('arm'), [[x, y], [238, 258]], 26);
    }
    return this.at0([w.x, w.y], dir, w);
  },
  mentor(t, C) {
    const T = this.T, ev = this.ev;
    let p = { ...KS_POSES.idle };
    if (this.afterDuel) {
      p = poseMix(p, KS_POSES.down, 1 - this.up(t, 0.65, 1.62));
      const wave = ev(t, T.aside, T.aside + 1.62, 0.54, 0.65);
      this.toward(p, { lHx: -8, lHy: -49, open: 1, tip: 7 }, wave);
      p.tip += 10 * ev(t, this.S_('talk') + 0.4, this.E_('nearly'), 0.64, 0.52);
      const stop = ev(t, this.S_('never'), this.S_('tonight') + 0.34, 0.74, 0.75);
      this.toward(p, { lHx: 16, lHy: -42, open: 1, lean: 3 }, stop);
      p.tip += 14 * ev(t, this.S_('tonight') + 0.26, this.S_('again'), 0.73, 0.68);
    } else {
      const welcome = ev(t, this.S_('seat'), this.E_('seat'), 0.48, 0.6);
      this.toward(p, { lHx: 17, lHy: -47, open: 1, tip: 7, lean: 2 }, welcome);
      p.tip += 10 * ev(t, T.ask + 0.65, T.bar, 0.76, 0.58);
      const stop = ev(t, T.bar, this.S_('pray'), 0.62, 0.64);
      this.toward(p, { lHx: 23, lHy: -44, open: 1, sa: -74, rHx: 11 }, stop);
      const verse = ev(t, T.tell, this.E_('whose'), 0.82, 0.9);
      this.toward(p, { rHy: -49, sa: -76, tip: -9, lg: 0.9 }, verse);
      p.tip += 10 * ev(t, this.S_('back') + 0.2, this.E_('back'), 0.72, 0.5);
      this.toward(p, { sa: -67, rHy: -46, rHx: 16, lg: 1 }, this.up(t, T.ready, 1.16));
    }
    p.go = C.on; p.gait = C.gone / 20;
    p.sl += C.on * (8 + Math.sin(p.gait * Math.PI) * 7) + 4 * Math.sin(t * 0.9);
    p.rHy += 0.55 * Math.sin(t * 1.5); p.lg += 0.045 * Math.sin(t * 2.1);
    return p;
  },
  pose(k, t, C) {
    if (k === 'stranger') return this.mentor(t, C);
    const T = this.T, ev = this.ev, p = { ...ART[k].poses.idle };
    if (k === 'mage') {
      p.drop += C.on * (0.3 + Math.abs(Math.cos(C.gone / 3.3)));
      p.lean += C.on;
    } else this.castWalk(p, C.gone, C.on);
    p.drop += this.breath(t, this.kinds.indexOf(k));
    if (k === 'duelist') { p.wk = 0; p.wa = 86; p.rHy -= 4; }
    if (this.afterDuel) {
      const tired = 1 - this.up(t, 1.24, 2.5);
      p.tip += 12 * tired; p.drop += (1.6 + Math.sin(5 * t)) * tired;
      if (k === 'healer') {
        p.tip += 14 * ev(t, this.S_('tonight') - 0.28, this.len, 0.85, 0.6);
        p.lean += 2.8 * ev(t, T.near + 2, this.E_('talk'), 0.45, 0.62);
      }
      if (k === 'archer') p.lean += 2 * this.up(t, T.join + 2.5, 0.55);
    } else {
      if (k === 'mage') {
        const wave = ev(t, this.S_('arm') + 0.35, this.E_('arm'), 0.46, 0.44);
        this.toward(p, { lEx: 8, lEy: -25, lHx: 11 + 3 * Math.sin(10 * t), lHy: -36, tip: -5 }, wave);
      }
      if (k === 'archer') {
        p.tip -= 12 * ev(t, this.S_('window') + 0.3, this.E_('window'), 0.44, 0.46);
        const grin = ev(t, this.S_('started') - 0.3, this.E_('started') - 0.16, 0.28, 0.46);
        p.tip += 7 * grin; p.lean += 4 * grin; p.drop += Math.sin(t * 7) * grin;
      }
      if (k === 'healer') {
        p.tip += 8 * ev(t, this.S_('faces'), this.E_('started'), 0.43, 0.45);
        p.lean += 3 * ev(t, T.ask, T.bar + 0.27, 0.58, 0.63);
        p.tip -= 9 * ev(t, T.tell, this.E_('verse'), 0.5, 0.78);
        p.tip += 14 * ev(t, this.S_('sorry'), this.len, 0.72, 0.65);
      }
      if (k === 'duelist') p.lean += 2.5 * ev(t, this.S_('what'), this.E_('out'), 0.28, 0.52);
    }
    return p;
  },
  heroAt(t) {
    const C = this.place('hero', t), S = this.heroStride(C.gone, C.on);
    const p = this.flat(S.st, this.SIDE, this.SIDE_L, 0.05 + C.on * 0.07);
    p.stt += 0.42 * Math.sin(t * 1.8);
    if (this.afterDuel) {
      p.leanF += 0.14 * (1 - this.up(t, 0.48, 2.25));
      p.leanF += 0.08 * this.ev(t, this.S_('if'), this.E_('if'), 0.38, 0.45);
    } else {
      const grip = this.ev(t, this.S_('out') + 0.25, this.E_('whose'), 0.6, 0.8);
      p.hLs += 12 * grip; p.hLu += 13 * grip; p.leanF += 0.09 * grip;
    }
    return { x: C.x, y: C.y, ang: 0, p, sheathed: true };
  },
  actors: MineAfter.actors,
  lights(t) {
    const C = this.place('stranger', t), p = this.mentor(t, C);
    const lamp = this.onStage(C, ksRig(p).lamp);
    return [{ ...lamp, r: 77, col: KS_LIGHT, a: p.lg * 0.56 }];
  },
  camera(t) {
    const T = this.T;
    const shot = (at, x, y, z) => [at, { x, y, z }];
    return SceneB.camTrack.call(this, this.afterDuel ? [
      shot(0, 354, 220, 2.26), shot(this.S_('free'), 289, 216, 1.86),
      shot(T.aside + 0.4, 341, 215, 1.89), shot(T.near + 2.5, 362, 216, 2.12),
      shot(this.S_('tonight'), 350, 216, 2.16), shot(this.S_('if'), 340, 216, 2.14),
      shot(this.out, 357, 215, 2.08),
    ] : [
      shot(0, 310, 156, 1.35), shot(2.68, 332, 208, 1.68),
      shot(this.S_('arm'), 280, 213, 1.89),
      shot(this.S_('seat'), 342, 215, 1.96), shot(this.S_('faces'), 270, 226, 2.55),
      shot(this.E_('started'), 270, 226, 2.55), shot(T.ask, 334, 221, 2.14),
      shot(T.bar + 1.7, 328, 220, 2.05), shot(this.S_('what'), 265, 214, 1.84),
      shot(this.S_('out'), 336, 223, 2.28), shot(T.tell, 344, 223, 2.4),
      shot(this.S_('come'), 333, 225, 2.2), shot(this.S_('fight'), 336, 226, 2.35),
      shot(this.out, 318, 218, 1.76),
    ], t);
  },
  sounds() {
    const T = this.T;
    if (this.afterDuel) {
      this.cue('aside', T.aside + 0.33, 'step');
      this.cue('tess', T.join + 0.45, 'step');
    } else {
      this.cue('stop', T.bar + 1.46, 'step');
      this.cue('lamp', T.ready + 0.55, 'sgHush');
    }
  },
});
for (const hallId of ['strangerAbbey', 'strangerThanks']) {
  ANIM_SCENES[hallId] = Object.assign(Object.create(AbbeyHallScene), { hallId, afterDuel: hallId === 'strangerThanks' });
}
