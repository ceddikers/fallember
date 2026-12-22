'use strict';
// The rival, duel 3 (plan 54 section 1): everything seen and heard. His rules and moves are in js/foes/rival3-moves.js, his
// poses, second sword and paths in js/foes/rival3-poses.js, the place in js/fields-bridge.js.
//
//  1. THE STAGE      rv3Stage, each frame: the bridge sliding with the ground won and lost, streaking past on the run, its
//                    four chains breaking, the fall through the cloud, and the other sky that is there when it clears
//  2. BODIES         where he and the hero are off the straight line (View.posHook), and the hero's own running, floating
//                    and One Cut poses (View.poseOf)
//  3. LIGHTNING      three kinds, never mixed. His is gold. The sky's is white and blue. His ember's, from the fall on, is a
//                    dimmer gold and late.
//  4. THE MOVES      rv3Fx: each move's own trails, lines and bolts
//  5. LOCKS, ONE CUT the camera, the presses, what the engine says happened
//  6. THE INTERFACE  the lantern marks, the trap's icon; then his sounds

const RV3_SKY = ['#1a2440', '#4a6ab0', '#a8c0f8', '#e8f0ff', '#ffffff'];          // the storm's own lightning
const RV3_DIM = ['#2a1a06', '#6a4410', '#b88a34', '#e0c078', '#fff0c8'];           // his ember, dragging
const RV3_FIRE = ['#ffffff', '#ffe0a0', '#ff9a30', '#d8461a', '#6a1410'];          // the hero's
const RV3_WH = [220, 232, 255];
const rv3Act = F => { const a = F && F.act; return a && rv3Of(a.actor) ? a : null; };

// ================================================================ 1. the stage
// the chains he breaks, by place: far left, far right, then the two in the middle
const rv3Chains = () => { const c = Math.round(BridgeSpan.to); return [c - 1, c + 2, c, c + 1]; };
function rv3Stage(V, t) {
  const F = V.F, S = BridgeSpan;
  S.clock = t;
  const r = rv3In(F), R = r && r.mem.rv3, a = rv3Act(F), q = a ? t - a.t0 : 0, m = a && a.move;
  S.extra = 0; S.rush = 0; S.fallK = 0; S.white = 0; S.bob = 0; S.tilt = 0;
  const storm = () => { if (Stage.field !== 'bridgestorm') { Stage.use('bridgestorm'); const w = S.white; S.reset(RV3.stormLanterns, 2); S.white = w; } };
  if ((R && R.round >= 2 && !(m && m.fall)) || (!R && (F.def.rv3round || 1) >= 2)) storm();
  if (R && !(m && m.fall)) S.to = clamp(R.g, 0, R.gMax);
  if (Stage.field === 'bridgestorm') S.tilt += 2.4 * Math.sin(t * 0.55);
  if (typeof OneCut !== 'undefined') OneCut.span(S, t);
  // the run: lantern after lantern going by (a whole number of them, so it ends where it began), easing to a stop on the
  // planted foot
  if (m && m.run && q > 0.46 && q < 3.25) {
    const u = (q - 0.46) / 2.79, D = 7 * (u < 0.15 ? u * u / 0.3 : u < 0.8 ? u - 0.075 : 0.725 + (u - 0.8) * (1 - (u - 0.8) / 0.4)) / 0.825;
    S.extra = D >= 6.999 ? 0 : -(D % 1);
    S.rush = 0.55 * clamp(Math.min((q - 0.46) / 0.3, (2.95 - q) / 0.4), 0, 1); S.gold = [];
  }
  // the fall
  if (m && m.fall) {
    const C = a.rv3chains || (a.rv3chains = rv3Chains());
    [1.4, 1.9, 2.4, 2.9].forEach((T, i) => {
      if (q < 3.38 && q > T - 0.5) S.broke[C[i]] = a.t0 + T;
      const d = q - T;
      if (d > 0 && q < 3.4) { const k = Math.exp(-d * 5); S.bob += 5 * Math.abs(Math.sin(d * 22)) * k; S.tilt += [9, -11, 8, 0][i] * (1 - Math.exp(-d * 9)) + 5 * Math.sin(d * 24) * k; }
    });
    const f = smooth(clamp((q - 2.92) / 0.4, 0, 1)) * (1 - smooth(clamp((q - 6.16) / 0.14, 0, 1)));
    if (q > 2.9) { S.fallK = f; S.rush = f; S.bob += 22 * f + 3 * Math.sin(t * 9) * f; S.tilt += 12 * Math.sin((q - 2.9) * 1.7) * f; }
    S.white = clamp(Math.min((q - 3.06) / 0.26, (3.86 - q) / 0.34), 0, 1);
    if (q >= 3.38) storm();
    if (q > 6.3) { const d = q - 6.3; S.bob += 13 * Math.exp(-d * 4.2) * Math.cos(d * 15); S.tilt += 8 * Math.exp(-d * 3) * Math.sin(d * 11); }
  }
  // lit lanterns go back to being lanterns after the move
  if (S.gold.length && !(m && m.row) && (S.goldOff == null || t > S.goldOff)) S.gold = [];
  // the first time his pose is a trap, one of the others sees the hand
  if (R && R.trap && R.trapFirst != null && V.rv3Told !== F) {
    V.rv3Told = F; const w = F.living('hero').find(u => u.kind === 'duelist');
    if (w) rv2Say(V, w, 'Hand\'s on the scabbard. Don\'t.', t + 0.4, 2.2, { color: '#e2ccff' });
  }
  if (R) rv3Smoulder(V, F, r, R, t);
}
// smoke off his burned sleeve, and the ember's blade spitting while it has his arm
function rv3Smoulder(V, F, r, R, t) {
  const v = V.of(r), st = V.rv3st = V.rv3st && V.rv3st.F === F ? V.rv3st : { F, n: 0 };
  if (R.round !== 3 || r.down || t <= st.n) return;
  st.n = t + 0.5 + 0.4 * hash2(Math.floor(t * 5), 1, 3341);
  Fx.kind('rv3Smoke', { x: v.x - (v.flip ? -4 : 4), y: v.y + v.lift - 30, t0: t, life: 1.1, seed: Math.floor(t * 30) % 97 });
  const B = v.rv3Edge2;
  if (r.stance === 'r3Wrench' && B) Fx.kind('trBolt', { bolts: [[B.x0, B.y0, B.x1, B.y1]], seed: Math.floor(t * 7), sp: 1.3, pal: RV_EL, thin: true, max: 2, t0: t, life: 0.2 });
}

// ================================================================ 2. where the hero is, and his body
function rv3HeroPos(V, a, t) {
  const m = a.move, q = t - a.t0, h = a.target, y = h.y, x = h.x;
  if (m.one) return rv3OneAt(V, a, t, false);
  // driven back along the bridge, in short skips, his sword up
  if (m.run && q > 0.5 && q < 3.0) { const k = clamp(Math.min((q - 0.5) / 0.2, (3.0 - q) / 0.3), 0, 1); return { x: x - Math.round(5 * k), y, up: Math.round(4 * k * Math.abs(Math.sin(q * 8.2))) }; }
  // off his feet
  if (m.fall) return rv3Track([[2.94, x, y, 0], [3.4, x - 4, y, 30, 'out'], [4.2, x, y, 36], [4.45, x - 7, y, 42, 'out'], [4.7, x, y, 34], [4.95, x - 8, y, 44, 'out'], [5.2, x, y, 36], [5.6, x - 8, y, 40, 'out'], [6.02, x - 2, y, 26], [6.22, x, y, 0, 'in'], [6.6, x, y, 0]], q);
  return null;
}
// One Cut: the rest of the party steps back to the rail, out of their way, and comes home when the two of them do
function rv3RailPos(a, t, u, F) {
  const q = t - a.t0, i = F.units.filter(h => h.side === 'hero' && h !== a.target).indexOf(u), d = i * 0.12, near = a.rv3one === 'won' ? smooth(clamp((q - 9.2 - d) / 1.2, 0, 1)) : 0, rx = 236 + i * 46 + 44 * near, ry = 224 + 30 * near;          // (won: in toward them as the camera comes back)
  const back = a.done && a.rv3one !== 'won' ? a.lastL + (a.tailLate || 0) + 2.2 - a.t0 : 99;
  const k = smooth(clamp((q - 0.9 - d) / 1.2, 0, 1)) * (1 - smooth(clamp((q - back) / 0.9, 0, 1)));
  if (k <= 0) return null;
  return { x: lerp(u.x, rx, k), y: lerp(u.y, ry, k), up: Math.round(5 * Math.abs(Math.sin((k + near) * Math.PI * 3))) };
}
// One Cut: his walk back to his end, his stance, the run and the cut (poses of his own, js/hero-gc.js)
const RV3_HERO_ONE = [[0, 'home'], [1.0, 'home'], [2.5, 'home', 0.3], [3.2, 'ready', 0.6], [4.5, 'qsG', 1.1], [4.66, 'qsG'], [4.78, 'dash', 0.1], [4.94, 'qsG', 0.1], [5.0, 'qsCut', 0.05, 'in'], [5.34, 'qsF', 0.3, 'out'], [6.6, 'qsF']];
function rv3HeroPose(v, a, t) {
  const A = v.art, q = t - a.t0, P = A.poses;
  const K = a.rv3hk || (a.rv3hk = RV3_HERO_ONE.map(k => ({ t: a.t0 + k[0], pose: k[1], in: k[2] || 0.01, ease: k[3] })));
  const back = a.done && a.rv3one !== 'won' ? a.lastL + 2.2 + (a.tailLate || 0) - a.t0 : 99;
  if (q > back + 1.0) return null;
  let p = Object.assign({}, poseAt(K, P, 'home', Math.min(t, a.t0 + 6.6)));
  if (q > back) p = poseMix(p, Object.assign({}, P.home), smooth(clamp((q - back) / 0.3, 0, 1)));
  const walk = q > 0.9 && q < 2.5 ? Math.min(1, (q - 0.9) / 0.2, (2.5 - q) / 0.25) : q > back && q < back + 0.9 ? 1 : 0;
  rv3HeroLegs(p, q * 8.4, walk, 7, 2.5);
  if (q > 4.68 && q < 4.97) rv3HeroLegs(p, (q - 4.68) * 29, bump(q, 4.68, 0.29), 15, 7);
  if ('sLf' in p && q > 4.24 && q < 6.6) {
    const coil = bump(q, 4.24, 0.45), skid = bump(q, 5.1, 0.52);
    const plant = smooth((q - 5.12) / 0.25) * (1 - smooth((q - 6.26) / 0.34));
    p.sth -= 2 * coil + 3 * skid;
    p.stf -= 3 * coil + 4 * plant;
    p.stt += 3 * skid;
    p.sRf -= 7 * plant;
    p.sRu *= 1 - plant;
    p.hRf += 8 * plant;
    p.hRu -= 17 * plant;
    p.bYaw += 1.65 * plant;
    p.crouch += 7 * coil + 9 * skid;
    p.leanF += 0.18 * skid - 0.12 * coil;
    p.sRf -= 7 * skid;
    p.sLu += 4 * bump(q, 5.06, 0.18);
    p.hRu -= 13 * skid;
    p.bPitch += 0.48 * bump(q, 5.07, 0.36) - 0.27 * bump(q, 5.43, 1.12);
    p.headYaw -= 0.48 * bump(q, 5.56, 1.0);
  }
  if (a.ocw != null) p = OneCut.body(p, t - a.ocw);          // (2026-12-22, js/foes/rival3-onecut.js) the swing held, then the blade let down
  p.adv = 0; return p;
}
function rv3HeroLegs(p, ph, on, r, up) {
  if (on <= 0 || !('sLf' in p)) return;
  const s = Math.sin(ph), c = Math.cos(ph), mid = (p.sLf + p.sRf) / 2;
  p.sLf = lerp(p.sLf, mid + r * s, on); p.sRf = lerp(p.sRf, mid - r * s, on);
  p.sLu = lerp(p.sLu || 0, Math.max(0, up * c), on); p.sRu = lerp(p.sRu || 0, Math.max(0, -up * c), on);
}
// (a clean One Cut ends the fight where it was won: each stays at the end they ran to)
const rv3Won = F => { const L = F && F.lastAct; return L && L.rv3one === 'won' ? L : null; };
// Both bodies follow the same bind. Wind up before each cue, drive on
// the judged press, then let the losing side give ground.
function rv3Bind(a, t) {
  const K = a.rv3lock, q = t - K.t0, end = RV3.lockAt[2];
  let drive = 0, brace = 0, push = 0;
  for (let i = 0; i < RV3.lockAt.length; i++) {
    const b = a.blows[K.from + 1 + i], d = t - b.L;
    brace += bump(d, -0.26, 0.26);
    const force = b.grade === 'clean' ? 1 : -1;
    if (b.grade && d >= 0) {
      const pulse = easeOut(d / 0.09) * (1 - smooth((d - 0.09) / 0.26));
      drive += force * pulse;
      push += force * (2 * easeOut(d / 0.14) + 4 * pulse);
    }
  }
  const k = smooth(q / 0.24) * (1 - smooth((q - end) / 0.28));
  const release = K.won == null ? 0 : bump(q, end, 0.66);
  return { k, drive, brace, push: push * k, release };
}

function rv3BindPose(v, o, a, t) {
  const { k, drive, brace, release } = rv3Bind(a, t);
  if (!k && !release) return;
  const him = v.u === a.actor, P = v.art.poses, won = a.rv3lock.won;
  if (him) {
    const p = o.p;
    p.lean += k * (2 * brace - 4 * drive);
    p.drop += k * (3 * brace - 2 * drive);
    p.fb -= 4 * k * brace;
    p.wa += k * (9 * drive + 2 * Math.sin(t * 44));
    p.tip -= 7 * drive * k;
    if (won) { p.ffy = (p.ffy || 0) + release * 5; p.lean -= release * 4; }
  } else if ('sLf' in o.p && P.braced) {
    const p = Object.assign({}, P.braced, {
      leanF: 0.22 + drive * 0.24, crouch: 15 + 6 * brace - 5 * drive,
      stf: 2 + 4 * drive, sth: 8 - 2 * brace, stt: 4 + 4 * drive,
      hRf: 24 + drive * 4, hRu: 66 - 6 * brace + 7 * drive, hRs: 4,
      hLf: 19 + drive * 4, hLu: 60 - 6 * brace + 7 * drive, hLs: -2,
      bPitch: 0.88 - 0.16 * drive + 0.04 * Math.sin(t * 44), bYaw: -0.38,
      sLf: 12 + 2 * drive, sRf: -13 - 4 * brace, sRu: 3 * Math.abs(drive)
    });
    o.p = poseMix(o.p, p, k);
    if (release && won && P.qsCut) {
      const swing = easeOut((t - a.rv3lock.t0 - RV3.lockAt[2]) / 0.23);
      o.p = poseMix(o.p, Object.assign({}, P.qsCut, {
        adv: 0, bPitch: 1.1 - 1.45 * swing, hRu: 84 - 31 * swing, sRu: 0, sRf: -12
      }), release);
    }
    o.dx *= 1 - k; o.dy *= 1 - k;
  }
}
if (typeof View !== 'undefined' && !View.poseOf.rv3) {
  const po0 = View.poseOf;
  View.poseOf = function (v, t) {
    const F = this.F, o = po0.call(this, v, t), r = rv3Fight(F) ? rv3In(F) : null;
    if (!r || !o || !o.p) return o;
    if (v.u === r) {
      const W = !F.act && rv3Won(F);
      if (W) { o.p = Object.assign({}, v.art.poses.ocKnee2); o.p.drop += 0.6 * Math.max(0, Math.sin(t * 3.4)); o.p.fire = 0; o.dx = o.dy = o.dz = 0; o.smear = null; return o; }          // (on his knee from the cut to the end)
      o.p = Object.assign({}, o.p); rv3Body(this, v, o.p, t, this.actOf(v, t));
      if (F.act && F.act.rv3lock && F.act.actor === r) rv3BindPose(v, o, F.act, t);
      if (r.mem.rv3.out) rv3OutPose(this, o.p, t);
      return o;
    }
    const a = rv3Act(F) || rv3Won(F);
    if (!a || v.u !== a.target || v.u.kind !== 'hero' || v.u.down) return o;
    const m = a.move, q = t - a.t0;
    if (a.rv3lock) rv3BindPose(v, o, a, t);
    else if (m.one && q > 0.9) {
      // (won: he holds the cut until VICTORY has him)
      if (!(a.rv3one === 'won' && this.wonT !== undefined)) { const p = rv3HeroPose(v, a, t); if (p) { o.p = p; o.dx = o.dy = o.dz = 0; o.smear = null; } }
    } else if (m.run && q > 0.5 && q < 2.9) {
      o.p = Object.assign({}, o.p); rv3HeroLegs(o.p, -q * 16.4, Math.min(1, (q - 0.5) / 0.15, (2.9 - q) / 0.2) * 0.8, 8, 5);
    } else if (m.fall && q > 3.0 && q < 6.2) {
      o.p = Object.assign({}, o.p); const k = Math.min(1, (q - 3.0) / 0.3, (6.2 - q) / 0.15), w = Math.sin(q * 5);
      if ('sLu' in o.p) { o.p.sLu = lerp(o.p.sLu || 0, 9 + 3 * w, k); o.p.sRu = lerp(o.p.sRu || 0, 4 - 3 * w, k); }
    }
    return o;
  };
  for (const k in po0) View.poseOf[k] = po0[k];
  View.poseOf.rv3 = true;
}
{
  const where = (v, t) => {
    const F = View.F; if (!rv3Fight(F)) return null;
    const W = rv3Won(F), a = rv3Act(F) || W, r = rv3In(F);
    if (!a) return r && r.mem.rv3.out && v.u === r ? rv3OutAt(View, r, t) : null;
    const one = a.move.one, T = W ? Math.min(t, W.t0 + 8) : t, o = v.u === a.actor ? rv3Path(View, a, T) : v.u === a.target ? rv3HeroPos(View, a, T) : one && v.u.side === 'hero' && !v.u.down ? rv3RailPos(a, t, v.u, F) : null;
    if (a.rv3lock && (v.u === a.actor || v.u === a.target)) {
      const { k, push, release } = rv3Bind(a, t), him = v.u === a.actor;
      if (k || release) {
        const dir = -View.dirOf(a.actor), won = a.rv3lock.won;
        const base = o || { x: him ? View.strikeAt(a).x : v.u.x, y: v.u.y, up: 0 };
        const x = lerp(base.x, a.target.x + dir * (him ? 33 : 3), k);
        const skid = release * (won ? him ? 23 : 7 : him ? -6 : -17);
        return { x: Math.round(x + dir * (push + skid)), y: lerp(base.y, v.u.y, k),
          up: base.up * (1 - k) + (him === won ? 5 * release : 0) };
      }
    }
    if (!o || !one || W) return o;
    if (a.done && a.rv3one !== 'won') { const b = a.lastL + (a.tailLate || 0) + 2.2; if (t > b && t < b + 0.9) o.flip = v.u.side === 'hero'; }          // (walking home, facing the way they go)
    return o;
  };
  const hook = () => {
    if (typeof View === 'undefined' || (View.posHook && View.posHook.rv3)) return;
    const h0 = View.posHook, h = function (v, t) { return (h0 ? h0.call(this, v, t) : null) || where(v, t); };
    if (h0) for (const k in h0) h[k] = h0[k];
    h.rv3 = true; View.posHook = h;
  };
  if (typeof document !== 'undefined') { hook(); document.addEventListener('DOMContentLoaded', hook); }          // (again once js/pairscene.js has put its own in)
}
// the fight lost by ground: a flash step up to them, the point at their chest, and no more
const rv3OutT = (V, t) => { if (V.rv3outF !== V.F) { V.rv3out = t; V.rv3outF = V.F; } return t - V.rv3out; };
function rv3OutAt(V, r, t) { const q = rv3OutT(V, t), h = rv2Hero(V.F), k = easeOut(clamp((q - 0.25) / 0.14, 0, 1)); return { x: lerp(r.x, h.x + 50, k), y: r.y, up: 0 }; }
function rv3OutPose(V, p, t) {
  const T = { tip: 4, lean: 3, ff: 10, fb: -7, drop: 2, rEx: 7, rEy: -21, rHx: 15, rHy: -23, wa: 4, lEx: -2, lEy: -16, lHx: -4, lHy: -11, fire: 0.5 }, k = smooth(clamp((rv3OutT(V, t) - 0.4) / 0.35, 0, 1));
  for (const c in T) p[c] = lerp(p[c] || 0, T[c], k);
}

