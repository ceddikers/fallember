'use strict';
// THE ROAD OGRE (area 1 act 1's elite; stand-in name): his moves, kit and test fights (data only: tools/check.js
// loads this file). Drawn in js/foes/ogre.js. Look A, "the Nailed Club", from docs/look/foes/ogre-looks.png (the
// user, 2026-12-07: "lets try some sort of road ogre with a giant club? model it based a bit on the ogre from warcraft
// 3", then "A Nailed Club"). He takes the Sparring Golem's place as act 1's elite.
//
// A brute twice the hero's height with a nailed oak club. Every move is his own (the user: "i really want
// originality"): he doesn't roll, fling stones, back-drop or fire volleys. He hits with the club and his whole weight.
//
//   ogDrive  Nail Driver    The club goes up high and its nails glint; then three overhead blows, slow, slow, fast,
//                           driving whoever is under it into the floor like a stake. The floor cracks wider each time.
//   ogSweep  Wide Swing     He lets the club down behind him and drags it in along the road, sparks off its nails;
//                           coils round, and brings it round low and flat through the whole party in one long arc.
//                           (A whole-party move: blocked clean by everyone, the party counters together.)
//   ogBat    Batting Practice  He grabs one of them by the collar, lifts them off their feet, tosses them up, sets his
//                           feet like a batter and swats them out of the air. 2 hits: the grab (block it in time and
//                           they get away: nothing to swat), then the swat.
//   ogRang   Boomerang Club  He spins once and throws the club. It whirls through the whole party, bends round behind
//                           them and comes back through them from behind, over his ducked head and into his hand.
//   ogNail   Hammer It In   At home: a big nail from his belt, hammered into the club with his fist, and a grin. His
//                           blows hit harder for the rest of the fight (selfStr), and the nail stays in the club.
//                           Twice at most, and only once he's under 60%.

