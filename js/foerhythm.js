'use strict';
// An enemy's hits don't come at the same waits every time (polish, 2026-12-23). A hundred and eighty enemy moves had hits evenly spaced, the same
// each time they were used: blocked by counting after the second go. From the second area on, and for area 1's elites once its first act is
// over, the wait before one of the hits is sometimes longer. Never shorter, so nothing comes faster than it was drawn. The body still
// says when: every one of these moves swings from its own drawing of the blow (tools/hitsync.js --rhythm=1,0.3 checked them), so the enemy
// holds its pose and then strikes with the same snap as always.
//   - the first time a move is used in a fight, a common enemy does it as it always was: that is the one to learn from
//   - never the same way three times running
// A new enemy move belongs here when its waits are even and it passes that check. The bosses have beats of their own (dealer-moves.js,
// magistrate-moves.js).
const FOE_RHYTHM = {};
{
  // three hits or more
  ('shSpin ajKick cbSlag cbBlowout esSparks esBellows esSlag rbFault pgMill pgYoke pgShake pgThunder pgRoad glPick glSpill dcTurn ewBreath rfSweep rfShriek rfFall qxSpin syTimber krRoll flkHand wickRules bzShovel bzOffer toadStack stiltRake '
    + 'stiltPogo stiltFeet dmanRide strdRoll strdBolt cnrScatter glwFlare bdcKneel lmtCircle swpFeet swpSpring swpFire rmpSwing rmpRock gltLick gltRoll gltBreath gltHeart ancSweep rtgDrip tthShort cblPoint cblScatter cgnDrag skfWake '
    + 'skfCapsize svyBook svyLevel svyFault dvrBubble dvrBends dvrPend dvrPress dvrCut snfSmoke qutGone slpSigh oflHeroChain oflBlazingRush oflNot twsBack twsStep dkBreath dkThrash tmFire tmDance amHowl apFuse apCross ceCoil ceWhip ceLive '
    + 'ceRain ceDis tnRust tnSweep hkToss hkBlades hkCall hkSlide hkMelt hkRoll lcWheel lcBreath lcLine').split(' ').forEach(id => { FOE_RHYTHM[id] = 3; });
  // two
  ('gmBarge huLash esKick esCast esBlade pgGrave dcStep rfSnatch ogBat sqRoll sqRide qxSplit mlLever hoStep flkJaw flkWheel toadExpress strdKick cdrFlat glwSnap cwdYank cwdSlack cwdDrop lmtClip swpSwat rmpHook gltPaw ancHaul rtgWhip rtgReach '
    + 'tthWeigh cgnShift skfPole svyPlumb dvrBoots dvrClaw snfTrim snfLid ctrCarry ctrStand rgwCross rgwReach splAnother splLean qutTwo slpEar oflRisingEmber oflCinderWheel oflSearBrand twsHand twsYours twsWait tmLash amEyes apRing apCloth ceLash '
    + 'lcDouble').split(' ').forEach(id => { FOE_RHYTHM[id] = 2; });
}
const FOE_HOLD = 0.4;          // (seconds: long enough to be seen on the body, short enough to be waited for)
// the ways a move can go: how much longer each wait is. gaps: the waits as they are drawn
function foeWays(gaps, elite) {
  const n = gaps.length, h = Math.min(FOE_HOLD, Math.max(0.3, gaps[n - 1] * 0.75)), one = i => gaps.map((g, j) => (j === i ? h : 0)), W = [gaps.map(() => 0), one(n - 1)];
  if (elite && n > 1) W.push(one(0)); if (elite && n > 2) W.push(gaps.map((g, j) => (j === 0 || j === n - 1 ? h * 0.8 : 0)));
  return W;
}
function foeRhythm(F, a) {
  const B = a.blows, T = typeof window !== 'undefined' && window.RHYTHM_TEST; if (B.length < 2) return;
  if (T && T.d) { for (let i = T.i; i < B.length; i++) B[i].L += T.d; return; }          // (tools/hitsync.js --rhythm)
  if (!FOE_RHYTHM[a.id]) return; const D = F.def || {}, elite = typeof foeRank === 'function' ? foeRank(a.actor.kind) === 1 : !!(KITS[a.actor.kind] || {}).elite, on = (D.area || 1) > 1 || (elite && (D.act || 1) > 1); if (!on && !T) return;
  const g = B.slice(1).map((b, i) => b.L - B[i].L); if (g.some(x => x < 0.2)) return;          // (hits thrown together stay together)
  const W = foeWays(g, elite), M = F.rhyWas || (F.rhyWas = {}), k = a.actor.kind + a.id, was = M[k] || (M[k] = []), R = F.rhyRng || (F.rhyRng = makeRng((Math.imul(F.seed || 1, 1597334677) ^ 0x3b9aca07) >>> 0));
  let w = T ? T.way : !was.length && !elite ? 0 : Math.floor(R() * W.length); if (!T && was.length > 1 && was[was.length - 1] === w && was[was.length - 2] === w) w = (w + 1) % W.length;
  was.push(w); let s = 0; (W[w] || W[0]).forEach((x, i) => { s += x; B[i + 1].L += s; }); a.rhythm = w;
}