// the ember's place, dragging: duel 3's Twin Suns, the blow it stops, and the blade that drops in front of the hero
if (typeof rv2EmberAt === 'function' && !rv2EmberAt.rv3) {
  const e0 = rv2EmberAt;
  rv2EmberAt = function (V, r, t) {
    const R = rv3Of(r); if (!R) return e0(V, r, t);
    const F = V.F, h = rv2Hero(F), hx = h.x, hy = h.y, a = F.act && F.act.actor === r ? F.act : null;
    const rest = { x: hx - 42, y: hy - 30 + Math.sin(t * 1.5) * 2.5, ang: 14 + 5 * Math.sin(t * 1.1), k: -1 };
    const L = (p, o, s) => ({ x: lerp(p.x, o.x, s), y: lerp(p.y, o.y, s), ang: lerp(p.ang, o.ang, s), k: -1 });
    if (R.saveT != null && t >= R.saveT && t < R.saveT + 1.9) {          // across in front of them, and it stays there a moment
      const q = t - R.saveT, at = { x: hx + 13, y: hy - 42, ang: 80 };
      return q < 0.06 ? L(rest, at, q / 0.06) : q < 1.1 ? Object.assign(L(at, at, 0), { k: q < 0.3 ? q / 0.3 : -1 }) : L(at, rest, smooth((q - 1.1) / 0.8));
    }
    if (!a) return rest;
    const q = t - a.t0;
    if (a.move.late) {
      for (const c of [2.05, 3.05]) {          // drawn back late and shaking, through them, and home by the short way: it hasn't the heart for more
        if (q < c - 0.45 || q >= c + 0.42) continue;
        const pb = { x: hx - 64, y: hy - 30, ang: 2 }, pt = { x: hx + 34, y: hy - 20, ang: 12 };
        if (q < c - 0.14) { const s = smooth((q - c + 0.45) / 0.24), p = L(rest, pb, s); p.y += Math.sin(t * 60) * 1.2 * s; return p; }
        return q < c ? L(pb, pt, easeIn((q - c + 0.14) / 0.14)) : L(pt, rest, smooth((q - c) / 0.42));
      }
      // (the last beat: it only hangs there, its point down)
      if (q > 3.47) { const lo = { x: rest.x - 4, y: rest.y + 8, ang: 62 }; return q < 4.8 ? L(rest, lo, smooth(clamp((q - 3.47) / 0.2, 0, 1))) : L(lo, rest, smooth(clamp((q - 4.8) / 0.4, 0, 1))); }
    }
    if (a.move.stopped && a.done) {
      const d = t - a.lastL, x = hx + 20, up = { x, y: hy - 190, ang: 90 }, at = { x, y: hy - 25, ang: 90 };
      if (d < 0.9) return L(rest, up, smooth(clamp(d / 0.8, 0, 1)));
      if (d < 1.1) return L(up, at, easeIn((d - 0.9) / 0.2));
      return Object.assign(at, { k: d < 1.6 ? (d - 1.1) / 0.5 : -1, gone: d > 3.5 });
    }
    return rest;
  };
  rv2EmberAt.rv3 = true;
  const em0 = FX_KINDS.rv2Ember;
  FX_KINDS.rv2Ember = function (q, e, u, dt, t) {
    if (!rv3In(View.F)) return em0(q, e, u, dt, t);
    if (e.gone) return;
    const a = View.F.act;
    if (e.k >= 0 || (a && a.move.stopped)) return em0(q, e, u, dt, t);
    rv2Blade(q, Math.round(e.x), Math.round(e.y), e.ang, { light: true, a: e.a * (0.5 + 0.14 * Math.sin(t * 7) + (Math.floor(t * 11) % 7 ? 0 : -0.2)), k: -1 });
  };
}

// ================================================================ 3. the new lights
// Evening Star: a line as thin as a hair opens across them in one stroke and ends in a star that hangs there
FX_KINDS.rv3Hair = function (q, e, u, dt, t) {
  const h = easeOut(clamp(dt / 0.06, 0, 1)), k = 1 - smooth(clamp((dt - 0.14) / (e.life - 0.14), 0, 1)), tl = smooth(clamp((dt - 0.1) / 0.3, 0, 1));
  const at = s => [lerp(e.x0, e.x1, s), lerp(e.y0, e.y1, s)];
  if (tl < h) {
    const A = at(tl), B = at(h); rvGlowLine(q, A[0], A[1], B[0], B[1], Math.min(1, k * 1.4), '#ffffff', RV_EL[2]);
    if (dt < 0.1) rvGlowLine(q, A[0], A[1] + 1, B[0], B[1] + 1, 0.8, RV_EL[3], RV_EL[1]);
  }
  if (dt < 0.05) return;
  const X = Math.round(e.x1), Y = Math.round(e.y1), r = Math.round((dt < 0.14 ? 9 : 6) * k) + 1;
  for (let d = -r; d <= r; d++) { const al = k * (1 - Math.abs(d) / (r + 1)), c = Math.abs(d) < 2 ? '#ffffff' : '#ffe9a8'; rvPx(q, X + d, Y, c, al); rvPx(q, X, Y + d, c, al); }
  if (Math.floor(t * 12) % 3) for (const [i, j] of [[-2, -2], [2, 2], [-2, 2], [2, -2]]) rvPx(q, X + i, Y + j, '#fff2c0', k);
  rvBloom(q, X, Y, 8, 0.5 * k);
};
// Shrike: one straight line from the sky to the planks: a thread at the top, a needle at the point; it thins from the top down
FX_KINDS.rv3Drop = function (q, e, u, dt) {
  const k = 1 - smooth(clamp(dt / e.life, 0, 1)), s = smooth(clamp((dt - 0.06) / 0.34, 0, 1)), n = Math.round(Math.abs(e.y1 - e.y0)), W = dt < 0.07 ? 3.4 : 2 * k;
  // Staggered streaks of fire and gold converge on the falling sword.
  for (const side of [-1, 1]) for (let j = 0; j < 4; j++) {
    const age = (dt - j * 0.045) / 0.24;
    if (age < 0 || age >= 1) continue;
    const f = easeOut(age), dx = side * (22 + 13 * j);
    const x = lerp(e.x0 + dx, e.x1 + dx * 0.3, f), y = lerp(e.y0, e.y1, f);
    rvFinBlade(q, x, y, Math.atan2(e.y1 - e.y0, e.x1 - e.x0 - dx * 0.7),
      (54 + j * 9) * (1 - age), 3, k, side < 0 ? RV3_FIRE : RV_HOT);
  }
  for (let i = Math.floor(s * n); i <= n; i++) {
    const f = i / n, x = Math.round(lerp(e.x0, e.x1, f)), y = Math.round(lerp(e.y0, e.y1, f)), w = W * f * Math.min(1, (n - i) / 9), al = k * Math.min(1, 0.2 + f);
    for (let j = -Math.ceil(w) - 1; j <= Math.ceil(w) + 1; j++) { const d = Math.abs(j); rvPx(q, x + j, y, d <= w * 0.5 ? '#ffffff' : d <= w ? '#ffe9a8' : RV_EL[2], d <= w ? al : al * 0.4); }
  }
};
// bits of plank
FX_KINDS.rv3Chips = function (q, e, u, dt) {
  q.globalAlpha = u > 0.75 ? (1 - u) * 4 : 1;
  for (let i = 0; i < e.n; i++) {
    const A = -Math.PI * (0.15 + 0.7 * hash2(i, e.seed, 3351)), v = 60 + 130 * hash2(i, e.seed, 3352), x = e.x + Math.cos(A) * v * dt, y = Math.min(e.y, e.y + Math.sin(A) * v * dt + 260 * dt * dt), L = 2 + Math.floor(4 * hash2(i, e.seed, 3353)), s = Math.floor(dt * 16 + i) % 4;
    q.fillStyle = i % 3 ? '#665861' : '#a3979f'; q.fillRect(Math.round(x), Math.round(y), s % 2 ? L : 2, s % 2 ? 2 : s ? L : 1);
  }
  q.globalAlpha = 1;
};
// the storm's bolt coming down onto a raised blade, thick and white, with blue at its edges
FX_KINDS.rv3Strike = function (q, e, u, dt) {
  const lv = trLvl(dt, 0.6), re = Math.floor(dt * 20); if (lv <= 0) return;
  for (const d of [-2, 2, 0]) trBoltDraw(q, e.x + 40 + d, e.y - 320, e.x + d * 0.4, e.y, 3360 + re, lv, d ? 1 : 0, { pal: RV3_SKY, forks: d ? 0 : 0.5, rough: 1.1 });
  if (dt < 0.2) for (let i = 0; i < 6; i++) { const A = i / 6 * TAU + re; trBoltDraw(q, e.x, e.y, e.x + Math.cos(A) * 26, e.y + Math.sin(A) * 20, 3370 + i + re * 7, 3, 1, { thin: true, pal: RV3_SKY }); }
};
// Borrowed Thunder: the thrown wave. A crescent as tall as a man and a half, its edge broken and branching; white, blue
// behind it. Its middle is on the hero as the blow lands, and it goes on past.
FX_KINDS.rv3White = function (q, e, u, dt, t) {
  const s = dt / e.fly, x = lerp(e.x0, e.x1, s), k = s < 1 ? 1 : 1 - clamp((s - 1) / 0.7, 0, 1), H = (e.big ? 50 : 40) * (0.5 + 0.5 * Math.min(1, s * 1.6)), T = e.tilt * D2R, tq = Math.floor(t * 30);
  if (k <= 0) return;
  const at = (j, back) => { const y = j * H, X = -Math.cos(j * 1.25) * 24 + 8 + back; return [x + X * Math.cos(T) - y * Math.sin(T), e.y + X * Math.sin(T) + y * Math.cos(T)]; };
  for (const [back, th, c0, c1] of [[16, 1, RV3_SKY[1], RV3_SKY[0]], [10, 2, RV3_SKY[2], RV3_SKY[1]], [4, 3, RV3_SKY[3], RV3_SKY[2]], [0, 2, '#ffffff', RV3_SKY[3]]]) {
    let P = null;
    for (let i = 0; i <= 12; i++) {
      const j = -1 + i / 6, p = at(j, back + (hash2(i, tq >> 1, 3381 + back) - 0.5) * (back ? 12 : 6)), n = Math.max(1, th * (1 - Math.abs(j) * 0.75) * 1.6);
      if (P) for (let w = 0; w < n; w++) rvGlowLine(q, P[0] + w, P[1], p[0] + w, p[1], k * (back > 12 ? 0.6 : 1), c0, c1);
      P = p;
    }
  }
  for (let i = 0; i < 5; i++) {
    const p = at(-0.9 + 1.8 * hash2(i, tq >> 1, 3383), 0);
    trBoltDraw(q, p[0], p[1], p[0] + 20 + 34 * hash2(i, tq, 3384), p[1] + (hash2(i, tq, 3385) - 0.5) * 34, 3390 + i + tq, k > 0.6 ? 3 : 2, 1, { thin: true, forks: 0.5, pal: RV3_SKY });
  }
  if (s < 0.5) rvBloom(q, e.x0, e.y, 12, 0.8 * (1 - s * 2));          // (gold, only where it leaves his hands)
};
// Sundown: seven bolts stand up in a ring round the thrown blade; they lean in before they burst out
FX_KINDS.rv3Ring = function (q, e, u, dt, t) {
  const tq = Math.floor(t * 20), up = easeOut(clamp(dt / 0.2, 0, 1)), left = e.burst - dt, lean = smooth(clamp((0.42 - left) / 0.32, 0, 1)), out = left < 0 ? easeOut(clamp(-left / 0.25, 0, 1)) : 0, k = left < 0 ? 1 - clamp(-left / 0.4, 0, 1) : 1;
  if (k <= 0) return;
  // Sundown: a crown closes over the lightning, then its points fly apart.
  const rim = up * (36 - lean * 23 + out * 85), crest = e.y - up * (48 + lean * 10 + out * 14);
  rvFinOrbit(q, e.x, crest, rim, 0.3, dt * 2, 7, k);
  for (let i = 0; i < 7; i++) {
    const A = i / 7 * TAU + 0.3, r = 34 + 46 * out, bx = e.x + Math.cos(A) * r, by = e.y + Math.sin(A) * r * 0.3, h = (40 + 10 * hash2(i, 1, 3395)) * up, tx = lerp(bx, e.x, 0.75 * lean * (1 - out)) + Math.cos(A) * 40 * out, ty = by - h * (1 - 0.3 * out);
    trBoltDraw(q, bx, by, tx, ty, 3400 + i * 3 + tq, k < 0.5 ? 1 : lean > 0.5 || out ? 3 : 2, Math.sin(A) < 0 ? 1 : 0, { pal: RV_EL, forks: 0.35 });
    if (lean > 0.3 && !out) trBoltDraw(q, tx, ty, e.x, e.y - 22, 3420 + i + tq, 2, 1, { thin: true, pal: RV_EL });
    const a = -Math.PI / 2 + Math.cos(A) * (0.35 + 1.1 * out), len = (i % 2 ? 15 : 24) * up;
    rvFinBlade(q, tx + Math.cos(a) * len, ty + Math.sin(a) * len, a, len + 5, 3, k);
  }
};
// the ember's blade thrown, then standing in the planks, quivering
FX_KINDS.rv3Spear = function (q, e, u, dt, t) {
  const s = clamp(dt / e.fly, 0, 1), A = Math.atan2(e.y1 - e.y0, e.x1 - e.x0) / D2R, d = dt - e.fly, ang = s < 1 ? A : 90 + (A - 90) * 0.35 + Math.sin(d * 60) * 9 * Math.exp(-d * 9);
  const x = lerp(e.x0, e.x1, s), y = lerp(e.y0, e.y1, s);
  if (s < 1) rvGlowLine(q, e.x0, e.y0, x, y, 0.8);
  rv2Blade(q, Math.round(x), Math.round(y), ang, { light: true, a: Math.floor(t * 30) % 4 ? 1 : 0.8, k: -1 });
};
// a left-hand cut's trail along where the blade really went. calm: a clean curve; else it is fighting him, bent and shaking
FX_KINDS.rv3Bent = function (q, e, u, dt, t) {
  const n = e.P.length - 1; if (n < 2 || typeof bxStroke !== 'function') return;          // (bxStroke: js/boost.js)
  const h = clamp(dt / 0.09, 0, 1) * n, tl = smooth(clamp((dt - 0.06) / (e.life - 0.06), 0, 1)) * n, tq = Math.floor(t * 24), jit = e.calm ? 0 : 2.6; if (h - tl < 0.2) return;
  const W = (e.w || 5) * 1.25, fade = clamp((u - 0.45) / 0.55, 0, 1), at = s => { const i = Math.min(n - 1, Math.floor(s)), f = s - i, p = j => e.P[clamp(j, 0, n)], a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2); return [0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f)); };
  const line = (off, wide, T, seed) => { const pts = []; for (let s = tl; s <= h; s += 0.2) { const k = (s - tl) / (h - tl), z = Math.round(s * 2), [x, y] = at(s), [x1, y1] = at(Math.min(n, s + 0.05)), l = Math.hypot(x1 - x, y1 - y) || 1; pts.push([x + (y1 - y) / l * off + (hash2(z, tq, seed) - 0.5) * jit, y - (x1 - x) / l * off + (hash2(z, tq, seed + 1) - 0.5) * jit, wide * Math.pow(Math.sin(Math.PI * Math.pow(k, 1.5)), 0.8)]); } if (pts.length > 1) bxStroke(q, pts, T, fade, seed); };
  line(-W * 0.9, W * 0.3, [RV_HOT[5], RV_HOT[4], RV_HOT[4], RV_HOT[3], RV_HOT[2]], 3431); line(0, W, [RV_HOT[5], RV_HOT[4], RV_HOT[3], RV_HOT[2], '#ffffff'], 3433);
  if (!e.calm) for (let i = 0; i < 3; i++) { const s0 = lerp(tl, h, hash2(i, tq, 3437)), s1 = Math.min(h, s0 + n * 0.16), A = at(s0), B = at(s1); trBoltDraw(q, A[0], A[1], B[0], B[1], 3440 + i * 5 + tq, u < 0.5 ? 2 : 1, 1, { thin: true, forks: 0.4, pal: RV_EL }); }
};
// a grey thread of smoke
FX_KINDS.rv3Smoke = function (q, e, u, dt) {
  for (let i = 0; i < 9; i++) {
    const s = dt - i * 0.06; if (s < 0) continue;
    q.globalAlpha = Math.max(0, 0.5 * (1 - u) * (1 - i / 10)); q.fillStyle = i % 2 ? '#8a849c' : '#5a5468';
    q.fillRect(Math.round(e.x + Math.sin(s * 5 + e.seed + i) * (1 + s * 5) - s * 9), Math.round(e.y - s * 26), i < 3 ? 2 : 1, i < 3 ? 2 : 1);
  }
  q.globalAlpha = 1;
};
// Impact cel behind the fighters. A broken red sun and long ink strokes
// frame the contact without washing out the silhouettes or the input prompt.
FX_KINDS.rv3ImpactSun = function (q, e, u) {
  if (Settings.motion === 'reduced') return;
  const x = Math.round(e.x), y = Math.round(e.y), open = easeOut(u);
  const r = Math.round((e.pass ? 42 : 31) + open * (e.pass ? 23 : 13));
  const fade = 1 - smooth((u - 0.26) / 0.74), ink = '#100918';
  q.save();
  q.globalAlpha = 0.88 * fade;
  q.fillStyle = ink;
  q.fillRect(-LPAD, -LPAD, AW + 2 * LPAD, AH + 2 * LPAD);
  for (let j = -r; j <= r; j++) {
    const w = Math.round(Math.sqrt(r * r - j * j));
    const tear = Math.floor(hash2(j, 3, 718) * 4) + (j % 9 === 0 ? 10 : 0);
    const dx = (j < 0 ? -1 : 1) * Math.round(open * 9);
    q.fillStyle = j < 0 ? '#f84222' : '#be1925';
    q.fillRect(x + dx - w, y + j, 2 * w + 1, 1);
    q.fillStyle = j < 0 ? '#ffb343' : '#ff6320';
    q.fillRect(x + dx - w - tear, y + j, tear + 2, 1);
    q.fillRect(x + dx + w - 1, y + j, tear + 2, 1);
    if (Math.abs(j) < r - 6) {
      const inner = Math.round(Math.sqrt((r - 6) ** 2 - j * j) * open);
      q.fillStyle = ink;
      q.fillRect(x + dx - inner, y + j, 2 * inner, 1);
    }
  }
  q.restore();
  for (let i = 0; i < 34; i++) {
    const a = TAU * (i + hash2(i, 8, 717) * 0.8) / 34;
    const start = 19 + open * r * 0.71, len = (i % 3 ? 24 : 83) * (0.6 + hash2(i, 2, 713));
    const end = start + len;
    rvFinBlade(q, x + Math.cos(a) * end, y + Math.sin(a) * end, a, len, i % 3 ? 1 : 3, fade, i % 2 ? RV3_FIRE : RV_HOT);
  }
};

