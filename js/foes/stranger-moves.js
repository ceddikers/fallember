'use strict';
// THE STRANGER, FIGHT 1 (area 1 act 3's boss, at the Lantern Abbey): his moves, his lamps, his kit, his fight rules and
// test fights (data only: tools/check.js loads this file in Node). docs/plan/done/18-finish-area-1.md section 1 and
// docs/plan/12-story.md section 7. Drawn in js/foes/stranger.js.
//
// The kind man with the lantern (js/stranger.js), met again at the head of the Abbey. He wants the wound kept open, he
// has his reasons, and he is calm the whole way. He fights from the middle of the hall and hardly moves:
//  - THE LAMPS (slamp): three lamps hang high over him. While any burns he is warded (he takes half damage: kit ward).
//    They hang out of reach (aloft: a sword does a third), so the archer's arrows and spells bring them down. On their
//    turns they mend him (move mend) or pour a sleeping light on one of the party. Once in his second phase he lights
//    the fallen ones again (Relight).
//  - BELLS ring harms (Silence, Weak, Vulnerable, Confused), and the healer's songs undo them (songUndo, as the Bell
//    Wardens: they are his house).
//  - CUNNING: he asks one of them a question from their own story (only a perfect block keeps them steady); he banks
//    the hero's ember (no fire skills for a while: the status Smother); he calls one of them off the stage by name (a
//    forced swap with the bench).
//  - THE END: at a quarter of his health he stops, thanks them and leaves (kit yields: the fight is won).
// Every blow is guarded. The engine hooks are in js/engine.js, tagged "plan 18, stranger".
//
//   sgArc    Lantern Arc     quick. He glides in a few steps; the staff sweeps low through one of them, and the lantern
//                            on its hook swings on after it and strikes a beat later. 2 hits, uneven (1.3, 1.84).
//   sgWalk   The Long Walk   slow. He walks all the way up to one of them, unhurried, lifts the lantern to see their
//                            face, and brings the staff's foot down on them. 1 heavy hit after a long walk (3.3).
//   sgBell   Hand Bell       from where he stands: a small bell from his sleeve, rung three times; each ring rolls over
//                            one of them (at random). Two quick, a long gap, the last silences. 3 hits.
//   sgAsk    A Question      he asks one of them something from their own story and waits. A long quiet, one press:
//                            only a perfect block keeps them steady (else Weak). 1 hit (3.0).
//   sgBank   Banked Fire     (phase 2) at the hero: he cups his hand round his lantern and closes it, and the hero's
//                            ember dims with it. Smother (no fire skills) unless blocked perfectly. 1 hit (2.4).
//   sgCall   Call by Name    (phase 2) he calls one of them off the stage. Taken (or merely good): a forced swap with
//                            the bench; with nobody on the bench, they stand stunned. 1 hit (2.1).
//   sgSong   The Wrong Song  (phase 2) the healer's own song sung back to them, the lantern swinging like a
//                            metronome: three notes on the beat, and the last one late. 4 hits; Confused.
//   sgRelight Relight        (phase 2, once) the fallen lamps are lit again. No blow.
//   sgGreat  The Great Bell  (set piece: opens phase 2, then every fifth turn) he strikes the floor with his staff and
//                            the Abbey's great bell swings in on its chain, across the whole party, back, and across
//                            again: three passes, each hitting every one of them in turn (spread 'sweep'). The last
//                            leaves them Vulnerable.
//   sgFall   Lantern Fall    (set piece: opens phase 3) he lets every lamp fall: one comes down on each of them in turn
//                            and bursts in pale fire (Burn). The lamps are spent: he is no longer warded.
//   sgBeam   Gathered Light  (phase 3, every fourth turn) the lantern lifted at arm's length, its light gathered to a
//                            point and loosed at one of them. 1 huge, very slow hit (3.7).
//   (the lamps) slMend Mend: light poured down a thread to him (he heals); slLull Lull: a soft light on one of them, Sleep.

// ---------------------------------------------------------------- Smother (plan 18, stranger)
// A status of the party's: their ember banked. No fire moves (a move with el 'fire') until it wears off (it counts
// their actions, FX_OWN). Defined here so the engine's FX table carries it wherever this file loads.
if (typeof FX !== 'undefined' && !FX.smother) { FX.smother = { bad: true, n: 2, noCure: true }; FX_OWN.push('smother'); }