Object.assign(MOVES, {
  // ---- Nail Driver (54 off: the club's head lands on them): the blows at 2.3, 3.2 and 3.78
  ogDrive: {
    name: 'Nail Driver', who: 'ogre', reach: 54, delay: 1.4,
    lead: [[0.45, 'walk1', 0.45], [0.9, 'walk2', 0.45, 'lin'], [1.22, 'ndRaise', 0.32, 'out'], [1.5, 'ndHeft', 0.28], [1.76, 'ndHigh', 0.24, 'out'], [1.9, 'ndHigh2', 0.14]],
    blows: [
      { at: 2.3, input: 'guard', wt: 6, str: 1.1, wind: -0.4, sfx: 'ogSwoosh', body: true, drive: 1,
        keys: [[-0.24, 'ndCock', 0.16, 'out'], [0, 'ndHit', 0.12, 'in'], [0.2, 'ndHitF', 0.2, 'out']] },
      { at: 3.2, input: 'guard', wt: 6, str: 1.1, wind: -0.3, body: true, drive: 2,
        keys: [[-0.56, 'ndUpLow', 0.18, 'out'], [-0.3, 'ndUp', 0.22, 'out'], [0, 'ndHit', 0.12, 'in'], [0.16, 'ndHitF', 0.16, 'out']] },
      { at: 3.78, input: 'guard', wt: 12, str: 2.1, tight: 0.7, wind: -0.28, body: true, drive: 3, big: true,
        keys: [[-0.28, 'ndUp3', 0.14, 'out'], [0, 'ndHit3', 0.1, 'in'], [0.3, 'ndHit3F', 0.3, 'out']] },
    ],
    tail: [[0.6, 'ndPry', 0.5], [1.0, 'ndHeave', 0.4, 'out'], [1.3, 'ndShoulder', 0.3], [1.9, 'back1', 0.6], [2.4, 'idle', 0.5, 'out']], end: 2.42,
  },
  // ---- Wide Swing (planted: 36 off the nearest, at the middle of their depths, his feet still): one blow for each of them
  // standing, 0.2 apart, nearest first, as the club passes; the club
  // passes on through without stopping (ws12, ws23 keep it going between the blows), and however many there are,
  // it follows through round his far shoulder (ws3F, in the tail)
  ogSweep: {
    name: 'Wide Swing', who: 'ogre', reach: 36, spread: 'sweep', planted: true, delay: 1.4,
    lead: [[0.5, 'wsDrag1', 0.5], [1.0, 'wsDrag2', 0.5, 'lin'], [1.24, 'wsSet', 0.24, 'out'], [1.52, 'wsRock', 0.28], [1.8, 'wsCoil', 0.28, 'out'], [2.0, 'wsCoil2', 0.2]],
    blows: [
      { at: 2.36, input: 'guard', wt: 7, str: 1.35, wind: -0.3, body: true, sweep: 1, pass: 0, slot: 0,
        keys: [[-0.18, 'wsGo', 0.18, 'in'], [0, 'ws1', 0.18, 'lin'], [0.16, 'ws12', 0.16, 'lin']] },
      { at: 2.56, input: 'guard', wt: 7, str: 1.35, body: true, sweep: 2, pass: 0, slot: 1,
        keys: [[0, 'ws2', 0.04, 'lin'], [0.16, 'ws23', 0.16, 'lin']] },
      { at: 2.76, input: 'guard', wt: 8, str: 1.45, body: true, sweep: 3, pass: 0, slot: 2,
        keys: [[0, 'ws3', 0.04, 'lin']] },
    ],
    tail: [[0.5, 'ws3F', 0.46, 'out'], [0.95, 'wsRec', 0.45], [1.45, 'back1', 0.5], [1.95, 'idle', 0.5, 'out']], end: 1.97,
  },
  // ---- Batting Practice (40 off): the grab at 1.5; tossed up OG_TOSS (0.66 s) before the swat at 3.0
  ogBat: {
    name: 'Batting Practice', who: 'ogre', reach: 40, delay: 1.3,
    lead: [[0.45, 'walk1', 0.45], [0.9, 'walk2', 0.45, 'lin'], [1.2, 'btReach', 0.3, 'out']],
    blows: [
      { at: 1.5, input: 'guard', wt: 3, str: 0.55, wind: -0.3, sfx: 'ogGrab', body: true, grab: true,
        keys: [[-0.12, 'btLunge', 0.18, 'out'], [0, 'btGrab', 0.1, 'in'], [0.2, 'btGrabF', 0.2, 'out']] },
      // (the grab blocked in time: they got away, and he swats at nothing; taken, the swat lands)
      { at: 3.0, input: 'guard', wt: 12, str: 2.5, tight: 0.75, wind: -0.24, body: true, swat: true, drop: true, big: true,
        keys: [[-1.04, 'btLift', 0.3, 'out'], [-0.8, 'btLift2', 0.24], [-0.66, 'btToss', 0.14, 'in'], [-0.4, 'btStance', 0.26, 'out'],
          [-0.14, 'btCock', 0.26], [0, 'btSwat', 0.1, 'in'], [0.3, 'btSwatF', 0.3, 'out']] },
    ],
    tail: [[0.6, 'btWatch', 0.3], [1.2, 'back1', 0.6], [1.7, 'idle', 0.5, 'out']], end: 1.72,
  },
  // ---- Boomerang Club (from home): he spins once on the spot and lets the club fly from the end of the spin. Drawn in
  // js/foes/ogre.js (FX_KINDS.ogRang). (v0.63.0, the user: "it teleports and i want it to shoot out through the first
  // target then curve into the next", then "make it swing past the first person hit and almost go off screen then hook
  // around u turn and hit the next person, if its 3 the two people are random") Two of them picked from the fight's
  // dice: it shoots straight through the nearer of the two, flies on almost to the edge of the screen, makes a U-turn
  // there, and comes back through the other (alone: through them both ways), on over his ducked head and into his hand.
  // The flight is one path laid down as the move starts (ogRangPlan, below); the blows land when it reaches each of
  // them, so the times here are only a typical spacing (check.js). His pose and the club run on the fight's own clock
  // (ownClock): no hold on contact and no catching up, so the club never jumps. Each blow is at one of them: no party
  // counter, a perfect block of the last one counters as any blow does.
  ogRang: {
    name: 'Boomerang Club', who: 'ogre', ranged: true, delay: 1.4, ownClock: true, plan: ogRangPlan,
    lead: [[0.35, 'rgCrouch', 0.35, 'out'], [0.6, 'rgSpin1', 0.25, 'in'], [0.8, 'rgSpin2', 0.2, 'lin'], [0.95, 'rgRelease', 0.15, 'out'], [1.3, 'rgWatch', 0.35]],
    blows: [
      { at: 1.62, input: 'guard', wt: 7, str: 1.7, body: true, rang: 1, keys: [[0, 'rgWatch2', 0.3]] },
      // (while it turns out at the edge he beats his chest; then it comes back)
      { at: 2.7, input: 'guard', wt: 7, str: 1.8, body: true, rang: 2,
        keys: [[-0.52, 'rgChest1', 0.14, 'out'], [-0.38, 'rgChest2', 0.12, 'out'], [-0.24, 'rgChest1', 0.12, 'out'], [-0.1, 'rgChest2', 0.12, 'out'], [0, 'rgLook', 0.1]] },
    ],
    // it comes in high over him (he ducks), round, and into his hand; he catches it and skids back a step
    tail: [[0.36, 'rgLook2', 0.22], [0.6, 'rgDuck', 0.2, 'out'], [0.76, 'rgUp', 0.14, 'out'], [0.88, 'rgCatch', 0.1, 'in'], [1.1, 'rgSkid', 0.22, 'out'], [1.64, 'idle', 0.5, 'out']], end: 1.66,
  },
  // ---- Hammer It In: at home, three knocks of his fist on the nail (1.56, 1.86, 2.3), then the grin
  ogNail: {
    name: 'Hammer It In', who: 'ogre', ranged: true, selfStr: 0.2, delay: 0.8,
    lead: [[0.34, 'nlReach', 0.34], [0.74, 'nlPull', 0.4, 'out'], [1.2, 'nlSet', 0.46, 'out'], [1.44, 'nlLift', 0.24, 'out'], [1.56, 'nlHit', 0.12, 'in'],
      [1.76, 'nlLift', 0.2, 'out'], [1.86, 'nlHit', 0.1, 'in'], [2.14, 'nlLift2', 0.28, 'out'], [2.3, 'nlHit', 0.16, 'in'],
      [2.7, 'nlShow', 0.4, 'out'], [3.2, 'nlShow2', 0.5], [3.6, 'idle', 0.4, 'out']],
    blows: [], tail: [], end: 3.62,
  },
});