// The crossing is framed behind both fighters. Two streams wind up
// from opposite ends of the bridge and peel apart after the cut.
FX_KINDS.rv3PassSky = function (q, e, u, dt) {
  const age = dt - 0.32, enter = easeOut(dt / 0.32), fade = 1 - smooth((age - 0.16) / 0.5);
  const split = easeOut(age / 0.48), r = 82 - 55 * enter + 72 * split;
  for (const side of [-1, 1]) {
    const T = side < 0 ? RV3_FIRE : RV_HOT;
    for (let j = 0; j < 24; j++) {
      const z = hash2(j, side, 111), h = (hash2(j, side, 112) - 0.5) * 164;
      const dx = side * (30 + 350 * z - 110 * enter + 150 * split);
      const y = e.y + h - dx * 0.1;
      if (Math.abs(h) < 13 || side * dx < 22) continue;
      rvFinBlade(q, e.x + dx, y, (side < 0 ? 0 : Math.PI) - 0.1, 18 + 68 * z, j % 5 ? 0 : 1, enter * fade * 0.7, T);
    }
    for (let j = 0; j < 135; j++) {
      const f = j / 135, a = f * 2.6 + side * Math.PI / 2 + enter * 1.3 + split * 2;
      const R = r + 8 * f, c = Math.cos(a), s = Math.sin(a);
      for (let w = 0; w < 1 + f * 3; w++)
        rvPx(q, e.x + c * (R + w), e.y + s * (R + w), T[w === 0 ? 0 : w + 1 >= 1 + f * 3 ? 3 : 2], fade * enter * f);
    }
  }
};

// One Cut. The edge at contact and the split in the scenery share a
// single world-space line, even as the camera pulls out of the pass.
const RV3_SLOPE = 0.245;
function rv3CutEdge(q, x, y, left, right, width, alpha, seed) {
  if (right <= left || alpha <= 0) return;
  const cy = dx => y - dx * RV3_SLOPE;
  q.save();
  q.translate(Math.round(x), Math.round(y));
  q.transform(1, -RV3_SLOPE, 0, 1, 0, 0);
  // The white centre stays straight. Only the torn red edge sheds ink.
  for (const [scale, color] of [[1.6, '#8a0924'], [1, '#ff311b'], [0.58, '#ffae54'], [0.31, '#fffce0']]) {
    q.globalAlpha = alpha;
    q.fillStyle = color;
    const w = width * scale, mid = lerp(left, right, 0.56);
    q.beginPath(); q.moveTo(left, 0);
    q.quadraticCurveTo(mid, -w * 1.7, right, 0);
    q.quadraticCurveTo(mid, w * 2.2, left, 0); q.fill();
  }
  q.restore();
  for (let i = 0; i < 40 && width > 2; i++) {
    const dx = lerp(left, right, hash2(i, seed, 15));
    const dy = (i % 2 ? 1 : -1) * width * (1 + 2 * hash2(i, seed, 16));
    rvFinBlade(q, x + dx, cy(dx) + dy, -0.24, 6 + 62 * hash2(i, seed, 17), 1, alpha * 0.74, RV3_FIRE);
  }
  fxLine(q, Math.round(x + left), Math.round(cy(left)), Math.round(x + right), Math.round(cy(right)), '#fffdf2');
}

// Behind the actors, move the upper part of the actual lit stage. A
// clipped moon in each half makes the displacement readable in the dark.
FX_KINDS.rv3Horizon = function (q, e, u, dt) {
  if (Settings.motion === 'reduced') return;
  const x = e.x, y = e.y, age = dt - e.open;
  const part = easeOut(age / 0.38), fade = 1 - smooth((age - 0.82) / 0.56);
  const split = part * fade, gap = 24 * split, moon = smooth((dt - 0.16) / 0.58) * fade;
  const yAt = X => y - (X - x) * RV3_SLOPE;
  if (moon > 0) {
    for (const top of [true, false]) {
      const offset = top ? -gap : 0;
      q.save();
      q.beginPath();
      q.moveTo(-16, yAt(-16) + offset); q.lineTo(AW + 16, yAt(AW + 16) + offset);
      q.lineTo(AW + 16, top ? -16 : AH + 16); q.lineTo(-16, top ? -16 : AH + 16); q.closePath(); q.clip();
      if (top && gap > 0) {
        // Lens.c still contains only the stage here, before the fighter pass.
        const slide = Math.round(43 * split), pad = LPAD / APX;
        q.imageSmoothingEnabled = false;
        q.fillStyle = '#0d0713'; q.fillRect(-pad, -pad, AW + 2 * pad, AH + 2 * pad);
        q.drawImage(Lens.c, slide - pad, Math.round(-gap - slide * RV3_SLOPE) - pad, Lens.W / APX, Lens.H / APX);
      }
      q.translate(x + 24 + (top ? 43 * split : 0), y - 60 - (top ? gap + 43 * split * RV3_SLOPE : 0));
      q.globalAlpha = moon;
      const r = 86;
      for (let j = -r; j <= r; j++) {
        const w = Math.round(Math.sqrt(r * r - j * j)), k = (j + r) / (2 * r);
        q.fillStyle = k < 0.28 ? '#9f1429' : k < 0.55 ? '#d82526' : k < 0.8 ? '#f54624' : '#ff8037';
        q.fillRect(-w, j, 2 * w + 1, 1);
        q.fillStyle = '#ffb95b'; q.fillRect(w, j, 1, 1);
        // Streaks of cloud, caught in the same cut.
        if (hash2(j >> 2, 1, 630) < 0.32) {
          q.fillStyle = '#57102c';
          const edge = Math.round(w * (0.16 + hash2(j >> 2, 4, 22) * 1.26) + 7 * Math.sin(j * 2));
          q.fillRect(j % 8 < 4 ? -w : w - edge, j, edge, 1);
        }
      }
      q.restore();
    }
  }
  if (gap > 0.25) {
    // A dark void between the two incandescent lips of the same cut.
    q.save(); q.translate(x, y); q.transform(1, -RV3_SLOPE, 0, 1, 0, 0);
    q.fillStyle = '#080410'; q.fillRect(-340, -gap, 680, gap);
    q.fillStyle = '#e11a20'; q.fillRect(-340, -gap, 680, 3 * split);
    q.fillStyle = '#fff6b0'; q.fillRect(-340, -gap, 680, 1);
    for (let i = 0; i < 95; i++) {
      const px = (hash2(i, 2, 98) * 740 + age * 146) % 740 - 370;
      q.fillStyle = i % 4 ? '#d42a24' : '#ffde7a';
      q.fillRect(px, -gap * hash2(i, 8, 51), 2 + hash2(i, 4, 67) * 26, 1);
    }
    q.restore();
  }
  if (dt < 0.33) {
    const a = 1 - smooth(dt / 0.33);
    for (let i = 0; i < 32; i++) {
      const dx = (i % 2 ? 1 : -1) * (40 + hash2(i, 2, 7) * 174);
      const dy = (hash2(i, 1, 15) - 0.5) * 110;
      rvFinBlade(q, x + dx, y - dx * RV3_SLOPE + dy, -0.24, 16 + 75 * hash2(i, 8, 11), 1, a, RV3_FIRE);
    }
  }
  const reach = 344;
  const w = 1 + 6 * (1 - smooth(dt / 0.29)) + 15 * bump(age, 0, 0.49);
  if (fade > 0) rv3CutEdge(q, x, y, -reach * fade, reach * fade * easeOut(dt / 0.085), w, fade, e.seed);
  if (age >= 0 && age < 0.45) {
    // The glint runs back from Ash to the Rival before the two halves fall away.
    const dx = lerp(185, -195, smooth(age / 0.45));
    rvBloom(q, x + dx, yAt(x + dx), 34, 0.9);
    pfSpark(q, x + dx, yAt(x + dx), 9, 28, RV_EL);
  }
  for (let i = 0; i < 84; i++) {
    const a = (age - hash2(i, 3, 117) * 0.42) / 1.2;
    if (a < 0 || a > 1) continue;
    const X = x + (hash2(i, 2, 78) - 0.5) * 570;
    const Y = yAt(X) - a * (32 + 150 * hash2(i, 6, 49)) + 108 * a * a;
    rvFinBlade(q, X - 52 * a, Y, i + 5 * a, 3 + 14 * (1 - a), 2, 1 - a, RV3_FIRE);
  }
};

// Electricity runs below the cut. Each fork keeps its endpoints for the
// duration of a pulse while the small kinks move between them.
function rv3SeamBolt(q, e, side, start, end, depth, frame, alpha) {
  if (end - start < 5 || alpha < 0.1) return;
  const n = Math.ceil((end - start) / 9);
  let x = e.x + side * start, y = e.y - side * start * 0.1;
  for (let j = 1; j <= n; j++) {
    const k = j / n, d = lerp(start, end, k);
    const X = e.x + side * d;
    const Y = e.y - side * d * 0.1 + Math.sin(k * Math.PI) * depth * (0.55 + hash2(j, frame, side * 37));
    rvGlowLine(q, x, y, X, Y, alpha, '#fffad2', '#ff9b24');
    if (j % 4 === 2 && j < n && end - d > 16) {
      const h = 5 + 11 * hash2(j, frame, 22);
      rvGlowLine(q, X, Y, X + side * 9, Y + h, alpha * 0.74, '#ffdc72', '#db4219');
      rvGlowLine(q, X + side * 9, Y + h, X + side * 17, Y + h - 3, alpha * 0.55);
    }
    x = X; y = Y;
  }
}

