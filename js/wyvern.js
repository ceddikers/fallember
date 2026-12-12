'use strict';
// The Duskwing as a wyvern (v0.21.0, 2026-12-05; js/duskwing3.js while it was a draft). The user, on the feathered redraw: "the duskwing
// should be more wyvern esque i think, it still looks too.. feathery bird. start from 0 when designing it".
//
// The design, from zero:
//  - a lean reptile, violet-black scales over a ridged, paler belly;
//  - its forelimbs are its wings: a long arm, a wrist with a hooked thumb-claw, four finger bones fanned
//    from it, and a membrane stretched between them down to its flank, torn ragged along the trailing edge;
//  - a long S-curved neck carrying a wedge-shaped skull: two long horns swept back, brow spikes, a red eye,
//    jaws lined with teeth that open on the ember glow in its throat (its one hot colour, with the eye);
//  - a row of spines from the skull down the neck and back to the tail;
//  - two clawed hind legs that hang under it and are thrown forward to rake;
//  - a long whip of a tail, swaying with the wingbeat, ending in a barbed blade.
// From the shrine pictures it keeps the violet-black, the spiked outline, the clawed reach and the ember light.
//
// Its skeleton is its own (joints3), but it is driven by the old pose channels (js/duskwing.js: adv, hov,
// lean, wing, flap, fold, talon, mouth, look, beat ...), so every move keeps its timing and its wind-ups.
// The wings use the same beat (wingBeat) and fold. From v0.21.0 it is the Duskwing the game draws (the
// feathered one is ART.duskwingGC1; tools/film.html &dw=1 films it, &dw=2 the redraw after it).

const DUSK5 = {
  tilt: 0.5, k: 1.45,          // (k: drawn this many times its build size; the old Duskwing was 1.25)
  pal: {
    hide: [['#06040c', '#110b1f', '#1d1433', '#2b1f49', '#3d2d63', '#574382', '#7c66ac'], 'body', 3],
    belly: [['#0b0912', '#1a1624', '#2b2537', '#40384e', '#595069', '#786d8a'], 'body', 3],
    wing: [['#060309', '#100816', '#1b0f26', '#281637', '#381f4b', '#4c2b62'], 'veil', 1],
    bone: [['#080610', '#161222', '#262036', '#3a3150', '#544870', '#7a6c98'], 'bone', 6],
    horn: [['#050307', '#100c14', '#1e1824', '#302838', '#4a4054', '#70667c', '#9c92a8'], 'iron', 6],
    claw: [['#030204', '#09070b', '#151116', '#262026', '#3c343a', '#5c5258'], 'iron'],
    maw: [['#5a1408', '#a8381a', '#e8682a', '#ffa850', '#ffd890'], 'fire', 9],
  },
  light: { eye: '#ff3a3a', glow: '#ff6a2a' },
  tooth: PK('#e8dcd4'), clawTip: PK('#b0a0b4'), ember: ['#7a2a14', '#c8501e', '#ff8a3a'].map(PK), vein: PK('#0a0610'),
};

// ---------------------------------------------------------------- how it moves
// Draft 3 (2026-12-05), the user: "i want more love put into the animations to make them fuller, each enemy
// should feel distinct". Then (v0.21.0): "make it use its whole body ... so they arent flashing into attacks
// but actually using physical movement". It used to hold one pose dead still, jump to the strike in three
// frames and hold that. Now everything it does is flown:
//  - its wings carry it. Crossing the floor they beat by the distance flown (fly, from the view), so it
//    rows itself across and back; in a strike each stroke is posed, and what the stroke does to the body is
//    posed with it: a downstroke heaves it up and throws it forward, on the upstroke it sinks;
//  - a wing is not a board. However it is moved, the wrist folds and the fingers close while it rises, and
//    the membrane is bent back by the air while it comes down (wyvFollow: from how fast the wing turns);
//  - it brakes before it strikes: the wings thrown wide and forward, the body swung upright under them,
//    the tail carried on forward by its own weight;
//  - no wind-up is held still: it hangs on a beat of its wings (down, and up again) and strikes off the top
//    of the upstroke, dropping on him feet first with the wings left high, a hawk's strike;
//  - every strike carries on: the claws rake on down through him and the next downstroke catches it; the
//    bite is a dive along its own neck, and the body swings on under the head as it wrenches free;
//  - the neck, the tail and the legs trail what the body does (follow-through), so a lunge has a whip behind it.
// The blows land when they always did (js/moves.js).
const WYV = { beat: 1.15, stride: 64 };          // beats a second hanging in the air; stage pixels flown to a beat
const WYV_BASE = Object.assign({}, DUSK_BASE, { neck: 0, tailA: 0, tailCurl: 0, swipe: 0, spread: 0, roar: 0, bx: 0, trail: 0, fly: 0 });
const wyvPose = o => Object.assign({}, WYV_BASE, o);

// What follows the body, kept in the sprite's memory (p.beat is the clock):
//  - the tail and the neck swing after the body on a spring each, pulled by how fast it pitches (lean),
//    rises (hov) and is carried along (bx, and drag: how far it is ahead of a point chasing it);
//  - the wings: flex (the wrist folding, the fingers closing) while a posed wing rises, lag (the membrane
//    bent back and spread by the air) while it comes down, both eased so they swell and die away.
function wyvFollow(p, mem) {
  const none = { neck: 0, tail: 0, flex: 0, lag: 0 };
  if (!mem) return none;
  let f = mem.wyf;
  const dt = f ? p.beat - f.t : -1;
  if (!f || dt < 0 || dt > 0.25) { f = mem.wyf = { t: p.beat, lean: p.lean, hov: p.hov, bx: p.bx || 0, wing: p.wing, ta: 0, tv: 0, na: 0, nv: 0, fx: 0, lg: 0 }; return none; }
  if (dt > 0) {
    const vl = (p.lean - f.lean) / dt, vh = (p.hov - f.hov) / dt, vx = ((p.bx || 0) - f.bx) / dt, vw = (p.wing - f.wing) / dt * (1 - p.fold);
    const gT = clamp(vl * 0.005 - vh * 0.004 + vx * 0.006, -0.55, 1), gN = clamp(-vl * 0.003 - vx * 0.008, -0.6, 0.6), n = Math.ceil(dt * 60), h = dt / n;
    const gF = clamp(vw / 420, 0, 0.9), gL = clamp(-vw / 380, 0, 1.2);
    for (let i = 0; i < n; i++) {
      f.tv += ((gT - f.ta) * 70 - f.tv * 7) * h; f.ta += f.tv * h;
      f.nv += ((gN - f.na) * 110 - f.nv * 11) * h; f.na += f.nv * h;
      f.fx += (gF - f.fx) * Math.min(1, h * 24); f.lg += (gL - f.lg) * Math.min(1, h * 28);
    }
    f.t = p.beat; f.lean = p.lean; f.hov = p.hov; f.bx = p.bx || 0; f.wing = p.wing;
  }
  return { neck: f.na, tail: f.ta, flex: f.fx, lag: f.lg };
}

