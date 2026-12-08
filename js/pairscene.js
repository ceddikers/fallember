'use strict';
// PAIR SCENES (v0.68.0, docs/plan/26-pair-scenes.md). The user: "i want the pair skill to pop and it creates a sort of
// cutscene (this is for every character) i want the third character to disappear and then the two of them and the
// targeted enemies are like ported to a new area and then the two pair skill users do a sort of pose, and then start a
// sort of cutscene move ... each char to get their moment and then together do an all out attack ... like persona 5
// royal pair skills".
//
// Every pair move with an area (m.pair.area) plays on this frame:
//   the pop      a hot line cuts across the screen; the name and both cut-ins (HeroFx's banner)
//   the wipe     two slabs with ember edges close on a slant (m.pair.portAt). Behind them everyone who is not in the
//                move is hidden, the stage becomes the pair's area (a FIELDS entry, js/pairfields.js), and the two of
//                them and the enemies they strike stand in its places. The slabs open on it
//   the scene    the camera follows m.pair.shots; their lines (m.pair.lines) come up over their heads; the name burns
//                in, each half in one of their fires (m.pair.title)
//   the finish   m.pair.finish (or half a second after the last hit, if the enemies all fell first): both cut-ins on
//                two slanted slabs, the name, the damage done
//   the way back the slabs close, everything goes back where it was, the slabs open on the fight
// The engine holds the fight for all of it (m.pair.len, m.pair.outro: engine.js fightResolve).

const PS_WIPE = 0.3, PS_COVER = 0.08, PS_CARD = 1.55;
// where the enemies stand in an area, by how many there are (the pair's own places come from m.pair.place)
const PS_FOES = [[], [[452, 288]], [[432, 282], [528, 294]], [[418, 280], [500, 294], [574, 284]], [[408, 278], [468, 296], [530, 280], [590, 294]]];

// a pair move's full length, and its length after its last hit when it ends early
function psTimes(P) { P.len = P.finish + PS_CARD + PS_WIPE * 2 + PS_COVER + 0.3; P.outro = 0.5 + PS_CARD + PS_WIPE * 2 + PS_COVER + 0.3; }

