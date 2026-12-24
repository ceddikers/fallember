'use strict';
// AREA 5, THE SEA (2026-12-24): docs/plan/76-area-5.md (the frame), docs/plan/77-area-5-enemies.md (the enemies and the bosses).
//
// Opens at the Gate once area 4 is cleared. Three acts, ACTS[13..15] inside the game, shown as "Area 5, Act 1" and so on.
//  - Act 1, the open sea. Rule: the deck leans (js/foes/lean-moves.js). Boss: the Whaler. Secret boss: Fair and Foul (js/weatherhouse.js).
//  - Act 2, the Raft. Rule: trade (js/foes/trade-moves.js). Boss: the Two Admirals. Secret bosses: the Model Maker (js/modelshop.js), the rival's fourth duel (js/rooftops.js).
//  - Act 3, the lighthouse. Rule: the light goes round (js/foes/beam-moves.js). Boss: the Keeper. Secret boss: the Lodger (js/cellar.js).
// Its gear is js/area5-gear.js, the boat js/boat.js, its road events js/area5-events.js, its story js/area5-story.js, Ash and his sister's ultimate js/bothofus.js.
// scale: in place of the act's foeScale, tuned with tools/seabal.js (whole parties at the act's usual level).

(function () {
  if (typeof ACTS === 'undefined') return;
  const HALF = new Set([]), has = k => !!(KITS[k] && ART[KITS[k].art] && !HALF.has(k)), ok = L => L.filter(e => e.kinds.every(has)), place = (...ids) => ids.find(id => typeof FIELDS !== 'undefined' && FIELDS[id]) || 'tornsky';
  const SEA = place('opensea', 'shore'), RAFT = place('raftmarket', 'harbourtown'), CANAL = place('raftcanal', 'raftmarket'), ROCK = place('lightrock', 'pierend'), STAIR = place('towerstair', 'longpier'), LAMP = place('lamproom', 'towerstair');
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
      elite: ok([e('The Octopus', ['octopus'], 8.2, 2.25), e('The Rocketeer', ['rocketeer'], 7.6, 2.05), e('The Eight', ['theeight'], 8.5, 2.85)]),
      boss: ok([{ name: 'The Whaler', kinds: ['whaler'], scale: { hp: 0.85, str: 0.65 } }]),
    },
  };
  ACTS[14] = {
    name: 'The Raft', field: RAFT, elite: RAFT, bossField: CANAL, area: 5, foeScale: { hp: 1.6, str: 1.5 },
    enc: {
      early: ok([
        e('The Stallholder', ['stallholder'], 7.6, 3.6), e('The Net Mender', ['netmender'], 8.15, 4.15), e('The Goose', ['goose'], 10.3, 4.15), e('The Jouster', ['jouster'], 7.3, 4.15), e("The Ship's Cat", ['shipscat'], 7, 4.15),
      ]),
      late: ok([
        e('The Stallholder and the Net Mender', ['netmender', 'stallholder'], 3.75, 2.2), e('The Jouster and the Stallholder', ['jouster', 'stallholder'], 3.75, 3.15), e('The Cat and the Goose', ['goose', 'shipscat'], 8.85, 3.15),
        e('The Jouster and the Goose', ['jouster', 'goose'], 4, 3.15), e("The Net Mender and the Ship's Cat", ['netmender', 'shipscat'], 8.5, 3.15), e('The Goose and the Stallholder', ['goose', 'stallholder'], 4.7, 2.45),
      ]),
      elite: ok([e('The Fire Chief', ['firechief'], 5.75, 3.2), e('The Shipwright', ['shipwright'], 6.95, 2.55), e('The Kite Fighter', ['kitefighter'], 5.45, 2.25)]),
      boss: ok([{ name: 'The Two Admirals', kinds: ['admiralred', 'admiralblue'], scale: { hp: 1.15, str: 0.97 } }, { name: 'The Two Admirals', kinds: ['admirals'], scale: { hp: 1.15, str: 0.97 } }]).slice(0, 1),
    },
  };
  ACTS[15] = {
    name: 'The Lighthouse', field: STAIR, elite: STAIR, bossField: LAMP, area: 5, foeScale: { hp: 1.75, str: 1.6 },
    enc: {
      early: ok([
        e('The Puffins', ['puffins'], 9.85, 3.9, ROCK), e('The Castaway', ['castaway'], 7.15, 3.2, ROCK), e('The Horn Blower', ['hornblower'], 6.85, 4.4, ROCK), e('The Tin Sailor', ['tinsailor'], 11.2, 3.7), e('The Lamp Moths', ['lampmoths'], 9.1, 4.5),
      ]),
      late: ok([
        e('The Puffins and the Castaway', ['castaway', 'puffins'], 4.05, 2.95), e('The Lamp Moths and the Horn Blower', ['hornblower', 'lampmoths'], 3.55, 1.95), e('The Tin Sailor and the Castaway', ['tinsailor', 'castaway'], 3.95, 1.9),
        e('The Tin Sailor and the Horn Blower', ['tinsailor', 'hornblower'], 3.35, 1.75), e('The Puffins and the Lamp Moths', ['puffins', 'lampmoths'], 4.95, 2.4), e('The Tin Sailor and the Puffins', ['tinsailor', 'puffins'], 4.35, 2.1),
      ]),
      elite: ok([e('The Night Postman', ['postman'], 9.3, 1.65), e('The Shadow Player', ['shadowplayer'], 9.2, 1), e('The Glassblower', ['glassblower'], 8.6, 1.7)]),
      boss: ok([{ name: 'The Keeper', kinds: ['keeper'], scale: { hp: 0.85, str: 0.6 } }]),
    },
  };
  // (a kind that failed to load leaves a pool empty: fall back to the act before)
  for (const n of [13, 14, 15]) for (const t of ['early', 'late', 'elite', 'boss']) if (!ACTS[n].enc[t].length && ACTS[n - 1]) ACTS[n].enc[t] = ACTS[n - 1].enc[t];
  if (typeof LV_XP_AREA !== 'undefined') LV_XP_AREA[5] = 11;
})();

// ---------------------------------------------------------------- the Gate: area 5 once area 4 is cleared
if (typeof Town !== 'undefined' && !Town.area5) {
  Town.area5 = true;
  const ga0 = Town.goArea, de0 = Town.dests;
  Town.goArea = function () { return Bank.story.cleared4 && ACTS[13] ? 5 : ga0.call(this); };
  Town.dests = function () {
    const out = de0.call(this); if (!(Bank.story.cleared4 && ACTS[13])) return out;
    const hero = Levels.level('hero'), r5 = Bank.story.cleared5 ? 3 : clamp(+Bank.story.reach5 || 1, 1, 3);
    for (let n = 1; n <= r5; n++) { const id = 12 + n, A = ACTS[id]; if (!A) continue; const par = lvPar(n, 5), k = lvXpK(hero, par);
      out.push({ area: 5, id, label: 'Area 5 · Act ' + n + ': ' + A.name, text: 'Usual level ' + par + '.  ' + (k >= 1 ? 'Full XP for your level.' : k > 0.5 ? 'Less XP: you are past this act.' : 'Little XP: you are well past this act.') }); }
    return out;
  };
}