// (v0.89.1, plan 43, sheet D12) Its own wingbeat, after the user's sheet (it shared the bird's, wingBeat in
// js/duskwing.js, with the hunter and the whelp). The sheet: the wings start high, fingers spread; they are hauled
// down past level until they hang deep under the body, and the body rises on that stroke; then the wrists lead them
// back up half shut while the body sinks, and they open again at the top. So, for a creature this size:
//  - a bigger sweep (about 160 degrees, from past upright to deep under the belly), the downstroke fast and heavy,
//    overshooting a little at the bottom; the upstroke slow, the wrist folded and the fingers closed;
//  - the body heaved up by the downstroke (it tops out just after the wings bottom out) and sinking all through the
//    upstroke: rising fast, falling slow, about twice as far as before;
//  - no two beats the same: each one a little bigger or smaller and quicker or slower than the last (eased from one
//    into the next, so nothing jumps).
// c: wingbeats (the whole number is which beat). a: the arm (about 1 up, -1 down), flex, lag as wingBeat; bob: the
// body's lift; dang: how far behind the body the hanging legs are.
function wyvBeat(c) {
  const n = Math.floor(c), A = i => 0.86 + 0.28 * hash2(i, 1, 1801);
  c -= n;
  const amp = A(n), next = A(n + 1), D = 0.26 + 0.08 * hash2(n, 2, 1801), B = D + 0.07, U = 0.86, P = D + 0.12;
  const lift = c => (c < P ? -Math.cos(Math.PI * c / P) * amp : Math.cos(Math.PI * (c - P) / (1 - P)) * lerp(amp, next, (c - P) / (1 - P)));
  let a, flex, lag;
  if (c < D) { const k = c / D, e = k * k * (3 - 2 * k); a = (1 - 2.18 * e) * amp; flex = 0; lag = Math.sin(Math.PI * k) * 1.1; }
  else if (c < B) { const k = (c - D) / (B - D); a = (-1.18 + 0.18 * smooth(k)) * amp; flex = 0.12 * k; lag = -0.3 * k; }          // (held spread a moment at the bottom, as the sheet's fifth drawing)
  else if (c < U) { const k = (c - B) / (U - B); a = (-1 + 2 * smooth(k)) * amp; flex = lerp(0.12, 0.2, k) + 0.8 * Math.sin(Math.PI * Math.min(1, k * 1.15)); lag = -0.3 * (1 - k); }
  else { const k = (c - U) / (1 - U); a = lerp(amp, next, smooth(k)) * (1 + 0.06 * Math.sin(Math.PI * k)); flex = 0.2 * (1 - k); lag = 0; }
  const b = lift(c), dang = b - (c >= 0.08 ? lift(c - 0.08) : -amp);
  return { a, flex, lag, bob: b, dang };
}

