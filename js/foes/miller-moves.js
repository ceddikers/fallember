'use strict';
// THE MILLSTONE MAN (area 1 act 1, plan 19; stand-in name): his moves, kit and test fights (data only: tools/check.js
// loads this file). Drawn in js/foes/miller.js. Look C from docs/look/foes/millstone-looks.png, "the Old Miller": the
// user (2026-12-07) "may as well make old miller one as the millstone man".
//
// A short, wide old miller, white with flour, in a soft rust cap. His millstone is strapped on his back like a shell,
// wider than he is, and he leans on an iron pry-bar like a cane. He's slow and he's crafty: the stone is his armour
// and his hammer, the bar is his lever, the flour is everywhere. None of it is the Sackhead's or the Ox's (the user:
// "i really want originality"): he never rolls, flings or swings the stone. He hits with his back.
//
// His moves (each its own rhythm; every blow guarded, aimed about 20 px up the target):
//   mlDrop   Back Drop    He walks in, turns his back, and shuffles backwards at them in his clogs: tok, tok, tok.
//                         On the fourth beat he hops back and the stone on his back crashes down on them. Then he
//                         wobbles like a turtle before he finds his feet. 1 heavy hit, on the beat after three clacks.
//   mlLever  Seesaw       He jams the bar under their feet (a light hit), climbs up on its other end and bounces:
//                         bounce, bounce, and on the third he drops his whole weight, stone and all, and the bar's tip
//                         pops up under them. 2 hits: the jab, then the pop a beat after the second bounce.
//   mlFlour  Flour Sack   From where he stands: a sack of flour pulled from behind the stone, whirled round over his
//                         head by its neck and lobbed high. It bursts on them in a cloud: they cough and can't cast
//                         (Silence). 1 hit, when the sack comes down.
//   mlTurn   Turn the Stone  He turns his back to them, knocks twice on the stone, and peeks over his shoulder:
//                         Protect, on himself. No blow.

