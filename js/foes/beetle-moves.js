'use strict';
// Cinder Beetle (area 2 act 1): its moves, its kit and a test fight (data only: tools/check.js loads this file). docs/plan/done/16-monsters.md
// A heavy beetle of the Ashfall Steppe whose shell burns (js/foes/beetle.js draws it). Its trick: hit its shell up
// close while it glows and you catch fire (the kit's hotShell, an engine hook marked "plan 16, Cinder Beetle"). It
// cools for a while after Cinder Burst, when it has let its fire out. Arrows and spells are safe at any time.
//   Horn Heave    a long, slow build (it lowers its horn and rocks back on its legs twice), then one heavy blow:
//                 it drives in under him and heaves its horn up through him.
//   Shield Shove  four shoves of its whole front: one, a pause, two quick, one heavy.
//   Scald Spray   from where it stands: it rears, curls its tail end forward under its belly and blasts two jets
//                 of burning spray (one short, a pause, one long). Burn.
//   Cinder Burst  its set piece: it rears, its shell splits and lifts, the fire inside roars up in one column; it
//                 slams down and a sheet of fire rolls across the floor and over him (two licks, then it bursts up
//                 under him). Burn. Its shell has let its heat out: cool until it moves again.  (signature)
//   Cinder Flick  quick, from where it stands: it digs its horn into the burning grit and flings two clods at him,
//                 one lobbed, one hurled flat.
Object.assign(MOVES, {
  cbHeave: {
    // (more moves, Cinder Beetle) re-timed slow: it rocks back and forward twice, each rock deeper, before it drives in
    name: 'Horn Heave', who: 'beetle', reach: 50, delay: 1.4,
    lead: [[0.16, 'walk0', 0.16], [0.5, 'walk1', 0.34, 'lin'], [0.8, 'walk2', 0.3, 'out']],
    blows: [
      { at: 2.4, input: 'guard', wt: 9, str: 1.3, body: true, wind: -0.9, sfx: 'cbGrind',
        keys: [[-1.42, 'hvLow', 0.18], [-1.14, 'hvRock1a', 0.28], [-0.86, 'hvRock2a', 0.28], [-0.56, 'hvRock1', 0.3], [-0.28, 'hvRock2', 0.28], [-0.12, 'hvDrive', 0.16, 'in'], [0, 'hvHeave', 0.12, 'in'], [0.22, 'hvHeaveF', 0.22, 'out']] },
    ],
    tail: [[0.5, 'hvSettle', 0.28], [0.9, 'back', 0.4, 'lin'], [1.12, 'idle', 0.22, 'out']], end: 1.14,
  },
  // (more moves, Cinder Beetle) Cinder Flick: its quick move. From where it stands it digs its horn into the burning
  // grit under its front and flings a clod of it at him: the first lobbed high, then a second dug and hurled flat and hard.
  cbFlick: {
    name: 'Cinder Flick', who: 'beetle', ranged: true, delay: 0.8,
    lead: [[0.1, 'fkSet', 0.1]],
    blows: [
      { at: 0.78, input: 'guard', wt: 4, str: 0.45, wind: -0.5, sfx: 'cbScoop', clod: 0.36,
        keys: [[-0.5, 'fkDig', 0.18], [-0.36, 'fkFling', 0.1, 'in'], [0, 'fkFol', 0.3, 'out']] },
      { at: 1.3, input: 'guard', wt: 5, str: 0.6, wind: -0.3, sfx: 'cbScoop', clod: 0.16,
        keys: [[-0.26, 'fkDig2', 0.1], [-0.16, 'fkFling2', 0.1, 'in'], [0, 'fkFol2', 0.16, 'out']] },
    ],
    tail: [[0.34, 'fkSettle', 0.24], [0.62, 'idle', 0.28, 'out']], end: 0.64,
  },
  cbShove: {
    name: 'Shield Shove', who: 'beetle', reach: 46, delay: 1.1,
    lead: [[0.16, 'walk0', 0.16], [0.5, 'walk1', 0.34, 'lin'], [0.72, 'walk2', 0.22, 'out']],
    blows: [
      { at: 1.2, input: 'guard', wt: 4, str: 0.42, body: true, wind: -0.28, sfx: 'cbScrape',
        keys: [[-0.28, 'shBack1', 0.2], [0, 'shPush1', 0.1, 'in'], [0.14, 'shFol1', 0.14, 'out']] },
      { at: 1.82, input: 'guard', wt: 3, str: 0.32, body: true, wind: -0.2, sfx: 'cbScrape',
        keys: [[-0.2, 'shBack2', 0.26], [0, 'shPush2', 0.08, 'in'], [0.1, 'shFol2', 0.1, 'out']] },
      { at: 2.14, input: 'guard', wt: 3, str: 0.32, body: true, wind: -0.07,
        keys: [[-0.07, 'shBack3', 0.07], [0, 'shPush3', 0.07, 'in'], [0.1, 'shFol3', 0.1, 'out']] },
      { at: 2.92, input: 'guard', wt: 7, str: 0.7, body: true, wind: -0.42, sfx: 'cbGrind',
        keys: [[-0.42, 'shBack4', 0.2], [-0.12, 'shBack4b', 0.3], [0, 'shPush4', 0.12, 'in'], [0.2, 'shFol4', 0.2, 'out']] },
    ],
    tail: [[0.46, 'shSettle', 0.26], [0.86, 'back', 0.4, 'lin'], [1.06, 'idle', 0.2, 'out']], end: 1.08,
  },
  cbSpray: {
    name: 'Scald Spray', who: 'beetle', ranged: true, delay: 1.2,
    lead: [[0.3, 'spRise', 0.3]],
    blows: [
      { at: 1.3, input: 'guard', wt: 4, str: 0.5, wind: -0.7, sfx: 'cbFizz', jet: 0.22,
        keys: [[-0.7, 'spCurl', 0.3], [-0.24, 'spAim', 0.46], [0, 'spBlast1', 0.08, 'in'], [0.2, 'spHold1', 0.2, 'out']] },
      { at: 2.1, input: 'guard', wt: 6, str: 0.7, inflict: { id: 'burn', n: 3 }, wind: -0.4, sfx: 'cbFizz', jet: 0.42,
        keys: [[-0.4, 'spAim2', 0.2], [0, 'spBlast2', 0.08, 'in'], [0.34, 'spHold2', 0.34]] },
    ],
    tail: [[0.4, 'spDown', 0.24], [0.7, 'idle', 0.3, 'out']], end: 0.72,
  },
  cbBurst: {
    name: 'Cinder Burst', who: 'beetle', ranged: true, delay: 1.5, vent: true,
    lead: [[0.3, 'buRear', 0.3], [0.7, 'buSplit', 0.4], [1.3, 'buOpen', 0.6, 'out']],
    blows: [
      { at: 2.1, input: 'guard', wt: 4, str: 0.4, body: true, wind: -0.74, sfx: 'cbRoar',
        keys: [[-0.5, 'buHigh', 0.3], [-0.36, 'buSlam', 0.14, 'in'], [-0.2, 'buSlamF', 0.16, 'out'], [0, 'buPress1', 0.2]] },
      { at: 2.42, input: 'guard', wt: 4, str: 0.4, body: true, wind: -0.1,
        keys: [[0, 'buPress2', 0.16]] },
      { at: 3.0, input: 'guard', wt: 8, str: 0.85, body: true, inflict: { id: 'burn', n: 3 }, wind: -0.42, sfx: 'cbRoar',
        keys: [[-0.3, 'buGather', 0.12], [0, 'buHeave', 0.12, 'in'], [0.24, 'buHeaveF', 0.24, 'out']] },
    ],
    tail: [[0.6, 'buClose', 0.36], [1.0, 'idle', 0.4, 'out']], end: 1.02,
  },
});
Object.assign(KITS, {
  beetle: { name: 'Cinder Beetle', art: 'beetle', hp: 1850, stats: { str: 44, def: 26, res: 12, spd: 19 }, stagger: 34, weak: ['water'], resist: ['fire'], immune: ['burn'],
    // (plan 16, Cinder Beetle) its shell burns whoever strikes it up close, once each attack, unless it has cooled
    hotShell: true,
    about: 'Its shell burns. Hit it up close and you catch Burn. Arrows and spells are safe. After Cinder Burst its shell is cool until it moves again.',
    moves: ['cbHeave', 'cbShove', 'cbSpray', 'cbBurst', 'cbFlick'], ai: (F, u) => aiMix(F, u, ['cbShove', 'cbFlick', 'cbSpray', 'cbBurst', 'cbHeave']) },
});
FIGHTS.beetle = { name: 'Cinder Beetle', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'beetle', x: 452, y: FIGHT_Y }] };