const WYV_POSES = {
  // (it hangs lower than the bird did, so the hero's cuts meet its chest)
  idle: wyvPose({ yaw: 28, hov: 16 }),
  home: wyvPose({ yaw: 28, hov: 16 }),
  // ---- crossing the floor
  // it dips and gathers itself, wings lifted, neck drawn back, before it springs
  launch: wyvPose({ adv: 0.03, hov: 11, lean: 16, wing: 66, flap: 0.3, neck: -0.55, tailA: 0.45, talon: 0.2, yaw: 12 }),
  // stretched out low and rowing hard, legs trailing, neck reaching, the tail straight behind
  glide: wyvPose({ adv: 0.7, hov: 24, lean: 24, wing: 34, flap: 1, neck: 0.45, tailA: -0.1, trail: 1, spread: 0.2 }),
  // braking: the wings thrown wide and forward, the body swung upright under them, feet coming through
  flare: wyvPose({ adv: 0.96, hov: 28, lean: -32, wing: 12, flap: 0, spread: 1, talon: 0.4, neck: -0.5, mouth: 0.5, tailA: 0.35, bx: 4, yaw: 14 }),
  // leaving: beating backward and up, upright, legs hanging, eyes on him
  flyOut: wyvPose({ adv: 0.55, hov: 38, lean: -22, wing: 44, flap: 1, neck: -0.3, tailA: 0.15, talon: 0.2, look: -10 }),
  flyIn: wyvPose({ adv: 1, hov: 28, lean: -8, wing: 40, flap: 1, neck: 0.1, tailA: 0.1 }),
  // ---- Rake, blow 1: reared tall at the top of the brake, roaring; a beat of the wings holds it there
  // (down: it is heaved up; up again: it sinks, the legs cocking); off the top of that upstroke it drops on
  // him feet first, wings left high; the claws rake on down and the next downstroke catches it
  rakeBack: wyvPose({ adv: 0.98, hov: 26, lean: -44, wing: 118, flap: 0, spread: 0.9, talon: 0.15, mouth: 1, roar: 0.8, neck: -1.0, look: -16, tailA: 0.45, tailCurl: 0.3, bx: -3, yaw: 16 }),
  rakeHang: wyvPose({ adv: 0.98, hov: 45, lean: -36, wing: 22, flap: 0, spread: 1, talon: 0.3, swipe: 0.15, mouth: 0.8, roar: 0.5, neck: -1.1, look: -22, tailA: 0.5, tailCurl: 0.2, bx: -7, yaw: 10 }),
  rakeTop: wyvPose({ adv: 0.99, hov: 43, lean: -46, wing: 112, flap: 0, spread: 1, talon: 0.55, swipe: 0.3, mouth: 1, roar: 0.6, neck: -1.15, look: -28, tailA: 0.5, tailCurl: 0.3, bx: -8, yaw: 5 }),
  rake1: wyvPose({ adv: 1, hov: 15, lean: -20, wing: 84, flap: 0, spread: 0.9, talon: 0.5, swipe: 0.3, mouth: 0.8, neck: -0.9, look: -34, tailA: 0.7, tailCurl: -0.1, bx: 23 }),
  rake1F: wyvPose({ adv: 1, hov: 18, lean: -6, wing: 4, flap: 0, spread: 1, talon: 0.4, swipe: 0.5, mouth: 0.5, neck: -0.75, look: -24, tailA: 0.85, tailCurl: -0.2, bx: 9 }),
  // ---- Rake, blow 2: that downstroke throws it up and back off him, the neck snapping into an S, jaws
  // wide; then it dives along its own neck, wings sweeping down behind it, and the jaws shut on him; the
  // body swings on under the head as it wrenches back
  biteBack: wyvPose({ adv: 0.99, hov: 24, lean: -10, wing: 98, flap: 0, spread: 0.6, talon: 0.15, mouth: 1, neck: -1.2, look: -12, tailA: 0.35, bx: -9 }),
  bite: wyvPose({ adv: 1, hov: 15, lean: 32, wing: 4, flap: 0, spread: 0.3, trail: 1, mouth: 0.08, neck: 1.25, look: 4, tailA: 0.5, bx: -8 }),
  biteF: wyvPose({ adv: 1, hov: 16, lean: 16, wing: 58, flap: 0, spread: 0.4, trail: 0.5, talon: 0.1, mouth: 0.3, neck: 0.7, look: -8, tailA: 0.15, bx: -2 }),
  // ---- Flurry, blow 2: thrown back up by its own downstroke, the far leg cocked; a quicker, flatter kick
  rakeBack2: wyvPose({ adv: 0.99, hov: 29, lean: -36, wing: 100, flap: 0, spread: 0.8, talon: 0.3, swipe: -0.5, mouth: 0.8, neck: -0.7, look: -20, tailA: 0.4, bx: 0 }),
  rake2: wyvPose({ adv: 1, hov: 15.5, lean: -22, wing: 72, flap: 0, spread: 0.7, talon: 0.5, swipe: -0.3, mouth: 0.7, neck: -1.0, look: -32, tailA: 0.6, bx: 25 }),
  rake2F: wyvPose({ adv: 1, hov: 17, lean: -2, wing: 2, flap: 0, spread: 0.9, talon: 0.45, swipe: -0.6, mouth: 0.3, neck: -0.6, look: -22, tailA: 0.85, tailCurl: -0.25, bx: 12 }),
  // ---- Flurry, blow 3: a downstroke swings it round in the air (yaw: really turned, in depth) and up,
  // its back to him; the tail coils high over it on the upstroke; one more beat holds it there, looking
  // back at him over its shoulder; then the whole body pitches and throws the blade at the end of the tail
  lashBack: wyvPose({ adv: 0.97, hov: 26, lean: -6, wing: -14, flap: 0, spread: 0.6, talon: 0.2, mouth: 0.5, neck: -0.3, look: -8, tailA: 0.6, tailCurl: 0.2, yaw: 110, bx: 14 }),
  lashTurn: wyvPose({ adv: 0.96, hov: 24, lean: -14, wing: 98, flap: 0, spread: 0.9, talon: 0.2, mouth: 0.7, neck: -0.5, look: -14, tailA: 1.25, tailCurl: 0.5, yaw: 166, bx: 14 }),
  lashCock: wyvPose({ adv: 0.97, hov: 22, lean: -20, wing: 36, flap: 0, spread: 0.7, talon: 0.25, mouth: 0.8, neck: -0.6, look: -18, tailA: 1.05, tailCurl: 0.7, yaw: 178, bx: 13 }),
  lash: wyvPose({ adv: 1, hov: 11.5, lean: 22, wing: 92, flap: 0, spread: 0.6, talon: 0.3, mouth: 0.8, neck: -0.6, look: -20, tailA: -0.56, tailCurl: 0, yaw: 180, bx: 27 }),
  lashF: wyvPose({ adv: 1, hov: 11, lean: 28, wing: 30, flap: 0, spread: 0.4, talon: 0.3, mouth: 0.6, neck: -0.5, look: -16, tailA: -0.86, tailCurl: -0.2, yaw: 188, bx: 27 }),
  // ---- Dive: it climbs on hard beats; hangs at the top a moment, wings wide, roaring; tips over and
  // folds into a dart, neck and tail in one line; falls faster and faster; throws its wings open over him
  // and lands on him feet first; and one great downstroke heaves it off again
  climb: wyvPose({ adv: 0.26, hov: 78, lean: -28, wing: 60, flap: 1, neck: -0.3, tailA: -0.45, spread: 0.4, talon: 0.2 }),
  stall: wyvPose({ adv: 0.34, hov: 90, lean: -38, wing: 108, flap: 0.2, spread: 1, mouth: 1, roar: 0.9, neck: -0.9, look: -20, tailA: -0.2, talon: 0.3, yaw: 12 }),
  fold: wyvPose({ adv: 0.4, hov: 88, lean: 54, wing: -40, flap: 0, fold: 0.62, mouth: 0.8, neck: 0.8, tailA: 0.2, trail: 1 }),
  dropA: wyvPose({ adv: 0.92, hov: 22, lean: 46, wing: -40, flap: 0, fold: 0.55, talon: 0.5, mouth: 1, neck: 0.9, tailA: 0.3, trail: 0.4 }),
  grab: wyvPose({ adv: 1, hov: 12.2, lean: 4, wing: 108, flap: 0, spread: 1, talon: 1, mouth: 1, roar: 1, neck: 0.1, look: -12, tailA: 0.95, bx: -20 }),
  grabF: wyvPose({ adv: 1, hov: 16, lean: -14, wing: -10, flap: 0, spread: 0.8, talon: 0.7, mouth: 0.8, roar: 0.6, neck: -0.4, look: -22, tailA: 0.5, bx: -15.2 }),
  // beaten: crashed on the floor, a wing crumpled under it, the neck laid out along the stones
  down: wyvPose({ hov: 1, lean: 6, wing: -20, flap: 0, fold: 0.55, neck: 1.2, look: 38, mouth: 0.35, tailA: -0.5, tailCurl: 0.3, yaw: 20 }),
};

