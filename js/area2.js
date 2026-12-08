'use strict';
// AREA 2, THE ASHFALL STEPPE (v0.66.0): docs/plan/24-area-2.md, step 1.
//
// Once area 1 is cleared the Gate offers both areas. Area 2 is three acts on the steppe. Inside the game they are
// acts 4, 5 and 6 (ACTS[4..6]), so every area 1 story check (s.act === 2 and so on) stays in area 1; the screens
// show them as "Area 2, Act 1" and so on (areaOf, actNo in js/acts.js).
//
//  - Act 1, the Ash Flats: Ash Jackals and Cinder Beetles. Boss: the rival's second duel (the hero alone).
//  - Act 2, the Storm Ridge: Storm Kites and Thunder Rams. Boss: the hunter's nest (stand-in: her and two kites).
//  - Act 3, the Ember Hills: Ember Whelps. Boss: the dragon (stand-in: three whelps until it is drawn).
// The first campfire with all five plays the campfire scene (js/campscene.js), and bonds begin (step 2 builds the
// bond talks; for now fights won together are counted, per pair).

(function () {
  if (typeof ACTS === 'undefined') return;
  const has = k => !!(KITS[k] && ART[KITS[k].art]);
  const ok = L => L.filter(e => e.kinds.every(has));

  ACTS[4] = {
    name: 'The Ash Flats', field: 'steppe', elite: 'steppe', bossField: 'steppe', area: 2,
    enc: {
      early: ok([
        { name: 'Two Ash Jackals', kinds: ['jackal', 'jackal'] },
        { name: 'A Cinder Beetle', kinds: ['beetle'] },
        { name: 'Jackal and Beetle', kinds: ['jackal', 'beetle'] },
        { name: 'Jackal pack', kinds: ['jackal', 'jackal', 'jackal'] },
      ]),
      late: ok([
        { name: 'Two Cinder Beetles', kinds: ['beetle', 'beetle'] },
        { name: 'Beetle and two Jackals', kinds: ['beetle', 'jackal', 'jackal'] },
        { name: 'Jackal pack', kinds: ['jackal', 'jackal', 'jackal'] },
      ]),
      elite: [{ name: 'Elite: two Cinder Beetles', kinds: ['beetle', 'beetle'], scale: { hp: 1.4, str: 1.15 } }],
      // (plan 24: "an even duel". The hero alone, like the first one; as an act's boss, losing ends the run.
      // His own new moves are step 4. Until then he is the first duel's rival, made tougher.)
      boss: [{ name: 'The Rival, round two (stand-in)', kinds: ['rival'], solo: true, scale: { hp: 1.5, str: 1.25 } }],
    },
  };
  ACTS[5] = {
    name: 'The Storm Ridge', field: 'steppe', elite: 'steppe', bossField: 'steppe', area: 2, foeScale: { hp: 1.3, str: 1.3 },          // (v0.77.1) its common fights: the party is 2 levels higher here
    enc: {
      early: ok([
        { name: 'Two Storm Kites', kinds: ['kite', 'kite'] },
        { name: 'A Thunder Ram', kinds: ['ram'] },
        { name: 'Kite and Ram', kinds: ['kite', 'ram'] },
        { name: 'Ram and Jackal', kinds: ['ram', 'jackal'] },
      ]),
      late: ok([
        { name: 'Three Storm Kites', kinds: ['kite', 'kite', 'kite'] },
        { name: 'Two Thunder Rams', kinds: ['ram', 'ram'] },
        { name: 'Ram, Kite and Jackal', kinds: ['ram', 'kite', 'jackal'] },
      ]),
      elite: [{ name: 'Elite: two Thunder Rams', kinds: ['ram', 'ram'], scale: { hp: 2.6, str: 1.85 } }],          // (v0.77.1: tools/area2bal.js, 11/20 at 40%)
      boss: [{ name: 'The Hunter\'s Nest (stand-in)', kinds: ['kite', 'hunter', 'kite'], scale: { hp: 2.4, str: 1.7 }, standIn: true }],
    },
  };
  ACTS[6] = {
    name: 'The Ember Hills', field: 'steppe', elite: 'steppe', bossField: 'steppe', area: 2, foeScale: { hp: 1.55, str: 1.5 },          // (v0.77.1) its common fights: the party is 4 levels higher here
    enc: {
      early: ok([
        { name: 'An Ember Whelp', kinds: ['whelp'] },
        { name: 'Whelp and Kite', kinds: ['whelp', 'kite'] },
        { name: 'Whelp and Jackal', kinds: ['whelp', 'jackal'] },
      ]),
      late: ok([
        { name: 'Two Ember Whelps', kinds: ['whelp', 'whelp'] },
        { name: 'Whelp, Ram and Kite', kinds: ['whelp', 'ram', 'kite'] },
        { name: 'Whelp and two Jackals', kinds: ['whelp', 'jackal', 'jackal'] },
      ]),
      elite: [{ name: 'Elite: three Ember Whelps', kinds: ['whelp', 'whelp', 'whelp'], scale: { hp: 1.35, str: 1.25 } }],          // (v0.77.1: 10/20 at 40%)
      boss: [{ name: 'The Dragon (stand-in)', kinds: ['whelp', 'whelp', 'whelp'], scale: { hp: 2.2, str: 1.4 }, standIn: true }],
    },
  };
  // (a kind that failed to load leaves a pool empty: fall back to the act before)
  for (const n of [5, 6]) for (const t of ['early', 'late', 'elite']) if (!ACTS[n].enc[t].length) ACTS[n].enc[t] = ACTS[n - 1].enc[t];
})();

// ---------------------------------------------------------------- the first campfire, and bonds
// (each scene keeps its own "seen" flag: js/camptalk.js end)
if (typeof CampScene !== 'undefined') {
  CampScene.flag = 'campFirst';
  CampScene.setup = function () { this.S = null; this.seats = {}; this.P = {}; this.bowl = null; this.plan(); };
  CampScene.done = function () { if (this === CampScene) bondsBegin(); };
  if (typeof CampTalk !== 'undefined') CampScene.NAMES = CampTalk.NAMES;
}
if (typeof CampNight !== 'undefined') CampNight.flag = 'campNight';

// Bonds: each pair of the party (docs/plan/13-growth.md section 3). Nothing about them shows before this night.
const BOND_PAIRS = (() => { const K = ['hero', 'mage', 'duelist', 'archer', 'healer'], out = []; for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) out.push(K[i] + '+' + K[j]); return out; })();
const bondKey = (a, b) => BOND_PAIRS.includes(a + '+' + b) ? a + '+' + b : b + '+' + a;
function bondsBegin() {
  if (!Bank.story.bonds) Bank.story.bonds = { begun: 1 };
  Bank.save();
}
// (v0.70.4) bond points from fights and events, and the ranks: js/bonds.js (bondGain)
