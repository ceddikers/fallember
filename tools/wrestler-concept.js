'use strict';
// Plan 52's look sheet: the Wrestler's three costumes on the one rig, as kinds of their own (wrA, wrB, wrC). Not loaded by the game:
// tools/wrestler.html. python tools/mklooks.py OUT.png wrestler ridge "wrA:A  The Herder,wrB:B  The Champion,wrC:C  The Old Bear" "idle:At rest,wrBoth:Make Room"
for (const L of ['A', 'B', 'C']) {
  KITS['wr' + L] = Object.assign({}, KITS.wrestler, { art: 'wr' + L });
  ART['wr' + L] = Object.assign({}, ART.wrestler, { poses: Object.assign({}, WRS_POSES), draw(p, st, o = {}) { return ART.wrestler.draw(p, st, Object.assign({}, o, { look: L })); } });
  Object.defineProperty(ART['wr' + L].poses, '_sm', { value: WRS_POSES._sm, configurable: true, writable: true });
}
{ const ic0 = View.idleCtx; View.idleCtx = function (v) { const c = ic0.call(this, v); if (/^wr[ABC]$/.test(v.u.kind)) c.wrsV = v; return c; }; }