ART.duskwingGC3 = Object.assign({}, ART.duskwingGC, {
  // Where its parts are, in its build (x forward, y down, before T turns it onto the screen facing left).
  // mem: the sprite's own memory, for the follow-through (left out, as by the smears, there is none).
  joints3(p, mem) {
    const tl = p.tilt * D2R, ct = Math.cos(tl), sn = Math.sin(tl);
    const T = q => ({ x: -(q.x * ct - q.y * sn) * DUSK5.k, y: (q.x * sn + q.y * ct) * DUSK5.k });
    const amt = p.flap * (1 - p.fold), ph = p.beat * WYV.beat + (p.fly || 0), bt = wyvBeat(ph);          // (v0.89.1, plan 43: its own beat)
    // (v0.89.1, plan 43, sheet D12) heaved up by each downstroke, about twice as far as before, nose lifting a little with it
    const cy = -Math.round(p.hov + 14 + bt.bob * 10 * amt), la = (p.lean - bt.bob * 3 * amt) * D2R;
    // bx: the whole body carried forward (+) or back (-) of where it stands, in build pixels (each strike is
    // posed so the part that strikes is on the hero as the blow lands: tools in docs/changelog.md#v0.21.0)
    const bx = p.bx || 0, B = (x, y) => ({ x: bx + x * Math.cos(la) - y * Math.sin(la), y: cy + x * Math.sin(la) + y * Math.cos(la) });
    const go = (o, a, L) => ({ x: o.x + Math.cos(a) * L, y: o.y + Math.sin(a) * L });
    const ft = wyvFollow(p, mem);
    // the neck: five links rising from the chest in an S, the head kept nearer level than the body.
    // neck > 0 thrusts it out and down (a bite), < 0 coils it back into a tight S (a roar, a strike drawn back)
    // (the follow-through eases off on the part that is striking, so it lands where the pose puts it)
    const nk = (p.neck || 0) + ft.neck * clamp(1 - Math.max(0, (p.neck || 0) - 0.6) * 2.5, 0, 1), neck = [B(7, -5)];
    for (let i = 0; i < 5; i++) {
      const bend = nk > 0 ? nk * (40 - i * 5) : nk * (28 - i * 13);
      const a = la * (1 - 0.55 * (i + 1) / 5) + (-86 + i * 20 + bend) * D2R - p.look * D2R * 0.5 * (i / 4) + Math.sin(p.beat * 2.2 + i * 0.7) * 0.04 * amt;
      neck.push(go(neck[i], a, 4.6 * (1 + 0.14 * Math.max(0, nk))));
    }
    const hc = neck[5], ha = la * 0.35 - p.look * D2R + 0.12 + Math.max(0, nk) * 0.25;
    const H = (x, y) => ({ x: hc.x + x * Math.cos(ha) - y * Math.sin(ha), y: hc.y + x * Math.sin(ha) + y * Math.cos(ha) });
    // the tail: nine links trailing back, swaying slowly with the beat. tailA lifts it (radians, spread down its
    // length; past about 1.5 it arcs up over the back toward the front), tailCurl curls the end; the
    // follow-through swings it after the body
    const tA = (p.tailA || 0) + ft.tail * ((p.yaw || 0) > 90 ? 0 : 1), tC = p.tailCurl || 0, tail = [B(-8, 3)];
    for (let i = 0; i < 9; i++) {
      const a = Math.PI + la * (1 - i * 0.08) - 0.42 + i * 0.06 + tA * (0.35 + i * 0.09) + tC * i * 0.1
        + Math.sin(p.beat * WYV.beat * TAU * 0.5 - i * 0.7) * (0.07 + i * 0.035) * (0.5 + amt) + Math.sin(p.beat * 1.3 - i * 0.45) * 0.06 * i + clamp((p.drag || 0) * 0.02, -0.2, 0.34) * (i / 8);
      tail.push(go(tail[i], a, 6.6 - i * 0.25));
      if (tail[i + 1].y > -2) tail[i + 1].y = -2;          // (it lies along the floor, not through it)
    }
    // a wing: the arm swings with the beat (the far one a moment behind); the hand is four long fingers.
    // Folded, the arm lies back along the body and the fingers close into a narrow blade. spread opens the
    // hand wider (flared, to look bigger)
    const sp0 = 1 + 0.3 * (p.spread || 0);
    const mkWing = (sx, dA, far) => {
      const S = B(sx, -7), fo = p.fold, dir = (o, a, L) => ({ x: o.x - Math.cos(a) * L, y: o.y - Math.sin(a) * L });
      // (flex, lag: from its own beat, and from however a pose is moving it: wyvFollow)
      const b = far ? wyvBeat(ph - 0.05) : bt, flex = clamp(b.flex * amt + ft.flex, 0, 1), lag = b.lag * amt + ft.lag;
      const wa = (lerp(p.wing + (b.a > 0 ? 60 : 55) * b.a * amt, -100 + p.lean, fo) + dA) * D2R;          // (v0.89.1, plan 43: was 54 up, 40 down)
      const E = dir(S, wa, 15 * (1 - fo * 0.35));
      const fa = wa + lerp(-0.25 + 0.4 * lag - 1.15 * flex, -0.12, fo);
      const W = dir(E, fa, 17 * (1 - fo * 0.45) * (1 - 0.12 * flex));
      const spread = lerp((1 + 0.25 * Math.max(0, lag) - 0.55 * flex + 0.35 * Math.max(0, -b.a) * amt) * sp0, 0.1, fo);          // (v0.89.1, plan 43: the hand fanned wide at the bottom of the stroke)
      // four fingers: the first runs on along the leading edge, the others fan back toward the body
      const fl = [33, 31, 26, 19].map(L => L * (1 - fo * 0.5)), f = [0.05, 0.6, 1.15, 1.7].map((d, i) => dir(W, fa - d * spread, fl[i]));
      // the knuckle of each finger, a third of the way out, bent a little (a finger is not a stick)
      const kn = f.map((q, i) => { const m = { x: lerp(W.x, q.x, 0.4), y: lerp(W.y, q.y, 0.4) }, L = Math.hypot(q.x - W.x, q.y - W.y) || 1; return { x: m.x + (q.y - W.y) / L * 1.2, y: m.y - (q.x - W.x) / L * 1.2 }; });
      return { S, E, W, f, kn, fa, spread, root: B(-6, 3), flank: B(0, 1) };
    };
    const wingN = mkWing(1, 0, false), wingF = mkWing(-1, 10, true);
    // the hind legs: hanging, or thrown forward to rake (where the old talons struck, so the smears still fit).
    // swipe sends one foot ahead of the other: +1 the near one, -1 the far one
    const tN = clamp(p.talon + (p.swipe || 0) * 0.6, 0, 1), tF = clamp(p.talon - (p.swipe || 0) * 0.6, 0, 1);
    // (a raking foot is kicked out at full stretch, a raptor's kick: further than the bird's talons went)
    // (trail: flying fast, the legs are swept back and up along the tail; a thrown foot comes out of it)
    const tr = clamp((p.trail || 0) + clamp((p.drag || 0) * 0.03, 0, 0.4), 0, 1);
    // (v0.89.1, plan 43) hanging legs are carried by the body, so they lag its heave a little (left behind as it rises)
    const dg = bt.dang * 4 * amt * (1 - tr);
    const hangN = { x: lerp(1, -15, tr) - dg * 0.4, y: cy + lerp(18, 9, tr) + dg }, hangF = { x: lerp(-2, -17, tr) - dg * 0.4, y: cy + lerp(17, 8, tr) + dg * 0.8 };
    const foot = { x: bx + lerp(hangN.x, 25, tN), y: lerp(hangN.y, cy + 10, tN) }, footF = { x: bx + lerp(hangF.x, 22, tF), y: lerp(hangF.y, cy + 11, tF) };
    return { T, B, H, neck, tail, wingN, wingF, foot, footF, hipN: B(-3, 5), hipF: B(-5, 4), cy, tA };
  },
  // the edge a smear follows: the striking foot's claws, or the tail's blade when it lashes over
  // (part 'tail': the tail whichever way it is turned. A trail is one part's path from start to end; it
  // used to start at a foot when the lash began before the turn was half done, and drew a line from the
  // foot to the blade: the user, "what is that thing under the tail")
  edge(p, part) {
    const J = ART.duskwingGC3.joints3(p), tl = J.tail;
    if (part === 'tail' || (part === undefined && (p.yaw || 0) > 90)) return [J.T(tl[5]), J.T(tl[tl.length - 1])];
    if ((p.neck || 0) > 0.6) return [J.T(J.H(2, 0)), J.T(J.H(12, 1))];
    const f = (p.swipe || 0) < -0.2 ? J.footF : J.foot, h = (p.swipe || 0) < -0.2 ? J.hipF : J.hipN;
    return [J.T(h), J.T({ x: f.x + 4, y: f.y + 2 })];
  },

  draw(p, st, o = {}) {
    const S = 1.4, J = ART.duskwingGC3.joints3(p, st), { T, B, H } = J;
    scStart(st, DUSK5, [-150, -240, 150, 20], Math.floor((p.beat || 0) * 24), p.yaw || 0);
    const M = scM(), P = scPoint(T, DUSK5.tilt), PH = scHead(T, DUSK5.tilt, H(0, 0), p.hyaw || 0), dir = (a, b) => M.norm(M.sub(b, a));
    const tips = [], edges = [], veins = [];
    const mid = (a, b, k = 0.5) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });

    // ---- a wing: the membrane panel by panel (wrist, one fingertip, the torn edge, the next), each panel
    // shaded on its own so the wing has the folds of real skin; then the bones over it
    const wing = (W, d, far) => {
      const dd = d;
      const seed = far ? 40 : 10, D = k => d - k * 1.5;
      // the trailing edge between two points: pulled in toward the wrist, with ragged notches
      const torn = (a, b, n, s) => {
        const out = [];
        for (let k = 1; k < n; k++) {
          const t = k / n, m = mid(a, b, t), pull = Math.sin(Math.PI * t) * 0.22 + (hash2(k, s, 3) < 0.35 ? 0.12 : 0) * (k % 2);
          out.push(mid(m, W.W, pull));
        }
        return out;
      };
      const panels = [[W.f[0], W.f[1]], [W.f[1], W.f[2]], [W.f[2], W.f[3]]];
      panels.forEach(([a, b], i) => {
        const rim = torn(a, b, 4, seed + i);
        M.poly([W.W, a, ...rim, b].map((q, k) => P(q, D(0.4 + i * 0.3) + (k ? -0.6 : 0.8))), 'wing', { b: [0.08, -0.04, ...rim.map((_, k) => (k % 2 ? 0.02 : -0.06)), -0.04], edge: 0.02 });
        edges.push([[a, ...rim, b], dd - 0.6]);
        veins.push([W.W, mid(a, b, 0.5), dd]);
      });
      // the last panel, from the fourth finger back along the arm to the flank and the thigh
      const rim = torn(W.f[3], W.root, 5, seed + 7);
      M.poly([W.S, W.E, W.W, W.f[3], ...rim, W.root, W.flank].map((q, k) => P(q, D(1.4) + (k < 3 ? 0.8 : -0.4))), 'wing', { b: [0.06, 0.1, 0.06, -0.04, ...rim.map((_, k) => (k % 2 ? 0 : -0.07)), -0.02, 0.02], edge: 0.02 });
      edges.push([[W.f[3], ...rim, W.root], dd - 1.8]);
      veins.push([W.E, mid(W.f[3], W.root, 0.4), dd - 1]);
      // the bones: arm, forearm, and each finger in two joints, a hooked claw at the wrist
      M.mass(P(W.S, d + 1), P(W.E, d + 1.5), 2.6 * S, 1.9 * S, 'bone'); M.mass(P(W.E, d + 1.5), P(W.W, d + 1), 1.9 * S, 1.4 * S, 'bone');
      W.f.forEach((q, i) => { M.mass(P(W.W, d + 1), P(W.kn[i], d + 0.6), 1.1 * S, 0.8 * S, 'bone'); M.mass(P(W.kn[i], d + 0.6), P(q, d), 0.8 * S, 0.45 * S, 'bone'); });
      tips.push(M.horn(P(W.W, d + 1.6), M.norm({ x: -Math.cos(W.fa) * 0.5 - 0.5, y: 0, u: 0.7 }), M.norm({ x: -1, y: 0, u: -0.4 }), 4.5 * S, 0.9 * S, 'claw', 3, 1.4));
    };
    wing(J.wingF, -14, true);

    // ---- the tail, its spines and the barbed blade at its end
    const tl = J.tail, tw = k => (2.9 - k * 0.3) * S;
    const tdz = -2;
    for (let i = 0; i < tl.length - 1; i++) M.mass(P(tl[i], tdz + i * 0.1), P(tl[i + 1], tdz + i * 0.1), tw(i), tw(i + 1), 'hide');
    const te = tl[tl.length - 1], tb = tl[tl.length - 2], ta = Math.atan2(te.y - tb.y, te.x - tb.x);
    const blade = (side) => {
      const n = { x: Math.cos(ta + side * 1.9), y: Math.sin(ta + side * 1.9) }, f = { x: Math.cos(ta), y: Math.sin(ta) };
      M.poly([te, { x: te.x + n.x * 4.5, y: te.y + n.y * 4.5 }, { x: te.x + f.x * 7 + n.x * 1.5, y: te.y + f.y * 7 + n.y * 1.5 }, { x: te.x + f.x * 4, y: te.y + f.y * 4 }].map(q => P(q, tdz + 1)), 'horn', { b: 0.05, edge: 0.04 });
    };
    blade(1); blade(-1);

    // ---- the far hind leg
    const leg = (hip, foot, d) => {
      const m = mid(hip, foot), L = Math.hypot(foot.x - hip.x, foot.y - hip.y) || 1, bend = Math.max(1.5, 6 - L * 0.25);
      const knee = { x: m.x + (foot.y - hip.y) / L * bend, y: m.y - (foot.x - hip.x) / L * bend };
      const hock = { x: lerp(knee.x, foot.x, 0.55) - 2.2, y: lerp(knee.y, foot.y, 0.55) };
      M.mass(P(hip, d), P(knee, d), 3 * S, 2.1 * S, 'hide'); M.mass(P(knee, d), P(hock, d), 1.9 * S, 1.3 * S, 'hide'); M.mass(P(hock, d), P(foot, d), 1.3 * S, 1 * S, 'bone');
      const fw = dir(P(hock, d), P(foot, d)), curl = 1 - p.talon * 0.7;
      for (let i = 0; i < 3; i++) tips.push(M.horn(P(foot, d + (i - 1) * 1.3), M.norm({ x: fw.x * 0.6 - 0.5, y: (i - 1) * 0.4, u: -0.3 - 0.4 * curl }), M.norm({ x: 0, y: 0, u: -1 }), (4.5 + (i === 1 ? 1.5 : 0)) * S, 0.8 * S, 'claw', 3, 1.5));
    };
    leg(J.hipF, J.footF, -4);

    // ---- the body: a deep chest tapering to the hips, the belly ridged and paler
    const br = 1 + 0.05 * (p.breath || 0);
    M.mass(P(B(-6, 2)), P(B(5, -3)), 4.6 * S, 6.2 * S * br, 'hide');
    M.mass(P(B(-3, 4), 2.5), P(B(5, 0), 3), 3.4 * S, 4.4 * S * br, 'belly');
    // the neck, link by link, thinning to the head, the throat paler
    const nk = J.neck;
    for (let i = 0; i < 5; i++) { M.mass(P(nk[i]), P(nk[i + 1]), (3.3 - i * 0.3) * S, (3 - i * 0.3) * S, 'hide'); M.mass(P(nk[i], 1.6), P(nk[i + 1], 1.4), (2.2 - i * 0.2) * S, (2 - i * 0.2) * S, 'belly'); }

    // ---- the head: a wedge of a skull, a long snout, the jaw dropping open on the glow in its throat
    const op = Math.max(0.15, p.mouth), ja = op * (0.55 + 0.2 * (p.roar || 0));
    M.mass(PH(H(-2, -0.4)), PH(H(3, -0.6)), 3.3 * S, 2.8 * S, 'hide');
    M.mass(PH(H(3, -0.6)), PH(H(11, 0.4)), 2.4 * S, 1.2 * S, 'hide');
    M.mass(PH(H(1, -2.4), 0.6), PH(H(5, -1.8), 0.6), 1.3 * S, 0.9 * S, 'bone');                // the brow ridge
    const jaw = k => H(0.5 + Math.cos(ja) * 10 * k, 1.6 + Math.sin(ja) * 10 * k);
    M.mass(PH(jaw(0)), PH(jaw(1)), 1.7 * S, 0.8 * S, 'hide');
    if (op > 0.2) M.poly([H(2, 1.2), H(10.5, 1.2), jaw(0.95), jaw(0.2)].map(q => PH(q, -0.5)), 'maw', { self: true, b: [0.9, 0.5, 0.5, 0.9] });
    // horns: two long, swept back and up (on the screen it faces left, so back is +x), and spikes off the brow and cheek
    const hornA = (30 + p.look * 0.3 - p.lean * 0.3) * D2R;
    for (const [k, len, w, dd] of [[0, 17, 1.8, -1.2], [1, 13, 1.5, 1.2]]) {
      const r = PH(H(-1.5 + k * 1.2, -2.6), dd), a = hornA + k * 0.18;
      tips.push(M.horn(r, M.norm({ x: Math.cos(a), y: 0, u: Math.sin(a) }), M.norm({ x: 1, y: 0, u: -0.25 }), len * S, w * S, 'horn', 4, 1.4));
    }
    for (let i = 0; i < 3; i++) M.horn(PH(H(-2.5 + i * 1.6, 0.6 + i * 0.2), 2.4), M.norm({ x: 0.9, y: 0.2, u: -0.2 - i * 0.1 }), M.norm({ x: 1, y: 0, u: -0.3 }), (4 - i * 0.6) * S, 0.7 * S, 'horn', 2, 1.3);

    // ---- spines down the neck and the back to the tail
    for (let i = 1; i < 5; i++) M.horn(P(nk[i], -0.4), M.norm({ x: 0.75, y: 0, u: 0.6 }), M.norm({ x: 1, y: 0, u: -0.2 }), (5.5 - i * 0.4) * S, 0.9 * S, 'horn', 2, 1.3);
    for (let i = 0; i < 5; i++) M.horn(P(B(4 - i * 2.6, -6.2 + i * 0.6), -0.4), M.norm({ x: 0.7, y: 0, u: 0.7 }), M.norm({ x: 1, y: 0, u: 0 }), (6 - i * 0.5) * S, 1 * S, 'horn', 2, 1.3);
    for (let i = 1; i < 7; i++) M.horn(P(tl[i], tdz + 0.6), M.norm({ x: 0.6, y: 0, u: 0.8 }), M.norm({ x: 1, y: 0, u: 0 }), (4.2 - i * 0.45) * S, 0.8 * S, 'horn', 2, 1.3);

    // ---- the near leg and the near wing, over it all
    leg(J.hipN, J.foot, 4);
    wing(J.wingN, 14, false);
    M.flush();

    // ---- after the flush: the eye, the teeth, the veins of the membranes, ember on the torn edges
    M.eye(PH(H(3, -1.4), 3), { x: -0.2, y: 1, u: 0.1 }, 1, 2.4, p.blue > 0.2 || o.angry ? 0.85 : 0.6);
    for (let i = 0; i < 4; i++) { M.dot(PH(H(3.5 + i * 2, 1.5), 3), DUSK5.tooth); M.dot(PH(jaw(0.32 + i * 0.17), 3), DUSK5.tooth); }
    for (const [a, b, d] of veins) M.line(P(a, d), P(b, d), DUSK5.vein, 1.6, true);
    edges.forEach(([E, d], j) => E.forEach((q, k) => { if (k && hash2(k, j, 21) < 0.45) M.dot(P(q, d), DUSK5.ember[hash2(k, j, 22) < 0.3 ? 1 : 0], 1.6); }));
    for (const q of tips) M.dot(q, DUSK5.clawTip, 2);
    if (op > 0.2) M.glow(PH(H(6, 1.6), 1), 7 + 5 * (p.roar || 0), 0.12 + 0.12 * op + 0.2 * (p.roar || 0), DUSK5.light.glow);

    const tint = p.blue > 0.02 ? { color: '#6ec8ff', a: 0.6 * p.blue } : o.tint;
    if (o.smear) wyvTrail(o.smear, p);
    sprKeep(st, true, tint, '#ffb878');
  },
});

