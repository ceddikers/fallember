'use strict';
// THE STRANGER, FIGHT 1, REBUILT (plan 22 section 2; act 3's boss at the Lantern Abbey). His moves, kit, fight rules and
// test fights (data and engine only: tools/check.js loads this file in Node, so nothing here touches the page). How it
// all looks is js/foes/stranger2-fx.js. His body is drawn as before (js/foes/stranger.js); the old fight's kit is kept
// as KITS.strangerOld (FIGHTS.strangerOld), so it can come back.
//
// The gentle head of the house. He keeps the embers of the dead in lanterns so nobody is ever fully gone, and he is
// teaching, not killing. Everything he does is light: his lantern, candles, the stained glass, the glow of the kept.
// He is tall and old, and he moves better than anyone expects.
//
// Three rules of his own (all new):
//  - KEPT EMBERS (the archer's job). When one of the party would fall, their ember is drawn into a lantern that floats up
//    over where they stood (keptlamp: hung out of reach, so swords do little; arrows and spells do full). Breaking it
//    brings them back with 30% of their health. Left three of his turns, it goes dim and they are out for the fight.
//    Raising (her Vigil, Rising Ash) can't reach the kept. Keeping (phase 2) takes one who is still standing, unless they
//    block it perfectly. The three lanterns are in the fight from the start, dark (down), and never count for winning.
//  - THE HYMN (the healer's job). Each of his turns adds a verse (u.vgVerse, 1 to 3; Verse adds two). At three, his next
//    turn is The Last Hymn: one beat on each of them, and a beat not blocked puts them to sleep. Every song of the
//    healer's (all her moves are songs) takes one verse back.
//  - WINDOW LIGHT. His lantern's light through one of the Abbey's windows: blue for Sleep, red for Burn, green for
//    Poison, violet for Silence. Her cleanse takes them off.
// His phases: Vespers (100 to 60%), the Vigil (from 60%: the set piece, then the phase 2 moves), and at 30% his
// ultimate, What the Light Keeps. (2026-12-10) He can't go below 1 health: there he casts All Souls at once, and if any of
// them still stand he stops the fight himself (the engine's fightStrangerEnd, held here until All Souls is done).
//
//   vgCenser   Censer        he walks out into the hall, lets the lantern out on its chain and whirls it round him in a
//                            growing circle, turning with it; it sweeps through each of them in turn. 1 each (physical).
//   vgVault    Vault         two strides, the staff planted, and he vaults: high and easy, over, and down staff first on
//                            one of them. 1 heavy (physical).
//   vgWindow   Window Light  the lantern tilted up into one window; its coloured light falls on one of them. 1 + a harm.
//   vgKind     A Kindness    he walks up to one of them (the most hurt) and holds the lantern over them: healed to full;
//                            then a hand on the shoulder, and a peaceful sleep unless they block it. 1 (sleep).
//   vgVerse    Verse         he sings: a note to each of them in turn, and two verses. 1 each (magic).
//   vgVigil    The Vigil     (set piece, once, at 60%) the windows go dark; he lifts the lantern and a thousand lanterns
//                            rise off the floor into the rafters. One gentle beat on each of them as theirs go up.
//   vgKeep     Keeping       (phase 2) the lantern held up to one of them, their ember drawn out on a thread. A long cue;
//                            only a perfect block keeps it in. 1.
//   vgProcess  Procession    (phase 2) lanterns let down out of the dark one at a time, one onto each of them. 1 each.
//   vgDark     Lights Out    (phase 2) he shuts the lantern; in the dark he is only seen when it clicks open on each of
//                            three blows from the staff. 3 (physical).
//   vgWick     Wick          (phase 2) the flame pulled out of the lantern into a long whip of light, cracked across one
//                            of them twice. 2 (magic).
//   vgHymn     The Last Hymn (at three verses) one beat on each of them; not blocked, they sleep. Then he walks among
//                            them. 1 each (sleep).
//   vgUlt      What the Light Keeps (ultimate, once, at 30%) the lantern opened all the way; every lantern in the hall comes
//                            down in a slow spiral, a string of them for each fighter, then three big ones; then the light
//                            goes out of all of them, and he lowers the lantern. 2 each + 3.
// Every blow is guarded (input 'guard'). Party moves keep one beat per hit, at least 0.45 s apart, each fighter's cued.

// ---------------------------------------------------------------- the old fight, kept
KITS.strangerOld = Object.assign({}, KITS.stranger, { name: 'The Stranger' });
FIGHTS.strangerOld = Object.assign({}, FIGHTS.stranger, { enemies: FIGHTS.stranger.enemies.map(e => Object.assign({}, e, e.kind === 'stranger' ? { kind: 'strangerOld' } : {})) });

// ---------------------------------------------------------------- small helpers (the fight's own dice, never F.rng)
const VG_KEEP_HP = 0.3, VG_DIM = 3, VG_VERSES = 3;
const vgBoss = F => F.units.find(u => u.kind === 'stranger');
const vgOn = F => !!(KITS.stranger && KITS.stranger.vgNew && vgBoss(F));
const vgLamps = F => F.units.filter(u => u.kind === 'keptlamp');
// a die for this moment of the fight, from the seed (not F.rng: what he picks stays the same whatever the party presses)
const vgDie = (F, k) => makeRng((Math.imul(F.seed, 2654435761) ^ Math.imul(F.n + 31 + k, 40503)) >>> 0)();
// the party standing, nearest him first
const vgRow = F => foeRow(F, F.living('hero'));          // (2026-12-10: the one it chose first)
const vgT0 = a => a.t0;
// a lantern with nobody in it: dark, down, its turns never come
function vgDormant(L) { L.down = true; L.hp = 0; L.vgDormant = true; L.keeps = null; L.vgDim = 0; L.fx = {}; L.stag = 0; L.broken = false; L.next = 1e9; }