const PairScene = {
  S: null,
  of(a) { return a && a.move && a.move.pair && a.move.pair.area ? a : null; },
  // when the finish card comes: on time, or half a second after the last hit if the move ended early
  finAt(S) {
    const a = S.a, P = S.P;
    if (S.fin == null && a.done) S.fin = a.bi < a.blows.length ? Math.min(a.t0 + P.finish, a.lastL + 0.5) : a.t0 + P.finish;
    return S.fin != null ? S.fin : a.t0 + P.finish;
  },
  portAt(S) { return S.t0 + S.P.portAt; },
  backAt(S) { return this.finAt(S) + PS_CARD; },
  // called every frame after the view has stepped
  tick(V, t) {
    const F = V.F, a = F && F.act;
    if (this.S && this.S.a !== a) { if (this.S.ported) this.back(V); this.S = null; }
    if (!this.S && this.of(a)) this.S = { a, P: a.move.pair, t0: a.t0, ported: false, returned: false };
    const S = this.S;
    if (!S) return;
    const fin = this.finAt(S);
    if (!S.ported && !S.returned && t >= this.portAt(S) + PS_WIPE && t < fin) this.port(V);
    if (S.ported && t >= this.backAt(S) + PS_WIPE) this.back(V);
  },
  // behind the closed slabs: the area, the others hidden, the two of them and the targets in their places
  port(V) {
    const S = this.S, a = S.a, P = S.P, F = V.F;
    S.field = Stage.field;
    Stage.use(P.area);
    const foes = P.targets === 'one' ? [a.target] : F.living('enemy');
    const keep = new Set([a.actor, a.partner, ...foes]);
    S.hidden = new Set(F.units.filter(u => !keep.has(u)));
    S.saved = new Map();
    for (const u of keep) S.saved.set(u, { x: u.x, y: u.y });
    const pl = P.place || {};
    [a.actor.x, a.actor.y] = pl.actor || [262, 290];
    [a.partner.x, a.partner.y] = pl.partner || [204, 280];
    const slots = PS_FOES[Math.min(foes.length, 4)], sorted = foes.slice().sort((p, q) => p.x - q.x);
    sorted.forEach((u, i) => { const s = slots[Math.min(i, slots.length - 1)]; u.x = s[0] + (i >= slots.length ? (i - slots.length + 1) * 30 : 0); u.y = s[1]; });
    Fx.list = [];          // what was burning in the field stays there
    V.cam0 = null;
    S.ported = true;
  },
  back(V) {
    const S = this.S;
    if (!S || !S.ported) return;
    Stage.use(S.field);
    for (const [u, p] of S.saved) { u.x = p.x; u.y = p.y; }
    S.hidden = null; S.ported = false; S.returned = true; S.backT = V.F ? V.F.t : 0;
    Fx.list = [];
    V.cam0 = null;
  },
  hides(u) { return !!(this.S && this.S.hidden && this.S.hidden.has(u)); },

  // ---------------------------------------------------------------- the camera
  // shots: [t, kind, zoom, ease (0: a cut), push (zoom added each second)]
  point(V, kind, z) {
    const a = this.S.a, hv = V.of(a.actor), pv = V.of(a.partner), tv = V.of(a.target);
    const es = V.F.living('enemy').filter(u => !this.hides(u)), ex1 = es.length ? Math.max(...es.map(u => u.x)) : tv.x;
    switch (kind) {
      case 'pair': return { x: (hv.x + pv.x) / 2 + 4, y: Math.min(hv.y, pv.y) - 30, z };
      case 'actor': return { x: hv.x + 16, y: hv.y + (hv.lift || 0) - 28, z };
      case 'partner': return { x: pv.x + 8, y: pv.y - 30, z };
      case 'partnerWide': return { x: (pv.x - 30 + ex1 + 50) / 2, y: FIGHT_Y - 46, z };
      case 'strike': { const st = V.strikeAt(a); return { x: (st.x + tv.x) / 2, y: tv.y - 34, z }; }
      case 'air': return { x: (pv.x + tv.x) / 2 + 16, y: tv.y - 74, z };
      case 'fieldPair': { const xs = [hv.x, pv.x]; return { x: (Math.min(...xs) + Math.max(...xs)) / 2 + 20, y: FIGHT_Y - 40, z }; }
      default: { const xs = [hv.x, pv.x, ...es.map(u => u.x)]; return { x: (Math.min(...xs) + Math.max(...xs)) / 2 + 10, y: FIGHT_Y - 70, z }; }
    }
  },
  camera(t, V) {
    const S = this.S;
    if (!S || S.returned) return null;
    const P = S.P, q = t - S.t0;
    if (!S.ported) return this.point(V, 'fieldPair', 1.5);
    const sh = P.shots, fin = this.finAt(S) - S.t0;
    let i = 0;
    for (let k = 0; k < sh.length; k++) if (sh[k][0] <= q) i = k;
    // after the last hit, out wide for the finish
    if (q >= fin && sh[i][1] !== 'wide') { const w = this.point(V, 'wide', 1.15), c0 = this.shotAt(V, sh, i, fin); const k = smooth((q - fin) / 0.4); return { x: lerp(c0.x, w.x, k), y: lerp(c0.y, w.y, k), z: lerp(c0.z, w.z, k) }; }
    return this.shotAt(V, sh, i, q);
  },
  shotAt(V, sh, i, q) {
    const s = sh[i], c = this.point(V, s[1], s[2] * (1 + (s[4] || 0) * Math.max(0, q - s[0])));
    if (i > 0 && s[3] > 0 && q - s[0] < s[3]) {
      const p = sh[i - 1], c0 = this.point(V, p[1], p[2] * (1 + (p[4] || 0) * Math.max(0, s[0] - p[0]))), k = smooth((q - s[0]) / s[3]);
      return { x: lerp(c0.x, c.x, k), y: lerp(c0.y, c.y, k), z: lerp(c0.z, c.z, k) };
    }
    return c;
  },
  // how far the cutscene's bars and darkening are in: all the way for the whole scene, out after the way back
  cutK(t) {
    const S = this.S;
    if (!S) return null;
    const inn = smooth((t - S.t0) / 0.3);
    if (!S.returned) return inn;
    return inn * (1 - smooth((t - S.backT) / 0.4));
  },

  // ---------------------------------------------------------------- what is drawn over the stage
  drawUI(t, V) {
    this.drawBadge(t);
    const S = this.S;
    if (!S) return;
    const P = S.P, q = t - S.t0, fin = this.finAt(S);
    // the pop: a white-hot line cuts across on the slant, and the screen flashes once
    if (q >= 0 && q < 0.22) {
      const g = UI.g;
      if (q < 0.08) { g.save(); g.globalAlpha = 0.35 * (1 - q / 0.08); uiBox(0, 0, AW, AH, '#fff4e0'); g.restore(); }
      this.slash(q / 0.22);
    }
    if (S.ported || (S.returned && t < (S.backT || 0) + 0.01)) {
      for (const L of P.lines || []) this.drawLine(t, V, L);
      if (P.title) this.drawTitle(t, P.title);
    }
    if (t >= fin && t < fin + PS_CARD) this.drawCard(t - fin, S);
    this.drawWipe(t - this.portAt(S));
    if (S.fin != null || t >= fin) this.drawWipe(t - this.backAt(S));
  },
  // the pop's cut: a white-hot diagonal line with an ember wake, across the whole screen
  slash(k) {
    const x0 = -40, y0 = AH - 30, x1 = AW + 40, y1 = 30, head = easeOut(Math.min(1, k * 2)), tail = clamp(k * 2 - 0.6, 0, 1);
    const n = 120;
    for (let i = Math.floor(tail * n); i <= Math.floor(head * n); i++) {
      const u = i / n, x = Math.round(lerp(x0, x1, u)), y = Math.round(lerp(y0, y1, u)), hot = head * n - i < 8;
      uiBox(x - 3, y - 1, 7, 3, hot ? '#ffffff' : '#ffd890'); uiBox(x - 4, y + 2, 8, 1, '#ff9a3a');
    }
  },
  // the slabs: c is the time since this wipe began closing (closing PS_WIPE, closed PS_COVER, opening PS_WIPE)
  drawWipe(c) {
    if (c < 0 || c > PS_WIPE * 2 + PS_COVER) return;
    const k = c < PS_WIPE ? easeOut(c / PS_WIPE) : c < PS_WIPE + PS_COVER ? 1 : 1 - easeOut((c - PS_WIPE - PS_COVER) / PS_WIPE);
    const off = (1 - k) * AW * 1.05, closed = c >= PS_WIPE && c < PS_WIPE + PS_COVER;
    for (let y = 0; y < AH; y++) {
      const seam = Math.round(AW / 2 + (AH / 2 - y) * 0.55), L = Math.round(seam - off), R = Math.round(seam + off);
      if (L > 0) { uiBox(0, y, L, 1, (y + Math.floor(L / 8)) % 9 === 0 ? '#140a18' : '#07040b'); uiBox(L - 3, y, 2, 1, '#ff9a3a'); uiBox(L - 1, y, 1, 1, closed ? '#ffffff' : '#ffd890'); }
      if (R < AW) { uiBox(R, y, AW - R, 1, (y + Math.floor(R / 8)) % 9 === 4 ? '#140a18' : '#07040b'); uiBox(R + 1, y, 2, 1, '#ff9a3a'); uiBox(R, y, 1, 1, closed ? '#ffffff' : '#ffd890'); }
    }
  },
  // a line said over the speaker's head: [t, kind, text, how long]
  drawLine(t, V, L) {
    const S = this.S, [at, who, text, dur] = L, q = t - S.t0 - at;
    if (q < 0 || q > dur) return;
    const u = who === S.a.actor.kind ? S.a.actor : S.a.partner, v = V.of(u);
    if (!v) return;
    const p = V.toUI(v.x, v.y - (v.art.tall || 50) - 6), up = uiMotion() ? Math.round(4 * (1 - easeOut(Math.min(1, q / 0.1)))) : 0;
    const s = '"' + text + '"', w = uiTextW(s) + 14, x = clamp(p.x, w / 2 + 4, AW - w / 2 - 4), y = Math.max(52, p.y) + up;
    const col = PS_SAY[who] || PS_SAY.hero;
    // a small sword-cut slab: slanted ends, a line of their colour under it
    for (let j = 0; j < 13; j++) uiBox(Math.round(x - w / 2 + (12 - j) * 0.4), y - 10 + j, w, 1, '#0a060e');
    uiBox(Math.round(x - w / 2), y + 3, w, 1, col.rim);
    uiText(s, x, y, { color: col.text, edge: 'line', align: 'center' });
  },
  // the name, burning in: each part in its own fighter's fire. title: [t, [[text, kind], ...], how long]
  drawTitle(t, T) {
    const S = this.S, [at, parts, life] = T, q = t - S.t0 - at;
    if (q < 0 || q > life || typeof kinWordBurn !== 'function') return;
    const Ns = parts.map(([text, who]) => { const K = KIN_WORD[who] || KIN_WORD.hero; return { text, N: { style: K.style, n: 3, bold: K.bold, cut: K.cut, kin: K }, M: kinMask(text, { style: K.style, n: 3, bold: K.bold, cut: K.cut }) }; });
    const gap = 6, W = Ns.reduce((n, p) => n + p.M.w, 0) + gap * (Ns.length - 1);
    let x = Math.round(AW / 2 - W / 2);
    Ns.forEach((p, i) => { kinWordBurn(UI.g, { text: p.text, life }, p.N, x, 56, Math.max(0, q - i * 0.12), t); x += p.M.w + gap; });
  },
  // the finish: the screen dims, two slanted slabs cut in from opposite sides with their cut-ins, the name, the damage
  drawCard(c, S) {
    const g = UI.g, a = S.a, U = HeroFx.ult, dmg = U && U.a === a ? U.dmg : 0;
    const inK = easeOut(Math.min(1, c / 0.16)), outK = c > PS_CARD - 0.14 ? easeIn((c - PS_CARD + 0.14) / 0.14) : 0;
    g.save(); g.globalAlpha = 0.5 * Math.min(1, c / 0.1) * (1 - outK); uiBox(0, 0, AW, AH, '#05030a'); g.restore();
    const kinds = [a.actor.kind, a.partner.kind], cols = kinds.map(k => PS_SAY[k] || PS_SAY.hero);
    [[96, -1], [214, 1]].forEach(([y, side], i) => {
      const pic = 'cutin.' + kinds[i], S2 = PicArt.has(pic) ? PicArt.size(pic) : { w: AW, h: 44 }, h = S2.h + 8;
      const dx = Math.round(side * (1 - inK) * (AW + 80) - side * outK * (AW + 80));          // in from one side, out the other
      // the slab, leaning: each row a little further over
      for (let j = 0; j < h; j++) uiBox(dx - 30 + Math.round((h - j) * 0.5), y + j, AW + 60, 1, j < 2 || j >= h - 2 ? cols[i].rim : '#06040a');
      g.save(); g.beginPath(); g.rect(0, y + 4, AW, S2.h); g.clip();
      uiPic(pic, dx + Math.round(h * 0.25), y + 4);
      g.restore();
      if (c < 0.1) { g.save(); g.globalAlpha = 0.6 * (1 - c / 0.1); uiBox(0, y, AW, h, '#ffffff'); g.restore(); }
    });
    // the name, and what it did, between them
    const nk = clamp((c - 0.12) / 0.12, 0, 1) * (1 - outK);
    if (nk > 0) {
      g.save(); g.globalAlpha = nk;
      uiText(a.move.name.toUpperCase(), AW / 2, 172, { font: 'M', n: 2, color: '#fff0b8', edge: 'line', align: 'center', track: 3 });
      if (dmg > 0) uiText(dmg.toLocaleString('en-US') + ' DAMAGE', AW / 2, 194, { font: 'M', n: 1, color: '#ffc062', edge: 'line', align: 'center', track: 2 });
      g.restore();
    }
  },
  // (P5R's prompt) when a pair move is ready on the hero's turn, a badge pops up by the menu
  drawBadge(t) {
    const F = App.F;
    if (!F || F.over || F.phase !== 'menu' || !F.turn || F.turn.side !== 'hero' || typeof pairMovesOf !== 'function' || App.noHud) { this.badgeT = null; return; }
    const id = pairMovesOf(F.turn.kind).find(id => !pairWhyNot(F, F.turn, MOVES[id]));
    if (!id) { this.badgeT = null; return; }
    if (this.badgeT == null || t < this.badgeT) this.badgeT = t;
    const q = t - this.badgeT, k = easeOut(Math.min(1, q / 0.16)), m = MOVES[id], p = pairPartner(F, F.turn, m);
    const text = 'PAIR MOVE READY: ' + m.name.toUpperCase(), w = uiTextW(text) + 54, x = Math.round(AW - w - 8 + (1 - k) * (w + 20)), y = 56;
    const hot = q < 0.2 || Math.floor(t * 2) % 2 === 0;
    for (let j = 0; j < 22; j++) uiBox(x + Math.round((21 - j) * 0.4), y + j, w, 1, j < 1 || j > 20 ? (hot ? '#ffd890' : '#ff9a3a') : '#0a060e');
    uiPic('face.' + F.turn.kind + '.ready.20', x + 6, y + 1);
    if (p) uiPic('face.' + p.kind + '.ready.20', x + 22, y + 1);
    uiText(text, x + 46, y + 11, { color: hot ? '#fff0b8' : '#ffc062', edge: 'line' });
    uiText('in Skills', x + 46, y + 19, { color: HY.faint });
    if (q < 0.1) { const g = UI.g; g.save(); g.globalAlpha = 0.6 * (1 - q / 0.1); uiBox(x, y, w, 22, '#ffffff'); g.restore(); }
  },
};
const PS_SAY = {
  hero: { text: '#ffe0a8', rim: '#e8642a' },
  mage: { text: '#ffd0e4', rim: '#d0507e' },
  duelist: { text: '#e4d8ff', rim: '#7a48e4' },
  archer: { text: '#e4f8c8', rim: '#46a42c' },
  healer: { text: '#fff0c4', rim: '#eca032' },
};

