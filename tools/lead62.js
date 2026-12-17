'use strict';
// (plan 62, step 2) Where a fighter leads with, and where its body is, in one pose: the "leading point" the seven checks
// measure (the tip, the fist, the horn, the casting hand) and the hips. Shared by tools/motion62.html (the measuring page)
// and tools/film.html's &tipdot=1 (the dot and path line on tools/compare.html).
//
// Everything is in the art's own picture, before it is turned round: the origin is the anchor on the floor, right is +x,
// down is +y, in stage pixels (a finer sprite, st.sc, is scaled back). fwd is the way the art faces in that picture.
//
// Each art can name its own leading point in LEAD62_ARTS below (or with A.lead(p) on the art itself). An art that names
// none leads with its weapon edge's far end if it has one (A.edge), else with the drawn pixel furthest forward. The body
// is the middle of the drawn shape (its weight); its height is the art's own hips where it names them (LEAD62_ARTS hips),
// else the middle of the shape too (the top of the shape is no good: a raised sword or arm is the top). Down is +y.
const LEAD62_ARTS = {
  // Ash, sculpted: the sword's point (the study reads ART.heroGC.edge(p) the same way)
  // (hips: his stance's hip height and how far forward they are, lifted by a jump as his drawing is)
  heroGC: { lead: (A, p) => { const e = A.edge(p); return e && e.length ? e[e.length - 1] : null; }, what: 'sword point',
    hips: p => ({ x: p.stf || 0, y: -((p.sth || 0) + 0.8 * (p.air || 0)) }) },
  // Simon: the rapier's point
  duelist: { lead: (A, p) => { const e = A.edge(p); return e && e.length ? e[e.length - 1] : null; }, what: 'rapier point',
    hips: p => ({ x: p.hx || 0, y: (p.drop || 0) - (p.air || 0) }) },
  // (step 5) Tess leads with her bow hand, Sophie with her casting hand, Celestia with her staff's head (their own rigs)
  archer: { lead: (A, p) => typeof archRig === 'function' ? archRig(p).handL : null, what: 'bow hand' },
  mage: { lead: (A, p) => typeof mageRig === 'function' ? mageRig(p).handL : null, what: 'casting hand' },
  healer: { lead: (A, p) => typeof healRig === 'function' ? healRig(p).top : null, what: 'staff head' },
  // (step 7) the sword and weapon foes: what each one strikes with, from its own rig (the rival, the Ash Pilgrim and the Ash
  // Painter name their edge already). The rest of the people lead with the hand that holds the thing.
  thknight: { lead: (A, p) => tnRig(p).tip, what: 'sword point' },
  lancer: { lead: (A, p) => lcRig(p).tip, what: 'lance point' },
  hmail: { lead: (A, p) => hmlRig(p).tip, what: 'blade point' },
  stilt2: { lead: (A, p) => stwRig(p).tip, what: 'iron point' },
  smith: { lead: (A, p) => esRig(p).face, what: 'hammer face' },
  brazier: { lead: (A, p) => bzRig(p).blade, what: 'blade' },
  quarryox: { lead: (A, p) => qxRig(p).head, what: 'hammer head' },
  sackhead: { lead: (A, p) => sqRig(p).hook, what: 'hook' },
  doorman: { lead: (A, p) => dmnRig(p).head, what: 'axe head' },
  rodbearer: { lead: (A, p) => rbRig(p).rod(p.rt), what: 'rod tip' },
  gleaner: { lead: (A, p) => { const G = gleRig(p); return G.jaw || G.hand; }, what: 'jaw' },
  ashwalker: { lead: (A, p) => awRig(p).at(AW_TIP), what: 'glaive tip' },
  ogre: { lead: (A, p) => ogRig(p).at(OG_CLUB), what: 'club head' },
  netter: { lead: (A, p) => ntRig(p).point, what: 'pole point' },
  lamplighter: { lead: (A, p) => wickRig(p).bell, what: 'bell' },
  stormdancer: { lead: (A, p) => sdFanTip(sdRig(p), p), what: 'fan tip' },
  bwtall: { lead: (A, p) => bwTallRig(p).mouth, what: 'bell mouth' },
  bwquick: { lead: (A, p) => bwQuickRig(p).bN.mouth, what: 'bell mouth' },
  stranger: { lead: (A, p) => ksRig(p).lamp, what: 'lantern' },
  kegrunner: { lead: (A, p) => krRig(p).hand, what: 'hand' },
  miller: { lead: (A, p) => mlRig(p).barB, what: 'bar end' },
  tamer: { lead: (A, p) => tmRig(p).hand, what: 'whip hand' },
};
// (step 7) the people among the foes stand on the party's body (castRig, js/cast.js: the hips are drop below their rest
// height, less air), so their hips are read from it, not from the middle of the drawing (a raised weapon lifts that)
for (const k of ['rivalGC', 'stranger', 'pilgrim', 'thknight', 'lancer', 'smith', 'stormdancer', 'bwtall', 'bwquick', 'ashwalker', 'rodbearer',
  'gleaner', 'sackhead', 'quarryox', 'miller', 'netter', 'kegrunner', 'lamplighter', 'brazier', 'tamer', 'ashpainter', 'ogre']) {
  const o = LEAD62_ARTS[k] = LEAD62_ARTS[k] || { lead: null };
  if (!o.lead) delete o.lead;
  o.hips = p => (typeof p.drop === 'number' ? { x: p.hx || 0, y: p.drop - (p.air || 0) } : null);
}
// (the Hollow Mail and the Doorman carry their bodies on by (up), the Stilt-walker on hip (its height): js/foes/hollowmail.js, doorman.js, stiltwalker.js)
for (const k of ['hmail', 'doorman']) (LEAD62_ARTS[k] = LEAD62_ARTS[k] || {}).hips = p => (typeof p.by === 'number' ? { x: p.bx || 0, y: -p.by } : null);
(LEAD62_ARTS.stilt2 = LEAD62_ARTS.stilt2 || {}).hips = p => (typeof p.hip === 'number' ? { x: p.bx || 0, y: -p.hip - (p.air || 0) } : null);