// ---------------------------------------------------------------- the row: one blow for each of them, in beats
// b.def.vgEach (true or a group number): one blow per fighter standing in each group, nearest first, the rest dropped.
// Each group's blows land beat apart from its first (at), groups in order.
function vgRowPlan(F, a, starts, beats) {
  const row = vgRow(F); if (!row.length) return;
  const grp = b => (b.def.vgEach === true ? 0 : b.def.vgEach), J = {}, E = {};
  a.blows = a.blows.filter(b => !b.def.vgEach || (J[grp(b)] = (J[grp(b)] || 0) + 1) <= row.length);
  const t0 = vgT0(a); let prev = -1;
  a.blows.forEach((b, i) => {
    b.i = i; const g = grp(b), j = E[g] = (E[g] || 0);
    b.tgt = row[j % row.length]; E[g]++;
    let L = t0 + (starts[g] != null ? starts[g] : b.def.at) + j * (beats[g] || 0.6);
    if (i && L < prev + 0.45) L = prev + 0.45;
    b.L = L; prev = L;
  });
  a.target = a.blows[0].tgt;
}

// ---------------------------------------------------------------- Censer: the whirl, planned once
// He stands at (cx, cy). The lantern goes round him on the floor's plane (an ellipse squashed by VG_CS_K, at chest height),
// angle th(t) after the whirl starts: it spins up over VG_CS_UP seconds, then turns at VG_CS_W a second. Its distance
// r(t) runs smoothly through each fighter's distance at the moment it passes their angle: so it sweeps through them one
// by one, nearest first, at least VG_CS_GAP apart.
const VG_CS_K = 0.45, VG_CS_W = 2 * Math.PI / 0.86, VG_CS_UP = 0.55, VG_CS_GAP = 0.5, VG_CS_START = 1.55, VG_CS_FIRST = 2.4;
const vgCsTh = (C, t) => { const q = Math.max(0, t - C.ws); return C.th0 + VG_CS_W * (q < VG_CS_UP ? q * q / (2 * VG_CS_UP) : q - VG_CS_UP / 2); };
function vgCsTime(C, th, after) {          // the first time at or after `after` the angle comes round to th (mod a turn)
  const ta = vgCsTh(C, after), want = th + 2 * Math.PI * Math.ceil((ta - th) / (2 * Math.PI) - 1e-9);
  const d = (want - C.th0) / VG_CS_W;
  return C.ws + (d <= VG_CS_UP / 2 ? Math.sqrt(Math.max(0, 2 * VG_CS_UP * d)) : d + VG_CS_UP / 2);
}
// r at time t: smooth steps between the knots (no overshoot)
function vgCsR(C, t) {
  const K = C.knots; if (t <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, ra] = K[i - 1], [b, rb] = K[i]; return lerp(ra, rb, smooth((t - a) / (b - a))); }
  return K[K.length - 1][1];
}
function vgCensAt(C, t) { const th = vgCsTh(C, t), r = vgCsR(C, t); return { x: C.cx + Math.cos(th) * r, y: C.cy + Math.sin(th) * r * VG_CS_K - 24, th, r, z: C.cy + Math.sin(th) * r * VG_CS_K }; }
function vgCensPlan(F, a) {
  const row = vgRow(F); if (!row.length) return;
  const t0 = vgT0(a), cx = Math.round(Math.max(...row.map(u => u.x)) + 84), cy = Math.round(row.reduce((s, u) => s + u.y, 0) / row.length);
  const C = { cx, cy, ws: t0 + VG_CS_START, th0: Math.PI / 2 };
  const P = row.map(u => { const dx = u.x - cx, dy = (u.y - cy) / VG_CS_K; return { u, R: Math.hypot(dx, dy), th: Math.atan2(dy, dx) }; }).sort((p, q) => p.R - q.R);
  a.blows = a.blows.slice(0, P.length);
  let after = t0 + VG_CS_FIRST;
  const knots = [[C.ws, 18]];
  a.blows.forEach((b, i) => {
    const t = vgCsTime(C, P[i].th, after);
    b.i = i; b.tgt = P[i].u; b.L = t; knots.push([t, P[i].R]); after = t + VG_CS_GAP;
  });
  const last = a.blows[a.blows.length - 1].L;
  knots.push([last + 0.45, P[P.length - 1].R + 14], [last + 1.15, 8]);
  C.knots = knots; C.end = last + 1.2; C.walkBack = last + 1.2;
  a.vgC = C; a.target = a.blows[0].tgt;
}

// ---------------------------------------------------------------- Window Light: which window, which harm
const VG_WINDOWS = [[150, 'rose'], [320, 'gold'], [490, 'blue']];
const VG_HARMS = ['sleep', 'burn', 'poison', 'silence'];
function vgWindowPlan(F, a) {
  const t = a.target, r = vgDie(F, 3);
  // she can't sing asleep or silenced: on the healer it is one of those two, on the rest any of the four
  const harm = t.kind === 'healer' ? (r < 0.5 ? 'sleep' : 'silence') : VG_HARMS[Math.floor(r * 4) % 4];
  const w = VG_WINDOWS.reduce((b, q) => (Math.abs(q[0] - t.x) < Math.abs(b[0] - t.x) ? q : b));
  a.vgWin = { harm, wx: w[0] };
  for (const b of a.blows) if (b.def.vgWin) b.def = Object.assign({}, b.def, { inflict: { id: harm, n: 2 } });
  vgAim(a);
}