Object.assign(ART.duskwingGC3, {
  poses: WYV_POSES,
  rest: 'idle',
  // where blows meet it (its chest at its resting height), its face for the portrait, and the shoulder its
  // strikes' effects are placed from
  hitY: 44, hitX: 10, face: { x: -26, y: -78 },
  shoulder: p => ({ x: -4, y: -Math.round((p.hov + 16) * DUSK5.k) }),
  beatAt: p => p.beat * WYV.beat + (p.fly || 0),
  // (the view counts its beats by the distance it flies: so many stage pixels to a beat)
  wingStride: WYV.stride,
  // struck: its head thrown back, neck coiled, wings flung up, the tail lashing; a blow from above drives it
  // down, head low and wings up behind it
  hurt: h => (h.down ? { lean: 34, wing: 98, flap: 0, fold: 0, talon: 0.5, mouth: 1, look: 20, neck: 0.6, tailA: 0.9 }
    : { lean: -44, wing: 84, flap: 0, fold: 0, talon: 0.9, mouth: 1, look: -30, neck: -1, tailA: 1.1, tailCurl: 0.6, spread: 0.8 }),
  // Standing by (hovering on slow, heavy beats): the head weaves like a snake's and keeps its eyes on you,
  // the tail lashes slowly, the jaws snap now and then; every few seconds it rears back and roars, the
  // fire showing in its throat. Aimed at by the player, it drops its head and hisses, tail raised.
  idle(p, t, id, c) {
    const q = Math.floor(t * 30) / 30 + id * 1.9, cyc = P => q % P;
    p.hov += Math.sin(q * 1.1) * 3;
    p.look = Math.sin(q * 0.7) * 8 + Math.sin(q * 1.9) * 3;
    p.neck = 0.18 * Math.sin(q * 0.55);
    p.tailA = 0.2 * Math.sin(q * 1.3); p.tailCurl = 0.15 * Math.sin(q * 0.9 + 1);
    p.yaw += Math.sin(q * 0.5) * 10; p.hyaw = Math.sin(q * 0.8) * 18;
    p.breath = 0.5 + 0.5 * Math.sin(q * 2);
    p.lean += Math.sin(q * 1.05) * 3;
    // a snap of the jaws
    const sn = bump(cyc(4.7), 2.2, 0.18); p.mouth = Math.max(p.mouth, sn); p.neck += sn * 0.3;
    // the roar: drawn back, wings up, then the head thrown forward, jaws wide, the tail lifting; and settle
    const r = cyc(8.3);
    if (r < 1.6) {
      const draw = smooth(clamp(r / 0.4, 0, 1)) * (1 - smooth(clamp((r - 0.4) / 0.25, 0, 1))), out = smooth(clamp((r - 0.4) / 0.2, 0, 1)) * (1 - smooth(clamp((r - 1.1) / 0.5, 0, 1)));
      p.neck += -0.9 * draw + 0.35 * out; p.look += -22 * draw - 12 * out; p.wing += 34 * draw + 20 * out; p.flap *= 1 - 0.6 * Math.max(draw, out);
      p.mouth = Math.max(p.mouth, 0.5 * draw + out); p.roar = out; p.tailA += 0.5 * out; p.spread = Math.max(draw, out); p.lean -= 10 * draw;
    }
    if (c.aimed) { p.neck = 0.45; p.look = 10; p.mouth = Math.max(p.mouth, 0.55); p.tailA = 0.45; p.hyaw = -p.yaw; }
  },
  idleFx: null,
});

