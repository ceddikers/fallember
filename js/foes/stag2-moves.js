'use strict';
// THE WHITE STAG, rebuilt (plan 23, 2026-12-07): its new fight's moves, its rule, kit and test fights (data only:
// tools/check.js loads this in Node). How it all looks is js/foes/stag2-fx.js; the body is js/foes/stag.js.
// The user: the old one wasn't up to their standard; "since they're elites, they dont have to be AS detailed, but still
// more than just standard 2.0 trash mob", and the effects "at the level of sable". The old kit stays as KITS.stagOld.
//
// The idea: the mist's own animal. Its antlers grow frost in the cold, and when the crown is full it calls the herd
// that died in the hollow.
//
// ITS RULE, THE FROST CROWN (u.crown, 0..5, drawn on the antlers): it starts with one tine and grows one every turn
// (two with Frost Breath). Each tine makes its blows 8% stronger. At five it uses The Hollow Herd, and the crown
// shatters (back to none). A finisher (a duelist's Marks spent) snaps a tine off; a fire attack melts one. Once an attack.
// (Crits snapped them too at first; the bot runs showed the crown then never filled.)
// So the party can hold the stampede back, or let it come and be ready. (The act's rule stays: Evasion 55 until the
// duelist's Marks wear it down.)
// At half health it shakes its head and the mist thickens round its legs: Mist Walk gives way to Ghost Tracks.
//
//   sg2Rut    Rut Charge     it paws, drops its head and charges; hooks one of them up on the antlers, carries them a
//                            few strides and flings them over its back. 1 heavy hit.
//   sg2Kick   Hindkick       it walks past one of them as if it were leaving; the hips swing round (the tell), it
//                            plants its forelegs and kicks back with both hind legs. 1 hit.
//   sg2Breath Frost Breath   a long cold breath across the floor; frost climbs the legs of each of them in turn (Slow
//                            on a miss). Grows two tines. 1 each.
//   sg2Sweep  Antler Sweep   it lowers the whole crown and swings it through all of them, side to side, tines throwing
//                            ice. 1 each.
//   sgMist    Mist Walk      (the first half) the old set piece, kept: three blows from three places in the mist.
//   sg2Tracks Ghost Tracks   (the second half) it sinks into the mist; frost hoofprints run across the floor to one of
//                            them, one by one; it follows its own tracks out of the mist at a gallop. 1 heavy hit.
//   sg2Herd   THE HOLLOW HERD  (at five tines) the camera comes in; it rears and bellows; the crown shatters and every
//                            tine becomes a stag of mist; they stampede through each of them in turn; then the real one
//                            runs through last, in slow motion, over one of them. 1 each + 1 heavy.

const SG2_CROWN_MAX = 5, SG2_CROWN_K = 0.08;
// one beat for each of them, timed in a plan once they're known (sg2Row)
const sg2Beat = (at, keys, o = {}) => Object.assign({ at, input: 'guard', wt: 6, str: 0.5, body: true, sg2Each: true, sfx: 'sgClack', wind: -0.2, keys }, o);
const SG2_HOME = [[0.42, 'skid', 0.24, 'out'], [0.66, 'turn', 0.24, 'in'], [1.06, 'walkHome', 0.4, 'lin'], [1.26, 'home', 0.2, 'out']];