const Lead62 = {
  fwd(A) { return A && A.facing === 'left' ? -1 : 1; },
  // the drawn shape: furthest-forward pixel, centre of mass, top; null if nothing is drawn
  sil(A, p) {
    const st = {};
    try { A.draw(Object.assign({}, p), st, {}); } catch (e) { return null; }
    if (!st.c || !st.w || !st.h) return null;
    const sc = st.sc || 1, f = this.fwd(A);
    let d;
    try { d = st.c.getContext('2d').getImageData(0, 0, st.w, st.h).data; } catch (e) { return null; }
    let n = 0, sx = 0, sy = 0, top = Infinity, best = -Infinity, ly = [];
    for (let j = 0; j < st.h; j++) for (let i = 0; i < st.w; i++) {
      if (d[(j * st.w + i) * 4 + 3] < 128) continue;
      const x = (st.ox + i + 0.5) * sc, y = (st.oy + j + 0.5) * sc;
      n++; sx += x; sy += y; if (y < top) top = y;
      const a = x * f;
      if (a > best + 0.5 * sc) { best = a; ly = [y]; } else if (a > best - 0.5 * sc) ly.push(y);
    }
    if (!n) return null;
    ly.sort((a, b) => a - b);
    return { lead: { x: best * f, y: ly[ly.length >> 1] }, body: { x: sx / n, y: sy / n }, top };
  },
  // { lead, body, top, src } for art A (an ART entry) named art (its key in ART) in pose p
  at(A, art, p) {
    const s = this.sil(A, p), own = LEAD62_ARTS[art];
    let lead = null, src = 'shape';
    try {
      if (A.lead) { lead = A.lead(p); src = 'art'; }
      else if (own && own.lead) { lead = own.lead(A, p); src = own.what; }
      else if (A.edge) { const e = A.edge(p); if (e && e.length && e[e.length - 1] && isFinite(e[e.length - 1].x)) { lead = e[e.length - 1]; src = 'edge'; } }
    } catch (e) { lead = null; }
    if (!lead || !isFinite(lead.x) || !isFinite(lead.y)) { lead = s ? s.lead : null; src = 'shape'; }
    let hips = null; try { if (own && own.hips) hips = own.hips(p); } catch (e) {}
    if (!hips && s) hips = s.body;
    return { lead: lead && { x: lead.x, y: lead.y }, body: s ? s.body : null, top: hips ? hips.y : null, hips, src };
  },
};
if (typeof window !== 'undefined') { window.Lead62 = Lead62; window.LEAD62_ARTS = LEAD62_ARTS; }