FX_KINDS.rv3Line = function (q, e, u, dt, t) {
  const h = easeOut(clamp(dt / 0.1, 0, 1)), W = e.w, out = smooth(clamp((dt - e.life * 0.6) / (e.life * 0.4), 0, 1)), tq = Math.floor(t * 20), burn = e.how === 'won' ? smooth(clamp((dt - e.open) / 0.3, 0, 1)) : 0;
  const vivid = Settings.motion !== 'reduced';
  if (vivid && e.how === 'won') {
    // A grazing highlight across the fighters, then leave their poses clear.
    if (dt < 0.28) {
      const k = 1 - smooth(dt / 0.28);
      rv3CutEdge(q, e.x, e.y, -340 * k, 340 * easeOut(dt / 0.085), 1.6 * k, k, e.seed);
    }
    return;
  }
  if (vivid && dt > 0.09) {
    const lead = Math.min(RV3_ONE.end * 0.72 - 17, 16 + (dt - 0.09) * 215);
    const strength = (1 - smooth((dt - 0.45) / 0.45)) * 0.8;
    for (const side of [-1, 1]) rv3SeamBolt(q, e, side, 0, lead, 7, Math.floor(dt * 10), strength);
  }
  for (let x = -W; x <= W; x++) {
    const k = Math.abs(x) / W; if (x / W * 0.5 + 0.5 > h || k > 1 - out * 0.96) continue;
    const X = Math.round(e.x + x), Y = e.y - x * 0.1, thin = 1 - k * k;
    if (vivid) {
      rvPx(q, X, Y, '#ffffff', 1 - out);
      if (thin >= 0.5) {
        rvPx(q, X, Y - 1, '#ff5a17', 0.48);
        rvPx(q, X, Y + 1, '#ff8b18', 0.54);
      }
      continue;
    }
    if (!burn) { rvPx(q, X, Y, '#ffffff', 1 - 0.3 * k); if (k < 0.7) rvPx(q, X, Y + 1, e.how === 'lost' ? RV_EL[2] : RV3_FIRE[1], thin); continue; }
    const n = Math.sin(X * 0.16 + t * 11) * 0.5 + Math.sin(X * 0.41 - t * 17) * 0.3 + (hash2(X >> 1, tq, 3441) - 0.5) * 0.5, H = Math.max(0, (19 + 12 * n) * Math.pow(thin, 0.7) * burn * (1 - out * 0.7));
    for (let y = 0; y < H; y++) { const f = y / H; rvPx(q, X + Math.round(y * 0.16), Y - y, f < 0.2 ? RV3_FIRE[0] : f < 0.42 ? RV3_FIRE[1] : f < 0.7 ? RV3_FIRE[2] : RV3_FIRE[3], f > 0.82 ? 0.5 : 1); }
    for (let y = 1; y < 1 + 3 * thin * burn; y++) rvPx(q, X, Y + y, y < 2 ? RV3_FIRE[1] : RV3_FIRE[3], 0.8);
  }
  // One Cut stays a single line. Small pieces of hot steel separate
  // behind the crossing point, then lift again when the seam catches fire.
  for (let i = 0; i < 28; i++) {
    const p = (i + hash2(i, e.seed, 81)) / 28;
    const offset = (2 * p - 1) * W;
    const second = burn && dt > e.open + p * 0.6;
    const age = second ? (dt - e.open - p * 0.6) / 1.4 : (dt - p * 0.15) / 0.65;
    if (age <= 0 || age >= 1 || p > h) continue;
    const sign = second || i % 2 ? -1 : 1, height = (second ? 62 : 26) * (0.45 + hash2(i, 2, 94));
    const x = e.x + offset + age * (second ? 20 : offset * 0.14);
    const y = e.y - offset * 0.1 + sign * height * age;
    rvFinBlade(q, x, y, Math.atan2(sign * height, second ? 20 : offset * 0.14),
      2 + 9 * (1 - age), 1.3, 1 - age * age, e.how === 'lost' ? RV_HOT : RV3_FIRE);
  }
  if (dt < 0.36 && Settings.motion !== 'reduced') {
    const k = 1 - smooth(dt / 0.36);
    for (const side of [-1, 1]) {
      const a = (side < 0 ? Math.PI : 0) - 0.1;
      rvFinBlade(q, e.x + side * 225, e.y - side * 22.5, a, 225, 3 * k, k, side < 0 ? RV_HOT : RV3_FIRE);
    }
  }
  if (dt < 0.08) rvBloom(q, e.x, e.y, 26, 1 - dt / 0.08, 0.5);
};
// the fire leaving his sword: what is left of it lifts off the steel and thins out going up
FX_KINDS.rv3Out = function (q, e, u, dt) {
  for (let i = 0; i < 26; i++) {
    const s = dt - i * 0.03; if (s < 0 || s > 1.5) continue;
    const f = hash2(i, 1, 3451), x = lerp(e.x0, e.x1, f) + Math.sin(s * 4 + i) * (2 + 5 * s), y = lerp(e.y0, e.y1, f) - s * (24 + 22 * hash2(i, 2, 3451));
    rvPx(q, x, y, s < 0.3 ? '#ffffff' : s < 0.8 ? RV_EL[3] : RV_EL[2], 1 - s / 1.5); if (s < 0.5) rvPx(q, x, y + 1, RV_EL[2], 0.7);
  }
};
// lightning up his arm as he takes hold of it
FX_KINDS.rv3Arm = function (q, e, u, dt, t) {
  const v = e.v, p = v.p; if (!p) return;
  const s = v.flip ? -1 : 1, tq = Math.floor(t * 24), hx = v.x + s * (p.lHx || 0), hy = v.y + v.lift + (p.lHy || 0) - 8, up = clamp(dt / 0.5, 0, 1);
  for (let i = 0; i < 2; i++) trBoltDraw(q, hx, hy, lerp(hx, v.x + s * 2, up) + (hash2(i, tq, 3461) - 0.5) * 8, lerp(hy, v.y + v.lift - 36, up), 3470 + i + tq, u < 0.9 ? 3 : 1, 1, { forks: 0.6, pal: RV_EL });
};
// the ember's blade let go for One Cut: it hangs where he left it
FX_KINDS.rv3Hang = function (q, e, u, dt, t) {
  const a = e.act; if (!a || (a.rv3one && a.rv3one !== 'won' && t > a.blows[0].L + 3.3)) return;          // (if it wasn't the end, he takes it back as he comes home)
  const end = a.done && a.rv3one !== 'won' ? clamp((t - a.lastL - 2.9) / 0.4, 0, 1) : 0, al = Math.min(1, dt / 0.15) * (1 - end); if (al <= 0) return;
  const k = smooth(clamp(dt / 1.4, 0, 1));
  rv2Blade(q, Math.round(lerp(e.x, e.x + 66, k)), Math.round(lerp(e.y, e.y - 22, k) + 3 * Math.sin(t * 1.7)), 90 + 4 * Math.sin(t * 1.2), { light: true, a: al * (Math.floor(t * 12) % 9 ? 0.85 : 0.6), k: -1 });
};

// the left blade's light, dimmer than the steel's, its ends kept for the trails
if (!ART.rivalGC.state.rv3) {
  const st0 = ART.rivalGC.state;
  ART.rivalGC.state = function (v, p, t, a) {
    st0.call(this, v, p, t, a);
    const R = rv3Of(v.u); v.rv3Edge2 = null;
    if (R && R.done) v.alpha = 1;          // (he doesn't fade: he is on one knee, and he lives)
    if (!R || (p.lsw || 0) < 0.5) return;
    const E = ART.rivalGC.edge2(p), X = o => (v.flip ? v.x - o.x - 0.5 : v.x + o.x), Y = o => v.y + v.lift + o.y, k = 0.6 + 0.25 * Math.sin(t * 13) + (Math.floor(t * 9) % 5 ? 0 : 0.5);
    v.rv3Edge2 = { x0: X(E[0]), y0: Y(E[0]), x1: X(E[1]), y1: Y(E[1]) };
    Fx.kind('rvBlade', { v: Object.create(v, { rvBlade: { value: { a: E[0], b: E[1], k } } }), t0: t, life: 1 / 30 });
  };
  ART.rivalGC.state.rv2 = true; ART.rivalGC.state.rv3 = true;
  // (his name goes up with him when a pose carries him off the floor)
  if (typeof View !== 'undefined') { const tg0 = View.tagOf; View.tagOf = function (v, t) { const up = rv3Of(v.u) && v.p ? v.p.air || 0 : 0, l = v.lift; if (!up) return tg0.call(this, v, t); v.lift = l - up; try { return tg0.call(this, v, t); } finally { v.lift = l; } }; }
}

// ================================================================ 4. the moves
// where he is at a moment of his move, off the straight line too: his hand, his point, his left hand and its point
function rv3At(V, a, t) {
  const w = rv2At(V, a, t), o = rv3Path(V, a, t);
  if (o) { const dx = o.x - w.x, dy = o.y - o.up - w.y, mv = q => ({ x: q.x + dx, y: q.y + dy }); w.x = o.x; w.y += dy; w.hand = mv(w.hand); w.tip = mv(w.tip); }
  if ((w.p.lsw || 0) >= 0.5) { const E = ART.rivalGC.edge2(w.p), X = q => (w.fl ? w.x - q.x : w.x + q.x); w.lhand = { x: X(E[0]), y: w.y + E[0].y }; w.ltip = { x: X(E[1]), y: w.y + E[1].y }; }
  return w;
}
// the left blade's path through a cut, from his poses (n places from q0 to q1 seconds round the blow)
function rv3LeftPath(V, a, L, q0, q1, n = 9) { const P = []; for (let i = 0; i <= n; i++) { const w = rv3At(V, a, L + lerp(q0, q1, i / n)); if (w.ltip) P.push([w.ltip.x, w.ltip.y]); } return P; }