// ---------------------------------------------------------------- hooks
(function () {
  // the view: the hidden stay hidden (drawn, lit, their stars); the scene steps after the view each frame
  const vDraw = View.draw, vGlows = View.glows, vFx = View.drawFx, vUpd = View.update;
  const only = (V, f) => { if (!PairScene.S || !PairScene.S.hidden) return f(); const all = V.vis; V.vis = all.filter(v => !PairScene.hides(v.u)); try { return f(); } finally { V.vis = all; } };
  View.draw = function (g, t) { return only(this, () => vDraw.call(this, g, t)); };
  View.glows = function (t) { return only(this, () => vGlows.call(this, t)); };
  View.drawFx = function (q, t) { return only(this, () => vFx.call(this, q, t)); };
  View.update = function (t) { vUpd.call(this, t); PairScene.tick(this, t); };
  if (typeof HeroFx !== 'undefined') {
    const hCam = HeroFx.camera, hCut = HeroFx.cut, hUI = HeroFx.drawUI, hExit = HeroFx.exitAt, hDark = HeroFx.dark;
    // the stage is darkened behind an ultimate; in a pair's area it is the scene, so only a little (and the cutscene's
    // state is kept to the end of the scene: HeroFx.dark lets it go 1.2 s after the last hit)
    HeroFx.dark = function (t) { const S = PairScene.S; if (S && this.ult && this.ult.a === S.a) return (S.ported ? 0.1 : 0.68) * PairScene.cutK(t); return hDark.call(this, t); };
    HeroFx.camera = function (t, V, base) { const S = PairScene.S; if (S && this.ult && this.ult.a === S.a && !S.returned) { const c = PairScene.camera(t, V); if (c) return c; } return hCam.call(this, t, V, base); };
    HeroFx.cut = function (t) { const S = PairScene.S; if (S && this.ult && this.ult.a === S.a) return PairScene.cutK(t); return hCut.call(this, t); };
    HeroFx.drawUI = function (t) { hUI.call(this, t); PairScene.drawUI(t, View); };
    // the banner and the cut-ins leave as the slabs close
    HeroFx.exitAt = function (a) { return PairScene.of(a) ? a.t0 + a.move.pair.bannerOut : hExit.call(this, a); };
  }
})();
// each pair move's lengths, for the engine
if (typeof PAIR_MOVES !== 'undefined') for (const id of Object.values(PAIR_MOVES)) if (MOVES[id] && MOVES[id].pair && MOVES[id].pair.area) psTimes(MOVES[id].pair);