Object.assign(MOVES, {
  // ---- Rut Charge: paw, paw, head down, the spring; the antlers take one of them up; carried; flung over its back
  sg2Rut: {
    name: 'Rut Charge', who: 'stag', reach: 40, delay: 1.2, sg2: true,
    lead: [[0.3, 'lower', 0.3], [0.55, 'scrape', 0.2], [0.72, 'scrapeB', 0.14, 'in'], [0.9, 'scrape', 0.16], [1.06, 'scrapeB', 0.14, 'in'], [1.36, 'rtSet', 0.3, 'out']],
    blows: [
      { at: 2.1, input: 'guard', wt: 14, str: 1.3, wind: -0.62, sfx: 'sgRam', body: true, sg2Gore: true,
        keys: [[-0.55, 'spring', 0.16, 'out'], [-0.08, 'run1', 0.45, 'in'], [0, 'rtHook', 0.08, 'in'], [0.2, 'rtLift', 0.2, 'out'], [0.48, 'rtCarry', 0.28, 'lin'], [0.7, 'rtFling', 0.16, 'in']] },
    ],
    tail: [[0.45, 'rtFlingF', 0.3, 'out'], [0.75, 'turn', 0.3, 'in'], [1.15, 'walkHome', 0.4, 'lin'], [1.35, 'home', 0.2, 'out']], end: 1.4,
  },
  // ---- Hindkick: it walks on past them, as if leaving; the hips swing round; both hind legs kick back into them
  sg2Kick: {
    name: 'Hindkick', who: 'stag', reach: 16, delay: 1.0, sg2: true,
    lead: [[0.3, 'walk1', 0.3, 'in'], [0.75, 'walk2', 0.45, 'lin'], [1.15, 'kpPast', 0.4, 'lin'], [1.5, 'kpPast2', 0.35, 'lin'], [1.75, 'kpLook', 0.25, 'out']],
    blows: [
      { at: 2.55, input: 'guard', wt: 10, str: 0.95, wind: -0.36, sfx: 'sgHoofCrack', body: true, sg2Buck: true,
        keys: [[-0.5, 'kpHips', 0.26, 'out'], [-0.16, 'kpPlant', 0.12, 'in'], [0, 'kpKick', 0.06, 'in'], [0.2, 'kpKickF', 0.2, 'out']] },
    ],
    tail: [[0.35, 'kpDown', 0.3, 'out'], [0.7, 'kpTurn', 0.35], [1.25, 'kpWalkHome', 0.55, 'lin'], [1.45, 'home', 0.2, 'out']], end: 1.5,
  },
  // ---- Frost Breath: up tall, the breath drawn in (frost gathering in the crown), then breathed out low along the
  // floor, the head swinging across them
  sg2Breath: {
    name: 'Frost Breath', who: 'stag', ranged: true, stay: true, delay: 1.2, el: 'frost', plan: sg2Row, sg2: true,
    lead: [[0.35, 'stLook', 0.35], [0.66, 'brDip', 0.31], [1.16, 'brIn', 0.46, 'out'], [1.6, 'brInH', 0.44], [1.85, 'brOut', 0.25, 'in']],
    blows: [0, 1, 2, 3].map(i => sg2Beat(2.55 + i * 0.5, (i ? [] : [[-0.36, 'brDraw', 0.32]]).concat([[-0.2, i % 2 ? 'brSwing2' : 'brSwing1', 0.14], [0, i % 2 ? 'brPush2' : 'brPush1', 0.2, 'out'], [0.15, i % 2 ? 'brBack2' : 'brBack1', 0.15]]), { wt: 5, str: 0.15, mag: 0.55, slow: 1, sfx: 'frost', sg2Frost: i })),
    tail: [[0.55, 'brEnd', 0.4, 'out'], [1.1, 'idle', 0.55, 'out']], end: 1.1,
  },
  // ---- Antler Sweep: it walks in, lowers the whole crown and swings it through them, side to side
  sg2Sweep: {
    name: 'Antler Sweep', who: 'stag', walks: true, reach: 46, delay: 1.1, plan: sg2Row, sg2: true,
    lead: [[0.3, 'walk1', 0.3, 'in'], [0.7, 'walk2', 0.4, 'lin'], [1.05, 'swLow', 0.35, 'out'], [1.36, 'swCock1', 0.31, 'out'], [1.7, 'swWind', 0.34]],
    blows: [0, 1, 2, 3].map(i => sg2Beat(1.95 + i * 0.46, [[-0.12, i % 2 ? 'swCock1' : 'swCock2', 0.12, 'out'], [0, i % 2 ? 'swCut2' : 'swCut1', 0.08, 'in'], [0.14, i % 2 ? 'swCut2F' : 'swCut1F', 0.14, 'out']], { wt: 6, str: 0.55, sg2Arc: i })),
    tail: [[0.5, 'swUp', 0.35, 'out'], [0.84, 'turn', 0.3, 'in'], [1.2, 'walkHome', 0.36, 'lin'], [1.4, 'home', 0.2, 'out']], end: 1.45,
  },
  // ---- Ghost Tracks: into the mist; the tracks come, one hoofprint at a time, toward one of them; out of the mist
  // at a gallop along them
  sg2Tracks: {
    name: 'Ghost Tracks', who: 'stag', reach: 40, delay: 1.3, sg2: true, plan: sg2TracksPlan,
    lead: [[0.3, 'mBow', 0.3], [0.95, 'mGone', 0.62], [2.5, 'mGone', 1.5]],
    blows: [
      { at: 3.25, input: 'guard', wt: 14, str: 1.3, wind: -0.5, sfx: 'sgRam', body: true, sg2Burst: true,
        keys: [[-0.42, 'tkOut', 0.1, 'in'], [-0.06, 'run1', 0.32, 'lin'], [0, 'ram', 0.06, 'in'], [0.18, 'toss', 0.18, 'out']] },
    ],
    tail: SG2_HOME, end: 1.3,
  },
  // ---- THE HOLLOW HERD
  sg2Herd: {
    name: 'The Hollow Herd', who: 'stag', ranged: true, stay: true, delay: 1.5, banner: true, plan: sg2HerdPlan, sg2: true, sg2Path: true,
    lead: [[0.4, 'hdLook', 0.4], [1.1, 'hdRear', 0.7, 'out'], [1.5, 'hdTop', 0.4], [1.75, 'hdDown', 0.25, 'in'], [2.0, 'hdBellow', 0.25, 'out']],
    blows: [
      ...[0, 1, 2, 3].map(i => sg2Beat(3.3 + i * 0.5, [[0, 'hdWatch', 0.2]], { wt: 6, str: 0.42, mag: 0.3, sg2Ghost: i, sfx: 'sgHoof', wind: -0.12 })),
      { at: 6.1, input: 'guard', wt: 16, str: 1.25, body: true, shock: true, sg2Real: true, sfx: 'sgStamp', wind: -0.6,
        keys: [[-0.9, 'hdSet', 0.2, 'out'], [-0.6, 'run1', 0.2, 'in'], [-0.32, 'hdLeap', 0.28, 'out'], [0, 'mCrash', 0.12, 'in'], [0.07, 'mCrashD', 0.07, 'lin'], [0.27, 'mCrashF', 0.2, 'out']] },
    ],
    tail: [[0.6, 'mSink', 0.35], [0.95, 'mHome', 0.1], [1.6, 'mRise', 0.65]], end: 1.65,
  },
});