// ---------------------------------------------------------------- the rest of the plans
function vgVersePlan(F, a) { vgRowPlan(F, a, { 0: 1.7 }, { 0: 0.62 }); }
function vgHymnPlan(F, a) { vgRowPlan(F, a, { 0: 2.4 }, { 0: 0.62 }); a.vgWalk = { x: Math.round(F.living('hero').reduce((s, u) => s + u.x, 0) / Math.max(1, F.living('hero').length)) + 36 }; }
function vgProcPlan(F, a) { vgRowPlan(F, a, { 0: 2.5 }, { 0: 0.8 }); }
function vgVigilPlan(F, a) {
  vgRowPlan(F, a, { 0: 5.4 }, { 0: 0.62 });
  const t0 = vgT0(a);
  a.vgVig = { dark: t0 + 0.6, rise: t0 + 1.5, up: t0 + 2.0, top: t0 + 3.2, down: t0 + 4.1, done: t0 + 5.0, ember: t0 + 2.6 };
  a.actor.mem.vgVigilAt = a.vgVig;
}
// (a phase 2 move filmed on its own, before the Vigil was played: the hall as it is after it)
function vgAfterVigil(F, a) { if (!a.actor.mem.vgVigilAt) a.actor.mem.vgVigilAt = { dark: -99, rise: -98, up: -97, top: -96, down: -95, done: -94, ember: -96, filmed: true }; }
function vgDarkPlan(F, a) {
  vgAfterVigil(F, a);
  const hs = vgRow(F); if (!hs.length) return;
  let prev = null;
  a.blows.forEach((b, i) => {
    let pick = hs[Math.floor(vgDie(F, 10 + i) * hs.length) % hs.length];
    if (pick === prev && hs.length > 1) pick = hs[(hs.indexOf(pick) + 1) % hs.length];
    b.tgt = prev = pick; b.i = i;
  });
  a.target = a.blows[0].tgt;
}
function vgUltPlan(F, a) {
  vgAfterVigil(F, a);
  const n = vgRow(F).length;
  // (2026-12-10 remake, the user: "pair-skill animation level"): the hush and the close-up (slowed), the lantern thrown
  // open, the kept let out into the rafters, the small lanterns down on each of them, then three great lanterns lit high
  // over them and called down one by one (the last in slow motion), and the light taken back in and shut away
  const S0 = 4.7;
  vgRowPlan(F, a, { 1: S0, 2: S0 + n * 0.55, 3: 0 }, { 1: 0.55, 2: 0.55, 3: 0.62 });
  const smalls = a.blows.filter(b => b.def.vgEach !== 3), bigs = a.blows.filter(b => b.def.vgEach === 3), t0 = vgT0(a);
  smalls.forEach((b, j) => { b.L = t0 + S0 + j * 0.55; });
  const s1 = smalls.length ? smalls[smalls.length - 1].L : t0 + S0;
  bigs.forEach((b, j) => { b.L = s1 + 2.9 + j * 0.62; });
  const last = bigs.length ? bigs[bigs.length - 1].L : s1;
  a.vgU = { plant: t0 + 0.35, close: t0 + 1.0, glint: t0 + 2.05, open: t0 + 2.6, wide: t0 + 3.2, s0: t0 + S0, s1, raise: s1 + 0.7, lit: s1 + 1.0,
    big: s1 + 2.9, last, out: last + 0.9, black: last + 1.15, relight: last + 2.3 };
}
// ALL SOULS (2026-12-10, the user: "a desperation move he casts before he dies at 1 hp that the party could lose to ...
// design a super cool move!"). At 1 health he acts at once: he crushes his own lantern and his own ember lights him from
// inside; he rises, and every lantern in the hall gathers behind him into a great turning wheel; the wheel throws its
// lanterns down at them, two each (the comets); every light goes out but their own embers, and he steps out of the dark
// beside each of them in turn, a palm of light (the blinks); then the whole wheel is drawn into one sun in his hands, and
// he brings it down on all of them (the sun). If any of them are still standing, he sinks to his knees and yields; if
// none are, the fight is lost.
function vgDespPlan(F, a) {
  vgAfterVigil(F, a);
  const n = vgRow(F).length;
  vgRowPlan(F, a, { 1: 5.0, 2: 5.0 + n * 0.5, 3: 9.6, 4: 15.0 }, { 1: 0.5, 2: 0.5, 3: 0.8, 4: 0.45 });
  const t0 = vgT0(a), G = g => a.blows.filter(b => b.def.vgEach === g);
  const c = G(1).concat(G(2)), bl = G(3), sn = a.blows.filter(b => b.def.vgOrb);
  c.forEach((b, j) => { b.L = t0 + 5.0 + j * 0.5; });
  const c1 = c.length ? c[c.length - 1].L : t0 + 5;
  const dark = c1 + 0.8;
  bl.forEach((b, j) => { b.L = dark + 2.4 + j * 2.5; });   // (2026-12-10: slower; he flies to each of them as a light)
  const b1 = bl.length ? bl[bl.length - 1].L : dark + 2.4;
  const gather = b1 + 1.1, held = gather + 1.9, fall = held + 0.7;
  // (2026-12-10, the user's sketch) the sun is brought down on himself and bursts into orbs that hang over the hall; they
  // fire one at a time, each at one of them picked at random, every shot cued on its own
  const hs = F.living('hero');
  sn.forEach((b, j) => { b.L = fall + 0.55 + 1.6 + j * 0.75; if (hs.length) b.tgt = hs[Math.floor(vgDie(F, 50 + j) * hs.length) % hs.length]; });
  const s1 = sn.length ? sn[sn.length - 1].L : fall + 2.15;
  a.vgD = { stag: t0 + 0.1, lift: t0 + 0.7, crush: t0 + 1.7, rise: t0 + 2.1, wheel: t0 + 2.4, full: t0 + 4.0, c0: t0 + 5.0, c1, dark, b0: dark + 2.4, b1, gather, held, fall,
    land: fall + 0.55, s1, sink: s1 + 1.0, kneel: s1 + 1.9, end: s1 + 2.6 };
}
function vgKeepPlan(F, a) { vgAfterVigil(F, a); vgAim(a); }
function vgWickPlan(F, a) { vgAfterVigil(F, a); vgAim(a); }
// (a planned move's blows each name their fighter: the engine moves on to it, blow by blow)
function vgAim(a) { for (const b of a.blows) b.tgt = b.tgt || a.target; }