// ---- The Boomerang Club's flight (v0.63.0). Points the club passes, each with the way it is going and how fast: out
// of his hand at the end of the spin, fast and straight through the first of them (chest high), on along that line
// almost to the edge of the screen (where the fight's camera will be looking: ogCamLeft), a tight U-turn there (slowing
// into it, whipping out of it), back in through the second, on over his ducked head, and hooking back into his hand.
// Between points the club moves on a Hermite curve in time, so its place and its speed both run on smoothly through
// every point. Each blow lands at the time the path reaches its fighter.
// a._rang: { pts: [{ t, x, y, mx, my }], rel, tc, dir } on the fight clock; the view draws from it (js/foes/ogre.js).
const OG_REL = 0.88, OG_OVER = 0.6, OG_CATCH = 0.88;
const OG_HAND_REL = { x: 53, y: -39 }, OG_HAND_CATCH = { x: -3, y: -75 };          // (the rig's club grip in rgRelease, rgCatch)
// The stage's left edge as the fight's camera shows it while a ranged move plays (View.camTarget's framing, from the
// fighters' places only, so the engine and the page agree): the club turns a little inside it.
function ogCamLeft(F) {
  const hs = F.living('hero'), es = F.living('enemy');
  if (!hs.length || !es.length) return 0;
  const hx = Math.min(...hs.map(u => u.x)), ex = Math.max(...es.map(u => u.x)), span = Math.max(60, ex - hx);
  const back = Math.max(...es.filter(u => u.x === ex).map(u => u.kind === 'duskwing' ? 50 : 34)), Z = 1.5, HERO_AT = 258, PANEL = 190;
  const zm = clamp((AW - 8 - HERO_AT) / (span + back), 1, Z);
  let z = Math.min(Z, (AW - 120) / span, zm + 0.3), x = (hx + ex) / 2;
  const low = hs.filter(u => u.y > FIGHT_Y + 12), lx = low.length ? Math.min(...low.map(u => u.x)) : null;
  if (lx !== null) z = Math.min(z, Math.max(1, (AW - 4 - PANEL) / Math.max(1, ex + back - lx)));
  const hw = AW / 2 / z, lo = ex + back - hw + 4;
  let hi = hx - 34 + hw;
  if (lx !== null) hi = Math.max(lo, Math.min(hi, lx + (AW / 2 - PANEL) / z));
  if (lo <= hi) x = clamp(x, lo, hi);
  return x - hw;
}
function ogRangPlan(F, a) {
  const A = a.actor, f = A.side === 'enemy' ? -1 : 1, W = [], hs = F.living('hero');
  // the two it goes for: two of them at random (both ways through the one, alone), the nearer first
  let T = hs.length < 2 ? [hs[0], hs[0]] : (() => { const i = Math.floor(F.rng() * hs.length); let j = Math.floor(F.rng() * (hs.length - 1)); if (j >= i) j++; return [hs[i], hs[j]]; })();
  T.sort((p, q) => Math.abs(p.x - A.x) - Math.abs(q.x - A.x));
  a.blows[0].tgt = T[0]; a.blows[1].tgt = T[1]; a.target = T[0];
  const unit = (x, y) => { const l = Math.hypot(x, y) || 1; return { x: x / l, y: y / l }; };
  const pt = (x, y, d, v, b) => W.push({ x, y, d, v, b });
  const H = { x: A.x + f * OG_HAND_REL.x, y: A.y + OG_HAND_REL.y }, P1 = { x: T[0].x, y: T[0].y - 18 }, P2 = { x: T[1].x, y: T[1].y - 22 };
  // out: straight through the first and on along the same line, to the turn
  const u = unit(P1.x - H.x, P1.y - H.y), edge = f < 0 ? ogCamLeft(F) + 18 : AW - 18, r = 20;
  const inX = edge - f * r, k = Math.max(0, (inX - P1.x) / u.x), yIn = P1.y + u.y * k;
  // the U-turn: round toward the side the second is on (up, alone), back out level
  const s = P2.y > yIn + 4 ? 1 : -1;
  pt(H.x, H.y, u, 170);
  pt(P1.x, P1.y, u, 560, a.blows[0]);
  pt(inX, yIn, u, 330);
  pt(edge, yIn + s * r, { x: 0, y: s }, 230);
  pt(inX, yIn + 2 * s * r, { x: -f, y: 0 }, 340);
  pt(P2.x, P2.y, unit(P2.x - inX + -f * 30, P2.y - yIn - 2 * s * r), 520, a.blows[1]);
  // home: over his head as he ducks, hooking back into his hand (by the tail's times, his duck and his catch)
  const O = { x: A.x - f * 30, y: A.y - 90 }, C = { x: A.x + f * OG_HAND_CATCH.x, y: A.y + OG_HAND_CATCH.y };
  pt(O.x, O.y, { x: -f, y: 0.1 }, 380);
  pt(C.x, C.y, unit(f, 0.4), 120);
  // the times: each leg as long as its chord at the mean of its ends' speeds; the first blow no sooner than the end of the
  // spin's watch (the lead's last key), the second long enough after it for his chest beat
  const rel = a.t0 + OG_REL, nO = W.length - 2;
  W[0].t = rel;
  const leg = i => 2 * Math.hypot(W[i].x - W[i - 1].x, W[i].y - W[i - 1].y) / (W[i - 1].v + W[i].v);
  // (a throw that would get there too soon is slower, evenly: its speeds go down with its times stretched)
  const h1 = leg(1), k1 = Math.max(1, (a.t0 + 1.32 - rel) / h1);
  W[1].v /= k1; W[1].t = rel + h1 * k1;
  let sum = 0;
  for (let i = 2; i < nO; i++) sum += leg(i);
  const k2 = Math.max(1, 0.72 / sum);
  for (let i = 2; i < nO; i++) { W[i].v /= k2; W[i].t = W[i - 1].t + leg(i); }
  a.blows[0].L = W[1].t; a.blows[1].L = W[nO - 1].t;
  W[nO].t = W[nO - 1].t + OG_OVER; W[nO + 1].t = W[nO - 1].t + OG_CATCH;
  for (const w of W) { w.mx = w.d.x * w.v; w.my = w.d.y * w.v; }
  a._rang = { pts: W.map(w => ({ t: w.t, x: w.x, y: w.y, mx: w.mx, my: w.my })), rel, tc: W[nO + 1].t, dir: f };
}

