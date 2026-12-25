'use strict';
// AREA 5, THE SEA (2026-12-24): docs/plan/76-area-5.md (the frame), docs/plan/77-area-5-enemies.md (the enemies and the bosses).
// Acts 2 and 3 were written again on 2026-12-25: docs/plan/82-area-5-acts-2-and-3.md, the Small Hours.
//
// Opens at the Gate once area 4 is cleared. Three acts, ACTS[13..15] inside the game, shown as "Area 5, Act 1" and so on.
//  - Act 1, the open sea. Rule: the deck leans (js/foes/lean-moves.js). Boss: the Whaler. Secret boss: Fair and Foul (js/weatherhouse.js).
//  - Act 2, the Raft. Rule: trade (js/foes/trade-moves.js). Boss: Brack, Two O'clock. Secret bosses: Odile (js/theaterbarge.js), the Model Maker (js/modelshop.js), the rival's fourth duel (js/rooftops.js).
//  - Act 3, the lighthouse. Rule: the light goes round (js/foes/beam-moves.js). Boss: Nell, Four O'clock. Secret bosses: Otto (js/blackpool.js), the Lodger (js/cellar.js).
// Its gear is js/area5-gear.js, the boat js/boat.js, its road events js/area5-events.js, its story js/area5-story.js, Ash and his sister's ultimate js/bothofus.js.
// Fixed encounter scales. Three-act runs bring roughly 4, 10 and 18 boons to these bosses.
// Extra finds still help. The solo Spindle needs more stagger than one in a pair.