// ---------------------------------------------------------------- his moves
const VG_HOME = [[0.6, 'vgStand', 0.5], [1.2, 'home', 0.6, 'out']];
const VG_EACH = (at, o) => Object.assign({ at, input: 'guard', wt: 5, body: true, vgEach: true, sfx: 'vgSwish', wind: -0.3 }, o);
Object.assign(MOVES, {
  vgCenser: {
    name: 'Censer', who: 'stranger', ranged: true, delay: 1.1, plan: vgCensPlan, vgWalk: true,
    lead: [[0.5, 'csWalk1', 0.5, 'in'], [1.05, 'csWalk2', 0.55, 'lin'], [1.45, 'csLet', 0.4, 'out'], [1.9, 'csWhirl', 0.45]],
    blows: [0, 1, 2].map(i => VG_EACH(2.5 + i * 0.6, { wt: 6, str: 0.55, mag: 0.08, sfx: 'vgChainWhir', wind: -0.42, keys: [[0, 'csWhirl', 0.1]] })),
    tail: [[0.7, 'csReel', 0.5], [1.4, 'csWalkB1', 0.6], [2.0, 'csWalkB2', 0.6, 'lin'], [2.5, 'home', 0.5, 'out']], end: 2.55,
  },
  vgVault: {
    name: 'Vault', who: 'stranger', ranged: true, delay: 1.2, vgWalk: true,
    lead: [[0.42, 'vtStride1', 0.42, 'in'], [0.82, 'vtStride2', 0.4, 'lin'], [1.05, 'vtPlant', 0.23, 'out'], [1.4, 'vtRise', 0.35, 'out'], [1.62, 'vtApex', 0.22]],
    blows: [
      { at: 2.0, input: 'guard', wt: 11, str: 0.95, wind: -0.36, sfx: 'vgVaultFall', body: true, vgVault: true,
        keys: [[-0.3, 'vtOver', 0.08], [-0.08, 'vtDown', 0.18, 'in'], [0, 'vtStrike', 0.08, 'in'], [0.3, 'vtLand', 0.3, 'out']] },
    ],
    tail: [[0.55, 'vtUp', 0.4], [1.2, 'csWalkB1', 0.6], [1.8, 'csWalkB2', 0.6, 'lin'], [2.3, 'home', 0.5, 'out']], end: 2.35,
  },
  vgWindow: {
    name: 'Window Light', who: 'stranger', ranged: true, delay: 1.0, plan: vgWindowPlan,
    lead: [[0.4, 'wlTurn', 0.4], [0.95, 'wlLift', 0.55, 'out'], [1.35, 'wlTilt', 0.4]],
    blows: [
      { at: 2.55, input: 'guard', wt: 7, str: 0, mag: 1.15, wind: -0.95, sfx: 'vgGlass', body: true, vgWin: true, shock: true,
        keys: [[-0.45, 'wlTilt2', 0.3], [0, 'wlPour', 0.08, 'in'], [0.35, 'wlPourF', 0.35, 'out']] },
    ],
    tail: [[0.6, 'wlLower', 0.5], [1.15, 'home', 0.55, 'out']], end: 1.15,
  },
  vgKind: {
    name: 'A Kindness', who: 'stranger', reach: 36, delay: 1.0,
    aimAt: F => F.living('hero').slice().sort((p, q) => p.hp / p.hpMax - q.hp / q.hpMax || p.id - q.id)[0],
    lead: [[0.6, 'knWalk1', 0.6, 'in'], [1.2, 'knWalk2', 0.6, 'lin'], [1.55, 'knArrive', 0.35, 'out']],
    blows: [
      // the light poured over them: healed to full (no press: it is a gift)
      { at: 2.1, input: 'auto', vgHeal: true, wt: 0, str: 0, mag: 0, keys: [[0, 'knHold', 0.45]] },
      { at: 3.3, input: 'guard', wt: 3, str: 0, mag: 0.02, wind: -0.5, sfx: 'vgHush', body: true, inflict: { id: 'sleep', n: 2 },
        keys: [[-0.5, 'knHand', 0.4], [0, 'knTouch', 0.1, 'in'], [0.4, 'knTouchF', 0.4, 'out']] },
    ],
    tail: [[0.6, 'knStand', 0.4], [1.3, 'knBack1', 0.7, 'in'], [1.9, 'knBack2', 0.6, 'lin'], [2.4, 'home', 0.5, 'out']], end: 2.45,
  },
  vgVerse: {
    name: 'Verse', who: 'stranger', ranged: true, delay: 1.0, plan: vgVersePlan, vgVerse: 1,
    lead: [[0.45, 'vsBreath', 0.45], [0.95, 'vsSing', 0.5, 'out']],
    blows: [0, 1, 2].map(i => VG_EACH(1.7 + i * 0.62, { wt: 3, str: 0, mag: 0.6, sfx: 'vgNote', wind: -0.9, keys: [[0, i % 2 ? 'vsNoteR' : 'vsNoteL', 0.3]] })),
    tail: [[0.6, 'vsEnd', 0.45], [1.15, 'home', 0.55, 'out']], end: 1.15,
  },
  vgVigil: {
    name: 'The Vigil', who: 'stranger', ranged: true, delay: 1.0, plan: vgVigilPlan, banner: true, vgNoVerse: true,
    lead: [[0.6, 'vgStill', 0.6], [1.6, 'vgLift1', 1.0, 'out'], [2.8, 'vgLift2', 1.2], [4.2, 'vgHigh', 1.2, 'out']],
    blows: [0, 1, 2].map(i => VG_EACH(5.4 + i * 0.62, { wt: 3, str: 0, mag: 0.45, sfx: 'vgRiseBeat', wind: -0.6, keys: [[0, 'vgHigh2', 0.3]] })),
    tail: [[0.9, 'vgLower', 0.9], [1.7, 'home', 0.8, 'out']], end: 1.75,
  },
  vgKeep: {
    name: 'Keeping', who: 'stranger', ranged: true, delay: 1.1, plan: vgKeepPlan,
    aimAt: F => { const hs = F.living('hero'); return hs.length ? hs[Math.floor(vgDie(F, 7) * hs.length) % hs.length] : null; },
    lead: [[0.5, 'kpRaise', 0.5], [1.2, 'kpHold', 0.7, 'out']],
    blows: [
      { at: 3.3, input: 'guard', wt: 6, str: 0, mag: 0.45, wind: -2.0, sfx: 'vgKeepDraw', body: true, vgKeep: true,
        keys: [[-1.1, 'kpDraw', 0.6, 'out'], [0, 'kpTake', 0.1, 'in'], [0.4, 'kpTakeF', 0.4, 'out']] },
    ],
    tail: [[0.7, 'kpLower', 0.5], [1.3, 'home', 0.6, 'out']], end: 1.35,
  },
  vgProcess: {
    name: 'Procession', who: 'stranger', ranged: true, delay: 1.1, plan: (F, a) => { vgAfterVigil(F, a); vgProcPlan(F, a); },
    lead: [[0.5, 'prRaise', 0.5], [1.15, 'prHigh', 0.65, 'out']],
    blows: [0, 1, 2].map(i => VG_EACH(2.5 + i * 0.8, { wt: 6, str: 0.1, mag: 0.85, sfx: 'vgBloom', wind: -1.4, keys: [[0, i % 2 ? 'prBeat2' : 'prBeat', 0.32]] })),
    tail: [[0.6, 'prLower', 0.5], [1.2, 'home', 0.6, 'out']], end: 1.2,
  },
  vgDark: {
    name: 'Lights Out', who: 'stranger', ranged: true, delay: 1.1, plan: vgDarkPlan, vgWalk: true,
    lead: [[0.4, 'ldCup', 0.4], [0.8, 'ldShut', 0.12, 'in'], [1.25, 'ldStill', 0.4]],
    blows: [0, 1, 2].map(i => ({ at: 2.25 + i * 1.0, input: 'guard', wt: 7, str: 0.55, wind: -0.36, sfx: 'vgClick', body: true, vgDarkHit: i,
      keys: [[-0.36, i % 2 ? 'ldWind2' : 'ldWind', 0.16], [0, i % 2 ? 'ldStrike2' : 'ldStrike', 0.06, 'in'], [0.26, 'ldStrikeF', 0.2, 'out']] })),
    tail: [[0.6, 'ldOpen', 0.4], [1.2, 'csWalkB1', 0.6], [1.8, 'csWalkB2', 0.6, 'lin'], [2.3, 'home', 0.5, 'out']], end: 2.35,
  },
  vgWick: {
    name: 'Wick', who: 'stranger', ranged: true, delay: 1.0, plan: vgWickPlan, vgWalk: true,
    lead: [[0.45, 'wkStep', 0.45, 'in'], [0.9, 'wkOut', 0.45, 'out'], [1.4, 'wkDraw', 0.5, 'out']],
    blows: [
      { at: 2.15, input: 'guard', wt: 6, str: 0, mag: 0.8, wind: -0.36, sfx: 'vgCrack', body: true, vgWhip: 0,
        keys: [[-0.36, 'wkBack', 0.22], [0, 'wkCrack', 0.06, 'in'], [0.22, 'wkCrackF', 0.16, 'out']] },
      { at: 2.95, input: 'guard', wt: 7, str: 0, mag: 0.9, wind: -0.36, sfx: 'vgCrack', body: true, vgWhip: 1,
        keys: [[-0.36, 'wkBack2', 0.22], [0, 'wkCrack2', 0.06, 'in'], [0.26, 'wkCrackF', 0.2, 'out']] },
    ],
    tail: [[0.6, 'wkIn', 0.5], [1.2, 'csWalkB1', 0.5], [1.7, 'home', 0.5, 'out']], end: 1.75,
  },
  vgHymn: {
    name: 'The Last Hymn', who: 'stranger', ranged: true, delay: 1.0, plan: vgHymnPlan, banner: true, vgNoVerse: true, vgWalk: true,
    lead: [[0.5, 'hyBreath', 0.5], [1.4, 'hySing', 0.9, 'out']],
    blows: [0, 1, 2].map(i => VG_EACH(2.4 + i * 0.62, { wt: 2, str: 0, mag: 0.2, sfx: 'vgHymnBeat', wind: -0.9, inflict: { id: 'sleep', n: 2 }, keys: [[0, i % 2 ? 'hySing3' : 'hySing2', 0.3]] })),
    tail: [[0.7, 'hyEnd', 0.5], [1.4, 'hyWalk1', 0.7, 'in'], [2.2, 'hyWalk2', 0.8, 'lin'], [2.9, 'hyLook', 0.6, 'out'], [3.6, 'hyWalk3', 0.7, 'in'], [4.4, 'hyWalk4', 0.8, 'lin'], [4.9, 'home', 0.5, 'out']], end: 4.95,
  },
  vgUlt: {
    name: 'What the Light Keeps', who: 'stranger', ranged: true, delay: 1.0, plan: vgUltPlan, banner: true, vgNoVerse: true, vgUlt: true,
    lead: [[0.35, 'ulPlant', 0.3, 'in'], [1.0, 'ulStill', 0.6], [2.2, 'ulLift', 1.1, 'out'], [2.6, 'ulOpen', 0.12, 'out']],
    blows: [
      ...[0, 1, 2].map(i => VG_EACH(4.7 + i * 0.55, { vgEach: 1, wt: 4, str: 0, mag: 0.65, sfx: 'vgBloom', wind: -1.4, keys: [[0, i % 2 ? 'ulHold2' : 'ulHold', 0.2]] })),
      ...[0, 1, 2].map(i => VG_EACH(6.35 + i * 0.55, { vgEach: 2, wt: 4, str: 0, mag: 0.65, sfx: 'vgBloom', wind: -1.4, keys: [[0, i % 2 ? 'ulHold' : 'ulHold2', 0.2]] })),
      ...[0, 1, 2].map(i => VG_EACH(10.55 + i * 0.62, { vgEach: 3, wt: 9, str: 0, mag: 1.15, sfx: 'vgBigBloom', wind: -2.0, shock: false,
        keys: i ? [[-0.25, 'ulCall2', 0.15], [0, 'ulCall', 0.08, 'in']] : [[-2.2, 'ulRaise', 0.5], [-0.9, 'ulRaise2', 0.4], [-0.25, 'ulCall2', 0.15], [0, 'ulCall', 0.08, 'in']] })),
    ],
    tail: [[0.55, 'ulGather', 0.35], [0.85, 'ulShut', 0.12, 'in'], [2.2, 'ulDark', 0.6], [3.0, 'ulLower', 0.8], [3.8, 'bowLow', 0.8, 'out']], end: 3.85,
  },
  // (his poses through it are set by the view from a.vgD: js/foes/stranger2-fx.js vgDespPose)
  vgDesp: {
    name: 'All Souls', who: 'stranger', ranged: true, delay: 0.6, plan: vgDespPlan, banner: true, vgNoVerse: true, vgDesp: true,
    lead: [[0.5, 'dsStagger', 0.4], [1.3, 'dsLift', 0.6, 'out'], [1.7, 'dsCrush', 0.1, 'in'], [2.9, 'dsRise', 0.9, 'out']],
    blows: [
      ...[0, 1, 2].map(i => VG_EACH(5.0 + i * 0.5, { vgEach: 1, wt: 4, str: 0, mag: 0.75, sfx: 'vgBloom', wind: -1.4, keys: [[0, i % 2 ? 'dsCall2' : 'dsCall', 0.15]] })),
      ...[0, 1, 2].map(i => VG_EACH(6.5 + i * 0.5, { vgEach: 2, wt: 4, str: 0, mag: 0.75, sfx: 'vgBloom', wind: -1.4, keys: [[0, i % 2 ? 'dsCall' : 'dsCall2', 0.15]] })),
      ...[0, 1, 2].map(i => VG_EACH(11.0 + i * 2.5, { vgEach: 3, wt: 6, str: 1.2, mag: 0, sfx: 'vgBlinkHit', wind: -1.4, keys: [[-1.4, 'dsHold', 0.1, 'out'], [-0.15, 'dsCharge', 0.85, 'io'], [0, 'dsPush', 0.07, 'in']] })),
      ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => VG_EACH(21.9 + i * 0.75, { vgEach: false, vgOrb: true, wt: 5, str: 0, mag: 0.9, sfx: 'vgBlinkHit', wind: -0.02, shock: false,
        keys: i ? [[0, i % 2 ? 'dsCall2' : 'dsCall', 0.15]] : [[-3.95, 'dsSunUp', 0.8, 'out'], [-2.85, 'dsSun', 0.3], [-1.6, 'dsRise', 0.12, 'in'], [0, 'dsCall', 0.15]] })),
    ],
    tail: [[0.7, 'dsKneel', 0.7, 'out'], [1.5, 'dsKneel2', 0.6, 'io'], [2.2, 'dsKneel', 0.6, 'io'], [2.9, 'dsKneel2', 0.6, 'io']], end: 3.1,
  },
});