if (!ART.rivalGC.actFx.rv3) {
  const af0 = ART.rivalGC.actFx;
  ART.rivalGC.actFx = function (V, a, t, due, dir) {
    af0.call(this, V, a, t, due, dir);
    if (!rv3Of(a.actor)) return;
    const K = {
      light: (x, y, r, al, at, life, col = [255, 236, 180]) => V.lights.push({ x, y, r, col, a: al, t0: at, life }),
      shake: (at, amp, len = 0.24, o = {}) => { V.shake = Object.assign({ t0: at, amp, len }, o); },
      snd: (n, at, k) => Sfx.play(n, at - t, k),
    }, m = a.move;
    if (m.fall) rv3FallFx(V, a, t, due, dir, K); else if (m.stopped) rv3StopFx(V, a, t, due, dir, K); else if (m.one) rv3OneFx(V, a, t, due, dir, K); else rv3Fx(V, a, t, due, dir, K);
    if (a.rv3lock) rv3Grind(V, a, t, due);
  };
  ART.rivalGC.actFx.rv2 = true; ART.rivalGC.actFx.rv3 = true;
}
function rv3Fx(V, a, t, due, dir, { light, shake, snd }) {
  const m = a.move, u = a.actor, t0 = a.t0, y = u.y, tg = a.target, B = a.blows, S = BridgeSpan, st = V.strikeAt(a), hy = tg.y - 24, G3 = RV_TONES.slice(0, 3);
  // ---------------------------------------------------------------- 1. Lantern Row
  if (m.row) {
    const P = rv3RowPosts(a);
    if (due('rwg', t0 + 0.1)) { S.goldOff = t0 + 4.2; snd('rvDash', t0 + 0.14); Fx.dust({ x: u.x, y, dir: 1, n: 6, t0: t0 + 0.16 }); }
    [0.5, 0.8, 1.1, 1.4].forEach((T, i) => {
      if (!due('rwt' + i, t0 + T)) return;
      const c = P[i], L = S.lanternAt(c.i), at = t0 + T;
      S.gold[c.i] = at; S.swing[c.i] = at; S.flare[c.i] = at;
      Fx.kind('rvStreak', { x0: i ? P[i - 1].x : u.x, x1: c.x, y: 168, t0: at - 0.1, life: 0.24 });
      Fx.sparks({ x: L.x, y: L.y, dx: i % 2 ? 1 : -1, dy: -0.3, n: 9, speed: 110, t0: at, tones: RV_TONES }); Fx.star({ x: L.x, y: L.y, t0: at, size: 5, life: 0.1 });
      light(L.x, L.y, 60, 0.4, at, 0.2); snd('rv3Lamp', at, i); snd('rvBlink', at - 0.1);
    });
    if (due('rwl', t0 + 1.56)) { snd('rvLand', t0 + 1.56); Fx.dust({ x: u.x + 16, y, dir: 1, n: 5, t0: t0 + 1.56 }); }
    if (due('rws', t0 + 1.76)) { const w = rv3At(V, a, t0 + 1.78); snd('rvSnap', t0 + 1.76); Fx.star({ x: w.x - 12, y: w.y - 34, t0: t0 + 1.76, size: 5, life: 0.1 }); }
    B.forEach((b, i) => {
      const c = P[i], n = P[(i + 1) % 4], last = i === 3, L = S.lanternAt(c.i), N = S.lanternAt(n.i);
      if (due('rwf' + i, b.L - 0.24)) { S.flare[c.i] = b.L - 0.24; light(L.x, L.y, 70, 0.4, b.L - 0.24, 0.24); snd('rvZap', b.L - 0.22); }
      if (!due('rwb' + i, b.L)) return;
      const to = last ? [tg.x - 4, tg.y + 1] : [N.x, N.y];
      Fx.kind('trBolt', { bolts: [[L.x, L.y, tg.x, hy], [tg.x, hy, to[0], to[1]]], seed: 600 + i * 9, sp: 0.8, pal: RV_EL, forks: 0.45, t0: b.L, life: last ? 0.5 : 0.36 });
      Fx.kind('trBolt', { bolts: [[L.x + 2, L.y, tg.x + 2, hy + 3]], seed: 640 + i * 9, sp: 1, pal: RV_EL, t0: b.L, life: 0.24 });
      Fx.sparks({ x: tg.x, y: hy, dx: Math.sign(to[0] - L.x) || 1, dy: -0.4, n: 12, speed: 160, t0: b.L, tones: RV_TONES });
      light(tg.x, hy, last ? 90 : 70, 0.45, b.L, 0.22); shake(b.L, last ? 5 : 2.5, last ? 0.32 : 0.18, { down: true }); snd('rvThunder', b.L);
      if (last) { snd('rvBoom', b.L + 0.02); Fx.kind('rvScar', { x: tg.x, y: tg.y + 1, w: 24, t0: b.L, life: 1.2, seed: 61 }); }
    });
  }
  // ---------------------------------------------------------------- 2. Long Way Down
  if (m.run) {
    if (due('lwg', t0 + 0.46)) snd('rv3Run', t0 + 0.46);
    for (let i = 0; i < 11; i++) if (due('lws' + i, t0 + 0.62 + i * 0.19)) {          // feet, and the two points dragged along the planks
      const at = t0 + 0.62 + i * 0.19; snd('rvStep', at); Fx.dust({ x: st.x + 6, y, dir: 1, n: 3, t0: at }); Fx.dust({ x: tg.x - 4, y: tg.y, dir: 1, n: 2, t0: at + 0.09 });
      Fx.sparks({ x: st.x + 22, y: y - 1, dx: 1, dy: -0.25, n: 7, speed: 190, t0: at, tones: RV_TONES }); Fx.sparks({ x: tg.x - 12, y: tg.y - 1, dx: 1, dy: -0.25, n: 5, speed: 170, t0: at + 0.05, tones: RV3_FIRE });
    }
    for (let i = 0; i < 3; i++) if (due('lwc' + i, B[i].L)) { const c = V.contactAt(a), L = B[i].L; Fx.star({ x: c.x, y: c.y - 4, t0: L, size: 6, life: 0.1 }); Fx.sparks({ x: c.x, y: c.y, dx: 1, dy: -0.5, n: 12, speed: 220, t0: L, tones: RV_TONES }); light(c.x, c.y, 50, 0.32, L, 0.14); }
    if (due('lwp', t0 + 2.66)) { const x = st.x - 12, at = t0 + 2.66; Fx.kind('rv3Chips', { x, y, n: 16, seed: 3, t0: at, life: 0.7 }); Fx.dust({ x, y, dir: -1, n: 7, t0: at }); snd('rv3Plant', at); shake(at, 2.5, 0.2, { down: true }); }
    if (due('lwx', B[3].L)) { const c = V.contactAt(a), L = B[3].L; Fx.kind('rvBurst', { x: tg.x + 8, y: tg.y + 1, t0: L, life: 0.6, seed: 62 }); Fx.ring({ x: c.x, y: tg.y, t0: L, r0: 5, r1: 44, life: 0.34, tones: G3 }); light(c.x, c.y, 90, 0.5, L, 0.24); shake(L, 5, 0.3, { dir }); snd('rvThunder', L); }
    if (a.done && !a.rv3lock && due('lwk', a.lastL + 0.1)) for (let i = 0; i < 5; i++) Fx.kind('rv3Smoke', { x: st.x - 14 + i * 9, y: y - 1, t0: a.lastL + 0.1 + i * 0.05, life: 1.1, seed: i * 3 });
  }
  // ---------------------------------------------------------------- 3. Evening Star
  if (m.star) {
    if (due('esb', t0 + 0.1)) { snd('rvStep', t0 + 0.12); Fx.dust({ x: u.x, y, dir: 1, n: 3, t0: t0 + 0.12 }); }
    for (let i = 0; i < 5; i++) if (due('esf' + i, t0 + 0.42 + i * 0.36)) snd('rv3Walk', t0 + 0.42 + i * 0.36);
    if (due('esk', t0 + 2.04)) { const w = rv3At(V, a, t0 + 2.1); snd('rv2Sheath', t0 + 1.96); Fx.star({ x: w.x + 7, y: w.y - 19, t0: t0 + 2.1, size: 6, life: 0.14 }); light(w.x + 6, w.y - 20, 34, 0.4, t0 + 2.1, 0.12); }
    [[-42, -10, 40, -44], [38, -14, -40, -38], [-10, 6, 14, -66]].forEach(([x0, y0, x1, y1], i) => {
      const L = B[i].L; if (!due('esl' + i, L)) return;
      Fx.kind('rv3Hair', { x0: tg.x + x0, y0: tg.y + y0, x1: tg.x + x1, y1: tg.y + y1, t0: L - 0.03, life: 1.15 - i * 0.1 }); snd('rv3Hair', L - 0.02, i); light(tg.x, hy, 44, 0.3, L, 0.12); shake(L, 1.6, 0.12);
    });
  }
  // ---------------------------------------------------------------- 4. Shrike
  if (m.shrike) {
    if (due('shh', B[0].L)) { const c = V.contactAt(a); rvSlash({ x: c.x + 10, y: c.y + 6, dir, t0: B[0].L - 0.04, a0: -60, a1: 80, r: 24, w: 6, life: 0.26 }); snd('rv2Bonk', B[0].L); }
    if (due('shk', t0 + 1.33)) {
      rv3Path(V, a, t0 + 1.33); const x = a.rv3post, at = t0 + 1.36; S.swing[Math.round(S.to + (x - BR.MID) / BR.P)] = at; snd('rv3Post', at);
      Fx.kind('rv3Chips', { x: x + 4, y: 190, n: 5, seed: 9, t0: at, life: 0.5 }); Fx.ring({ x, y: 176, t0: at, r0: 2, r1: 20, ry: 0.9, life: 0.3, tones: ['#ffffff', '#c8c2d8', '#8a849c'] });
    }
    if (due('shg', t0 + 1.74)) { const w = rv3At(V, a, t0 + 1.8); Fx.star({ x: w.tip.x, y: w.tip.y, t0: t0 + 1.74, size: 5, life: 0.12 }); snd('rvGlint', t0 + 1.74); }
    if (due('shx', B[1].L)) {
      const x = tg.x - dir * 8, L = B[1].L; Fx.kind('rv3Drop', { x0: x - dir * 3, y0: tg.y - 190, x1: x, y1: tg.y, t0: L - 0.05, life: 0.5 }); Fx.kind('rv3Chips', { x, y: tg.y, n: 14, seed: 5, t0: L, life: 0.7 }); Fx.kind('rvScar', { x, y: tg.y + 1, w: 16, t0: L, life: 1.2, seed: 64 });
      Fx.sparks({ x, y: tg.y - 4, dx: 0, dy: -1, n: 16, speed: 190, t0: L, tones: RV_TONES }); light(x, tg.y - 30, 80, 0.5, L, 0.22); shake(L, 5, 0.28, { down: true }); snd('rvCrack', L);
    }
  }
  // ---------------------------------------------------------------- 5. Not Today
  if (a.id === 'rv3Catch') {
    if (due('ntp', B[0].L)) { const c = V.contactAt(a); Fx.star({ x: c.x - dir * 2, y: c.y + 2, t0: B[0].L, size: 8, life: 0.1 }); snd('rv2Bonk', B[0].L); shake(B[0].L, 2, 0.14, { dir }); }
    if (due('nte', B[1].L)) { const c = V.contactAt(a); rvSlash({ x: c.x + 2, y: c.y + 2, dir, t0: B[1].L - 0.03, a0: -120, a1: 60, r: 22, w: 6, life: 0.26 }); shake(B[1].L, 3, 0.18, { dir }); }
  }
  // ---------------------------------------------------------------- 7. Borrowed Thunder
  if (m.thunder) {
    if (due('btf', t0 + 0.72)) { BridgeSky.flash(t0 + 0.72, u.x - 30, 1); snd('rv3Far', t0 + 0.72); }
    if (due('bts', t0 + 1.12)) {
      const w = rv3At(V, a, t0 + 1.14), at = t0 + 1.12; BridgeSky.flash(at, w.tip.x, 1.2); Fx.kind('rv3Strike', { x: w.tip.x, y: w.tip.y, t0: at, life: 0.6 });
      light(w.tip.x, w.tip.y, 150, 0.8, at, 0.4, RV3_WH); shake(at, 6, 0.4, { down: true }); snd('rv3Sky', at); snd('rvThunder', at + 0.01); for (const d of [-1, 1]) Fx.dust({ x: w.x, y, dir: d, n: 7, t0: at + 0.04 });
    }
    for (let i = 0; i < 15; i++) if (due('btj' + i, t0 + 1.2 + i * 0.09)) {          // more than he can hold
      const at = t0 + 1.2 + i * 0.09, w = rv3At(V, a, at), r = k => hash2(i, k, 3501) - 0.5;
      Fx.kind('trBolt', { bolts: [[w.hand.x, w.hand.y, w.tip.x + r(1) * 22, w.tip.y + r(2) * 22], [w.tip.x, w.tip.y, w.x + r(3) * 50, y]], seed: 700 + i, sp: 1.4, thin: true, pal: RV3_SKY, floorY: y + 2, t0: at, life: 0.14 });
      light(w.tip.x, w.tip.y, 46, 0.3, at, 0.1, RV3_WH); if (i % 3 === 0) snd('rvZap', at);
    }
    for (const i of [0, 1]) {
      const b = B[i], W = b.def.white, go = b.L - W.fly;
      if (due('btw' + i, go)) {
        const w = rv3At(V, a, go), x0 = w.x + dir * 22; Fx.kind('rv3White', { x0, x1: tg.x, y: y - 28, fly: W.fly, tilt: W.tilt, big: W.big, t0: go, life: W.fly * 1.7 });
        rvSlash({ x: w.x + dir * 6, y: y - 24, dir, t0: go - 0.04, a0: i ? -150 : 130, a1: i ? 60 : -60, r: 30, w: 7, life: 0.2 }); snd('rvWaveBig', go); light(x0, y - 28, 70, 0.5, go, 0.3, RV3_WH);
      }
      if (due('bth' + i, b.L)) {
        Fx.kind('trBolt', { bolts: [[tg.x + 20, hy - 26, tg.x - 8, tg.y + 1], [tg.x + 14, hy + 10, tg.x - 26, hy - 14]], seed: 720 + i, sp: 0.8, pal: RV3_SKY, forks: 0.5, floorY: tg.y + 2, t0: b.L, life: 0.4 });
        Fx.sparks({ x: tg.x, y: hy, dx: dir, dy: -0.4, n: 16 + 8 * i, speed: 200, t0: b.L, tones: ['#ffffff', '#e8f0ff', '#a8c0f8', '#4a6ab0'] }); light(tg.x, hy, 100, 0.6, b.L, 0.26, RV3_WH);
        shake(b.L, 4 + 2 * i, 0.3, { dir }); BridgeSky.flash(b.L, tg.x, 0.6); snd('rvThunder', b.L); snd('rvShock', b.L);
      }
    }
  }
  // ---------------------------------------------------------------- 8. Twin Suns, out of step
  if (m.late) {
    if (due('tsi', t0 + 0.38)) { snd('rvBlink', t0 + 0.38); Fx.kind('rvStreak', { x0: u.x, x1: st.x, y: y - 20, t0: t0 + 0.38, life: 0.24 }); }
    for (const i of [0, 2]) if (due('tsa' + i, B[i].L)) { const c = V.contactAt(a); rvSlash({ x: c.x + dir * 4, y: c.y, dir, t0: B[i].L - 0.04, a0: i ? -150 : 120, a1: i ? 60 : -40, r: 34, w: 8, life: 0.28 }); }
    for (const i of [1, 3]) if (due('tse' + i, B[i].L)) {
      const L = B[i].L; Fx.kind('rv3Bent', { P: [[tg.x - 34, hy - 8], [tg.x - 12, hy - 4], [tg.x + 12, hy + 2], [tg.x + 38, hy + 4]], w: 2, t0: L - 0.05, life: 0.4 });
      Fx.sparks({ x: tg.x, y: hy, dx: -dir, dy: -0.2, n: 6, speed: 90, t0: L, tones: [RV3_DIM[3], RV3_DIM[2], RV3_DIM[1]] }); light(tg.x, hy, 36, 0.24, L, 0.16); shake(L, 1.6, 0.14, { dir: -dir }); snd('rv3Drag', L - 0.12);
    }
    // his half of the cross, and nothing to meet it
    if (due('tsx', B[4].L)) { const c = V.contactAt(a), L = B[4].L; Fx.kind('rv2Line', { x0: c.x + 34, y0: c.y - 34, x1: c.x - 32, y1: c.y + 22, t0: L - 0.04, life: 0.6 }); Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.6, n: 14, speed: 160, t0: L, tones: RV_TONES }); light(c.x, c.y, 70, 0.4, L, 0.24); shake(L, 3.5, 0.24, { dir }); snd('rvThunder', L); }
    if (a.done && due('tsq', a.lastL + 0.75)) rv2Say(V, u, '...That was your cue.', a.lastL + 0.75, 1.5, { under: true });
  }
  // ---------------------------------------------------------------- 10. Left and Right, 11. Against the Grain: the left blade's trails, from where it really goes
  if (m.two && !m.sundown) {
    if (due('twd', t0 + 0.2)) { snd('rvDash', t0 + 0.2); Fx.dust({ x: u.x, y, dir: 1, n: 6, t0: t0 + 0.2 }); }
    B.forEach((b, i) => {
      const L = b.L, left = b.def.left;
      if (left && due('twl' + i, L)) {
        Fx.kind('rv3Bent', { P: rv3LeftPath(V, a, L, left === 2 ? -0.1 : m.grain ? -0.12 : -0.09, m.grain ? 0.13 : 0.1), calm: !m.grain, w: m.grain ? 5 : 6, t0: L - 0.07, life: m.grain ? 0.5 : 0.34 });
        const c = V.contactAt(a); Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.5, n: 9, speed: 150, t0: L, tones: ['#ffffff', '#fff6d8', '#f0d488'] }); light(c.x, c.y, 46, 0.3, L, 0.14); snd('rv2Pass', L - 0.06);
      }
      if (!b.def.heavy || !due('twh' + i, L)) return;
      const c = V.contactAt(a);
      if (left === 2) { Fx.kind('rvX', { x: c.x, y: c.y, s: 1.15, ang: 42, floorY: tg.y + 2, t0: L, life: 0.5, seed: 71 }); Fx.kind('rvScar', { x: tg.x, y: tg.y + 1, w: 26, t0: L, life: 1.4, seed: 71 }); Fx.ring({ x: c.x, y: tg.y, t0: L, r0: 6, r1: 48, life: 0.36, tones: G3 }); snd('rvBoom', L + 0.02); }
      light(c.x, c.y, 100, 0.55, L, 0.26); shake(L, 5.5, 0.32, { dir, down: true }); snd('rvThunder', L);
    });
    if (m.grain && due('agj', t0 + 1.42)) {          // the jerk: the tell of the late cut
      const at = t0 + 1.44, w = rv3At(V, a, at + 0.02); snd('rv3Drag', t0 + 1.42); snd('rvZap', at); shake(at, 2, 0.16, { dir: -dir });
      if (w.ltip) { Fx.kind('trBolt', { bolts: [[w.lhand.x, w.lhand.y, w.ltip.x + 12, w.ltip.y - 8], [w.ltip.x, w.ltip.y, w.ltip.x + 18, w.ltip.y + 12]], seed: 74, sp: 0.9, pal: RV_EL, t0: at, life: 0.36 }); light(w.ltip.x, w.ltip.y, 50, 0.4, at, 0.2); }
    }
  }
  // ---------------------------------------------------------------- 12. Sundown
  if (m.sundown) {
    const x = tg.x - dir * 16, [L0, L1, L2] = [B[0].L, B[1].L, B[2].L];
    if (due('sdj', t0 + 0.46)) { snd('rvDash', t0 + 0.46); for (const d of [-1, 1]) Fx.dust({ x: u.x, y, dir: d, n: 6, t0: t0 + 0.46 }); }
    if (due('sdt', L0 - 0.14)) { const w = rv3At(V, a, L0 - 0.16), h = w.lhand || w.hand; Fx.kind('rv3Spear', { x0: h.x + dir * 8, y0: h.y + 4, x1: x, y1: tg.y - 24, fly: 0.14, t0: L0 - 0.14, life: L2 - L0 + 0.14 }); snd('rv2Throw', L0 - 0.14); }
    if (due('sdl', L0)) { Fx.kind('rv3Ring', { x, y: tg.y, burst: L2 - L0, t0: L0, life: L2 - L0 + 0.42 }); Fx.kind('rv3Chips', { x, y: tg.y, n: 10, seed: 15, t0: L0, life: 0.6 }); light(x, tg.y - 20, 70, 0.45, L0, 0.3); shake(L0, 3, 0.2, { down: true }); snd('rvStamp', L0); snd('rvZap', L0 + 0.03); }
    if (due('sdf', L1)) { Fx.kind('rv3Drop', { x0: x - dir * 10, y0: tg.y - 180, x1: x, y1: tg.y, t0: L1 - 0.05, life: 0.46 }); Fx.kind('rvBurst', { x, y: tg.y + 1, t0: L1, life: 0.6, seed: 75 }); Fx.dust({ x, y: tg.y, dir: 1, n: 8, t0: L1 }); light(x, tg.y - 30, 100, 0.5, L1, 0.24); shake(L1, 5, 0.3, { down: true }); snd('rvThunder', L1); }
    if (due('sdn', L2 - 0.36)) snd('rv2Hold', L2 - 0.36);
    if (due('sdb', L2)) { Fx.ring({ x, y: tg.y, t0: L2, r0: 14, r1: 84, ry: 0.3, life: 0.42, tones: G3 }); Fx.sparks({ x, y: tg.y - 20, dx: 0, dy: -0.4, n: 30, speed: 240, t0: L2, tones: RV_TONES }); light(x, tg.y - 24, 130, 0.6, L2, 0.3); shake(L2, 6, 0.34); snd('rv3Burst', L2); snd('rvBoom', L2); }
  }
}
// ---------------------------------------------------------------- 6. Bring It Down
function rv3FallFx(V, a, t, due, dir, { light, shake, snd }) {
  const u = a.actor, tg = a.target, t0 = a.t0, y = u.y, B = a.blows, S = BridgeSpan, sx = u.x + dir * 12;
  // his ember speaks, one word; he shouts back at it
  if (due('bdsay', t0 + 0.02)) { V.num(u, null, 0, '"Enough."', 'word', t0 + 0.02, {}); snd('rv2Pulse', t0 + 0.02); rv2Say(V, u, 'Quiet! You don\'t get a vote!', t0 + 1.0, 1.7, { under: true }); }
  if (due('bds', t0 + 0.7)) { const at = t0 + 0.7; Fx.kind('rvBurst', { x: sx, y: y + 1, t0: at, life: 0.8, seed: 81 }); Fx.kind('rv3Chips', { x: sx, y, n: 18, seed: 22, t0: at, life: 0.8 }); Fx.kind('rvScar', { x: sx, y: y + 1, w: 34, t0: at, life: 2.4, seed: 81 }); light(sx, y - 16, 110, 0.6, at, 0.3); shake(at, 5, 0.36, { down: true }); snd('rvStamp', at); snd('rvBoom', at); }
  for (let i = 0; i < 4; i++) {
    const L = B[i].L, C = (a.rv3chains || rv3Chains())[i], X = clamp(S.x(C - 0.5), 16, AW - 16);
    if (due('bdr' + i, L - 0.44)) { Fx.kind('trCrawl', { x0: sx, x1: X, y: 206, dur: 0.34, seed: 91 + i, pal: RV_EL, t0: L - 0.44, life: 0.5 }); Fx.kind('trCrawl', { x0: sx, x1: tg.x, y: tg.y + 1, dur: 0.42, seed: 95 + i, pal: RV_EL, t0: L - 0.42, life: 0.52 }); snd('rvZap', L - 0.42); }
    if (!due('bdc' + i, L)) continue;
    Fx.kind('trBolt', { bolts: [[X, 162, X + 6, 20], [X, 162, X - 18, 206], [X, 162, X + 22, 200]], seed: 101 + i, sp: 0.7, pal: RV_EL, t0: L, life: 0.5 }); Fx.sparks({ x: X, y: 160, dx: 0, dy: -0.4, n: 20, speed: 230, t0: L, tones: RV_TONES }); Fx.star({ x: X, y: 160, t0: L, size: 12, life: 0.14 });
    light(X, 160, 110, 0.6, L, 0.3); Fx.kind('rv2Step', { x: tg.x - dir * 4, y: tg.y + 1, w: 5, seed: i, t0: L, life: 0.4 }); shake(L, 4 + i, 0.36, { down: true }); snd('rv3Chain', L, i); snd('rvCrack', L);
  }
  if (due('bdw', t0 + 2.92)) { snd('rv3Drop', t0 + 2.92); for (const x of [150, 300, 470]) Fx.kind('rv3Chips', { x, y: 290, n: 8, seed: x, t0: t0 + 2.96, life: 0.8 }); }
  for (let k = 0; k < 3; k++) {          // in the air: gold against fire
    const L = B[4 + k].L; if (!due('bda' + k, L)) continue;
    const c = ART.rivalGC && V.contactAt(a), cy = tg.y - 61; rvSlash({ x: c.x + 8, y: cy, dir, t0: L - 0.05, a0: [130, -140, 160][k], a1: [-50, 70, -30][k], r: 46, w: 11, life: 0.4 }); Fx.slash({ x: c.x - 10, y: cy + 2, dir: -dir, t0: L - 0.02, a0: [150, 40, -120][k], a1: [-20, -130, 60][k], r: 34, w: 8, life: 0.36, tones: RV3_FIRE });
    Fx.star({ x: c.x, y: cy, t0: L, size: 10, life: 0.14 }); Fx.sparks({ x: c.x, y: cy, dx: 0, dy: -1, n: 22, speed: 240, t0: L, tones: k % 2 ? RV3_FIRE : RV_TONES }); light(c.x, cy, 90, 0.5, L, 0.24); shake(L, 3, 0.2); snd('rvParry', L);
  }
  if (due('bdl', B[7].L)) {
    const L = B[7].L, x = tg.x - dir * 10; Fx.kind('rv3Drop', { x0: x + 20, y0: tg.y - 220, x1: x, y1: tg.y, t0: L - 0.06, life: 0.5 }); Fx.kind('rvBurst', { x, y: tg.y + 1, t0: L, life: 0.9, seed: 83 }); Fx.kind('rvScar', { x, y: tg.y + 1, w: 46, t0: L, life: 2.4, seed: 83 }); Fx.kind('rv3Chips', { x, y: tg.y, n: 26, seed: 41, t0: L, life: 0.9 });
    for (let i = 0; i < 12; i++) Fx.dust({ x: 30 + i * 52, y: 240 + 90 * hash2(i, 1, 3521), dir: i % 2 ? 1 : -1, n: 5, t0: L + 0.02 * (i % 4) });
    Fx.ring({ x, y: tg.y, t0: L, r0: 10, r1: 120, ry: 0.3, life: 0.6, tones: RV_TONES.slice(0, 3) }); light(x, tg.y - 30, 170, 0.75, L, 0.5); shake(L, 10, 0.6, { down: true });
    BridgeSky.flash(L + 0.3, 200, 1); BridgeSky.flash(L + 1.0, 470, 0.8); snd('rv3Slam', L); snd('rvBoom', L); snd('rvThunder', L + 0.3);
  }
}
// ---------------------------------------------------------------- 9. Heaven's Applause, and the blade that stops it
function rv3StopFx(V, a, t, due, dir, { light, shake, snd }) {
  const u = a.actor, tg = a.target, t0 = a.t0, y = u.y, B = a.blows, L6 = B[5].L, bx = tg.x - dir * 20, by = tg.y;
  if (due('has', t0 + 0.3)) { Fx.kind('rv2Sky', { k: 1, t0: t0 + 0.3, life: 5.7 }); snd('rvIgnite', t0 + 0.3); }
  if (due('hag', t0 + 1.2)) { const w = rv2At(V, a, t0 + 1.2); Fx.star({ x: w.tip.x, y: w.tip.y, t0: t0 + 1.2, size: 6, life: 0.14 }); snd('rvGlint', t0 + 1.2); light(w.tip.x, w.tip.y, 50, 0.35, t0 + 1.2, 0.3); }
  if (due('hau', t0 + 2.5)) { snd('rvBlink', t0 + 2.5); Fx.kind('rvStreak', { x0: u.x, x1: u.x, y0: y - 10, y1: y - 230, t0: t0 + 2.5, life: 0.3 }); }
  const P = k => ({ x: tg.x + Math.sin(k * TAU / 8) * 30, y: tg.y - 32 - Math.cos(k * TAU / 8) * 30 });
  B.forEach((b, i) => {          // (the star he drew in duel 2, two lines short)
    if (i > 5 || !due('hal' + i, b.L)) return;
    const p = P(3 * i % 8), n = P(3 * (i + 1) % 8), end = L6 + 1.3 - b.L, s = i % 2 ? 1 : -1;
    Fx.kind('rv2StarEdge', { x0: p.x, y0: p.y, x1: n.x, y1: n.y, cx: tg.x, cy: tg.y - 32, i, full: 99, pull: end, t0: b.L, life: end + 0.1 });
    Fx.sparks({ x: tg.x, y: tg.y - 26, dx: -dir, dy: -0.4, n: 6, speed: 110, t0: b.L, tones: RV_TONES });
    Fx.kind('rv2Hands', { x: tg.x + 70 + s * (160 + 90 * hash2(i, 1, 981)), y: tg.y - 18 + 40 * hash2(i, 2, 982), s: 1, seed: i, t0: b.L, life: 0.32 }); snd('rv2Clap', b.L, 1);
  });
  if (!a.done) return;
  if (due('gbd', L6 + 0.94)) snd('rvFall', L6 + 0.94);
  if (due('gbl', L6 + 1.1)) { const at = L6 + 1.1; Fx.kind('rv3Chips', { x: bx, y: by, n: 12, seed: 51, t0: at, life: 0.6 }); shake(at, 3, 0.2, { down: true }); snd('rvStamp', at); }
  if (due('gbb', L6 + 1.3)) {          // the last bolt: on the blade, not on them
    const at = L6 + 1.3, yy = by - 25; for (const d of [-3, 0, 3]) Fx.kind('trBolt', { bolts: [[bx + 26 + d, -30, bx + d * 0.4, yy]], seed: 88 + d, sp: 0.5, pal: RV_EL, forks: d ? 0 : 0.5, t0: at, life: 0.5 });
    Fx.kind('trBolt', { bolts: [0, 1, 2, 3, 4, 5, 6, 7].map(i => [bx, yy, bx + Math.cos(i * TAU / 8) * 62, yy + Math.sin(i * TAU / 8) * 34]), seed: 85, sp: 0.6, pal: RV_EL, t0: at, life: 0.6 });
    Fx.ring({ x: bx, y: yy, t0: at, r0: 6, r1: 80, ry: 0.6, life: 0.5, tones: RV_TONES.slice(0, 3) }); Fx.sparks({ x: bx, y: yy, dx: 0, dy: -1, n: 34, speed: 240, t0: at, tones: RV_TONES });
    light(bx, yy, 160, 0.75, at, 0.45); shake(at, 7, 0.45); snd('rvThunder', at); snd('rvBoom', at + 0.02); snd('rv3Slam', at);
  }
  if (due('gbs', L6 + 2.1)) rv2Say(V, u, '...You too?', L6 + 2.1, 1.3, { under: true });
  if (due('gbh', L6 + 3.4)) { const at = L6 + 3.4; Fx.kind('rv3Arm', { v: V.of(u), t0: at, life: 1.3 }); snd('rv2Hold', at); snd('rv3Arm', at); light(bx, by - 30, 60, 0.5, at, 1.0); }
  if (due('gbp', L6 + 3.68)) { const at = L6 + 3.68; Fx.kind('rv3Chips', { x: bx, y: by, n: 14, seed: 53, t0: at, life: 0.7 }); Fx.sparks({ x: bx, y: by - 10, dx: 0, dy: -1, n: 24, speed: 220, t0: at, tones: RV_TONES }); shake(at, 4, 0.26, { down: true }); snd('rvCrack', at); snd('rvIgnite', at); }
  for (let i = 0; i < 6; i++) if (due('gbm' + i, L6 + 3.8 + i * 0.16)) { const v = V.of(u); Fx.kind('rv3Smoke', { x: v.x + dir * 8, y: v.y - 32, t0: L6 + 3.8 + i * 0.16, life: 1.2, seed: i * 5 }); }
}
// ---------------------------------------------------------------- 13. One Cut
function rv3OneFx(V, a, t, due, dir, { light, shake, snd }) {
  const u = a.actor, t0 = a.t0, L = t0 + 5.0, y = u.y, S = BridgeSpan, X = RV3_ONE.pass, how = a.rv3one;
  if (Settings.motion !== 'reduced' && due('ocSky', L - 0.32))
    Fx.kind('rv3PassSky', { x: X, y: y - 28, t0: L - 0.32, life: 0.98, floor: true });
  const skid = L + (how === 'won' ? 0.28 : 0.18);
  if (due('ocSkid', skid)) for (const side of [-1, 1]) {
    const x = X + side * (RV3_ONE.end * (how === 'won' ? 0.88 : 0.72) - 13);
    Fx.dust({ x, y, dir: side, n: 6, t0: skid });
    Fx.sparks({ x, y, dx: -side, dy: -0.3, n: 9, speed: 135, t0: skid, tones: side > 0 ? RV3_FIRE : RV_TONES });
  }
  if (due('oc0', t0 + 0.34)) { const w = rv3At(V, a, t0 + 0.1), h = w.lhand || w.hand; snd('rv3Drag', t0 + 0.4); snd('rv3Wind', t0 + 0.9); Fx.kind('rv3Hang', { x: h.x, y: h.y, t0: t0 + 0.34, life: 90, act: a }); }
  for (let i = 0; i < 4; i++) if (due('ocs' + i, t0 + 1.1 + i * 0.36)) snd('rv3Walk', t0 + 1.1 + i * 0.36);
  for (let i = 0; i < 3; i++) if (due('occ' + i, t0 + 1.8 + i * 1.1)) { const at = t0 + 1.8 + i * 1.1; snd('rv3Creak', at); S.swing[clamp(Math.round(S.to) + (i % 2 ? 1 : -1), 0, S.n - 1)] = at; }
  if (due('ocsay', t0 + 1.1)) rv2Say(V, u, 'One more. Just one.', t0 + 1.1, 1.5, { under: true });
  for (const s of [3.5, 4.2]) if (due('ocb' + s, t0 + s)) snd('rv3Heart', t0 + s);
  if (due('ocg', L - 0.34)) { for (const s of [-1, 1]) { const x = X + s * RV3_ONE.end; Fx.dust({ x, y, dir: s, n: 8, t0: L - 0.34 }); Fx.kind('rv3Chips', { x, y, n: 6, seed: Math.round(x), t0: L - 0.34, life: 0.5 }); } snd('rvDash', L - 0.34); }
  const big = typeof OneCut !== 'undefined' && OneCut.on(); if (big) OneCut.prep();          // (2026-12-22) the clean win, staged bigger: js/foes/rival3-onecut.js
  if (big && Settings.motion !== 'reduced' && due('ocGl', t0 + 4.18)) Fx.kind('ocGleam', { v: V.of(a.target), t0: t0 + 4.18, life: 0.5 });
  if (big && how === 'won') { if (due('ocx', L)) OneCut.cross(V, a, t, { shake, snd }); if (a.ocw != null) OneCut.fx(V, a, t, due, { light, shake, snd }); return; }
  if (how && due('ocx', L)) {
    if (Settings.motion !== 'reduced') {
      if (how === 'won') Fx.kind('rv3Horizon', { x: X, y: y - 28, open: 0.95, floor: true, t0: t, life: 2.65 });
      else Fx.kind('rv3ImpactSun', { x: X, y: y - 28, pass: true, floor: true, t0: t, life: 0.16 });
    }
    Fx.kind('rv3Line', { x: X, y: y - 28, w: 150, how, open: 0.95, t0: t, life: how === 'won' ? 3.2 : 1.0 });
    Fx.star({ x: X, y: y - 28, t0: t, size: how === 'won' ? 3 : 6, life: 0.1 });
    light(X, y - 28, how === 'won' ? 40 : 72, how === 'won' ? 0.18 : 0.36, t, 0.19); shake(t, 3, 0.16); snd('rv3Pass', t);
    if (how !== 'lost') Fx.sparks({ x: X, y: y - 28, dx: 1, dy: -0.2, n: 20, speed: 260, t0: t, tones: RV3_FIRE });
    if (how !== 'won') Fx.sparks({ x: X, y: y - 28, dx: -1, dy: -0.2, n: 20, speed: 260, t0: t, tones: RV_TONES });
  }
  if (how === 'won') {
    const v = V.of(u), B = v.rvBlade, fx = o => (v.flip ? v.x - o.x : v.x + o.x);
    if (due('ocf', L + 0.95)) {
      snd('rv3Open', L + 0.95);
      light(X, y - 34, 125, 0.38, L + 0.95, 0.46, [255, 94, 46]);
      shake(L + 1.14, 3, 0.24);
    }
    if (due('oco', L + 1.7)) { if (B) Fx.kind('rv3Out', { x0: fx(B.a), y0: v.y + v.lift + B.a.y, x1: fx(B.b), y1: v.y + v.lift + B.b.y, t0: L + 1.7, life: 2.4 }); snd('rv3Gone', L + 1.7); }
    if (due('ock', L + 2.42)) { snd('rvLand', L + 2.42); snd('rv2Sheath', L + 2.5); for (const d of [-1, 1]) Fx.dust({ x: v.x, y, dir: d, n: 5, t0: L + 2.44 }); }
  } else if (how && due('och', L + 1.1)) rv2Say(V, u, how === 'both' ? 'Again.' : 'Stay down this time.', L + 1.2, 1.4, { under: true });
}