// ---------------------------------------------------------------- its strikes and its wounds, drawn
// (v0.21.0 draft 3) The user: "make sure its like coming into contact correctly, and the hit animations are not
// just random blocks of color". The old smear filled the whole sweep between two edges with flat colour,
// which on a neck or a tail is a slab. Instead each strike leaves the trail of what struck:
//  - claws: three thin parallel lines, the paths of the three claw tips, bright where they are now and
//    fading to violet behind, the oldest part clearing first;
//  - the tail's blade: nothing (v0.21.0; it had one line, the path of its point);
//  - the bite: nothing behind it (the lunge is the move); the hero's side shows the hit.
// The colours are its own (pale violet), never the hero's fire.
const WYV_TRAIL = ['#4a3274', '#7a5eb0', '#b8a0e4', '#e4d8fa'].map(PK);
function wyvTrail(sm, p) {
  if ((p.neck || 0) > 0.6) return;
  const N = 16, tail = (p.yaw || 0) > 90, s0 = Math.max(tail ? 0.45 : 0.2, clamp(sm.tail, 0, 1));
  // (v0.21.0: the tail leaves no line. Its path was drawn where the tail was not, and read as a wire hanging
  // under it: the user, "what is that thing under the tail". The blade itself is what is seen.)
  if (s0 > 0.95 || tail) return;
  const tips = [];
  for (let i = 0; i <= N; i++) { const s = s0 + (1 - s0) * i / N, e = ART.duskwingGC3.edge(poseMix(sm.from, p, s), tail ? 'tail' : 'claw'); tips.push({ s, a: e[0], b: e[1] }); }
  const lines = tail ? [0] : [-2, 0, 2], yc = Math.cos((p.yaw || 0) * D2R), ys = Math.sin((p.yaw || 0) * D2R);
  const Y = q => ({ x: q.x * yc, y: q.y - q.x * ys * DUSK5.tilt });          // (turned as the body is: scAt)
  for (const q of tips) { q.a = Y(q.a); q.b = Y(q.b); }
  prPart();
  for (let i = 1; i < tips.length; i++) {
    const A = tips[i - 1], Bq = tips[i], k = (Bq.s - s0) / (1 - s0), col = WYV_TRAIL[Math.min(3, Math.floor(k * 4))];
    // the claws spread across the line of the leg, so their three paths run side by side
    const L = Math.hypot(Bq.b.x - Bq.a.x, Bq.b.y - Bq.a.y) || 1, nx = -(Bq.b.y - Bq.a.y) / L, ny = (Bq.b.x - Bq.a.x) / L;
    for (const o of lines) {
      const a = { x: A.b.x + nx * o, y: A.b.y + ny * o }, b = { x: Bq.b.x + nx * o, y: Bq.b.y + ny * o };
      prLine(a, b, col);
      if (k > 0.66 && o === 0) prLine({ x: a.x, y: a.y + 1 }, { x: b.x, y: b.y + 1 }, WYV_TRAIL[2]);
    }
  }
}