// ---------------------------------------------------------------- his mind
// Opens with Censer. Vespers: Censer, Vault, Window Light, Verse; A Kindness when one of them is badly hurt. The Vigil the
// first turn at 60% or under; after it Keeping (while a lantern is free and two or more stand), Procession, Lights Out
// and Wick join. The Last Hymn whenever three verses are sung. At 30% (he can't go lower), his ultimate.
// Auto can anticipate a forced move without advancing a phase or spending a roll.
function vgForced(u) {
  const m = u.mem;
  if (u.hp <= 1 && !m.vgDespUsed) return 'vgDesp';
  if (u.hp <= u.hpMax * 0.3 && !m.vgUltUsed) return 'vgUlt';
  if (u.hp <= u.hpMax * 0.6 && !m.vgVigil) return 'vgVigil';
  if ((u.vgVerse || 0) >= VG_VERSES) return 'vgHymn';
  return null;
}
function vgAi(F, u) {
  const m = u.mem; m.n = (m.n || 0) + 1;
  const pick = id => { m.prev2 = m.prev; m.prev = id; (m.at = m.at || {})[id] = m.n; return id; };
  const since = id => m.n - ((m.at && m.at[id]) || -99);
  const forced = vgForced(u);
  if (forced === 'vgDesp') m.vgDespUsed = true;
  if (forced === 'vgUlt') m.vgUltUsed = true;
  if (forced === 'vgVigil') m.vgVigil = true;
  if (forced) return pick(forced);
  if (m.n === 1) return pick('vgCenser');
  const hs = F.living('hero'), p2 = !!m.vgVigil;
  const pool = ['vgCenser', 'vgVault', 'vgWindow', 'vgVerse', 'vgVault'];
  if (hs.some(h => h.hp < h.hpMax * 0.5) && since('vgKind') >= 5) pool.push('vgKind');
  if (p2) {
    pool.push('vgProcess', 'vgDark', 'vgWick', 'vgWick');
    if (hs.length >= 2 && vgLamps(F).some(L => L.vgDormant) && since('vgKeep') >= 4) pool.push('vgKeep', 'vgKeep');
  }
  const L = pool.filter(id => id !== m.prev && id !== m.prev2);
  return pick(L[Math.floor(F.rng() * L.length)] || pool[0]);
}