// ================================================================ 5. locks and One Cut
const RV3_SAYS = ['Turn round. I\'m asking nicely.', 'I\'ve been up there. Twice.', 'Ask your sword what it wants. Go on.', 'It\'s not a hole. That\'s all I\'m saying.', 'Don\'t you take his side.', '...Mine wants to stop. I don\'t know how to let it.'];
function rv3LockLine(R) {
  if (R.round === 3 && !R.said6) { R.said6 = true; return RV3_SAYS[5]; }
  if (R.round === 2 && !R.said5) { R.said5 = true; return RV3_SAYS[4]; }
  const n = R.saidN = (R.saidN || 0) + 1; return n <= 4 ? RV3_SAYS[n - 1] : null;
}
const rv3LockK = (a, t) => { const K = a && a.rv3lock; if (!K) return 0; const q = t - K.t0; return smooth(clamp(q / 0.3, 0, 1)) * (1 - smooth(clamp((q - RV3.lockAt[2] - 0.2) / 0.4, 0, 1))); };
// the crossing of the two blades
const rv3Cross = (V, a) => ({ x: (V.of(a.target).x + V.of(a.actor).x) / 2 - 2, y: a.target.y - 30 });
// sparks off the locked blades, for as long as they are
function rv3Grind(V, a, t, due) {
  const K = a.rv3lock; if (t < K.t0 || t > K.t0 + RV3.lockAt[2]) return;
  const n = Math.floor((t - K.t0) / 0.07); if (!due('lkg' + n, K.t0 + n * 0.07)) return;
  const c = rv3Cross(V, a), s = n % 2 ? 1 : -1;
  Fx.sparks({ x: c.x + s * 2, y: c.y + (hash2(n, 1, 3601) - 0.5) * 8, dx: s * 0.8, dy: -0.6, n: 4, speed: 130 + 4 * n, t0: t, tones: s > 0 ? RV3_FIRE : RV_TONES });
  if (n % 3 === 0) V.lights.push({ x: c.x, y: c.y, r: 34 + n, col: [255, 214, 140], a: 0.3, t0: t, life: 0.12 });
  if (n % 6 === 0) { Sfx.play('rv3Grind', 0); V.shake = { t0: t, amp: 1.2, len: 0.2 }; Fx.dust({ x: a.target.x - 8, y: a.target.y, dir: -1, n: 2, t0: t }); Fx.dust({ x: V.of(a.actor).x + 10, y: a.actor.y, dir: 1, n: 2, t0: t }); }
}
if (!ART.rivalGC.cineCam.rv3) {
  const cc0 = ART.rivalGC.cineCam, cd0 = ART.rivalGC.cineDark, fade = (q, s, n) => smooth(clamp((q - s) / n, 0, 1));
  ART.rivalGC.cineCam = function (V, a, t, c) {
    if (!rv3Of(a.actor)) return cc0.call(this, V, a, t, c);
    if (Settings.motion === 'reduced') return a.id === 'rv3One' && a.ocw != null && typeof OneCut !== 'undefined' && OneCut.on() ? OneCut.still(c, t - a.ocw) : null;
    const q = t - a.t0, mix = (A, B, k) => ({ x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: lerp(A.z, B.z, k) });
    const track = K => { let i = 0; while (i < K.length - 2 && q >= K[i + 1][0]) i++; return mix(K[i][1] || c, K[i + 1][1] || c, fade(q, K[i][0], K[i + 1][0] - K[i][0])); };
    const k = rv3LockK(a, t);
    if (k > 0) {
      const X = rv3Cross(V, a), bind = rv3Bind(a, t);
      const z = 2.48 + 0.44 * clamp((t - a.rv3lock.t0) / 2.2, 0, 1);
      return mix(c, { x: X.x, y: X.y + 6, z: z + 0.18 * bind.brace - 0.7 * bind.release }, k);
    }
    const h = V.of(a.target), r = V.of(a.actor), hx = a.target.x, hy = a.target.y, ux = a.actor.x, uy = a.actor.y, mid = (hx + ux) / 2;
    if (a.id === 'rv3One') {          // (both of them are on his lane)
      const L = 5.0, H = { x: h.x + 14, y: uy - 34, z: 2.3 }, H2 = { x: h.x + 14, y: uy - 34, z: 2.6 }, X = { x: RV3_ONE.pass, y: uy - 40, z: 1.7 }, X2 = { x: RV3_ONE.pass, y: uy - 40, z: 1.52 }, W = { x: AW / 2, y: AH / 2 + 10, z: 1.05 }, N = { x: r.x + 4, y: uy - 26, z: 2.1 }, B2 = { x: (h.x + r.x) / 2, y: uy - 34, z: 1.35 };          // (won: on him while he goes down, then back until both are in it)
      const duel = { x: X.x, y: uy - 27, z: 2.75 }, big = typeof OneCut !== 'undefined' && OneCut.on();
      if (big) return track(OneCut.lead(h, r, uy, L, X).concat(a.ocw != null ? OneCut.cam(r, uy, a.ocw - a.t0, duel) : [[L, duel], [L + 0.08, duel], [L + 0.22, X2], [L + 0.76, B2], [L + 1.2, W], [L + 2.2, W], [L + 3.1, null], [99, null]]));
      return track([[0.4, null], [1.4, W], [2.7, W], [3.5, H], [L - 0.36, H2], [L - 0.13, X],
        [L, duel], [L + 0.08, duel], [L + 0.22, X2], [L + 0.76, B2]].concat(a.rv3one === 'won' ? [
          [L + 1.0, B2], [L + 1.33, { x: X.x, y: uy - 79, z: 1.1 }],
          [L + 1.96, { x: X.x - 12, y: uy - 72, z: 1.16 }],
          [L + 2.62, N], [L + 4.4, N], [L + 5.8, B2], [99, B2]
        ] : [[L + 1.2, W], [L + 2.2, W], [L + 3.1, null], [99, null]]));
    }
    if (a.id === 'rv3Down') return track([[0.2, null], [0.8, { x: ux - 8, y: uy - 34, z: 1.8 }], [1.2, { x: ux - 20, y: uy - 40, z: 1.6 }], [1.7, { x: mid, y: AH / 2 - 10, z: 1.06 }], [3.2, { x: mid, y: AH / 2 - 6, z: 1.04 }],
      [4.0, { x: hx + 22, y: hy - 66, z: 1.6 }], [5.4, { x: hx + 26, y: hy - 70, z: 1.7 }], [5.95, { x: hx + 24, y: hy - 84, z: 1.3 }], [6.28, { x: hx + 20, y: hy - 40, z: 1.45 }], [7.4, null], [99, null]]);
    if (a.id === 'rv3Stop') {
      const L = a.blows[5].L - a.t0, R = { x: ux - 6, y: uy - 30, z: 2 }, H = { x: hx + 10, y: hy - 32, z: 1.75 };
      return track([[0, null], [0.4, R], [2.3, R], [2.85, H], [L, H], [L + 0.8, { x: hx + 22, y: hy - 40, z: 1.8 }], [L + 1.8, { x: hx + 24, y: hy - 34, z: 1.9 }], [L + 3.4, { x: r.x - 6, y: hy - 32, z: 2.3 }], [L + 4.3, { x: r.x - 4, y: hy - 34, z: 2.1 }], [L + 5.0, null], [99, null]]);
    }
    if (a.id === 'rv3Row') { const W = { x: AW / 2, y: AH / 2 - 4, z: 1.02 }; return track([[0, null], [0.4, W], [3.1, W], [3.8, null], [99, null]]); }
    if (a.id === 'rv3Shrike') { const W = { x: AW / 2 - 40, y: AH / 2 - 10, z: 1.06 }; return track([[1.0, null], [1.35, W], [1.85, W], [2.0, { x: hx + 10, y: hy - 50, z: 1.4 }], [2.6, null], [99, null]]); }
    if (a.id === 'rv3Sundown') { const W = { x: AW / 2, y: AH / 2 - 6, z: 1.03 }, H = { x: hx + 18, y: hy - 48, z: 1.45 }; return track([[0.2, null], [0.7, W], [2.05, W], [2.3, H], [2.9, H], [3.7, null], [99, null]]); }
    if (a.id === 'rv3Run') { const x = (hx + r.x) / 2 + 10; return track([[0.4, null], [1.0, { x, y: AH / 2 + 20, z: 1.35 }], [2.7, { x, y: AH / 2 + 20, z: 1.45 }], [3.7, null], [99, null]]); }
    return cc0.call(this, V, a, t, c);
  };
  ART.rivalGC.cineDark = function (V, a, t) {
    if (!rv3Of(a.actor)) return cd0.call(this, V, a, t);
    const q = t - a.t0, k = rv3LockK(a, t); if (k > 0) return 0.42 * k;
    if (a.id === 'rv3One') {
      if (a.ocw != null && t > a.ocw + 0.1) return OneCut.dark(t - a.ocw);
      const eclipse = Settings.motion === 'reduced' ? 0 : 0.46 * fade(q, 4.65, 0.3) * (1 - fade(q, 5.16, 0.42));
      const dusk = a.rv3one === 'won' && Settings.motion !== 'reduced' ? 0.44 * fade(q, 5.65, 0.6) * (1 - fade(q, 6.68, 0.65)) : 0;
      return (0.5 * fade(q, 2.6, 0.8) + eclipse) * (1 - fade(q, 5.5, 0.6)) + dusk;
    }
    if (a.id === 'rv3Stop') return 0.45 * fade(q, 0.4, 0.6) * (1 - fade(q, 6.3, 1.0));
    if (a.id === 'rv3Thunder') return 0.3 * fade(q, 0.2, 0.5) * (1 - fade(q, 2.8, 0.5));
    return 0;
  };
  ART.rivalGC.cineCam.rv2 = true; ART.rivalGC.cineCam.rv3 = true;
}
if (typeof View !== 'undefined' && !View.rate0.rv3) {
  const r0 = View.rate0, dip = (q, s, e, r, i = 0.1, o = 0.2) => (q < s || q > e + o ? 1 : q < s + i ? lerp(1, r, smooth((q - s) / i)) : q < e ? r : lerp(r, 1, smooth((q - e) / o)));
  View.rate0 = function (t) {
    const a = rv3Act(this.F); let k = 1;
    if (a && Settings.motion !== 'reduced') {
      const q = t - a.t0;
      if (a.id === 'rv3One' && a.ocw != null) k = OneCut.rate(a, t);
      else if (a.id === 'rv3One' && a.rv3one) k = a.rv3one === 'won'
        ? Math.min(dip(q, 5.0, 5.29, 0.16, 0.02, 0.29), dip(q, 5.95, 6.48, 0.62, 0.1, 0.35))
        : dip(q, 5.0, 5.36, 0.2, 0.03, 0.3);          // (the press first, at full speed: then slow)
      if (a.id === 'rv3Down') k = dip(q, 3.9, 5.36, 0.66, 0.15, 0.2);
      if (a.id === 'rv3Stop') k = Math.min(dip(q, 2.78, 3.72, 0.6), dip(q, 3.98, 4.92, 0.6));
    }
    return r0.call(this, t) * k;
  };
  View.rate0.rv2 = true; View.rate0.rv3 = true;
  // the interface out of the way: a lock, One Cut, the blade dropping in
  // (put in at the first of these fights: js/foes/blacksun-clash.js, loaded later, replaces View.sceneHide outright)
  let in3 = false;
  View.rv3Hides = () => { if (in3) return; in3 = true;
  const sh0 = View.sceneHide, on = (q, s, e, n = 0.4) => smooth(clamp((q - s) / n, 0, 1)) * (1 - smooth(clamp((q - e) / n, 0, 1)));
  View.sceneHide = function (F, t) {
    const was = sh0 ? sh0.call(this, F, t) : 0; if (!rv3Fight(F)) return was;
    const a = rv3Act(F) || rv3Won(F); if (!a) return was;
    const q = t - a.t0; return Math.max(was, a.id === 'rv3One' ? on(q, 2.4, a.rv3one === 'won' ? 999 : 7.2) : a.id === 'rv3Stop' ? on(q, 5.2, 9.4) : 0, rv3LockK(a, t));
  }; };
}

