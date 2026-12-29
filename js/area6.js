'use strict';
// AREA 6, THE LAST ONE (2026-12-25): docs/plan/78-area-6.md (the frame and the ending), docs/plan/83 (what's in the story now), docs/plan/84 (the enemies), docs/plan/85 (how it's built).
//
// Opens at the Gate once area 5 is cleared. Three acts, ACTS[16..18] inside the game, shown as "Area 6, Act 1" and so on.
//  - Act 1, the fleet, just before it's light. Rule: Company (js/foes/alongside-moves.js). Boss: Hester, six o'clock. Secret bosses: Gunnar (js/foes/gunnar.js), the Smuggler (js/foes/smuggler.js).
//  - Act 2, the last beach. Rule: footprints (js/foes/prints-moves.js). Boss: the Three at the Gate. Secret boss: the Champion.
//  - Act 3, the dunes. Rule: whoever swaps in comes in with a hit (js/comein.js, comeIn). Boss: the Stranger.
// Its gear and boons are js/area6-gear.js, its road events js/area6-events.js, its story js/area6-story.js, the end js/ending.js, the spar on the beach js/foes/lastspar.js.
// scale: what each fight's health and strength are multiplied by. They come from tools/seabal.js (ACT=16, 17, 18).

(function () {
  if (typeof ACTS === 'undefined') return;
  const has = k => !!(KITS[k] && !KITS[k].wip && ART[KITS[k].art]), ok = L => L.filter(e => e.kinds.every(has)), place = (...ids) => ids.find(id => typeof FIELDS !== 'undefined' && FIELDS[id]) || 'tornsky';
  const FLEET6 = place('fleet', 'opensea'), LATE6 = place('fleetlate', 'fleet', 'opensea'), SIX = place('sixsea', 'fleetlate', 'opensea'), BEACH = place('lastbeach', 'opensea'), GATE6 = place('lastbeachlate', 'lastbeach', 'opensea'), HILL = place('dunes', 'lastbeach', 'opensea'), HILLB = place('duneslate', 'dunes', 'opensea'), TOP = place('dunelast', 'dunetop', 'dunes', 'opensea');
  const e = (name, kinds, hp, str, field) => Object.assign({ name, kinds, scale: { hp, str } }, field ? { field } : {});
  ACTS[16] = {
    name: 'The Fleet', field: FLEET6, elite: LATE6, bossField: SIX, area: 6, company: true, foeScale: { hp: 1.8, str: 1.7 },
    enc: {
      early: ok([
        e('The Pendulum', ['pendulum'], 9, 4.6), e('The Hourglass', ['hourglass'], 9, 4.6), e('The Kneeling One', ['kneeler'], 9, 4.6), e('The Orcas', ['orcas'], 9, 4.6), e('The Flock', ['flock'], 9, 4.6), e('The Wake', ['wake'], 9, 4.6),
      ]),
      late: ok([
        e('The Pendulum and the Hourglass', ['pendulum', 'hourglass'], 4.6, 3), e('The Wake and the Kneeling One', ['kneeler', 'wake'], 4.6, 3), e('The Flock and the Orcas', ['orcas', 'flock'], 4.6, 3),
        e('The Pendulum and the Wake', ['wake', 'pendulum'], 4.6, 3), e('The Hourglass and the Kneeling One', ['kneeler', 'hourglass'], 4.6, 3), e('The Flock and the Pendulum', ['pendulum', 'flock'], 4.6, 3),
      ]),
      elite: ok([e('The Siren', ['siren'], 9.6, 1.05), e('The Drowned Armor', ['drownedarmor'], 9.6, 1.05), e('The Banner', ['banner'], 9.6, 1.05), e('The Horizon', ['horizon'], 9.6, 1.05)]),
      boss: ok([{ name: 'Hester', kinds: ['hester'], companyAll: true, scale: { hp: 1.3, str: 0.84 } }]),
    },
  };
  ACTS[17] = {
    name: 'The Last Beach', field: BEACH, elite: GATE6, bossField: GATE6, area: 6, prints: true, foeScale: { hp: 1.9, str: 1.8 },
    enc: {
      early: ok([
        e('The Unseen', ['unseen'], 8.6, 2.8), e('The Last Archer', ['lastarcher'], 7.4, 2.3), e('The Long Spear', ['longspear'], 8, 2.35), e('The Legion', ['legion'], 6.6, 2.2), e('The Struck', ['struck'], 7, 2.45), e('The Sidewinder', ['sidewinder'], 6.8, 2.4),
      ]),
      late: ok([
        e('The Long Spear and the Last Archer', ['longspear', 'lastarcher'], 2.9, 1.8), e('The Legion and the Long Spear', ['legion', 'longspear'], 2.7, 1.8), e('The Struck and the Unseen', ['unseen', 'struck'], 2.5, 1.9),
        e('The Sidewinder and the Last Archer', ['sidewinder', 'lastarcher'], 2.3, 1.9), e('The Struck and the Legion', ['legion', 'struck'], 2.3, 1.8), e('The Unseen and the Sidewinder', ['unseen', 'sidewinder'], 2.6, 1.9),
      ]),
      elite: ok([e("The Dune's Hand", ['duneshand'], 8.8, 1.9), e('Nine Faces', ['ninefaces'], 7.6, 1.8), e('The Swift', ['swift'], 7.8, 1.75), e("The Colossus Nobody's Seen", ['colossus'], 7.6, 1.5)]),
      boss: ok([{ name: 'The Three at the Gate', kinds: ['gatethorn', 'gaterowan', 'gateyew'], scale: { hp: 1.5, str: 1.4 } }]),
    },
  };
  ACTS[18] = {
    name: 'The Dunes', field: HILL, elite: HILLB, bossField: TOP, area: 6, comeIn: true, foeScale: { hp: 2, str: 1.9 },
    enc: {
      early: ok([
        e('The Forty Swords', ['fortyswords'], 9.2, 3.7), e('The Duel', ['theduel'], 10, 3.6), e('The Tiger', ['tiger'], 9.4, 3.5), e('The Skylark', ['skylark'], 8.8, 4), e('The Ring Dancer', ['ringdancer'], 8, 4.6), e('The Sun Dogs', ['sundogs'], 9, 4.4),
      ]),
      late: ok([
        e('The Forty Swords and the Ring Dancer', ['fortyswords', 'ringdancer'], 5.2, 3.2), e('The Skylark over the Tiger', ['tiger', 'skylark'], 5, 2.7), e('The Sun Dogs and the Forty Swords', ['sundogs', 'fortyswords'], 4.5, 2.5),
        e('The Skylark and the Ring Dancer', ['ringdancer', 'skylark'], 4.6, 2.4), e('The Tiger and the Sun Dogs', ['tiger', 'sundogs'], 4.7, 2.7), e('The Skylark over the Duel', ['theduel', 'skylark'], 5, 2.7),
      ]),
      elite: ok([e('Your Own Shadows', ['shades'], 9, 2.0), e('The Ringer', ['ringer'], 9, 2.0), e('The Old Duskwing', ['olddusk'], 8.7, 1.8), e('The Thunderhead', ['thunderhead'], 9.8, 2.05)]),
      boss: ok([{ name: 'The Stranger', kinds: ['strangerlast'], scale: { hp: 1.4, str: 0.9 } }]),
    },
  };
  // (a kind that failed to load leaves a pool empty: fall back to the act before)
  for (const n of [16, 17, 18]) for (const t of ['early', 'late', 'elite', 'boss']) if (!ACTS[n].enc[t].length && ACTS[n - 1]) ACTS[n].enc[t] = ACTS[n - 1].enc[t];
  if (typeof LV_XP_AREA !== 'undefined') LV_XP_AREA[6] = 14;
})();

