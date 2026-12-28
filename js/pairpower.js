'use strict';
// How hard pair moves hit (polish, 2026-12-23). A pair move is the last thing a bond gives. It empties both rings, takes both turns, and
// comes once a fight. Measured on one enemy with every press clean, seven of the ten did less than the two ultimates it uses up (Thunderline
// a quarter of them), so on a boss the best thing to do with it was nothing. Now each does about 1.4 times those two together, a little
// less where it also heals the party, and Thunderline and Night Hunt get there with Marks on the enemy, which is what they are for.
// Measured with tools/audit/pairpower.js (level 9, no Marks).
const PAIR_POWER = { firestorm: 2.1, crossfire: 2.1, sunfall: 2.2, arrowstep: 0.97, rimeSpiral: 0.75, thunderline: 3.9, nightHunt: 1.6, greatBell: 2.05, dawnbreak: 1.1, tideHymn: 2.4 };
for (const id in PAIR_POWER) if (MOVES[id]) MOVES[id].power = PAIR_POWER[id];