KITS.stranger = { name: 'The Stranger', art: 'stranger', boss: true, vgNew: true, hp: 20000,          // (2026-12-10: the user wants the area boss long: he now goes all the way to 1)
  stats: { str: 78, mag: 86,          // (v0.87.5: hp 24000, str 93, mag 102 before dazes got rarer and effects needed no misses) (2026-12-10: hits x0.8 for the longer fight; 60% timing clears about 1 in 10: "you should have to be able to parry to win")
  def: 24, res: 30, spd: 31 }, stagger: 70,
  weak: ['storm'], resist: ['fire'], yields: 1e-9, immune: ['burn'],          // (2026-12-10: he can't go below 1 health; there, All Souls, then he yields)
           // (v0.87.4) his own fire: can't be Burned
  moves: ['vgCenser', 'vgVault', 'vgWindow', 'vgKind', 'vgVerse', 'vgVigil', 'vgKeep', 'vgProcess', 'vgDark', 'vgWick', 'vgHymn', 'vgUlt', 'vgDesp'], ai: vgAi };
// a kept lantern: hung out of reach (aloft: swords do little; arrows and spells full), no turns of its own (passive)
KITS.keptlamp = { name: 'Kept Lantern', art: 'keptlamp', hp: 150, stats: { str: 0, mag: 0, def: 10, res: 10, spd: 10 }, stagger: 0,
  passive: true, aloft: 0.12, immune: ['sleep', 'confused', 'stun', 'frozen', 'burn', 'poison', 'blind', 'silence', 'weak', 'vuln'], moves: [], ai: () => null };