// ---------------------------------------------------------------- plans
const sg2T0 = a => { const b = a.blows[0]; return b.L - b.def.at; };
// one blow for each of them standing, the nearest first; the rest dropped
function sg2Row(F, a) {
  const row = foeRow(F, F.living('hero'), a), each = a.blows.filter(b => b.def.sg2Each);
  a.blows = a.blows.filter(b => !b.def.sg2Each || each.indexOf(b) < row.length);
  let i = 0; for (const b of a.blows) if (b.def.sg2Each) b.tgt = row[i++];
  a.target = (a.blows.find(b => b.tgt) || {}).tgt || a.target;
}
// Ghost Tracks: when each hoofprint shows on the floor, from the far right toward them
function sg2TracksPlan(F, a) {
  const t0 = sg2T0(a), b = a.blows[0], n = 7;
  a.sg2Tracks = { x0: a.actor.x + 30, x1: a.target.x + 18, y: a.target.y, at: [...Array(n)].map((_, i) => t0 + 1.25 + i * 0.22), n, out: b.L - 0.42 };
}
// The Hollow Herd: each ghost for one of them, nearest first; the real one for whoever it marks (its own dice)
function sg2HerdPlan(F, a) {
  sg2Row(F, a);
  const hs = F.living('hero'), real = a.blows.find(b => b.def.sg2Real);
  real.tgt = hs[Math.floor(F.aimRng() * hs.length)];
  const t0 = sg2T0(a);
  a.sg2Herd = { rear: t0 + 1.1, shatter: t0 + 2.0, ghosts: a.blows.filter(b => b.def.sg2Ghost != null), real, x0: a.actor.x, set: real.L - 1.1 };
}

// ---------------------------------------------------------------- the frost crown
// how strong its blows are with the crown it has
const sg2Crown = u => (u && u.kind === 'stag' && KITS.stag && KITS.stag.crownRule ? (u.crown || 0) : 0);
function sg2Grow(F, u, n) {
  const was = u.crown || 0; u.crown = Math.min(SG2_CROWN_MAX, was + n);
  if (u.crown > was) { u.mem.grewAt = F.t; fightEmit(F, 'sgGrow', { unit: u, n: u.crown }); }
}
function sg2Snap(F, u, n, how) {
  const was = u.crown || 0; if (!was) return;
  u.crown = Math.max(0, was - n);
  u.mem.snaps = (u.mem.snaps || []).concat([{ t: F.t, n: was - u.crown, from: was, how }]).slice(-6);
  fightEmit(F, 'sgSnap', { unit: u, n: was - u.crown, how });
}
{
  // its blows hit harder for every tine
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) {
    const c = sg2Crown(from);
    return fd0(from, to, d, m, c ? (mul == null ? 1 : mul) * (1 + SG2_CROWN_K * c) : mul, K);
  };
  // a finisher snaps a tine; fire melts one
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const n0 = F.events.length, r = fr0(F, a, b);
    const tg = b && (b.tgt || a.target);
    if (tg && tg.kind === 'stag' && sg2Crown(tg) && a.actor.side === 'hero') {
      const ev = F.events.slice(n0).reverse().find(e => e.type === 'land' && e.act === a);
      if (ev && !ev.evaded && ev.dmg > 0) {
        const fire = (b.def && b.def.el === 'fire') || (a.move && a.move.el === 'fire');
        // (once an attack: the bot runs showed crits came so often the crown never filled)
        if (!a.sg2Snapped && (fire || ev.reaped)) { a.sg2Snapped = true; sg2Snap(F, tg, 1, fire ? 'melt' : 'finisher'); }
      }
    }
    // The Hollow Herd: the crown shatters as the ghosts come; Frost Breath grows two as it ends
    if (a.actor.kind === 'stag' && a.blows[a.blows.length - 1] === b) {
      if (a.id === 'sg2Breath') sg2Grow(F, a.actor, 2);
    }
    return r;
  };
}

