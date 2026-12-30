'use strict';
// Arts (v0.26.0): more skills and ultimates than a fighter can carry, and the choice of which to take. The
// user, 2026-12-05: "start developing ... different skills and ultimates". Each fighter carries as many skills
// as their kit began with, and one ultimate; the rest wait in town. Chosen at the Gate (Town, 'arts'), kept in
// Bank.arts. A start: the hero has one more skill and a second ultimate, the duelist one more skill.
//
// The new moves use the poses and effects their fighters already have; what differs is the rhythm and the trade.

Object.assign(MOVES, {
  // Searing Brand (hero, press): two cuts, close together. The second, in time, brands the enemy: Weak, so it
  // hits softer for two turns. (v0.57.2: was a push, the same job as Rising Ember's slam; now a different one.)
  searBrand: {
    name: 'Searing Brand', who: 'hero', reach: 58, cost: 2, delay: 1, power: 1.15, kind: 'press',
    hint: 'Two heavy cuts brand one enemy. A miss ends the chain.',
    note: 'Time both hits to Weaken it for 2 turns, or 1 on a boss. It deals 30% less damage.',
    lead: [[0.1, 'ready', 0.08], [0.3, 'dash', 0.17, 'out']],
    blows: [
      { at: 0.56, input: 'press', wt: 5, str: 1.22, mag: 0.41, wind: -0.24, sfx: 'windA',
        keys: [[-0.16, 'brandG', 0.08], [0, 'brandCut', 0.13, 'in'], [0.11, 'brandF', 0.105, 'out']],
        slash: { a0: 128, a1: -52, r: 44, w: 8 } },
      { at: 0.92, input: 'press', wt: 7, str: 1.49, mag: 0.54, inflict: { id: 'weak', n: 2 }, wind: -0.2, sfx: 'windB',
        keys: [[-0.13, 'brandLow', 0.07], [0, 'brandRise', 0.12, 'in'], [0.11, 'brandHigh', 0.105, 'out']],
        slash: { a0: -160, a1: 92, r: 46, w: 10 } },
    ],
    tail: [[0.26, 'settle', 0.12], [0.5, 'home', 0.22]], end: 0.52,
  },
  // Twin Embers (hero, his second ultimate): the same charge, then two heavy cuts and the fall. Three keys
  // where Last Ember has five: each one carries more, so a missed key costs more and a clean set is simpler.
  twinEmbers: {
    name: 'Twin Embers', who: 'hero', reach: 56, cost: 6, delay: 0.8, power: 1.6, kind: 'ult', ult: true, noCut: true, keyed: true, el: 'fire',
    hint: 'Three cuts for massive damage. Hit both charge keys Clean for full power, then press each key as the ember lands.',
    note: 'Faster recovery than Last Ember. Every press Clean adds one more hit.',
    dashAt: 2.5,          // (v0.56.0: 0.5 s later, after the slower charge keys)
    qte: { groups: [[0, 1], [2, 3, 4]] },
    lead: [[0.14, 'ulCall', 0.12]],
    blows: [
      { at: 0.95, input: 'press', beat: true, wt: 0, wind: -0.06, sfx: 'flare', ult: 'charge',
        keys: [[-0.05, 'ulCall', 0.04], [0, 'ulCall', 0.02, 'in']] },
      { at: 1.30, input: 'press', beat: true, wt: 0, wind: -0.06, sfx: 'flare', ult: 'charge',
        keys: [[0, 'ulCall', 0.02, 'in'], [0.25, 'ulCall2', 0.2]] },
      { at: 2.92, input: 'press', wt: 8, str: 1.5, mag: 0.7, wind: -0.16, sfx: 'windA', ult: 'cut',
        keys: [[-0.48, 'ready', 0.1], [-0.26, 'dash', 0.16, 'out'], [-0.16, 'flG', 0.07], [0, 'fl1', 0.045, 'in'], [0.09, 'fl1h', 0.05, 'out']],
        slash: { a0: 150, a1: -40, r: 44, w: 11 } },
      { at: 3.42, input: 'press', wt: 8, str: 1.5, mag: 0.7, wind: -0.2, sfx: 'windB', ult: 'cut',
        keys: [[-0.18, 'flG', 0.07], [0, 'fl2', 0.045, 'in'], [0.09, 'fl2h', 0.05, 'out']],
        slash: { a0: -150, a1: 70, r: 44, w: 11 } },
      // (v0.56.3: wind -1.05, as Last Ember's fall: the 1.1 s 'charge' swell now peaks on the slam, not half a second after)
      { at: 4.1, input: 'press', wt: 16, str: 2.8, mag: 1.4, wind: -1.05, sfx: 'charge', ult: 'fall', burst: true,
        keys: [[-0.4, 'ulLow', 0.06], [-0.26, 'ulHang', 0.12], [-0.05, 'ulCoil', 0.2], [0, 'ulSlam', 0.05, 'in'], [0.18, 'ulSlamF', 0.1, 'out']] },
    ],
    tail: [[0.55, 'settle', 0.18], [0.86, 'home', 0.24]], end: 0.9,
  },
  // Estoc (duelist, press): one stiff thrust for the gaps in armour. It ignores most of an enemy's Plate and
  // leaves a Mark. Weaker than Coup on a marked enemy; the answer to a plated one.
  estoc: {
    markBuild: true,
    name: 'Estoc', who: 'duelist', reach: 46, cost: 2, delay: 1, power: 1.35, kind: 'press',
    hint: "One heavy thrust ignores 60% of the target's Plate.",
    note: 'A clean hit adds 1 Mark, or 2 if the enemy is bleeding.',
    lead: [[0.08, 'ready', 0.07], [0.26, 'dash', 0.16, 'out']],
    blows: [
      { at: 0.78, input: 'press', wt: 8, str: 2.8, mark: 1, bleedMark: true, plateCut: 0.6, wind: -0.3, sfx: 'windC', thrust: true, lunge: true,
        keys: [[-0.3, 'coupG', 0.12], [0, 'coup', 0.045, 'in'], [0.14, 'coupF', 0.1, 'out']] },
    ],
    tail: [[0.26, 'settle', 0.1], [0.48, 'home', 0.2]], end: 0.5,
  },
});