// He opens with the Nail Driver. Hammer It In once he's under 60%, twice at most, and never two turns running. The rest
// drawn from the fight's dice, never the same move twice running; once there's a nail in the club he favours the Nail
// Driver (he wants to try it out).
function ogAi(F, u) {
  const m = u.mem, done = id => { m.prev = id; return id; };
  m.turn = (m.turn || 0) + 1;
  if (m.turn === 1) return done('ogDrive');
  if (u.hp < u.hpMax * 0.6 && (u.nails || 0) < 2 && m.prev !== 'ogNail' && m.turn - (m.nailT || -9) >= 3) { m.nailT = m.turn; return done('ogNail'); }
  const W = { ogDrive: u.nails ? 3 : 1, ogSweep: 1, ogBat: 1, ogRang: 1 }, ids = Object.keys(W).filter(id => id !== m.prev);
  let r = F.rng() * ids.reduce((s, id) => s + W[id], 0);
  for (const id of ids) { r -= W[id]; if (r < 0) return done(id); }
  return done(ids[0]);
}
KITS.ogre = { name: 'Road Ogre', art: 'ogre', hp: 3800, stats: { str: 80, def: 26, res: 8, spd: 15 }, stagger: 46,
  weak: ['frost'], moves: ['ogDrive', 'ogSweep', 'ogBat', 'ogRang', 'ogNail'], ai: ogAi };

FIGHTS.ogre = { name: 'The Road Ogre', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'ogre', x: 460, y: FIGHT_Y }] };
if (typeof withParty === 'function') {
  FIGHTS.ogreAct = withParty(FIGHTS.ogre, [{ kind: 'mage' }], []);
  FIGHTS.ogreWing = withParty({ name: 'Road Ogre and Duskwing', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'ogre', x: 460, y: FIGHT_Y }, { kind: 'duskwing', x: 520, y: FIGHT_Y - 30 }] }, [{ kind: 'mage' }], []);
}
