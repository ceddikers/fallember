'use strict';
// THE LAST MOMENT OF AREA 1 (2026-12-14): after the party has gone, the Stranger in the room at the back of the Abbey
// (js/fields-vault.js), with every cold sword he has kept, and one lantern under a grey cloth. It was the last picture of
// area1End (js/foes/stranger.js) and was never painted, so players saw the stand-in. Who is in the lantern is not said.
//   - he stands by the table and tells it who came; he bows his head at "the way you used to";
//   - he takes the top of the cloth and lifts it: a deep red light comes up over him, the table and the nearest swords;
//   - he lays the cloth back down, and the room goes back to one candle.
const VaultScene = Object.assign(Object.create(SceneC), {
  LINES0: [
    { id: 'came', who: 'stranger', mood: 'smile', text: 'They came all the way up tonight. All five of them. Nobody has done that in a very long time.' },
    { id: 'boy', who: 'stranger', mood: 'sad', text: 'The boy holds his sword the way you used to. I don\'t think he knows that.' },
    { id: 'red', text: 'He lifted the cloth. The lantern under it burned a deep, steady red. It wasn\'t the colour of anyone who had been in the hall that night.' },
    { id: 'yet', who: 'stranger', mood: 'lantern', text: 'Not yet. They aren\'t ready, and I don\'t think I am either. Rest now. I\'ll keep the light on.' },
  ],
  NAMES: castTags({ stranger: 'THE STRANGER' }), RIGHT: { stranger: true },
  prep2() { const h = this.here; this.here = k => k === 'stranger' || h(k); this.SCRIPT = this.cast(this.LINES0); },
  field() { return 'vault'; },
  timing() {
    const T = this.T;
    this.wait = (i, t) => { const id = this.SCRIPT[i].id; return i === 0 ? Math.max(t, 2.6) : id === 'boy' ? t + 0.6 : id === 'red' ? t + 1.1 : id === 'yet' ? t + 0.8 : t; };
    this.times(0, 0);
    T.take = this.S_('red') - 0.7; T.lift = this.S_('red') + 0.1; T.cover = this.S_('yet') + 4.2; T.down = T.cover + 1.1;
    T.cover = Math.min(T.cover, this.E_('yet') - 1.6); T.down = T.cover + 1.1;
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