// where they stand: he in the middle of the hall; his three lanterns (dark until someone is kept) between
const VG_PLACE_E = [{ kind: 'stranger', x: 478, y: FIGHT_Y }, { kind: 'keptlamp', x: 330, y: FIGHT_Y - 22 }, { kind: 'keptlamp', x: 352, y: FIGHT_Y + 2 }, { kind: 'keptlamp', x: 374, y: FIGHT_Y + 24 }];
FIGHTS.stranger2 = { name: 'The Stranger', field: 'abbey', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: VG_PLACE_E.map(e => Object.assign({}, e)) };
// act 3's party: the hero with the archer and the healer on the stage, the mage and the duelist on the bench
FIGHTS.stranger2Act = withParty(FIGHTS.stranger2, [{ kind: 'archer' }, { kind: 'healer' }], [{ kind: 'mage' }, { kind: 'duelist' }]);
FIGHTS.stranger = FIGHTS.stranger2;          // (the old names play the new fight; FIGHTS.strangerOld is the old one)
FIGHTS.strangerAct = FIGHTS.stranger2Act;
if (typeof ACTS !== 'undefined' && ACTS[3]) ACTS[3].enc.boss = [{ name: 'The Stranger', kinds: VG_PLACE_E.map(e => e.kind) }];

// ---------------------------------------------------------------- his rules in the engine (wrapped, not edited)
// the lanterns are dark from the start
{
  const mf0 = makeFight;
  makeFight = function (def, o) { const F = mf0(def, o); for (const u of F.units) if (u.kind === 'keptlamp') vgDormant(u); return F; };
}
// a lantern free for a fall
const vgFree = F => vgLamps(F).find(L => L.vgDormant && L.down);
// their ember drawn into a lantern over where they stood
function vgKeepHero(F, h) {
  const B = vgBoss(F), L = vgFree(F);
  if (!B || B.down || !L || h.vgLost || h.side !== 'hero' || !F.units.includes(h)) return false;
  Object.assign(L, { down: false, vgDormant: false, hp: L.hpMax, keeps: h, vgDim: VG_DIM, x: h.x, y: h.y + 1, fx: {}, stag: 0, broken: false });
  h.vgKept = L.id; h.vgKeptT = F.t;
  fightEmit(F, 'vgKept', { unit: h, lamp: L });
  return true;
}
// a lantern broken: whoever was in it is back, with VG_KEEP_HP of their health
function vgBreak(F, L) {
  const h = L.keeps; vgDormant(L);
  if (!h) return;
  h.vgKept = null;
  if (!h.down) return;
  Object.assign(h, { down: false, hp: Math.max(1, Math.ceil(h.hpMax * VG_KEEP_HP)), fx: {}, stag: 0, haste: 0, slow: 0 });
  h.next = Math.max(F.now, h.next || 0, F.now + 100 / h.spd * 0.4);
  fightEmit(F, 'vgFreed', { unit: h, lamp: L });
}
{
  const fh0 = fightHurt;
  fightHurt = function (F, u, dmg) {
    const was = u.down;
    fh0(F, u, dmg);
    if (was || !u.down || !vgOn(F)) return;
    if (u.side === 'hero') vgKeepHero(F, u);
    else if (u.kind === 'keptlamp') vgBreak(F, u);
  };
}
{
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    if (!vgOn(F)) return fr0(F, a, b);
    // A Kindness: the light poured over them heals them to full; it takes no press
    if (b.def.vgHeal) {
      const t = b.tgt || a.target;
      b.grade = 'clean'; b.dmg = 0; b.at = F.t;
      if (!t.down) { const n = t.hpMax - t.hp; t.hp = t.hpMax; if (n) fightEmit(F, 'heal', { unit: t, heal: n }); }
      a.bi++; a.lastL = b.L;
      fightEmit(F, 'vgKind', { act: a, unit: t });
      return;
    }
    // her raise (and Rising Ash) can't reach anyone kept in a lantern, or gone dark in one
    const hide = a.actor.side === 'hero' && b.def.raise ? F.units.filter(h => h.side === 'hero' && h.down && (h.vgKept != null || h.vgLost)) : [];
    for (const h of hide) h.side = 'vgKept';
    try { fr0(F, a, b); } finally { for (const h of hide) h.side = 'hero'; }
    // Keeping: anything short of a perfect block, and the ember is drawn out (while a lantern is free and another stands)
    const t = b.tgt || a.target;
    if (b.def.vgKeep && b.grade !== 'clean' && !t.down && F.living('hero').length >= 2 && vgFree(F)) {
      t.hp = 0; t.down = true; t.fx = {}; t.kindled = 0;
      vgKeepHero(F, t);
    }
  };
}
{
  const fi0 = fightItem;
  fightItem = function (F, a) {
    const u = a.target, I = typeof POUCH !== 'undefined' && POUCH[a.item];
    if (I && I.raise && u && (u.vgKept != null || u.vgLost)) return { id: a.item, unit: u };
    return fi0(F, a);
  };
}
// every action's end: the verses (his turns add them, her songs take them back), the lanterns dimming, and his yield held
// until his ultimate is done
{
  const se0 = fightStrangerEnd;
  fightStrangerEnd = function (F, a) {
    if (!vgOn(F)) return se0(F, a);
    const u = a.actor, m = a.move, B = vgBoss(F);
    if (B && !B.down) {
      if (u.side === 'hero' && m.song && B.vgVerse > 0) { B.vgVerse--; fightEmit(F, 'vgVerse', { unit: B, n: B.vgVerse, by: u, off: true }); }
      if (u === B) {
        if (!m.vgNoVerse && (m.vgVerse || B.mem.vgVigilAt)) { const n0 = B.vgVerse || 0; B.vgVerse = Math.min(VG_VERSES, n0 + 1 + (m.vgVerse || 0)); if (B.vgVerse !== n0) fightEmit(F, 'vgVerse', { unit: B, n: B.vgVerse }); }
        if (m === MOVES.vgHymn) { B.vgVerse = 0; fightEmit(F, 'vgVerse', { unit: B, n: 0, sung: true }); }
        if (m.vgUlt) B.mem.vgUltDone = true;
        if (m.vgDesp) B.mem.vgDespDone = true;
        for (const L of vgLamps(F)) if (!L.down && L.keeps && --L.vgDim <= 0) {
          const h = L.keeps; h.vgLost = true; h.vgKept = null; vgDormant(L);
          fightEmit(F, 'vgLost', { unit: h, lamp: L });
        }
      }
    }
    // (one raised some other way, or gone to the bench: the lantern lets them go)
    for (const L of vgLamps(F)) if (!L.down && L.keeps && !L.keeps.down) { L.keeps.vgKept = null; vgDormant(L); }
    // (2026-12-10) his yield is held until All Souls is done, and then only if one of them is still standing: with none,
    // the fight is lost (the engine's check after this)
    const hold = B && B.minHp && (!(B.mem && B.mem.vgDespDone) || !F.living('hero').length);
    if (hold) { const mh = B.minHp; B.minHp = 0; try { se0(F, a); } finally { B.minHp = mh; } }
    else se0(F, a);
    // (2026-12-10) brought to 1 health: he acts next, whatever the turn order says
    if (B && !B.down && B.hp <= 1 && !(B.mem && B.mem.vgDespUsed) && F.living('hero').length) { B.next = Math.min(B.next, F.now); B.stun = 0; if (B.fx) { delete B.fx.sleep; delete B.fx.stun; delete B.fx.frozen; } }
    // he yields: whoever is kept comes back to them, and the lanterns go up
    if (B && B.yielded && !B.vgFreedAll) {
      B.vgFreedAll = true;
      for (const L of vgLamps(F)) { const h = L.keeps; L.keeps = null; L.vgDormant = true; L.down = true; L.hp = 0; if (h && h.down && !h.vgLost) { h.vgKept = null; h.down = false; h.hp = Math.max(1, Math.ceil(h.hpMax * VG_KEEP_HP)); h.fx = {}; fightEmit(F, 'vgFreed', { unit: h, lamp: L, yielded: true }); } }
    }
  };
}
// where they stand in a run (placeEnemies is the run's: wrapped once more, after the old fight's)
if (typeof placeEnemies === 'function') {
  const vgBasePlace = placeEnemies;
  placeEnemies = function (kinds) { return kinds[0] === 'stranger' && kinds.includes('keptlamp') ? VG_PLACE_E.map(e => Object.assign({}, e)) : vgBasePlace(kinds); };
}