// the glide in and back: he hardly walks; the robe carries him a few steps
const KS_GLIDE = [[0.4, 'glide1', 0.4, 'in'], [0.8, 'glide2', 0.4, 'out']];
const KS_BACK = (t0, home = 0.5) => [[t0, 'glideB', 0.5, 'in'], [t0 + home + 0.1, 'home', home, 'out']];
// one swing of the great bell over the party: three slots, a fifth of a second apart (spread 'sweep' gives each slot
// to one of the party, nearest first, then back the other way)
const KS_PASS = (at, pass, o = {}) => [0, 1, 2].map(slot => Object.assign({ at: at + slot * 0.2, input: 'guard', wt: 6, str: 0.5, mag: 0.18, body: true, pass, slot,
  keys: [[0, slot ? 'gbWatch' : 'gbWatch2', slot ? 0.04 : 0.2]] }, slot === 0 ? { wind: -0.9, sfx: 'sgRush' } : {}, o));

Object.assign(MOVES, {
  sgArc: {
    name: 'Lantern Arc', who: 'stranger', reach: 62, delay: 0.9,
    lead: KS_GLIDE,
    blows: [
      { at: 1.3, input: 'guard', wt: 6, str: 0.6, wind: -0.34, sfx: 'sgSwish', body: true,
        keys: [[-0.32, 'arcUp', 0.16, 'out'], [0, 'arcCut', 0.07, 'in'], [0.16, 'arcF', 0.16, 'out']] },
      // the lantern carried on by the swing: it flies on round past the staff on its cord and strikes
      { at: 1.84, input: 'guard', wt: 5, str: 0.35, mag: 0.3, wind: -0.3, sfx: 'sgLampSwing', body: true,
        keys: [[-0.2, 'arcHold', 0.18], [0, 'arcLamp', 0.14, 'in'], [0.22, 'arcLampF', 0.22, 'out']] },
    ],
    tail: [[0.54, 'arcBack', 0.3]].concat(KS_BACK(1.14)), end: 1.78,          // (v0.57.2: back once the lantern's swing is done; it began under it)
  },
  sgWalk: {
    name: 'The Long Walk', who: 'stranger', reach: 30, delay: 1.3,
    lead: [[0.7, 'walk1', 0.7, 'in'], [1.6, 'walk2', 0.9, 'lin'], [2.3, 'walk3', 0.7, 'out']],
    blows: [
      { at: 3.3, input: 'guard', wt: 13, str: 1.3, wind: -0.62, sfx: 'sgHush', body: true,
        keys: [[-0.66, 'lwLift', 0.34], [-0.36, 'lwHigh', 0.3, 'out'], [0, 'lwTap', 0.08, 'in'], [0.28, 'lwTapF', 0.28, 'out']] },
    ],
    tail: [[0.6, 'lwStand', 0.32]].concat(KS_BACK(1.5, 0.6)), end: 2.25,
  },
  sgBell: {
    name: 'Hand Bell', who: 'stranger', ranged: true, spread: true, spreadAll: true, delay: 1.0,
    lead: [[0.4, 'hbDraw', 0.4], [0.8, 'hbLift', 0.4, 'out']],
    blows: [
      { at: 1.3, input: 'guard', wt: 3, str: 0, mag: 0.36, wind: -0.3, sfx: 'sgHand', body: true, wave: 1,
        keys: [[-0.12, 'hbBack', 0.12], [0, 'hbRing', 0.06, 'in'], [0.18, 'hbRingF', 0.18, 'out']] },
      { at: 1.9, input: 'guard', wt: 3, str: 0, mag: 0.36, wind: -0.3, sfx: 'sgHand', body: true, wave: 2,
        keys: [[-0.12, 'hbBack2', 0.12], [0, 'hbRing2', 0.06, 'in'], [0.18, 'hbRingF', 0.18, 'out']] },
      { at: 2.9, input: 'guard', wt: 5, str: 0, mag: 0.5, wind: -0.56, sfx: 'sgHandBig', body: true, wave: 3, inflict: { id: 'silence', n: 2 },
        keys: [[-0.56, 'hbHigh', 0.28, 'out'], [0, 'hbRing3', 0.08, 'in'], [0.3, 'hbRingF', 0.3, 'out']] },
    ],
    tail: [[0.5, 'hbAway', 0.4], [1.0, 'home', 0.5, 'out']], end: 1.02,
  },
  sgAsk: {
    name: 'A Question', who: 'stranger', ranged: true, delay: 1.0, ask: true,
    lead: [[0.6, 'askLook', 0.6], [1.6, 'askLean', 0.9, 'out']],
    blows: [
      { at: 3.0, input: 'guard', wt: 4, str: 0, mag: 0.42, wind: -0.9, sfx: 'sgAsk', body: true, shock: true, inflict: { id: 'weak', n: 3 },
        keys: [[-0.9, 'askOpen', 0.5, 'out'], [0, 'askHand', 0.1, 'in'], [0.4, 'askHandF', 0.4, 'out']] },
    ],
    tail: [[0.7, 'home', 0.6]], end: 0.72,
  },
  sgBank: {
    name: 'Banked Fire', who: 'stranger', ranged: true, delay: 1.1, aimKind: 'hero',
    lead: [[0.5, 'bkLift', 0.5], [1.2, 'bkCup', 0.6, 'out']],
    blows: [
      { at: 2.4, input: 'guard', wt: 6, str: 0, mag: 0.5, wind: -0.62, sfx: 'sgBank', body: true, shock: true, inflict: { id: 'smother', n: 2 },
        keys: [[-0.62, 'bkCup2', 0.3, 'out'], [0, 'bkShut', 0.08, 'in'], [0.3, 'bkShutF', 0.3, 'out']] },
    ],
    tail: [[0.7, 'bkOpen', 0.5], [1.2, 'home', 0.5, 'out']], end: 1.22,
  },
  sgCall: {
    name: 'Call by Name', who: 'stranger', ranged: true, delay: 1.0,
    lead: [[0.5, 'clTurn', 0.5], [1.0, 'clRaise', 0.5, 'out']],
    blows: [
      { at: 2.1, input: 'guard', wt: 5, str: 0, mag: 0.3, wind: -0.52, sfx: 'sgCall', body: true, shock: true, callOut: true,
        keys: [[-0.52, 'clOpen', 0.26, 'out'], [0, 'clBeckon', 0.1, 'in'], [0.3, 'clBeckonF', 0.3, 'out']] },
    ],
    tail: [[0.7, 'home', 0.6]], end: 0.72,
  },
  sgSong: {
    name: 'The Wrong Song', who: 'stranger', ranged: true, spread: true, spreadAll: true, delay: 1.2,
    lead: [[0.5, 'snBreath', 0.5], [1.06, 'snSing', 0.5, 'out']],
    blows: [
      { at: 1.5, input: 'guard', wt: 3, str: 0, mag: 0.3, wind: -0.3, sfx: 'sgNote', body: true, note: 1,
        keys: [[0, 'snL', 0.44]] },
      { at: 1.95, input: 'guard', wt: 3, str: 0, mag: 0.3, wind: -0.3, sfx: 'sgNote', body: true, note: 2,
        keys: [[0, 'snR', 0.28]] },
      { at: 2.4, input: 'guard', wt: 3, str: 0, mag: 0.3, wind: -0.3, sfx: 'sgNote', body: true, note: 3,
        keys: [[0, 'snL', 0.28]] },
      // where the fourth note should come (2.85) he holds it, and it comes late, a little flat
      { at: 3.1, input: 'guard', wt: 6, str: 0, mag: 0.5, wind: -0.42, sfx: 'sgNoteWrong', body: true, note: 4, inflict: { id: 'confused', n: 2 },
        keys: [[-0.26, 'snHold', 0.2], [0, 'snR2', 0.12, 'in'], [0.3, 'snEnd', 0.3, 'out']] },
    ],
    tail: [[0.8, 'home', 0.6]], end: 0.82,
  },
  sgRelight: {
    name: 'Relight', who: 'stranger', ranged: true, delay: 0.8, relight: 'slamp',
    lead: [[0.5, 'rlRaise', 0.5], [1.5, 'rlHigh', 1.0], [2.1, 'rlLower', 0.6], [2.5, 'home', 0.4, 'out']],
    blows: [], tail: [], end: 2.55,
  },
  sgGreat: {
    name: 'The Great Bell', who: 'stranger', ranged: true, spread: 'sweep', delay: 1.6, banner: true,
    lead: [[0.5, 'gbRaise', 0.5], [1.05, 'gbHigh', 0.55, 'out'], [1.36, 'gbStrike', 0.1, 'in'], [1.72, 'gbStrikeF', 0.36, 'out'], [2.3, 'gbWatch', 0.58]],
    blows: [...KS_PASS(3.1, 0), ...KS_PASS(4.6, 1), ...KS_PASS(6.1, 2, { str: 0.62, inflict: { id: 'vuln', n: 3 } })],
    tail: [[0.7, 'gbLower', 0.5], [1.3, 'home', 0.6, 'out']], end: 1.32,
  },
  sgFall: {
    name: 'Lantern Fall', who: 'stranger', ranged: true, spread: 'row', delay: 1.5, banner: true, spend: 'slamp',
    lead: [[0.5, 'lfRaise', 0.5], [1.3, 'lfHigh', 0.8, 'out']],
    blows: [
      { at: 2.5, input: 'guard', wt: 7, str: 0.25, mag: 0.6, wind: -0.8, sfx: 'sgDrop', body: true, drop: 0, inflict: { id: 'burn', n: 2 }, keys: [[-0.3, 'lfLet', 0.2], [0, 'lfLetF', 0.16]] },
      { at: 3.02, input: 'guard', wt: 7, str: 0.25, mag: 0.6, wind: -0.6, sfx: 'sgDrop', body: true, drop: 1, inflict: { id: 'burn', n: 2 }, keys: [[0, 'lfHigh2', 0.3]] },
      { at: 3.4, input: 'guard', wt: 9, str: 0.3, mag: 0.75, wind: -0.5, sfx: 'sgDrop', body: true, drop: 2, inflict: { id: 'burn', n: 2 }, keys: [[0, 'lfLet2', 0.2]] },
    ],
    tail: [[0.7, 'lfLower', 0.5], [1.3, 'home', 0.6, 'out']], end: 1.32,
  },
  sgBeam: {
    name: 'Gathered Light', who: 'stranger', ranged: true, delay: 1.8, banner: true,
    lead: [[0.6, 'llLift', 0.6], [1.6, 'llHigh', 1.0, 'out'], [2.2, 'llAim', 0.6]],
    blows: [
      { at: 3.7, input: 'guard', wt: 16, str: 0, mag: 1.45, wind: -1.1, sfx: 'sgGather', body: true,
        keys: [[-1.0, 'llAim2', 0.5, 'out'], [0, 'llLoose', 0.06, 'in'], [0.4, 'llLooseF', 0.4, 'out']] },
    ],
    tail: [[0.8, 'llLower', 0.6], [1.4, 'home', 0.6, 'out']], end: 1.42,
  },
  // ---- the lamps (ranged: they never leave their place up there)
  slMend: {
    name: 'Heal', who: 'slamp', ranged: true, delay: 1.0, mend: 0.035,
    lead: [[0.4, 'mBright', 0.4], [1.4, 'mPour', 1.0], [1.9, 'idle', 0.5]],
    blows: [], tail: [], end: 1.95,
  },
  slLull: {
    name: 'Lull', who: 'slamp', ranged: true, delay: 1.0,
    lead: [[0.4, 'lBright', 0.4]],
    blows: [
      { at: 1.6, input: 'guard', wt: 2, str: 0, mag: 0.26, wind: -0.8, sfx: 'slLull', body: true, inflict: { id: 'sleep', n: 2 },
        keys: [[-0.8, 'lTilt', 0.4], [0, 'lShine', 0.1, 'in'], [0.4, 'lShineF', 0.4]] },
    ],
    tail: [[0.6, 'idle', 0.5]], end: 0.62,
  },
});

