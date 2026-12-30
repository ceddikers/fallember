'use strict';
// SIMON'S TWO WAYS TO PRESS (2026-12-29, docs/plan/91-every-move-again-simon.md). The user: "when he is doing moves that build marks, it's always the Q thing, like the thing that's supposed to look like Tidus's
// overdrive ... and when it is supposed to expend marks or use marks, it has the Auron type style ... press the keys in that order." So, with no exceptions:
//   it adds Marks       the needle on the bar, Q as it crosses the middle (m.sweep, js/partyfx.js)
//   it spends Marks     keys in order: in the middle of the move for a skill (m.string), and before it starts for an ultimate (m.combo here, m.scene for Brilliant)
// And the extra hit at the end never asks for anything: PartyFx.drawUI leaves out whatever lands by itself.
if (typeof SiM !== 'undefined' && MOVES.feint) {
  // the ones that added Marks on a plain press. When each hit lands is as it was (the Waltz starts 0.05 s later). (perfectK: how much of the clean window is the gold in the middle)
  for (const [id, k] of [['feint', 0.45], ['estoc', 0.45], ['waltz', 0.25], ['veil', 0.4]]) { const m = MOVES[id]; if (!m) continue; m.sweep = true; m.markBuild = true; if (m.perfectK == null) m.perfectK = k; for (const b of m.blows) if (b.input === 'press') b.input = 'q'; }
  if (MOVES.waltz) { MOVES.waltz.restaged = true; for (const b of MOVES.waltz.blows) b.at = Math.round((b.at + 0.05) * 100) / 100; }          // (the needle needs half a second on the bar before the first of the six. restaged: the hits moved on purpose, js/anim62-foes.js)
  // what stands over the needle, one for each: a foil with its ghost, a long heavy point, a dress
  if (typeof PRESS_ART !== 'undefined' && typeof DUEL_LOOK !== 'undefined') {
    Object.assign(PRESS_ART, { foilGhost: '.p..Q..../.p..P..../pppyyyyy./.p..w..../.p..ws.../.p..ws.../.p..ws.../....ws.../....s..../....s....', spike: '....Q..../....P..../..yyyyy../.y..y..y./....w..../...wws.../...wws.../...wws.../...wws.../...wws.../....w..../....w..../....w....', dress: '....Q..../...PPP.../....P..../...PpP.../..PPpPP../.PPpPpPP./PPpPPPpPP/.s.sws.s./....w..../....s....' });
    DUEL_LOOK.feint = { g: 'foilGhost', cut: 'thrust' }; DUEL_LOOK.estoc = { g: 'spike', cut: 'lunge' }; DUEL_LOOK.waltz = { g: 'dress', cut: 'petals' }; DUEL_LOOK.veil = { g: 'sabre', cut: 'crescent' };
  }
  // the ultimates: all of them end on a hit that spends everything
  SiM.combo.add('lastCurtain').add('callLion').add('callLancet');
  for (const [id, n] of [['lastCurtain', 5], ['callLion', 7], ['callLancet', 6]]) { const m = MOVES[id]; if (!m) continue; m.combo = { pcKeys: n }; delete m.keyed; delete m.qte; }
  const say = (id, hint, note) => { if (MOVES[id]) { MOVES[id].hint = hint; MOVES[id].note = /one more hit/.test(note) ? note : note + ' Finish the keys in time for one more hit.'; } };
  say('lastCurtain', 'Enter 5 keys in order. Five hits deal massive damage to one enemy.', 'Finish the keys in time to add 1 Mark with each of the first 4 hits and land one more hit. The fifth hit spends all Marks for +30% damage per Mark.');
  say('callLion', 'Enter 7 keys in order. The lion hits all enemies 7 times.', 'Finish the keys in time to add 1 Mark to every enemy with each of the first 6 hits and land one more hit. The seventh hit spends all Marks for +30% damage per Mark.');
  say('callLancet', 'Enter 6 keys in order. The glass angel hits all enemies 7 times.', 'Finish the keys in time to add 1 Mark to every enemy with each of the first 5 hits and land one more hit. The sixth hit spends all Marks for +30% damage per Mark.');
  if (MOVES.brilliant) say('brilliant', MOVES.brilliant.hint, 'The last hit gains 30% damage per Mark.');
}