// ---------------------------------------------------------------- its mind
// First half: Antler Sweep, Rut Charge, Hindkick, Frost Breath, Mist Walk. Second half: Ghost Tracks in place of
// Mist Walk. At five tines: The Hollow Herd. A tine every turn (not on the turn it grows two or uses the herd).
function sg2Ai(F, u) {
  const m = u.mem, done = id => { m.prev = id; return id; };
  if (m.started == null) { m.started = true; if (u.crown == null) u.crown = 2; }
  if ((u.crown || 0) >= SG2_CROWN_MAX) { u.crown = 0; m.herds = (m.herds || 0) + 1; m.shatterAt = F.t; return done('sg2Herd'); }
  const half = u.hp <= u.hpMax * 0.5;
  if (half && !m.half) { m.half = true; }
  const L = ['sg2Sweep', 'sg2Rut', 'sg2Kick', 'sg2Breath', half ? 'sg2Tracks' : 'sgMist'];
  m.seen = m.seen || {};
  const fresh = L.filter(id => !m.seen[id]);
  let id = fresh.length ? fresh[0] : L[Math.floor(F.rng() * L.length)];
  if (id === m.prev) id = L[(L.indexOf(id) + 1) % L.length];
  // (Frost Breath only when there's room in the crown for it to matter)
  if (id === 'sg2Breath' && (u.crown || 0) >= 4) id = 'sg2Rut';
  m.seen[id] = true;
  if (id !== 'sg2Breath') sg2Grow(F, u, 1);
  return done(id);
}

const SG2_OLD = KITS.stag;
KITS.stagOld = SG2_OLD;
KITS.stag = Object.assign({}, SG2_OLD, {
  hp: 6000, stats: { str: 48, def: 20, res: 22, spd: 26, eva: 55 }, crownRule: true,
  moves: ['sg2Sweep', 'sg2Rut', 'sg2Kick', 'sg2Breath', 'sgMist', 'sg2Tracks', 'sg2Herd'], ai: sg2Ai,
});
// (in the game, its new look must have loaded too: if js/foes/stag2-fx.js didn't, the old fight is used)
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => { if (!(typeof ART !== 'undefined' && ART.stag && ART.stag.sg2)) KITS.stag = SG2_OLD; });

// test fights: act 2's party (hero, mage, duelist), and one at half health with a full crown (for filming)
FIGHTS.stag2 = withParty(FIGHTS.stag, [{ kind: 'mage' }, { kind: 'duelist' }]);
FIGHTS.stag2half = Object.assign({}, FIGHTS.stag2, { sg2Half: true });
{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0(def, o);
    const S = def.sg2Half && F.units.find(u => u.kind === 'stag');
    if (S) { S.hp = Math.round(S.hpMax * 0.45); S.crown = 4; S.mem.started = true; S.mem.half = true; }
    return F;
  };
}

// ---------------------------------------------------------------- the party's auto-battle (js/auto.js asks sg2Auto)
// A crown near full: a hit likely to crit, or a finisher, or fire, is worth more (it holds the stampede back).
function sg2Auto(F, u, id, m, t) {
  if (!t || t.kind !== 'stag' || !sg2Crown(t) || m.ally) return 0;
  const c = t.crown || 0, near = c >= 3 ? (c - 2) * 120 : 0;
  if (!near) return 0;
  const fire = m.el === 'fire' || (m.blows || []).some(b => b.el === 'fire');
  const fin = !!(m.spend || m.finisher) && (t.marks || 0) > 0;
  return fire ? near * 2 : fin ? near * 1.5 : 0;
}
