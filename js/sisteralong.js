'use strict';
// HIS SISTER IN THE CLIMBER'S AND THE JUGGLER'S SCENES, AND WALKING INTO AN ACT (2026-12-24). In area 4 she walks with them, so she is there when they meet somebody
// (js/scene-room.js, js/scene-square.js; the Tailor's has her already, js/scene-thread.js). She says nothing here and nothing waits for her: she
// comes in behind Ash, gets down when the pack comes round, sits on the ground for the soup and for the show, and goes past on tiptoe
// with everyone else. Only where she's solid: area 4. &sis=1 on a film page brings her along.

const sisWith = () => !!(window.SIS_WITH || (Run.s && Run.s.act >= 10 && Run.s.act <= 12 && !Run.s.sisAway));          // (SisStep.here() waits for the run's first fight; a scene can come before that)
const SIS_ALONG = {
  room: { stop: [340, 270], seat: [358, 263] },          // (the end of the log, on the sand)
  arrive: { stop: [280, 280] },          // (out in front, where she always is)
  square: { stop: [326, 285], seat: [322, 301] },          // (in front of the chairs, as near as she can get)
};
{
  const run = (p, C, t, much) => { const A = SIS_POSES; if (!(C.on > 0.01)) return p; const ph = (C.gone / 17) % 2, u = ph < 1 ? smooth(ph) : 1 - smooth(ph - 1); return poseMix(p, poseMix(A.runA, A.runB, u), much * smooth(clamp(C.on * 1.6, 0, 1))); };
  const along = (R, W, o, st = 'start') => {
    const start0 = R[st], place0 = R.place, sprite0 = R.sprite;
    R[st] = function () { const r = start0.apply(this, arguments); if ((!o.if || o.if()) && sisWith() && typeof ART !== 'undefined' && ART.sister && !this.kinds.includes('sister')) this.kinds.splice(this.kinds.length - 1, 0, 'sister'); return r; };
    R.place = function (k, t) { return k === 'sister' ? Object.assign(o.place.call(this, W, t), { dir: 1 }) : place0.call(this, k, t); };
    R.sprite = function (k, t) {
      if (k !== 'sister') return sprite0.apply(this, arguments);
      const A = ART.sister, C = this.P.sister, S = this.seats.sister = this.seats.sister || { v: { x: 0, y: 0, lift: 0, u: { id: 9, side: 'hero', kind: 'sister' } }, st: {} }, v = S.v, P = SIS_POSES;
      let p = run(Object.assign({}, P.idle), C, t, (S.fast = lerp(S.fast || 0, S.px != null && t > S.t && (C.x - S.px) / (t - S.t) > 75 ? 1 : 0, 0.2)) * 0.58 + 0.42);          // (at a walk she only leans a little; the whole run is for when they bolt)
      const D = o.down.call(this, t), sit = clamp(D.sit || 0, 0, 1), kn = clamp(D.low || 0, 0, 1); if (kn > 0 && P.kneel) p = poseMix(p, P.kneel, kn); if (sit > 0) p = poseMix(p, D.look > 0 ? poseMix(P.c4Sit, P.c4Look, D.look) : P.c4Sit, sit); p = Object.assign({}, p);
      if (D.bowl > 0 && this.bowls) this.bowls.sister = { x: C.x - 1 - (D.sip || 0), y: C.y - 7 - 10 * (D.sip || 0) };
      if (S.t != null && t < S.t) v.gc = null; S.t = t; S.px = C.x; v.x = C.x; v.y = C.y; v.lift = 0; v.flip = false; const live = A.live(v, p, t, null, null); if (live.key !== S.key) { S.key = live.key; A.draw(p, S.st, { live }); if (o.dim && S.st.c) { const q = S.st.c.getContext('2d'); q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-atop'; q.fillStyle = o.dim; q.fillRect(0, 0, S.st.c.width, S.st.c.height); q.restore(); } } return S.st;          // (on Ash's own kind of rig: stepped every frame, as a fight does it)
    };
  };
  if (typeof RoomTwo !== 'undefined') { const soup0 = RoomTwo.soup; RoomTwo.soup = function () { const L = soup0.apply(this, arguments); if (this.kinds.includes('sister')) for (const l of L) if (l.id === 'bowls') l.text = l.text.replace('six', 'seven'); return L; }; }          // (one each, and one for the Climber)
  if (typeof RoomTwo !== 'undefined') along(RoomTwo, SIS_ALONG.room, {
    place({ stop: [x, y], seat }, t) {
      const T = this.T;
      if (this.go === 'soup' && t > T.sit) return this.walk(t, T.sit + 0.6, [[x, y], [lerp(x, seat[0], 0.5), lerp(y, seat[1], 0.4)], seat], 34);
      if ((this.go === 'walk' || this.go === 'pass2') && t > T.past) return this.walk(t, T.past + 0.5, [[x, y], [x + 104, 300], [x + (this.go === 'walk' ? 272 : 500), 304]], 52);
      return this.walk(t, T.walk - 0.08, [[x - 150, y + 6], [x - 60, y + 3], [x, y]], XR.V);
    },
    down(t) { const C = this.P.sister; return { low: 0.9 * this.low('hero', t), sit: this.go === 'soup' && t > this.T.sit + 0.6 && C.done ? this.up(t, this.T.sit + 0.6 + Math.hypot(SIS_ALONG.room.seat[0] - SIS_ALONG.room.stop[0], SIS_ALONG.room.seat[1] - SIS_ALONG.room.stop[1]) / 34 + 0.1, 0.45) : 0, look: 0.6 * this.ev(t, this.St('map'), this.En('map') + 1, 0.4, 0.5), ...(this.go === 'soup' && this.T.got && t > (this.T.got.sister = Math.max(...RM_ROW.filter(k => this.here(k)).map(k => this.T.got[k] || 0)) + 0.4) ? { bowl: this.up(t, this.T.got.sister, 0.2), sip: t < this.T.up ? this.ev((t + 0.6) % 1.9, 0.5, 1.2, 0.2, 0.25) : 0 } : {}) }; },          // (the last one down the row; she drinks it quicker than anybody)
  });
  if (typeof Square !== 'undefined') along(Square, SIS_ALONG.square, {
    dim: 'rgba(30,18,72,0.3)',          // (all white as she is, the stage's lamps burn her out)
    place({ stop: [x, y], seat }, t) {
      const T = this.T;
      if (this.go === 'fight' && t > T.sit) { if (t > T.up + 0.5) return this.walk(t, T.up + 0.5, [seat, [seat[0] - 14, seat[1] + 2]], 24); return this.walk(t, T.sit + 0.15, [[x, y], [x + 1, y + 8], seat], 14); }
      if (this.go === 'walk' && t > T.past) { const X = x + 92; if (t > T.run + 0.2) return this.walk(t, T.run + 0.2, [[X + 30, 316], [X + 200, 314], [X + 440, 312]], XR.V * 3.3); if (t > T.on + 0.4) return this.walk(t, T.on + 0.4, [[X, 315], [X + 30, 316]], 22); return this.walk(t, T.past + 0.4, [[x, y], [x + 22, 309], [X, 316]], 36); }
      return this.walk(t, T.walk - 0.08, [[x - 150, y + 18], [x - 60, y + 12], [x, y]], XR.V);
    },
    down(t) { const T = this.T, at = T.sit + 0.15 + 1.35; return { low: this.low('hero', t), sit: this.go === 'fight' && t > at && this.P.sister.done ? this.up(t, at, 0.4) * (1 - this.up(t, T.up + 0.1, 0.4)) : 0, look: 0.5 + 0.4 * Math.sin(t * 1.3) }; },
  });
  // the walk into a new act (js/arrive.js), once she's one of them: the first act of area 4 opens with her coming down, so not there
  if (typeof ActArrive !== 'undefined') along(ActArrive, SIS_ALONG.arrive, {
    if: () => !!(window.SIS_WITH || (Run.s && Run.s.act > 10)),
    place({ stop: [x, y] }, t) { return this.walk(t + 0.5, 0.05, [[x - 118, y + 2], [x - 20, y - 1], [x + 60, y + 1], [x + 220, y]], ARR.V); },
    down() { return {}; },
  }, 'begin');
}