(function () {
  if (typeof ACTS === 'undefined') return;
  const has = k => !!(KITS[k] && ART[KITS[k].art]), ok = L => L.filter(e => e.kinds.every(has)), place = (...ids) => ids.find(id => typeof FIELDS !== 'undefined' && FIELDS[id]) || 'tornsky';
  const SEA = place('opensea', 'shore'), RAFT = place('raftmarket', 'harbourtown'), CANAL = place('raftcanal', 'raftmarket'), DARK = place('raftdark', 'raftcanal'), ROCK = place('lightrock', 'pierend'), STAIR = place('towerstair', 'longpier'), LAMP = place('lamproom', 'towerstair');
  const e = (name, kinds, hp, str, field) => Object.assign({ name, kinds, scale: { hp, str } }, field ? { field } : {});
  ACTS[13] = {
    name: 'The Open Sea', field: SEA, elite: SEA, bossField: SEA, area: 5, foeScale: { hp: 1.5, str: 1.4 },
    enc: {
      early: ok([
        e('A Swordfish', ['swordfish'], 8, 3.8), e('The Walrus', ['walrus'], 7.15, 3.8), e('The Loose Cannon', ['loosecannon'], 4.95, 3.8), e('A Boarder', ['boarder'], 5.7, 3.8), e('The Jellies', ['jellies'], 7.75, 3.8),
      ]),
      late: ok([
        e('The Walrus and the Loose Cannon', ['walrus', 'loosecannon'], 4.05, 2.9), e('A Swordfish and the Jellies', ['swordfish', 'jellies'], 4.6, 2.9), e('A Boarder on a Swordfish', ['boarder', 'swordfish'], 3.9, 2.9),
        e('Two Boarders', ['boarder', 'boarder'], 3.6, 2.9), e('The Walrus and a Boarder', ['walrus', 'boarder'], 4.15, 2.9), e('The Jellies and the Loose Cannon', ['loosecannon', 'jellies'], 3.85, 2.9),
      ]),
      elite: ok([e('The Octopus', ['octopus'], 8.2, 2.25), e('The Rocketeer', ['rocketeer'], 7.6, 2.05), e('The Eight', ['theeight'], 9.15, 2.85)]),
      boss: ok([{ name: 'The Whaler', kinds: ['whaler'], scale: { hp: 0.85, str: 0.65 } }]),
    },
  };
  ACTS[14] = {
    name: 'The Raft', field: RAFT, elite: RAFT, bossField: CANAL, area: 5, foeScale: { hp: 1.6, str: 1.5 },
    enc: {
      // (2026-12-25, plan 82) the people of the Raft are who you're looking after now, not who you fight. The Stallholder, the Net Mender, the goose, the Jouster, the cat, the Fire Chief and the Shipwright are still in the game (js/foes/), just not here
      early: ok([
        e('The Long and Short', ['longshort'], 4.65, 4.15), { name: 'The Spindle', kinds: ['spindle'], scale: { hp: 8.4, str: 4.15, stag: 1.6 } }, e('The Rank', ['rank5'], 5.2, 4.15), e('Two Albatrosses', ['albatross', 'albatross'], 2.6, 2.7), e('The Albatross', ['albatross'], 5.95, 4.15),
      ]),
      late: ok([
        e('The Long and Short and the Spindle', ['longshort', 'spindle'], 3.2, 3), e('The Rank and the Spindle', ['rank5', 'spindle'], 3.55, 3), e('The Rank and the Long and Short', ['rank5', 'longshort'], 3.1, 3.05),
        e('An Albatross over the Rank', ['rank5', 'albatross'], 5.8, 3.15), e('An Albatross and the Spindle', ['spindle', 'albatross'], 8.25, 3.15), e('Two Long and Shorts', ['longshort', 'longshort'], 2.75, 3.15),
      ]),
      elite: ok([e('Marit', ['marit'], 8.5, 0.95, DARK), e('The White Rider', ['whiterider'], 8.65, 1.1), e('The Kite Fighter', ['kitefighter'], 6.35, 2.25)]),
      boss: ok([{ name: 'Brack', kinds: ['brack'], scale: { hp: 1.22, str: 0.8, stag: 1.2 } }, { name: 'The Two Admirals', kinds: ['admiralred', 'admiralblue'], scale: { hp: 1.15, str: 0.97 } }]).slice(0, 1),          // (plan 82) Two O'clock
    },
  };
  ACTS[15] = {
    name: 'The Lighthouse', field: STAIR, elite: STAIR, bossField: LAMP, area: 5, foeScale: { hp: 1.75, str: 1.6 },
    enc: {
      // (2026-12-25, plan 82) what's moved in since the light went out. The puffins, the Castaway, the Horn Blower, the Tin Sailor and the Night Postman are still in the game, just not here
      early: ok([
        e('The Lamp Moths', ['lampmoths'], 9.1, 4.5), e('The Clockwork', ['tickman'], 7.7, 4.5), e('The Morays', ['morays'], 9.5, 4.5, ROCK), e('The Wrong Light', ['wronglight'], 7.7, 3.05),
      ]),
      late: ok([
        e('The Clockwork and the Lamp Moths', ['tickman', 'lampmoths'], 3.8, 2.7), e('The Morays and the Wrong Light', ['morays', 'wronglight'], 4.7, 1.7, ROCK), e('The Clockwork and the Wrong Light', ['tickman', 'wronglight'], 3.7, 1.75),
        e('The Wrong Light and the Lamp Moths', ['wronglight', 'lampmoths'], 3.85, 2.25), e('The Clockwork and the Spindle', ['tickman', 'spindle'], 4.05, 2.35),
      ]),
      elite: ok([e('Iris', ['iris'], 8.3, 0.85, LAMP), e('The Shadow Player', ['shadowplayer'], 9.2, 1), e('The Glassblower', ['glassblower'], 9.5, 1.7)]),
      boss: ok([{ name: 'Nell', kinds: ['nell'], scale: { hp: 1.08, str: 0.76 } }, { name: 'The Keeper', kinds: ['keeper'], scale: { hp: 0.85, str: 0.6 } }]).slice(0, 1),          // (plan 82) Four O'clock
    },
  };
  // (a kind that failed to load leaves a pool empty: fall back to the act before)
  for (const n of [13, 14, 15]) for (const t of ['early', 'late', 'elite', 'boss']) if (!ACTS[n].enc[t].length && ACTS[n - 1]) ACTS[n].enc[t] = ACTS[n - 1].enc[t];
  if (typeof LV_XP_AREA !== 'undefined') LV_XP_AREA[5] = 11;
})();

// ---------------------------------------------------------------- the Gate: area 5 once area 4 is cleared
if (typeof Town !== 'undefined' && !Town.area5) {
  Town.area5 = true;
  const ga0 = Town.goArea, de0 = Town.reachedActs;
  Town.goArea = function () { return Bank.story.cleared4 && ACTS[13] ? 5 : ga0.call(this); };
  Town.reachedActs = function () {
    const out = de0.call(this); if (!(Bank.story.cleared4 && ACTS[13])) return out;
    const hero = Levels.level('hero'), r5 = Bank.story.cleared5 ? 3 : clamp(+Bank.story.reach5 || 1, 1, 3);
    for (let n = 1; n <= r5; n++) { const id = 12 + n, A = ACTS[id]; if (!A) continue; const par = lvPar(n, 5), k = lvXpK(hero, par);
      out.push({ area: 5, id, label: 'Area 5 · Act ' + n + ': ' + A.name, text: 'Usual level ' + par + '.  ' + (k >= 1 ? 'Full XP for your level.' : k > 0.5 ? 'Less XP: you are past this act.' : 'Little XP: you are well past this act.') }); }
    return out;
  };
}