// What each fighter knows: skills (in menu order), ultimates, and how many skills they carry. Anyone not
// named here carries their kit as it is.
const ARTS = {
  hero: { skills: ['quickSlash', 'risingEmber', 'heartfire', 'cinderWheel', 'searBrand'], ults: ['lastEmber', 'twinEmbers'], max: 4 },
  // (v0.28.0) single-target for now (the user: "he should be a single target focused character with maybe aoe options
  // coming in later"), so Crescent Veil is out. v: a loadout saved before this version is set aside.
  duelist: { skills: ['remise', 'tierce', 'coup', 'rend', 'expose', 'feint', 'estoc', 'waltz'], ults: ['lastCurtain'], max: 5, v: 2 },
  // (v0.41.0) the others, so their moves can be earned too (js/levels.js LEARN): they carry all they know
  mage: { skills: ['frostLance', 'mend', 'stoneWard', 'tailwind', 'stormLattice'], ults: ['spiralWeave'], max: 5 },
  // (v0.44.0) Study joins her kit from the start, so she carries five
  archer: { skills: ['study', 'pinShot', 'galeShot', 'heartseeker', 'arrowRain'], ults: ['fallingStar'], max: 5 },
  healer: { skills: ['mendLight', 'vigil', 'blessing', 'benediction', 'dazzle'], ults: ['daybreak'], max: 5 },
};
const ARTS_BASE = {}, ARTS_ROLES = {};
for (const k in ARTS) { ARTS_BASE[k] = { skills: KITS[k].skills.slice(), ult: KITS[k].ult }; ARTS_ROLES[k] = {}; for (const r of ['heals', 'wards', 'raises', 'blesses', 'reaps']) if (KITS[k][r]) ARTS_ROLES[k][r] = KITS[k][r]; }
// (v0.41.0) what a fighter has learned so far (levels and the story)
const artsKnown = (kind, id) => typeof Levels === 'undefined' || Levels.knows(kind, id);