// (the cuts as they fall meet up where the two of them are, not at their feet)
if (typeof View !== 'undefined' && !View.contactAt.rv3) {
  const ca0 = View.contactAt;
  View.contactAt = function (a) {
    const c = ca0.call(this, a);
    if (!a || !rv3Of(a.actor)) return c;
    if (a.move.one) return { x: RV3_ONE.pass, y: a.actor.y - 28 };
    if (a.rv3lock && rv3LockK(a, this.F.t) > 0.5) return rv3Cross(this, a);
    // The judge may already have advanced to the next blow on a clean guard.
    // Use the defender's actual path for the spark, including the landing.
    const p = (a.move.fall || a.move.run) && rv3HeroPos(this, a, this.F.t);
    return p ? { x: c.x + p.x - a.target.x, y: c.y + p.y - a.target.y - p.up } : c;
  };
  View.contactAt.rv3 = true;
}
// what the engine says happened
if (typeof View !== 'undefined' && !View.on.rv3) {
  const on0 = View.on;
  View.on = function (e) {
    const F = this.F, b = e.blow, d = b && b.def;
    if (e.type === 'land' && d && rv3Of(e.act.actor) && (d.lock != null || d.oneCut || b.rv3saved)) { if (d.oneCut) rv3OneLands(this, e); return; }
    on0.call(this, e);
    const r = rv3Fight(F) ? rv3In(F) : null; if (!r) return;
    const R = r.mem.rv3, t = e.t, GO = RV_TONES, G3 = GO.slice(0, 3);
    if (e.type === 'rv3ground') {
      BridgeSpan.to = clamp(e.g, 0, R.gMax); this.rv3g = { t0: t, d: e.d };
      const w = e.d < 0 ? rv2Hero(F) : r, s = Math.sign(e.d);
      if (Math.abs(e.d) >= 0.9) { Sfx.play('rv3Slide', 0); for (let i = 0; i < 3; i++) Fx.dust({ x: w.x + i * 6 * s, y: w.y, dir: -s, n: 4, t0: t + i * 0.05 }); }
    } else if (e.type === 'rv3lock') {
      const c = this.contactAt(e.act), line = rv3LockLine(R); Sfx.play('rv3Lock'); Fx.star({ x: c.x + 4, y: c.y - 6, t0: t, size: 14, life: 0.18 }); this.shake = { t0: t, amp: 4, len: 0.3 };
      if (line) rv2Say(this, r, line, t + 0.3, 2.3, { under: true });
    } else if (e.type === 'rv3lockPress') {
      const c = rv3Cross(this, e.act), ok = e.clean; this.rv3press = { t0: t, ok }; Sfx.play(ok ? 'guardClean' : 'rvHeavy', 0, ok ? e.n : 1);
      if (Settings.motion !== 'reduced') {
        Fx.ring({ x: c.x, y: c.y, r0: 3, r1: 28 + e.k * 5, ry: 0.82, t0: t, life: 0.23, tones: ok ? RV3_FIRE : GO });
        Fx.dust({ x: this.of(ok ? r : e.act.target).x, y: e.act.target.y, dir: ok ? -1 : 1, n: 4, t0: t + 0.05 });
      }
      Fx.sparks({ x: c.x, y: c.y, dx: ok ? 1 : -1, dy: -0.7, n: 18, speed: 210, t0: t, tones: ok ? RV3_FIRE : GO }); this.shake = { t0: t, amp: 3, dir: ok ? 1 : -1, len: 0.16 }; this.lights.push({ x: c.x, y: c.y, r: 60, col: ok ? [255, 190, 110] : [255, 236, 180], a: 0.5, t0: t, life: 0.2 });
    } else if (e.type === 'rv3lockEnd') {
      const c = rv3Cross(this, e.act), dir = this.dirOf(r), hv = this.of(e.act.target), rv = this.of(r), T = e.won ? RV3_FIRE : GO, d1 = e.won ? -dir : dir;
      if (Settings.motion !== 'reduced') Fx.kind('rv3ImpactSun', { x: c.x, y: c.y, floor: true, t0: t, life: 0.22 });
      Fx.slash({ x: c.x, y: c.y, dir: d1, t0: t, a0: 110, a1: -60, r: 44, w: 11, life: 0.34, tones: T }); Fx.star({ x: c.x, y: c.y, t0: t, size: 14, life: 0.16 }); Fx.ring({ x: c.x, y: c.y, t0: t, r0: 6, r1: 52, ry: 0.8, life: 0.34, tones: T.slice(0, 3) });
      Sfx.play(e.won ? 'guardFull' : 'rvLand', 0.02); Sfx.play('rvHeavy', 0.05); this.shake = { t0: t, amp: 6, dir: d1, len: 0.34 }; this.num(e.won ? r : e.act.target, null, 0, e.won ? 'LOCK WON' : 'LOCK LOST', e.won ? 'perfect' : 'slow', t + 0.06);
      if (e.won) rv.hit = { t0: t, amp: 5, dir: -dir, hold: 0.08 }; else { hv.react = { kind: 'hurt', t0: t + 0.2, w: 0.8 }; hv.hurtT = t + 0.2; }
    } else if (e.type === 'rv3trap') {
      const c = this.contactAt(e.act), v = this.of(r);
      if (e.how === 'broke') {
        this.num(r, null, 0, 'TRAP BROKEN', 'perfect', t + 0.05); Fx.ring({ x: c.x, y: c.y, t0: t, r0: 4, r1: 46, ry: 0.9, life: 0.32, tones: RV3_FIRE.slice(0, 3) }); Fx.sparks({ x: c.x, y: c.y, dx: 1, dy: -0.8, n: 20, speed: 220, t0: t, tones: RV3_FIRE });
        Sfx.play('rvCrack'); this.shake = { t0: t, amp: 4, len: 0.24 }; v.hit = { t0: t, amp: 6, dir: 1, hold: 0.1 };
      } else {
        this.num(r, null, 0, 'CAUGHT', 'slow', t + 0.02); Fx.star({ x: c.x, y: c.y, t0: t, size: 15, life: 0.14 }); Fx.sparks({ x: c.x, y: c.y, dx: -1, dy: -0.4, n: 12, speed: 170, t0: t, tones: ['#ffffff', '#f0ecff', '#a8a0c0'] });
        Sfx.play('rv2Bonk'); Sfx.play('rvParry'); this.shake = { t0: t, amp: 3, len: 0.16 };
      }
    } else if (e.type === 'rv3save') {
      const h = e.unit, x = h.x + 14, y = h.y - 28; R.saveT = t - 0.06; Sfx.play('rvParry'); Sfx.play('rv2Pulse', 0.1); Fx.star({ x, y, t0: t, size: 14, life: 0.2 }); Fx.sparks({ x, y, dx: 1, dy: -0.6, n: 26, speed: 220, t0: t, tones: GO });
      Fx.ring({ x, y, t0: t, r0: 4, r1: 40, ry: 1, life: 0.36, tones: G3 }); this.lights.push({ x, y, r: 90, col: [255, 236, 180], a: 0.6, t0: t, life: 0.5 }); this.shake = { t0: t, amp: 5, len: 0.3 }; this.num(h, null, 0, 'SAVED', 'haste', t + 0.2);
    } else if (e.type === 'rv3out') {
      const h = rv2Hero(F); rv3OutT(this, t); Sfx.play('rvBlink', 0.25); Fx.kind('rvStreak', { x0: r.x, x1: h.x + 50, y: r.y - 20, t0: t + 0.25, life: 0.26 }); this.of(h).react = { kind: 'hurt', t0: t, w: 1 };
      rv2Say(this, r, 'That\'s the end of the bridge. Go home.', t + 0.7, 3.2, { under: true });
    }
  };
  for (const k in on0) View.on[k] = on0[k];
  View.on.rv3 = true;
}
function rv3OneLands(V, e) {
  if (e.act.rv3one === 'won') return;
  const hv = V.of(e.act.target), at = e.t + 0.12;
  hv.hurtT = at; V.num(e.act.target, null, 0, e.dmg || 0, 'taken', at, { by: e.act.actor }); Sfx.play('hitGood', 0.12); if (e.act.target.down) hv.fallT = e.t + 0.9;
}

// the press itself: the hero's own plain ring closing on a small disc, over the crossed blades; for One Cut, over his head
function rv3Disc(x, y, R, now, icon) {
  x = Math.round(x); y = Math.round(y);
  heroDisc(x, y, HERO_DISC + 1, INK); heroDisc(x, y, HERO_DISC - 1, now ? '#fff3d6' : '#2a1a1c'); pressArc(x, y, HERO_DISC, 1, 0, TAU, now ? '#ffffff' : '#ff9a30', 1); pressPose(icon, x, y, now ? { how: '#b03010' } : {});
  if (R != null) { pressArc(x, y, R, 1, 0, TAU, INK, 6); pressArc(x, y, R, 1, 0, TAU, now ? '#ffffff' : '#ffe6b8', 3); }
}
function rv3Press(t) {
  const a = rv3Act(App.F); if (!a) return;
  const b = a.done ? null : a.blows[a.bi], P = View.rv3press, g = UI.g;
  if (b && b.def.lock != null && !b.grade) {
    const c = rv3Cross(View, a), s = View.toUI(c.x, c.y - 32), left = b.L - t, from = b.def.lock ? a.blows[a.bi - 1].L : a.rv3lock.t0 + 0.35;
    if (t > from + 0.1) rv3Disc(s.x, s.y, left < 0.62 ? HERO_DISC + Math.max(0, left * 80) : null, cueNow(a, b, t), 'guard');
    for (let i = 0; i < 3; i++) { const q = a.blows[a.blows.length - 3 + i]; uiBox(s.x - 11 + i * 9, s.y + 20, 5, 5, INK); uiBox(s.x - 10 + i * 9, s.y + 21, 3, 3, !q.grade ? '#5a4a50' : q.grade === 'clean' && q.key === 'act' ? '#ffe08c' : '#8a3030'); }
  }
  if (b && b.def.oneCut && !b.grade && t > b.L - 1.8) { const s = View.toUI(View.of(a.target).x, a.target.y - 78); rv3Disc(s.x, s.y, HERO_DISC + Math.max(0, (b.L - t) * 46), cueNow(a, b, t), 'hSword'); }
  if (P && a.rv3lock && t >= P.t0 && t < P.t0 + 0.2) { const u = (t - P.t0) / 0.2, c = rv3Cross(View, a), s = View.toUI(c.x, c.y - 32); g.save(); g.globalAlpha = 1 - u; pressArc(Math.round(s.x), Math.round(s.y), HERO_DISC + (P.ok ? 18 : 4) * easeOut(u), 1, 0, TAU, P.ok ? '#ffffff' : '#8a7a76', 2); g.restore(); }
}

