'use strict';
// Area 5 (docs/plan/77-area-5-enemies.md, duel 4): what the rival does once a run after the race over the roofs.
// ================================================================ HE WAS PASSING: once a run, a hit that would have knocked Ash out hits him instead
const RTP_FROM = 13;
const rtpDue = (F, u) => typeof Run !== 'undefined' && Run.s && Run.s.act >= RTP_FROM && !Run.s.rtpUsed && !Run.s.rivalAway && !F.sim && u.kind === 'hero' && F.units.every(q => !/^rival/.test(q.kind)) && (b => !!(b && (b.won || b.lost)))(typeof Bank !== 'undefined' && Bank.story && Bank.story.rival4);
if (typeof cqGuarded === 'function') {
  const g0 = cqGuarded; cqGuarded = function (F, a, b, dmg, g) {
    const n = g0.apply(this, arguments), u = b && b.target || a.target; if (!u || u.side !== 'hero') return n;
    if (F.rtpAct && F.rtpAct === a && u.kind === 'hero') { fightEmit(F, 'boonHit', { unit: u, from: a.actor, dmg: 0, kind: 'passing', more: true }); return 0; }          // (the rest of that attack too)
    if (n > 0 && u.hp > 0 && n >= u.hp + (u.ward ? u.ward.n : 0) && !(u.fx && u.fx.revive) && rtpDue(F, u)) { Run.s.rtpUsed = true; F.rtpAct = a; fightEmit(F, 'boonHit', { unit: u, from: a.actor, dmg: 0, kind: 'passing' }); return 0; }
    return n;
  };
}
if (typeof BoonPop !== 'undefined') {
  const body = { st: {}, m: {}, key: null, flip(a, b) { if (!a.c) return; const c = b.c = b.c || document.createElement('canvas'); if (c.width !== a.w || c.height !== a.h) { c.width = a.w; c.height = a.h; } const q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, a.w, a.h); q.setTransform(-1, 0, 0, 1, a.w, 0); q.drawImage(a.c, 0, 0, a.w, a.h, 0, 0, a.w, a.h); b.w = a.w; b.h = a.h; b.ox = -a.ox - a.w; b.oy = a.oy; } };
  const draw = (q, x, y, pose, t, flip) => {
    const A = ART.rival || ART.rivalGC; if (!A) return; const p = Object.assign({}, A.poses[pose] || A.poses.idle), key = pose + (t * 12 | 0); if (body.key !== key) { body.key = key; const cl = A.cloth ? clothRest(A.cloth(p, t)) : null; A.draw(p, body.st, cl ? { cloth: cl } : {}); body.flip(body.st, body.m); }
    const S = flip ? body.m : body.st; if (S.c) q.drawImage(S.c, 0, 0, S.w, S.h, Math.round(x + S.ox), Math.round(y + S.oy), S.w, S.h);
  };
  const ev0 = BoonPop.event; BoonPop.event = function (V, e) {
    if (e.type !== 'boonHit' || e.kind !== 'passing') return ev0.apply(this, arguments);
    const t = e.t, u = e.unit, X = u.x + 24, Y = u.y + 3, spark = T => { if (typeof Fx !== 'undefined' && Fx.sparks) Fx.sparks({ x: X + 12, y: Y - 26, dir: 1, n: 12, t0: T }); V.shake = { t0: T, amp: 3, len: 0.2 }; Sfx.play('guardClean', Math.max(0, T - V.F.t)); };
    spark(t); if (e.more && V.rtp) { V.rtp.hit = t; V.rtp.t1 = t + 2.7; return; }
    const S = V.rtp = { hit: t, t0: t, t1: t + 2.7 }; if (!V.props) V.props = [];
    V.props.push({ F: V.F, t0: t - 0.01, get t1() { return S.t1; }, y: T => (T - S.hit > 1.75 ? Y - 15.5 : Y + 0.5), draw: (q, T) => {
      const a = T - S.t0, z = T - S.hit; let x = X, y = Y, pose = 'parry', flip = true;
      if (a < 0.05) { x = X - 40 * (1 - a / 0.05); pose = 'dash'; } else if (z < 0.5) x = X + 7 * Math.exp(-z * 9) * -1; else if (z < 1.5) pose = 'home'; else { const k = z - 1.5; x = X - 40 * k - 260 * k * k; y = Y - 16 * smooth(clamp(k * 3, 0, 1)); pose = Math.floor(k * 9) % 2 ? 'riG' : 'dash'; flip = false; }
      draw(q, x, y, pose, T, flip);
    } });
    S.say = [X, Y - 60, t + 0.55, V.F];
  };
  // what he says, over his head for as long as he stands there
  const pd0 = BoonPop.draw; BoonPop.draw = function (t) { const r = pd0.apply(this, arguments), S = View.rtp, q = S && S.say; if (q && q[3] === View.F && t > q[2] && t < S.hit + 1.5) { const [x, y] = (p => [p.x, p.y])(View.toUI(q[0], q[1])), n = Math.floor((t - q[2]) * 40); txt(UI.g, 'I WAS PASSING.'.slice(0, n), Math.round(x - 14 * 6 / 2), Math.round(y), 1, CREAM, { outline: INK }); } return r; };
}