// ---------------------------------------------------------------- the Gate: area 6 once area 5 is cleared
if (typeof Town !== 'undefined' && !Town.area6) {
  Town.area6 = true; const ga0 = Town.goArea, de0 = Town.reachedActs;
  Town.goArea = function () { return Bank.story.cleared5 && ACTS[16] ? 6 : ga0.call(this); };
  Town.reachedActs = function () {
    const out = de0.call(this); if (!(Bank.story.cleared5 && ACTS[16])) return out;
    const hero = Levels.level('hero'), r6 = Bank.story.cleared6 ? 3 : clamp(+Bank.story.reach6 || 1, 1, 3);
    for (let n = 1; n <= r6; n++) { const id = 15 + n, A = ACTS[id]; if (!A) continue; const par = lvPar(n, 6);
      out.push({ area: 6, id, label: 'Area 6 · Act ' + n + ': ' + A.name, text: 'Usual level ' + par + '.  ' + lvXpSay(hero, par) }); }
    return out;
  };
}

// ---------------------------------------------------------------- past level 30 (plan 91): everything met in area 6 has a bit more health and strength for each level over (lvCatch, js/levels.js)
if (typeof runEnemy === 'function') {
  const re0 = runEnemy; runEnemy = function (e, enc, kind, s) {
    const r = re0.apply(this, arguments), K = KITS[r.kind]; if (areaOf(s) !== 6 || lvCatch('hp') === 1) return r;
    r.hpMax = Math.round((r.hpMax || K.hp) * lvCatch('hp')); r.stats = Object.assign({}, r.stats, { str: Math.round((r.stats && r.stats.str != null ? r.stats.str : Object.assign({}, STATS0, K.stats).str) * lvCatch('str')) }); return r;
  };
}

// ---------------------------------------------------------------- Company: who's alongside in this fight. Run.s.al: how many more fights somebody's away for; Run.s.alTwo, alKey: who it is at this stop, so it's the same two after a reload
const A6RUN = { put: null };
if (typeof Run !== 'undefined' && Run.fight && typeof alPick === 'function') {
  const wp0 = withParty; withParty = function () { const d = wp0.apply(this, arguments); return A6RUN.put ? Object.assign(d, A6RUN.put) : d; };
  const rf0 = Run.fight; Run.fight = function (enc) {
    const s = this.s, A = s && ACTS[s.act], put = {};
    if (A && A.company && !enc.solo) { const key = s.at + ':' + s.n; if (s.alKey !== key) { s.alKey = key; s.al = s.al || {}; s.alTwo = alPick(s.al, makeRng((s.seed * 57 + s.n * 6151 + 11) >>> 0)); for (const id in s.al) if (s.al[id] > 0) s.al[id]--; } Object.assign(put, enc.companyAll ? { company: alCan(), companyAll: true } : { company: s.alTwo.slice() }); }
    if (A && A.prints) put.prints = true; A6RUN.put = Object.keys(put).length ? put : null; try { return rf0.apply(this, arguments); } finally { A6RUN.put = null; }
  };
  const ac0 = alCall; alCall = function (F, id) { const r = ac0.apply(this, arguments); if (r && typeof App !== 'undefined' && App.F === F && Run.s && Run.s.al) Run.s.al[id] = AL_AWAY; return r; };
}