// ---------------------------------------------------------------- how he arrives and how it ends
// He is already there, his back to them, looking up at the hole in the sky. He hears them, and turns. No pose.
const RV3_ARRIVE = {
  star: true, there: true, cam: { dx: -30, dy: -54, z: 0.86 }, len: 3.6,
  keys: [[0, 'arLookUp'], [1.1, 'arLookUp'], [1.6, 'arHear', 0.45], [2.1, 'arHear'], [2.5, 'arTurned', 0.3], [3.0, 'arGuard', 0.4], [3.6, 'r3Low', 0.5]],
  at(v, s, p) { if (s < 1.1) p.tip += Math.sin(s * 2); return {}; },
  cues: [[0, () => Sfx.play('rv3Wind')], [1.5, (V, v, t) => rv2Say(V, v.u, 'Last chance to go home.', t, 1.7)], [2.3, () => Sfx.play('rvStep')],
    [2.85, (V, v, t) => { Sfx.play('rvIgnite'); V.lights.push({ x: v.x, y: v.y - 20, r: 50, col: [255, 236, 180], a: 0.3, t0: t, life: 0.4 }); }]],
};
// beaten by One Cut he is already on one knee: he stays there, breathing. Any other way, he goes down to it.
const RV3_FALL = { len: 1.6, lie: 60, keys: [[0, 'ocKnee2'], [1.6, 'ocKnee2']], at(v, s, p) { p.drop += 0.6 * Math.max(0, Math.sin(s * 3.4)); p.fire = 0; return {}; }, cues: [] };
const RV3_FALL_HIT = Object.assign({}, RV3_FALL, { len: 2.2, keys: [[0, 'r3Rock'], [0.5, 'r3Rock'], [1.0, 'ocKnee', 0.4, 'in'], [1.7, 'ocKnee2', 0.5], [2.2, 'ocKnee2']] });
if (typeof View !== 'undefined' && !View.reset.rv3) {
  const re0 = View.reset, A0 = ARRIVE.rival, F0 = FALL.rival, d0 = View.draw, his = F => rv3Fight(F) && F.units.some(u => u.kind === 'rival');
  View.reset = function (F) {
    const on = his(F);
    ARRIVE.rival = on ? RV3_ARRIVE : A0; FALL.rival = on ? RV3_FALL_HIT : F0;
    re0.call(this, F);
    if (!on) return;
    if (typeof rv2Init === 'function') rv2Init(F); rv3Init(F);          // (his numbers and his stance from the moment he is seen, not from the first turn)
    this.rv3Hides();
    const late = (F.def.rv3round || 1) >= 2; this.rv3g = this.rv3press = null; BridgeSky.asked = [];
    if (late) Stage.use('bridgestorm');
    BridgeSpan.reset(late ? RV3.stormLanterns : RV3.lanterns, late ? 2 : 4);
  };
  for (const k in re0) View.reset[k] = re0[k];
  View.reset.rv3 = true;
  View.draw = function (g, t) {
    if (his(this.F)) { FALL.rival = rv3Won(this.F) ? RV3_FALL : RV3_FALL_HIT; rv3Stage(this, t); }
    return d0.call(this, g, t);
  };
  for (const k in d0) View.draw[k] = d0[k];
}

// ================================================================ 6. the interface
// The lantern marks, under the turn strip: one for each lantern left on the bridge, an arrow over the one the fight is at.
// The end on the hero's side burns red when it is close: past it, the fight is lost. The far end is gold: there the rival
// has nowhere left to go.
function rv3Marks(t) {
  const F = App.F, r = rv3In(F), R = r && r.mem.rv3; if (!R || F.over) return;
  const hide = Math.max(HeroFx.cut(t), View.slowK(t), typeof introHide === 'function' ? introHide(F, t) : 0, View.sceneHide(F, t)); if (hide > 0.95) return;
  const G = UI.g, n = R.gMax + 1, gap = 15, x0 = Math.round(AW / 2 - (n - 1) * gap / 2), y = 53, at = clamp(BridgeSpan.n === n ? BridgeSpan.at : R.g, 0, R.gMax), P = View.rv3g, pq = P ? t - P.t0 : 9;
  G.save(); G.translate(0, -Math.round(hide * 64));
  uiBox(x0 - 9, y - 8, (n - 1) * gap + 19, 19, 'rgba(10,6,12,0.62)'); uiBox(x0, y + 5, (n - 1) * gap, 1, '#7a748c');
  for (let i = 0; i < n; i++) {
    const on = i <= at + 0.01, far = i === n - 1, c = i === 0 && at < 1.5 ? (Math.floor(t * 5) % 2 ? '#ff5a3a' : '#a02a20') : far ? '#ffe08c' : on ? '#ffae50' : '#57505f', x = x0 + i * gap;
    uiBox(x - 2, y - 2, 5, 6, INK); uiBox(x - 1, y - 3, 3, 1, '#8a849c'); uiBox(x - 1, y - 1, 3, 4, c); if (on || far) uiBox(x, y, 1, 2, '#fff6dc');
  }
  // where they stand, and the push it just took
  const x = Math.round(x0 + at * gap), jump = pq < 0.3 ? Math.round(3 * Math.sin(Math.PI * pq / 0.3)) : 0, col = pq < 0.5 ? (P.d < 0 ? '#ff5a3a' : '#ffffff') : '#ffd060';
  for (let j = 3; j >= 0; j--) { uiBox(x - j - 1, y - 6 - jump - j, j * 2 + 3, 2, INK); } for (let j = 3; j >= 0; j--) uiBox(x - j, y - 6 - jump - j, j * 2 + 1, 1, col);
  G.restore();
}
if (typeof GLOSSARY !== 'undefined' && typeof GLOSS !== 'undefined' && !GLOSS.rvTrap) {
  const add = e => { const i = GLOSSARY.findIndex(q => q.id === 'practised'); e.tab = GLOSS.practised ? GLOSS.practised.tab : undefined; GLOSSARY.splice(i < 0 ? GLOSSARY.length : i + 1, 0, e); GLOSS[e.id] = e; };
  add({ id: 'rvTrap', name: 'Trap', icon: 'rvTrap', short: 'His hand is on the scabbard. Your first cut has to be clean, or he catches it and hits back.',
    full: 'The rival poses after an attack. If his free hand is on the scabbard, it\'s a trap. Make your first press clean and it breaks for big damage. Anything less and he catches your sword and hits back twice. Spells don\'t set it off.' });
  add({ id: 'rvBridge', name: 'The bridge', icon: 'rvBridge', short: 'The lanterns at the top show how much bridge is behind you. Run out and you lose.',
    full: 'Hits you don\'t block push you back along the bridge. Clean strings, won locks, broken traps and filling his stagger gauge push him back. Run out of lanterns behind you and the fight is lost. Push him to the last one and he can\'t set traps, and his stagger gauge fills faster.' });
  add({ id: 'rvLock', name: 'Blade lock', icon: 'rvLock', short: 'Block his big last hit perfectly and the swords lock. Win two of three presses.',
    full: 'Block the last heavy hit of his attack perfectly and your swords lock. Three presses come, each one sooner. Get two clean and you throw him back a lantern. Otherwise he pushes you back one.' });
}
if (typeof document !== 'undefined') {
  const late = () => {
    if (typeof STATUS_ART !== 'undefined') Object.assign(STATUS_ART, {
      rvTrap: { pal: { a: '#ffffff', b: '#e04a3a', c: '#f0c860', d: '#6a3a2a' }, rows: ['c.....a', '.c...a.', '..dda..', '..ddd..', '.bdddb.', 'b..d..b', '.bbbbb.'] },
      rvBridge: { pal: { a: '#ffffff', b: '#ffae50', c: '#8a849c' }, rows: ['..ccc..', '.c...c.', '.cbbbc.', '.cbabc.', '.cbbbc.', '..ccc..', 'ccccccc'] },
      rvLock: { pal: { a: '#ffffff', b: '#ff9a30', c: '#f0c860' }, rows: ['b.....c', '.b...c.', '..b.c..', '...a...', '..c.b..', '.c...b.', 'c.....b'] },
    });
    if (typeof unitStatuses === 'function' && !unitStatuses.rv3) {
      const base = unitStatuses;
      unitStatuses = function (F, u) { const L = base(F, u), R = rv3Of(u), G = GLOSS.rvTrap; if (R && !u.down && R.trap && u.stance && !u.broken) L.unshift({ id: 'rvTrap', icon: G.icon, n: 0, name: G.name, desc: G.short, unit: G.unit }); return L; };
      unitStatuses.rv2 = true; unitStatuses.rv3 = true;
    }
    if (typeof drawHud === 'function' && !drawHud.rv3) {
      const dh0 = drawHud;
      drawHud = function (t) { dh0(t); if (App.F && rv3Fight(App.F) && rv3In(App.F)) { rv3Marks(t); rv3Press(t); } };
      drawHud.rv2 = true; drawHud.rv3 = true;
    }
  };
  // (after duel 2's own, which waits for the same event)
  if (typeof unitStatuses === 'function' && typeof Portraits !== 'undefined' && typeof drawHud === 'function') late(); else document.addEventListener('DOMContentLoaded', late);
}

// ---------------------------------------------------------------- sounds
Object.assign(SOUNDS, {
  // the flat of the blade on glass and iron: four notes going up
  rv3Lamp(S, t, k = 0) { S.ring(t, { f: [880, 988, 1175, 1318][k] || 880, dur: 0.7, gain: 0.05, parts: [1, 2.41, 3.9] }); S.burst(t, { dur: 0.02, f: 4200, q: 2, gain: 0.14 }); },
  rv3Run(S, t) { S.swish(t, { dur: 2.4, f0: 300, fp: 1500, f1: 260, q: 0.6, gain: 0.1, peak: 0.45 }); S.scrape(t + 0.2, { dur: 2.1, f0: 2600, f1: 3400, q: 1.4, gain: 0.03, flutter: 34, peak: 0.6 }); },
  rv3Plant(S, t) { S.thump(t, { f0: 160, f1: 50, dur: 0.2, gain: 0.4 }); S.scrape(t, { dur: 0.5, f0: 1600, f1: 500, q: 0.9, gain: 0.12, flutter: 60, peak: 0.1 }); },
  rv3Walk(S, t) { S.thump(t, { f0: 130, f1: 70, dur: 0.07, gain: 0.14 }); S.burst(t, { dur: 0.015, f: 900, q: 1.5, gain: 0.06 }); },
  rv3Hair(S, t, k = 0) { S.swish(t, { dur: 0.09, f0: 3800, fp: 7600, f1: 5000, q: 2.4, gain: 0.16, peak: 0.3 }); S.ring(t + 0.04, { f: [1760, 1975, 2349][k] || 1760, dur: 0.9, gain: 0.035, parts: [1, 2.0, 3.01] }); },
  rv3Post(S, t) { S.ring(t, { f: 392, dur: 0.8, gain: 0.07, parts: [1, 2.76, 5.4] }); S.thump(t, { f0: 200, f1: 90, dur: 0.08, gain: 0.2 }); },
  rv3Chain(S, t, k = 0) { S.burst(t, { dur: 0.05, f: 2600, q: 1.2, gain: 0.4 }); S.ring(t, { f: 310 - k * 30, dur: 1.1, gain: 0.1, parts: [1, 2.6, 4.1, 5.9] }); S.thump(t + 0.02, { f0: 120, f1: 34, dur: 0.5, gain: 0.5 }); for (let i = 0; i < 7; i++) S.burst(t + 0.12 + i * 0.055, { dur: 0.02, f: 1800 + 240 * (i % 3), q: 4, gain: 0.08 }); },
  rv3Drop(S, t) { S.swish(t, { dur: 3.3, f0: 200, fp: 1700, f1: 900, q: 0.5, gain: 0.22, peak: 0.7 }); S.tone(t, 2.8, { type: 'sine', f0: 90, f1: 40, gain: 0.12, attack: 0.3 }); },
  rv3Slam(S, t) { S.thump(t, { f0: 110, f1: 24, dur: 0.9, gain: 0.8 }); S.burst(t, { dur: 0.2, f: 500, q: 0.6, gain: 0.4 }); S.ring(t + 0.02, { f: 150, dur: 1.6, gain: 0.08, parts: [1, 2.7, 4.2] }); for (let i = 0; i < 8; i++) S.burst(t + 0.1 + i * 0.07, { dur: 0.03, f: 700 + 160 * (i % 4), q: 2, gain: 0.07 }); },
  rv3Far(S, t) { S.burst(t + 0.1, { dur: 0.9, f: 180, q: 0.5, gain: 0.14 }); },
  // the sky's lightning: higher, harder, and nothing in tune about it
  rv3Sky(S, t) { S.burst(t, { dur: 0.04, f: 7000, type: 'highpass', gain: 0.5 }); S.burst(t + 0.02, { dur: 0.5, f: 1400, q: 0.5, gain: 0.3 }); S.thump(t + 0.02, { f0: 90, f1: 26, dur: 0.8, gain: 0.6 }); },
  rv3Drag(S, t) { S.tone(t, 0.34, { type: 'sawtooth', f0: 300, f1: 150, gain: 0.04, attack: 0.05 }); S.scrape(t, { dur: 0.3, f0: 2200, f1: 1200, q: 1.6, gain: 0.07, flutter: 46, peak: 0.4 }); },
  rv3Burst(S, t) { S.burst(t, { dur: 0.3, f: 2400, q: 0.6, gain: 0.34 }); S.swish(t, { dur: 0.4, f0: 800, fp: 4000, f1: 1000, q: 0.9, gain: 0.2, peak: 0.2 }); },
  rv3Arm(S, t) { S.scrape(t, { dur: 1.2, f0: 3000, f1: 5400, q: 1.2, gain: 0.07, flutter: 120, peak: 0.5 }); S.tone(t, 1.1, { type: 'sawtooth', f0: 82, f1: 164, gain: 0.05, attack: 0.4 }); },
  rv3Lock(S, t) { S.burst(t, { dur: 0.03, f: 5200, q: 1.4, gain: 0.4 }); S.ring(t, { f: 1174, dur: 1.2, gain: 0.09, parts: [1, 2.41, 3.87, 5.1] }); S.thump(t, { f0: 180, f1: 60, dur: 0.2, gain: 0.35 }); },
  rv3Grind(S, t) { S.scrape(t, { dur: 0.46, f0: 2800, f1: 3400, q: 1.6, gain: 0.06, flutter: 52, peak: 0.5 }); },
  rv3Slide(S, t) { S.scrape(t, { dur: 0.36, f0: 900, f1: 420, q: 0.9, gain: 0.09, flutter: 24, peak: 0.1 }); },
  rv3Wind(S, t) { S.swish(t, { dur: 3.2, f0: 240, fp: 620, f1: 260, q: 0.7, gain: 0.07, peak: 0.5 }); },
  rv3Creak(S, t) { S.scrape(t, { dur: 0.5, f0: 300, f1: 380, q: 5, gain: 0.07, flutter: 13, peak: 0.5 }); },
  rv3Heart(S, t) { S.thump(t, { f0: 70, f1: 38, dur: 0.16, gain: 0.5 }); S.thump(t + 0.2, { f0: 60, f1: 34, dur: 0.2, gain: 0.36 }); },
  rv3Pass(S, t) { S.swish(t, { dur: 0.3, f0: 1200, fp: 6400, f1: 2400, q: 1.8, gain: 0.34, peak: 0.25 }); S.ring(t + 0.03, { f: 1568, dur: 2.2, gain: 0.07, parts: [1, 2.0, 3.01, 4.2] }); },
  rv3Open(S, t) { S.burst(t, { dur: 0.6, f: 700, q: 0.5, gain: 0.3 }); S.swish(t, { dur: 0.9, f0: 300, fp: 1600, f1: 500, q: 0.6, gain: 0.24, peak: 0.2 }); S.thump(t, { f0: 100, f1: 36, dur: 0.4, gain: 0.4 }); },
  rv3Gone(S, t) { S.swish(t, { dur: 1.0, f0: 2400, fp: 1800, f1: 400, q: 0.8, gain: 0.07, peak: 0.1 }); S.ring(t, { f: 659, dur: 1.6, gain: 0.03, parts: [1, 1.5] }); },
});