// Struck, it sheds chips of scale (not feathers): small dark shards, lit along one edge, that tumble out
// from the wound and fall to the floor; on a good blow a few sparks of its own ember come with them.
if (typeof FX_KINDS !== 'undefined') FX_KINDS.scales = (q, e, u, dt) => {
  const C = ['#0c0816', '#241a3a', '#4a3a6e', '#9a88c8'];
  for (let i = 0; i < e.n; i++) {
    const late = hash2(i, e.seed, 1) * 0.06, a = dt - late;
    if (a < 0) continue;
    const vx = e.dir * (40 + hash2(i, e.seed, 2) * 70), vy = -40 - hash2(i, e.seed, 3) * 70;
    let x = e.x + vx * a, y = e.y + vy * a + 260 * a * a;
    const fl = e.floorY + (hash2(i, e.seed, 4) - 0.5) * 8;
    if (y > fl) { y = fl; x = e.x + vx * Math.sqrt(Math.max(0, (fl - e.y) / 260)) * 1.2; }
    if (a > e.life * 0.7 && hash2(i, Math.floor(a * 20), e.seed) < (a / e.life - 0.7) * 3) continue;      // fading out in steps
    const spin = Math.floor((a * 14 + i) % 4), X = Math.round(x), Y = Math.round(y);
    if (i % 5 === 4 && e.hot && a < 0.25) { fxPx(q, X, Y, a < 0.1 ? '#ffd08a' : '#ff8a3a'); continue; }
    // a shard: two or three pixels, turned as it tumbles, its lit edge catching
    fxPx(q, X, Y, C[1]); fxPx(q, X + (spin % 2 ? 1 : 0), Y + (spin % 2 ? 0 : 1), C[spin === 0 ? 3 : 2]);
    if (i % 3 === 0) fxPx(q, X - 1, Y, C[0]);
  }
};
Object.assign(ART.duskwingGC3, {
  hitFx(v, t, dir, k, c) {
    Fx.add({ type: 'scales', life: 1.1, x: c.x + dir * 4, y: c.y - 4, dir, n: Math.round(6 + 8 * k), floorY: v.y + 2, hot: k > 0.6, t0: t });
  },
});

// From v0.21.0 this is the Duskwing in the game (the Gravecaller look; the old flat drawing is unchanged).
ART.duskwingGC1 = ART.duskwingGC;
ART.duskwingGC = ART.duskwingGC3;
ART.duskwingGC.mass = ART.duskwingGC1.mass;

// (smoothing pass, 2026-12-06) only the keys running on and a settle in held hovers: its tail, neck and wings already follow on their own springs (wyvFollow), and its look and timings are approved
smoothArt(ART.duskwingGC3, { hold: { hov: 1.5, lean: 1.5 } });

