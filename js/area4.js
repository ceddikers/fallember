'use strict';
// AREA 4, THE OTHER SIDE (2026-12-24): docs/plan/71-area-4.md (the frame), docs/plan/75-area-4-enemies.md (the enemies, the bosses, how it ends now).
//
// Opens at the Gate once area 3 is cleared. Three acts, ACTS[10..12] inside the game, shown as "Area 4, Act 1" and so on.
//  - Act 1, the dry sea floor. Rule: wet sand (js/foes/wetsand-moves.js). Boss: the Pilot. Secret boss: the Climber (js/roomfortwo.js).
//  - Act 2, the harbour town. Rule: make yourself at home (js/foes/offers-moves.js). Boss: the Host. Secret boss: the Juggler (js/square.js).
//  - Act 3, the long pier. Rule: heave (js/foes/heave-moves.js). Boss: the Harbour Master and the giant. Secret boss: the Tailor (js/loosethread.js).
// Its gear is js/area4-gear.js, its road events js/area4-events.js, its story js/area4-story.js, and the sister's step-in js/sisterstep.js.
// scale: in place of the act's foeScale, tuned with tools/shorebal.js (whole parties at the act's usual level).

(function () {
  if (typeof ACTS === 'undefined') return;
  const has = k => !!(KITS[k] && ART[KITS[k].art]);
  const ok = L => L.filter(e => e.kinds.every(has));
  const place = (...ids) => ids.find(id => typeof FIELDS !== 'undefined' && FIELDS[id]) || 'tornsky';
  const SHORE = place('shore', 'seafloor'), SHOREB = place('shoreboss', 'shore', 'seafloor'), TOWN = place('harbourtown', 'nightsquare'), TOWNB = place('diningroom', 'harbourtown', 'nightsquare'), PIER = place('longpier', 'woundin'), PIERB = place('pierend', 'longpier', 'woundin');
  const e = (name, kinds, hp, str) => ({ name, kinds, scale: { hp, str } });

  // How quick each one is (2026-12-24). As first built, an elite got two or three turns in a hundred seconds and most of its moves were never seen; now it gets four or five, and
  // hits less hard for it (the strengths below). Measured with tools/shorebal.js.
  const PACE = { flatfoot: 1.3, lampcrab: 1.35, barnacle: 1.5, sandray: 1.3, figurehead: 1.25, captain: 1.4, heron: 1.3, porter: 1.25, laundress: 1.3, cook: 1.2, bathhand: 1.1, emptyboat: 1.5, seals: 1.45, oilman: 1.4, linewalker: 1.2, ticketman: 1.25, signalman: 1.4, stevedore: 1.35, swimmer: 1.45 };
  if (typeof KITS !== 'undefined') for (const k in PACE) if (KITS[k] && !KITS[k].paced) { KITS[k].paced = true; KITS[k].stats.spd = Math.round(KITS[k].stats.spd * PACE[k]); }

  ACTS[10] = {
    name: 'The Dry Sea', field: SHORE, elite: SHORE, bossField: SHOREB, area: 4, foeScale: { hp: 1.3, str: 1.25 },
    enc: {
      early: ok([
        e('A Flatfoot', ['flatfoot'], 4.1, 2.65), e('A Lamp Crab', ['lampcrab'], 5.3, 2.65), e('The Barnacle Man', ['barnacle'], 6.9, 2.65), e('A Sand Ray', ['sandray'], 4.85, 2.3), e('A Thief Gull', ['gull'], 5.85, 2.65),
      ]),
      late: ok([
        e('A Lamp Crab and the Barnacle Man', ['barnacle', 'lampcrab'], 2.4, 1.8), e('Two Flatfoots', ['flatfoot', 'flatfoot'], 2.4, 1.7), e('A Sand Ray and a Thief Gull', ['sandray', 'gull'], 2.65, 1.7),
        e('A Lamp Crab and a Flatfoot', ['flatfoot', 'lampcrab'], 2.2, 1.8), e('The Barnacle Man and a Sand Ray', ['barnacle', 'sandray'], 2.05, 1.55), e('Two Thief Gulls', ['gull', 'gull'], 3, 1.8),
      ]),
      elite: ok([e('The Figurehead', ['figurehead'], 7.4, 1.55), e('The Captain', ['captain'], 6.45, 1.4), e('The Heron', ['heron'], 6.6, 1.45)]),
      boss: ok([{ name: 'The Pilot', kinds: ['pilot'], scale: { hp: 0.9, str: 0.72 } }]),
    },
  };
  ACTS[11] = {
    name: 'The Harbour Town', field: TOWN, elite: TOWN, bossField: TOWNB, area: 4, foeScale: { hp: 1.45, str: 1.35 },
    enc: {
      early: ok([
        e('The Porter', ['porter'], 7.6, 2.9), e('The Laundress', ['laundress'], 6.15, 2.9), e('The Cook', ['cook'], 4.35, 2.55), e('The Barber', ['barber'], 5.75, 2.9), e('The Bell Boy', ['bellboy'], 6.6, 1.6),
      ]),
      late: ok([
        e('The Bell Boy and the Porter', ['porter', 'bellboy'], 3.25, 1.55), e('The Cook and the Bell Boy', ['cook', 'bellboy'], 2.3, 1.1), e('The Laundress and the Barber', ['laundress', 'barber'], 2.7, 1.95),
        e('The Cook and the Porter', ['porter', 'cook'], 2.8, 1.9), e('The Laundress and the Bell Boy', ['laundress', 'bellboy'], 3.15, 1.15), e('The Barber and the Porter', ['barber', 'porter'], 2.95, 1.85),
      ]),
      elite: ok([e('The Night Clerk', ['nightclerk'], 8.5, 1.45), e('The Bath Attendant', ['bathhand'], 6.05, 1.85), e('The House Band', ['bandfiddle', 'bandcello', 'banddrum'], 5.65, 1.25)]),
      boss: ok([{ name: 'The Host', kinds: ['host'], scale: { hp: 0.95, str: 0.78 } }]),
    },
  };
  ACTS[12] = {
    name: 'The Long Pier', field: PIER, elite: PIER, bossField: PIERB, area: 4, foeScale: { hp: 1.6, str: 1.5 },
    enc: {
      early: ok([
        e('An Empty Boat', ['emptyboat'], 6.2, 3.1), e('The Seals', ['seals'], 5.65, 3.1), e('The Oil Man', ['oilman'], 7.4, 3.1), e('The Line Walker', ['linewalker'], 5.05, 3.1), e('The Ticket Man', ['ticketman'], 5.9, 3.1),
      ]),
      late: ok([
        e('The Oil Man and the Ticket Man', ['oilman', 'ticketman'], 3.1, 2.1), e('The Line Walker and an Empty Boat', ['emptyboat', 'linewalker'], 2.6, 2.1), e('The Ticket Man and the Line Walker', ['ticketman', 'linewalker'], 3, 2.1),
        e('The Oil Man and an Empty Boat', ['emptyboat', 'oilman'], 3.3, 2.1), e('The Seals and the Ticket Man', ['ticketman', 'seals'], 2.9, 2.1), e('The Oil Man and the Line Walker', ['oilman', 'linewalker'], 3.15, 2.1),
      ]),
      elite: ok([e('The Signalman', ['signalman'], 8.35, 1.95), e('The Stevedore', ['stevedore'], 7.75, 2.05), e('The Swimmer', ['swimmer'], 6.8, 1.85)]),
      boss: ok([{ name: 'The Harbour Master', kinds: ['harbourmaster'], scale: { hp: 0.9, str: 0.72 } }]),
    },
  };
  // (a kind that failed to load leaves a pool empty: fall back to the act before)
  for (const n of [10, 11, 12]) for (const t of ['early', 'late', 'elite', 'boss']) if (!ACTS[n].enc[t].length) ACTS[n].enc[t] = ACTS[n - 1].enc[t];
  if (typeof LV_XP_AREA !== 'undefined') LV_XP_AREA[4] = 7;          // (a level at 21-25 costs about 1.8 times one at 15-19)
})();

// ---------------------------------------------------------------- the Gate: area 4 once area 3 is cleared
if (typeof Town !== 'undefined' && !Town.area4) {
  Town.area4 = true;
  const ga0 = Town.goArea, de0 = Town.reachedActs;
  Town.goArea = function () { return Bank.story.cleared3 && ACTS[10] ? 4 : ga0.call(this); };
  Town.reachedActs = function () {
    const out = de0.call(this); if (!(Bank.story.cleared3 && ACTS[10])) return out;
    const hero = Levels.level('hero'), r4 = Bank.story.cleared4 ? 3 : clamp(+Bank.story.reach4 || 1, 1, 3);
    for (let n = 1; n <= r4; n++) { const id = 9 + n, A = ACTS[id]; if (!A) continue; const par = lvPar(n, 4), k = lvXpK(hero, par);
      out.push({ area: 4, id, label: 'Area 4 · Act ' + n + ': ' + A.name, text: 'Usual level ' + par + '.  ' + (k >= 1 ? 'Full XP for your level.' : k > 0.5 ? 'Less XP: you are past this act.' : 'Little XP: you are well past this act.') }); }
    return out;
  };
}