// ---------------------------------------------------------------- the fight
// His phases (by his health; at 25% he yields, so the fight is three quarters of him):
//  - first (over 72%): he opens with A Question; then Lantern Arc, The Long Walk, Hand Bell, a question now and then.
//  - second (72% and under): The Great Bell as it begins and every fifth turn after; Relight once two lamps are down;
//    the cunning moves join (Banked Fire at the hero, Call by Name when the bench has someone, The Wrong Song).
//  - third (42% and under): Lantern Fall as it begins (the lamps are spent); Gathered Light every fourth turn after.
const KS_LAMP = 'slamp';
function ksAi(F, u) {
  const m = u.mem, k = u.hp / u.hpMax, done = id => { m.prev = id; m.at = m.at || {}; m.at[id] = m.n; return id; };
  m.n = (m.n || 0) + 1;
  const since = id => m.n - ((m.at && m.at[id]) || -99);
  if (m.n === 1) return done('sgAsk');
  if (k <= 0.42 && !m.p3) { m.p3 = true; m.beam = 1; return done('sgFall'); }
  if (k <= 0.72 && !m.p2) { m.p2 = true; m.great = 5; m.cun = true; return done('sgGreat'); }
  const lamps = F.units.filter(q => q.kind === KS_LAMP), down = lamps.filter(q => q.down && !q.spent).length;
  if (m.p2 && !m.p3 && !m.relit && down >= 2) { m.relit = true; return done('sgRelight'); }
  if (m.p3 && --m.beam <= 0) { m.beam = 3; return done('sgBeam'); }
  if (m.p2 && --m.great <= 0) { m.great = 5; return done('sgGreat'); }
  const pool = m.p2 ? ['sgArc', 'sgWalk', 'sgBell'] : ['sgArc', 'sgWalk', 'sgBell', 'sgArc'];
  if (since('sgAsk') >= 4) pool.push('sgAsk');
  const cunning = [];
  if (m.p2) {
    const hero = F.living('hero').find(q => q.kind === 'hero');
    if (hero && !fxHas(hero, 'smother') && since('sgBank') >= 3) cunning.push('sgBank', 'sgBank');
    if ((F.bench || []).some(q => !q.down) && F.living('hero').some(q => q.kind !== 'hero') && since('sgCall') >= 4) cunning.push('sgCall', 'sgCall');
    if (since('sgSong') >= 3) cunning.push('sgSong', 'sgSong');
  }
  // (the turn after the Great Bell opens his second phase is always one of the cunning moves: show them)
  if (m.cun && cunning.length) { m.cun = false; return done(aiMix(F, u, cunning)); }
  return done(aiMix(F, u, pool.concat(cunning).filter(id => id !== m.prev)));
}
// The lamps: they mend him once he is hurt (more often the more he is), otherwise a sleeping light on one who is awake.
function klAi(F, u) {
  const m = u.mem, boss = F.living('enemy').find(q => q.kind === 'stranger'), r = F.aimRng ? F.aimRng() : 0.5;
  const awake = F.living('hero').some(h => !fxHelpless(h));
  const hurt = boss ? 1 - boss.hp / boss.hpMax : 0;
  const id = boss && hurt > 0.06 && (m.prev !== 'slMend' || r < 0.35) && (!awake || r < 0.4 + hurt) ? 'slMend' : awake ? 'slLull' : 'slMend';
  m.prev = id;
  return id;
}