// (v0.86.0, plan 34) is there a choice to make: more skills learned than they can carry, or a second ultimate. The
// Gate shows its Arts row only then.
function artsChoice(kind) {
  const A = ARTS[kind]; if (!A) return false;
  const carried = artsOf(kind).skills;
  return A.skills.some(id => !carried.includes(id) && artsKnown(kind, id)) || A.ults.some(id => id !== ARTS_BASE[kind].ult && artsKnown(kind, id));
}
// (2026-12-13) The user, on changing skills at a campfire: yes. The fire shows its Skills tile once someone on the run
// has that choice (it opens CampSkills, js/ui2-gear.js), and runArtsNew marks one nobody has looked at yet.
const runKinds = s => ['hero'].concat((s.party || []).map(p => p.kind));
const runArtsChoice = s => typeof CampSkills !== 'undefined' && runKinds(s).some(artsChoice);
const runArtsNew = s => typeof Fresh !== 'undefined' && runKinds(s).some(k => artsChoice(k) && Fresh.any('art.' + k + '.'));
// what a fighter carries now: { skills, ult }. Only what they have learned; a skill learned since the loadout was
// chosen fills an empty place by itself.
function artsOf(kind) {
  const A = ARTS[kind], B = ARTS_BASE[kind], L0 = (typeof Bank !== 'undefined' && Bank.arts && Bank.arts[kind]) || null, L = L0 && (L0.v || 1) === (A ? A.v || 1 : 1) ? L0 : null;
  if (!A) return { skills: KITS[kind].skills || [], ult: KITS[kind].ult };
  const know = id => artsKnown(kind, id);
  const auto = id => know(id) && !(typeof Levels !== 'undefined' && Levels.waiting(kind, id));
  let sk = L && Array.isArray(L.skills) ? A.skills.filter(id => L.skills.includes(id) && know(id)).slice(0, A.max) : [];
  if (!sk.length) sk = B.skills.filter(auto);
  const left = L && Array.isArray(L.left) ? L.left : [];
  for (const id of A.skills) if (sk.length < A.max && auto(id) && !sk.includes(id) && !left.includes(id)) sk.push(id);
  sk = A.skills.filter(id => sk.includes(id));
  const ult = L && A.ults.includes(L.ult) && know(L.ult) ? L.ult : know(B.ult) ? B.ult : A.ults.find(know);
  return { skills: sk, ult };
}
// the kits carry what was chosen (the fight and its menus read KITS); a helper role (the mend the AI reaches for) only
// while that move is carried
function applyArts() {
  for (const k in ARTS) {
    const L = artsOf(k); KITS[k].skills = L.skills; KITS[k].ult = L.ult;
    if (k === 'archer' && typeof Bank !== 'undefined') KITS.archer.lore = ((Bank.lore || {}).archer || []).filter(id => MOVES[id]).slice(0, LORE_MAX);          // (v0.44.0) her lore
    for (const r in ARTS_ROLES[k]) KITS[k][r] = L.skills.includes(ARTS_ROLES[k][r]) ? ARTS_ROLES[k][r] : null;
  }
}
// Taking a move early skips its introduction, without opting out of later ones.
function artsLeft(kind, skills) {
  const I = typeof Levels !== 'undefined' && Levels.intro(kind);
  if (I) I.pending = I.pending.filter(id => !skills.includes(id));
  return ARTS[kind].skills.filter(id => artsKnown(kind, id) && !skills.includes(id) && !(I && I.pending.includes(id)));
}
// one skill out, another in its place
function artsSwap(kind, out, id) { if (!artsToggle(kind, out)) return false; return artsOf(kind).skills.includes(id) || artsToggle(kind, id); }
// take a skill along or leave it (false: no room, it would leave none, or it isn't learned yet); an ultimate replaces the other
function artsToggle(kind, id) {
  const A = ARTS[kind], L = artsOf(kind);
  if (!artsKnown(kind, id)) return false;
  if (A.ults.includes(id)) L.ult = id;
  else if (L.skills.includes(id)) { if (L.skills.length <= 1) return false; L.skills = L.skills.filter(x => x !== id); }
  else { if (L.skills.length >= A.max) return false; L.skills.push(id); }
  // (left: what was put down on purpose, so a learned skill doesn't refill that place by itself)
  Bank.arts = Bank.arts || {}; Bank.arts[kind] = { skills: A.skills.filter(x => L.skills.includes(x)), left: artsLeft(kind, L.skills), ult: L.ult, v: A.v || 1 };
  applyArts(); Bank.save();
  return true;
}
// (polish, 2026-12-23) what a move costs, in the words of the action menu. Celestia's heals said "0 FOCUS" everywhere but in a fight: they cost Resonance
const moveCostTag = M => {
  if (M.ult) return 'ULTIMATE';
  // Outside combat, count permanent discounts. Conditional ones still appear on the card.
  const has = id => typeof Ups !== 'undefined' && Ups.has(M.who, id);
  if (M.resCost) return (M.resCost - (has('saveYourBreath') ? 1 : 0)) + ' RESONANCE';
  const cost = M === MOVES.study && has('goodEye') ? 0 : (M.cost || 0) - (M.lore && has('oldTricks') ? 1 : 0);
  return cost > 0 ? cost + ' FOCUS' : 'FREE';
};
