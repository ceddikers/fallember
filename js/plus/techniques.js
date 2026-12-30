'use strict';
// A second use for each fighter's existing setup. Keep these in the skill list,
// not the starting loadout, even for players already past the unlock level.
{
  function technique(id, lv, move) {
    const k = move.who;
    MOVES[id] = move;
    ARTS[k].skills.push(id);
    LEARN[k][id] = { lv };
  }
  technique('firebreak', 28, {
    name: 'Firebreak', who: 'hero', cost: 1, delay: 1.15, kind: 'press', reach: 53, el: 'fire',
    hint: 'Two cuts. With 2 embers ready, land both cleanly to spend them on a ward.',
    note: 'The unwarded ally with the lowest HP percentage gets a 12% max HP ward until {hero}\'s next turn.',
    lead: [[0.09, 'ready', 0.08], [0.24, 'dash', 0.15, 'out']],
    blows: [
      { at: 0.68, input: 'press', wt: 5, str: 1.04, mag: 0.34, wind: -0.27, sfx: 'windB',
        keys: [[-0.27, 'cwLow', 0.15], [0, 'brandRise', 0.14, 'in'], [0.14, 'brandHigh', 0.13, 'out']],
        slash: { a0: -134, a1: 95, r: 49, w: 8 } },
      { at: 1.43, input: 'press', wt: 10, str: 1.59, mag: 0.46, wind: -0.36, sfx: 'windC', emberWard: 0.12,
        keys: [[-0.36, 'fbVault', 0.22, 'out'], [-0.19, 'fbCrown', 0.16], [0, 'reSlam', 0.16, 'in'], [0.14, 'fbKnee', 0.12, 'out']],
        slash: { a0: 140, a1: -82, r: 55, w: 12 } },
    ],
    tail: [[0.42, 'settle', 0.24], [0.7, 'home', 0.26]], end: 0.76,
  });

  technique('kilnfall', 27, {
    name: 'Kilnfall', who: 'mage', cost: 3, delay: 1.25, kind: 'cast', ranged: true, all: true, noCut: true,
    el: 'earth', echo: 'earth', uses: 'fire', seq: 'ASWE', qte: { groups: [[0, 1], [2, 3]], style: 'burst' },
    hint: 'Crush all enemies with falling stone.',
    note: 'With a Fire Echo, hit every key to Burn them for 2 turns.',
    lead: [[0.14, 'gather', 0.13], [0.44, 'hold', 0.28]],
    blows: [
      { at: 0.82, input: 'a', beat: true, wt: 0, wind: -0.1, sfx: 'rune', keys: [[-0.12, 'hbA', 0.1], [0, 'hbAh', 0.05, 'in']] },
      { at: 1.18, input: 's', beat: true, wt: 0, wind: -0.1, sfx: 'rune', keys: [[-0.12, 'hbB', 0.1], [0, 'hbBh', 0.05, 'in']] },
      { at: 1.88, input: 'w', beat: true, wt: 0, wind: -0.1, sfx: 'rune', keys: [[-0.37, 'kfRaise', 0.26], [0, 'hbCh', 0.1, 'in']] },
      { at: 2.24, input: 'e', beat: true, wt: 0, wind: -0.1, sfx: 'rune', keys: [[-0.12, 'hbD', 0.1], [0, 'hbDh', 0.05, 'in']] },
      { at: 2.91, input: 'auto', wt: 13, mag: 2.54, body: true, twist: { fire: { inflict: { id: 'burn', n: 2 } } },
        keys: [[-0.39, 'kfRaise', 0.24], [-0.21, 'kfHang', 0.17, 'out'], [0, 'hbDown', 0.16, 'in'], [0.15, 'hbDownF', 0.14]] },
    ],
    tail: [[0.43, 'settle', 0.24], [0.75, 'idle', 0.29]], end: 0.8,
  });
  if (typeof ECHO_TWIST !== 'undefined') ECHO_TWIST.kilnfall = 'Burns every enemy if no key is missed';

  technique('halfMeasure', 28, {
    name: 'Half Measure', who: 'duelist', cost: 2, delay: 0.85, kind: 'press', reach: 44, string: true, noCut: true, markLimit: 2,
    hint: 'Spend up to 2 Marks on one enemy, normal Marks first.',
    note: 'The second cut gains 40% damage per Mark spent. Unspent Marks stay for another finisher.',
    lead: [[0.1, 'ready', 0.09], [0.39, 'hmWait', 0.24]],
    blows: [
      { at: 0.45, input: 'string', beat: true, wt: 0, keys: [[0, 'hmWait', 0.05]] },
      { at: 0.96, input: 'auto', wt: 4, str: 0.62, wind: -0.22, sfx: 'windA', spin: true, twirl: 0.29,
        keys: [[-0.39, 'dash', 0.12], [-0.23, 'siA', 0.14], [-0.11, 'siB', 0.08], [0, 'spCut', 0.06, 'in'], [0.1, 'spCutF', 0.09, 'out']],
        slash: { a0: 200, a1: -10, r: 45, w: 7 } },
      { at: 1.49, input: 'auto', wt: 8, str: 1.54, reap: 0.4, wind: -0.22, sfx: 'windC', thrust: true, lunge: true,
        keys: [[-0.25, 'hmCoil', 0.14], [-0.13, 'esG', 0.1], [0, 'es', 0.06, 'in'], [0.16, 'esF', 0.12, 'out']] },
    ],
    tail: [[0.37, 'settle', 0.18], [0.66, 'home', 0.26]], end: 0.72,
  });

  technique('sunderShot', 21, {
    name: 'Sunder Shot', who: 'archer', ranged: true, cost: 2, delay: 1.1, kind: 'hold',
    hint: 'A clean shot strips Protect and Shell after impact.',
    note: 'It also Weakens a Studied enemy for 2 turns, or 1 on a boss, cutting its damage by 30%.',
    prompt: a => a.done ? '' : 'Hold Space to draw. Release at the notch.',
    lead: [[0.13, 'nock', 0.11], [0.34, 'ssDip', 0.18]],
    blows: [
      { at: 1.48, input: 'hold', wt: 9, str: 2.38, notch: 0.79, wind: -1.05, sfx: 'draw', arrow: 3, sunderBuffs: true,
        keys: [[-1.02, 'knDraw', 0.14], [-0.43, 'ssAim', 0.55], [-0.06, 'knFull', 0.35], [0, 'knLoose', 0.05, 'in'], [0.12, 'ssKick', 0.1, 'out'], [0.36, 'knLooseF', 0.21]] },
    ],
    tail: [[0.62, 'settle', 0.2], [0.9, 'idle', 0.24]], end: 0.94,
  });

  technique('vespers', 16, {
    name: 'Vespers', who: 'healer', ranged: true, cost: 0, resCost: 3, delay: 1, kind: 'song', noCut: true, ally: true, party: true,
    hint: 'Hit every note to give the party Shell for 2 turns.',
    note: 'Shell cuts magic damage by 33%. It lasts 3 turns on Blessed allies.',
    song: { start: 0.42, rest: 0.6, pats: [[0, 0.3, 0.9, 1.2], [0, 0.6, 0.9, 1.2]], notes: [[79, 86, 83, 74], [83, 79, 86, 81]] },
    lead: [[0.18, 'ready', 0.15]],
    blows: [
      { at: 2.22, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[-0.12, 'tollUp', 0.1], [0, 'tollL', 0.06, 'in']] },
      { at: 2.52, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[-0.12, 'tollRU', 0.11], [0, 'tollR', 0.06, 'in']] },
      { at: 3.12, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[-0.21, 'vsRise', 0.2], [0, 'tollO', 0.08, 'in']] },
      { at: 3.42, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[-0.13, 'tollUp', 0.1], [0, 'toll', 0.06, 'in']] },
      { at: 4.24, input: 'auto', wt: 0, calm: true, grant: { id: 'shell', n: 2, blessed: 3 }, body: true,
        keys: [[-0.51, 'vsRise', 0.26, 'out'], [-0.2, 'vsOpen', 0.29], [0, 'flareOut', 0.15, 'in'], [0.2, 'flareOutF', 0.16]] },
    ],
    tail: [[0.55, 'settle', 0.32], [0.9, 'idle', 0.32]], end: 0.94,
  });
}