KITS.stranger = { name: 'The Stranger', art: 'stranger', boss: true, hp: 15400, stats: { str: 66, mag: 74, def: 24, res: 30, spd: 21 }, stagger: 64,
  weak: ['storm'], resist: ['fire'], songUndo: true, yields: 0.25, ward: { by: KS_LAMP, k: 0.5 },
  moves: ['sgArc', 'sgWalk', 'sgBell', 'sgAsk', 'sgBank', 'sgCall', 'sgSong', 'sgRelight', 'sgGreat', 'sgFall', 'sgBeam'], ai: ksAi };
KITS.slamp = { name: 'High Lamp', art: 'slamp', hp: 900, stats: { str: 18, mag: 40, def: 8, res: 18, spd: 15 }, stagger: 18,
  weak: ['wind'], resist: ['fire'], songUndo: true, aloft: 0.34, mends: 'stranger', immune: ['burn']          /* (v0.87.4) his own fire: can't be Burned (Sleep and Confused: every boss) */,
  moves: ['slMend', 'slLull'], ai: klAi };

// where they stand: he in the middle of the hall, the three lamps hung in a line over the floor between (their bodies
// are drawn high above these points)
const KS_PLACE = [{ kind: 'slamp', x: 392, y: FIGHT_Y + 12 }, { kind: 'stranger', x: 478, y: FIGHT_Y }, { kind: 'slamp', x: 452, y: FIGHT_Y - 18 }, { kind: 'slamp', x: 540, y: FIGHT_Y + 6 }];
FIGHTS.stranger = { name: 'The Stranger', field: 'abbey', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: KS_PLACE.map(e => Object.assign({}, e)) };
// (him alone, for filming his own moves)
FIGHTS.strangerSolo = { name: 'The Stranger', field: 'abbey', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'stranger', x: 478, y: FIGHT_Y }] };
// act 3's party: the hero with the archer and the healer on the stage, the mage and the duelist on the bench
FIGHTS.strangerAct = withParty(FIGHTS.stranger, [{ kind: 'archer' }, { kind: 'healer' }], [{ kind: 'mage' }, { kind: 'duelist' }]);