Object.assign(MOVES, {
  // ---- Back Drop (24 px off: his stone's rim reaches them). The clacks at 1.5, 1.9, 2.3; the crash at 2.7.
  mlDrop: {
    name: 'Back Drop', who: 'miller', reach: 24, delay: 1.3,
    lead: [[0.4, 'walk1', 0.4], [0.8, 'walk2', 0.4, 'lin'], [1.12, 'bdTurn', 0.3, 'out'],
      [1.34, 'bdLift', 0.14], [1.5, 'bdClack1', 0.1, 'in'], [1.74, 'bdLift2', 0.14], [1.9, 'bdClack2', 0.1, 'in'], [2.14, 'bdLift3', 0.14], [2.3, 'bdClack3', 0.1, 'in']],
    blows: [
      { at: 2.7, input: 'guard', wt: 11, str: 1.0, wind: -0.4, sfx: 'mlHop', body: true, drop: true,
        keys: [[-0.26, 'bdCrouch', 0.14, 'out'], [-0.12, 'bdAir', 0.12, 'out'], [0, 'bdLand', 0.12, 'in'], [0.22, 'bdLandF', 0.22, 'out']] },
    ],
    tail: [[0.5, 'bdWob1', 0.28], [0.8, 'bdWob2', 0.3], [1.1, 'bdWob1', 0.3], [1.44, 'bdUp', 0.34, 'out'], [1.7, 'bdBack', 0.26],
      [2.3, 'back1', 0.6], [2.76, 'idle', 0.46, 'out']], end: 2.78,
  },
  // ---- Seesaw (36 px off): the bar wedged under their feet, his end up; he stands on it and bounces
  mlLever: {
    name: 'Seesaw', who: 'miller', reach: 36, delay: 1.3,
    lead: [[0.4, 'walk1', 0.4], [0.8, 'walk2', 0.4, 'lin'], [1.1, 'lvSet', 0.3, 'out']],
    blows: [
      { at: 1.5, input: 'guard', wt: 3, str: 0.3, wind: -0.3, sfx: 'mlJam', body: true, lever: 1,
        keys: [[-0.24, 'lvCock', 0.14, 'out'], [0, 'lvJab', 0.1, 'in'], [0.16, 'lvJabF', 0.16, 'out']] },
      { at: 2.94, input: 'guard', wt: 9, str: 0.8, wind: -0.3, sfx: 'mlPop', body: true, lever: 2, big: true,
        keys: [[-1.1, 'lvLet', 0.14, 'out'], [-0.96, 'lvHop', 0.14, 'out'], [-0.8, 'lvOn', 0.16, 'in'],
          [-0.62, 'lvUp', 0.18, 'out'], [-0.5, 'lvB1', 0.12, 'in'], [-0.4, 'lvUp', 0.1, 'out'], [-0.28, 'lvB2', 0.12, 'in'],
          [-0.12, 'lvHigh', 0.16, 'out'], [0, 'lvPop', 0.12, 'in'], [0.11, 'lvPopB', 0.11, 'out'], [0.25, 'lvPopF', 0.14, 'in']] },
    ],
    tail: [[0.5, 'lvOff', 0.26, 'out'], [0.86, 'lvGrab', 0.36], [1.1, 'lvCane', 0.24, 'out'], [1.7, 'back1', 0.6], [2.16, 'idle', 0.46, 'out']], end: 2.18,
  },
  // ---- Flour Sack (from where he stands): the sack leaves his hand 0.56 s before it lands
  mlFlour: {
    name: 'Flour Sack', who: 'miller', ranged: true, delay: 1.2,
    lead: [[0.34, 'flReach', 0.34], [0.7, 'flPull', 0.36, 'out'], [0.98, 'flHeft', 0.28]],
    blows: [
      { at: 2.5, input: 'guard', wt: 4, str: 0.4, wind: -0.56, sfx: 'mlThrow', body: true, flour: true, inflict: { id: 'silence', n: 2 },
        keys: [[-1.1, 'flW1', 0.26, 'out'], [-0.9, 'flW2', 0.2, 'lin'], [-0.74, 'flW3', 0.16, 'lin'], [-0.62, 'flW4', 0.12, 'lin'],
          [-0.56, 'flThrow', 0.06, 'in'], [-0.42, 'flGive', 0.14, 'out'], [-0.22, 'flThrowF', 0.2], [0, 'flWatch', 0.22], [0.2, 'flWatch2', 0.2, 'out']] },
    ],
    tail: [[0.4, 'flDust1', 0.2], [0.6, 'flDust2', 0.2], [0.8, 'flDust1', 0.2], [1.2, 'idle', 0.4, 'out']], end: 1.22,
  },
  // ---- Turn the Stone: at home, his back to them, two knocks on the stone, a peek over his shoulder
  mlTurn: {
    name: 'Turn the Stone', who: 'miller', ranged: true, selfFx: { id: 'protect', n: 2 }, delay: 0.8,
    lead: [[0.3, 'tsSet', 0.3], [0.5, 'tsTurn', 0.2, 'in'], [0.66, 'tsUp', 0.16, 'out'], [0.84, 'tsKnockA', 0.18], [0.96, 'tsKnock', 0.12, 'in'], [1.14, 'tsKnockA', 0.18], [1.26, 'tsKnock', 0.12, 'in'],
      [1.56, 'tsPeek', 0.3, 'out'], [1.82, 'tsPeekU', 0.24, 'out'], [2.12, 'tsPeek2', 0.26], [2.44, 'tsSet', 0.3], [2.7, 'idle', 0.26, 'out']],
    blows: [], tail: [], end: 2.72,
  },
});

// He opens with the Back Drop. Turn the Stone when he's under two thirds and has no Protect (never twice running);
// otherwise the others in a seeded mix, never the same twice running.
function mlAi(F, u) {
  const m = u.mem, done = id => { m.prev = id; return id; };
  m.n = (m.n || 0) + 1;
  if (m.n === 1) return done('mlDrop');
  if (u.hp < u.hpMax * 0.66 && !fxHas(u, 'protect') && m.prev !== 'mlTurn' && !m.turned) { m.turned = true; return done('mlTurn'); }
  if (u.hp >= u.hpMax * 0.66) m.turned = false;
  return done(aiMix(F, u, ['mlDrop', 'mlLever', 'mlFlour'].filter(id => id !== m.prev)));
}
// weak to fire (flour in the air goes up), the stone shrugs off earth
KITS.miller = { name: 'Millstone Man', art: 'miller', hp: 1500, stats: { str: 34, def: 22, res: 8, spd: 14 }, stagger: 40,
  weak: ['fire'], resist: ['earth'], moves: ['mlDrop', 'mlLever', 'mlFlour', 'mlTurn'], ai: mlAi };

FIGHTS.miller = { name: 'The Millstone Man', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'miller', x: 456, y: FIGHT_Y }] };
if (typeof withParty === 'function') FIGHTS.millerAct = withParty(FIGHTS.miller, [{ kind: 'mage' }], []);