// ---------------------------------------------------------------- the party's auto-battle (js/auto.js asks vgAuto)
// Estimate a whole enemy turn. Auto divides the danger among the standing heroes.
// Count each row only up to its current size, as vgRowPlan does. Keep magic
// separate because the party scaling raises the Stranger's STR much more than MAG.
function vgAutoBlow(F, boss) {
  const n = F.living('hero').length, forced = vgForced(boss);
  const ids = forced ? [forced] : KITS.stranger.moves.filter(id => id !== 'vgVigil' && id !== 'vgUlt' && id !== 'vgDesp');
  let str = 0, mag = 0;
  for (const id of ids) {
    const row = {};
    for (const b of MOVES[id].blows) {
      if (b.vgEach && (row[b.vgEach] = (row[b.vgEach] || 0) + 1) > n) continue;
      str += b.str || 0;
      mag += b.mag || 0;
    }
  }
  return { str: str / ids.length, mag: mag / ids.length };
}
// Breaking a lantern with someone in it is worth a raise (more the dimmer it is); her songs are worth more the more verses
// he has sung; a raise doesn't count the kept.
function vgAuto(F, u, id, m, t) {
  if (!vgOn(F)) return 0;
  let v = 0;
  const B = vgBoss(F);
  if (!m.ally) for (const e of (m.all || m.hops ? F.living('enemy') : [t])) if (e.kind === 'keptlamp' && e.keeps) {
    const d = autoDamage(F, u, m, e).dmg;
    v += d >= e.hp ? 1150 + (e.vgDim <= 1 ? 500 : 0) : 650 * d / e.hp;
  }
  if (m.song && B && !B.down) { const n = B.vgVerse || 0; v += n >= 2 ? 480 : n === 1 ? 170 : 30; }
  if (m.ally) for (const b of m.blows || []) if (b.raise) for (const h of F.units) if (h.side === 'hero' && h.down && (h.vgKept != null || h.vgLost)) v -= 900 + h.hpMax * b.raise;
  return v;
}

// ---------------------------------------------------------------- his statuses, as icons (main.js unitStatuses asks vgStatuses)
// on him: the Hymn, with how many verses are left before he sings it; on a kept lantern: Kept, with his turns before it goes dark
function vgStatuses(F, u, add) {
  if (!vgOn(F) || u.down) return;
  if (u.kind === 'stranger') add('hymn', Math.max(0, VG_VERSES - (u.vgVerse || 0)));
  if (u.kind === 'keptlamp' && u.keeps) add('kept', u.vgDim);
}