// ---------------------------------------------------------------- (plan 30) how it comes on, and how it falls
// It comes on out of the sky: folded into a dart, it drops on a slant from high off the right of the stage, throws its
// wings open just over the floor and brakes on them (a gust flattens the dust in a ring under it), rears up roaring,
// and beats once to settle into its hover. It falls in the air: a blow stalls it with a screech, its wings fold and it
// drops like a stone, hits the floor and bounces once, crumpled; a torn scrap of wing comes down after it, rocking.
Object.assign(WYV_POSES, {
  lfDart: wyvPose({ hov: 30, lean: 40, wing: -40, flap: 0, fold: 0.6, mouth: 0.4, neck: 0.8, tailA: 0.25, trail: 1 }),
  lfOpen: wyvPose({ hov: 22, lean: -34, wing: 20, flap: 0, spread: 1, talon: 0.5, neck: -0.6, mouth: 0.7, tailA: 0.45, bx: 6, yaw: 10 }),
  lfRear: wyvPose({ hov: 26, lean: -30, wing: 104, flap: 0, spread: 0.9, talon: 0.3, mouth: 1, roar: 0.8, neck: -1.0, look: -18, tailA: 0.4, tailCurl: 0.3, bx: -2, yaw: 18 }),
  lfBeat: wyvPose({ hov: 19, lean: -8, wing: 8, flap: 0, spread: 1, talon: 0.2, mouth: 0.3, neck: -0.3, tailA: 0.3, yaw: 24 }),
  lfStall: wyvPose({ hov: 24, lean: -26, wing: 110, flap: 0, spread: 0.7, talon: 0.6, mouth: 1, roar: 1, neck: -1.15, look: -30, tailA: 0.6, tailCurl: 0.4, bx: 3, yaw: 14 }),
  lfDrop: wyvPose({ hov: 8, lean: 30, wing: -36, flap: 0, fold: 0.6, mouth: 0.6, neck: 0.6, look: 10, tailA: -0.2, talon: 0.3, yaw: 14 }),
  lfCrash: wyvPose({ hov: 0, lean: 14, wing: -28, flap: 0, fold: 0.5, neck: 1.3, look: 44, mouth: 0.6, tailA: -0.6, tailCurl: 0.5, yaw: 20 }),
});
ARRIVE.duskwing = {
  len: 1.55,
  keys: [[0, 'lfDart', 0], [0.6, 'lfDart', 0], [0.76, 'lfOpen', 0.16, 'out'], [1.0, 'lfRear', 0.24], [1.18, 'lfBeat', 0.14, 'in'], [1.55, 'idle', 0.34]],
  at(v, s) {
    // down a straight slant, gathering speed, from high off the right; braked to a stop by the open wings
    const D = 0.6, k = LIFE.ei(s, 0, D * 1.12) / LIFE.ei(D, 0, D * 1.12), b = LIFE.eo(s, D, 0.3), E = LIFE.edge(v, 40);
    return s < D ? { dx: lerp(E, 26, k), dy: lerp(-180, -18, k) } : { dx: 26 * (1 - b), dy: -18 * (1 - b) };
  },
  cues: [[0.05, () => Sfx.play('dDive')], [0.6, (V, v, t) => { Sfx.play('dFlap'); Fx.ring({ x: v.u.x, y: v.u.y, r0: 6, r1: 34, life: 0.4, ry: 0.3, tones: ['#c8bcd8', '#8a7ca0', '#4a3c5e'], t0: t }); Fx.dust({ x: v.u.x - 16, y: v.u.y, dir: 1, n: 4, t0: t }); Fx.dust({ x: v.u.x + 16, y: v.u.y, dir: -1, n: 4, t0: t }); }],
    [0.9, () => Sfx.play('dScreech')], [1.16, () => Sfx.play('dFlap')]],
};
FALL.duskwing = {
  len: 1.5, lie: 0.8,
  keys: [[0, 'lfStall', 0], [0.2, 'lfStall', 0.2], [0.34, 'lfDrop', 0.14, 'in'], [0.56, 'lfCrash', 0.22, 'in'], [0.7, 'down', 0.14, 'out'], [0.86, 'lfCrash', 0.16], [1.1, 'down', 0.24]],
  at(v, s) { return { dy: -7 * LIFE.bump(s, 0.6, 0.26), dx: 6 * LIFE.eo(s, 0.3, 0.5) }; },          // knocked back a little as it drops; a bounce off the floor
  cues: [[0.02, () => Sfx.play('dScreech')],
    [0.3, (V, v, t) => Fx.kind('wingScrap', { x: v.x + 26, y: v.u.y - 64, floorY: v.u.y - 1, life: 2.6, t0: t })],
    [0.58, (V, v, t) => { Sfx.play('thud'); Fx.dust({ x: v.x - 18, y: v.u.y, dir: 1, n: 6, t0: t }); Fx.dust({ x: v.x + 18, y: v.u.y, dir: -1, n: 5, t0: t }); LIFE.shake(V, t, 1.5, 0.2); }],
    [0.86, (V, v, t) => { Sfx.play('thud'); Fx.dust({ x: v.x, y: v.u.y, dir: -1, n: 3, t0: t }); }]],
};
// a torn scrap of its wing: rocks down like a leaf, its lit edge catching as it swings, and lies on the floor
if (typeof FX_KINDS !== 'undefined') FX_KINDS.wingScrap = (q, e, u, dt) => {
  const H = e.floorY - e.y, fall = Math.min(H, dt * 30 * (0.6 + 0.4 * Math.min(1, dt))), down = fall >= H - 0.5;
  const sw = down ? 0 : Math.sin(dt * 3.6 + 1), cx = e.x + sw * 10 + dt * 4, cy = e.y + fall - Math.abs(sw) * 2.5 - (down ? 0 : 1);
  if (u > 0.85 && (Math.floor(dt * 12) & 1)) return;
  // a torn triangle of membrane with a finger-bone along its top edge, tipped by the swing (flat once it lies down)
  const a = down ? 0.08 : sw * 0.7, c = Math.cos(a), sn = Math.sin(a), R = (x, y) => ({ x: cx + x * c - y * sn, y: cy + x * sn + y * c });
  const A = R(-7, -1), B = R(7, -2), C = R(1, down ? 2 : 5), C0 = ['#b8a4e0', '#7c66ac', '#4c3a78', '#1d1433'];
  const side = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  for (let y = Math.floor(Math.min(A.y, B.y, C.y)); y <= Math.ceil(Math.max(A.y, B.y, C.y)); y++) for (let x = Math.floor(Math.min(A.x, B.x, C.x)); x <= Math.ceil(Math.max(A.x, B.x, C.x)); x++) {
    const P = { x: x + 0.5, y: y + 0.5 }, d1 = side(A, B, P), d2 = side(B, C, P), d3 = side(C, A, P);
    if ((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)) continue;
    if (hash2(x - Math.round(cx), y - Math.round(cy), e.seed) < 0.12) continue;          // ragged holes
    const edge = Math.abs(d1) / Math.hypot(B.x - A.x, B.y - A.y);
    fxPx(q, x, y, edge < 1 ? C0[0] : edge < 2.2 ? C0[2] : C0[3]);
  }
};

// (plan 30, the life pass) its own numbers: thin and sharply slanted, dusk violet
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.duskwing = {
  slant: 0.46, line: '#0c0618', drop: '#2c1a4a',
  fill: ['#ffffff', '#ece0ff', '#b89ae8', '#7a5ab8', '#3a2668'],
};
