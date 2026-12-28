'use strict';
// THE TWO ADMIRALS in the rest of the game (area 5 act 2's boss, plan 77): the line under each move's name, the shape that's left where a hit lands and what it sounds like, their colors, Tess's note, what they
// drop. Loads after everything of theirs: js/foes/admirals*.js
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { admiralred: 'She', admiralblue: 'He' });
if (typeof sfkHook === 'function') {
  const RD = ADM_RD, BL = ADM_BL, poke = (R, T2) => ['admPoke', { R, T: RD, T2: T2 || ADM_GD }], sawn = (R, n) => ['admSawn', { R, n: n || 5, T: BL }], ball = R => ['admDent', { R, T: ADM_IR }], rim = (R, a) => ['admRim', { R, a: a || 0 }], drops = ['patchedSail', 'lanternPaper', 'tinMedal', 'hullOak'];
  sfkHook('admiralred', {
    tones: RD, drops, note: "They only want one of us each. Hit her and he's on your side. Hit him and she is. If we're all on the same side, they've got nobody left but each other.",
    tells: { admExtend: '{N} points her telescope at {T}', admMark: "{N}'s ship opens fire", admInspect: '{N} has a look at {T}', admColors: '{N} slides down the sail', admCross: 'Both ships are firing',
      admSpatR: '{N} bumps into her fellow admiral', admAgree: 'The admirals read the same orders', admHats: '{N} wears both hats', admFore: 'The admirals close in from both sides', admUp: '{N} is coming down on {T}', admTurn: 'They stand back to back', admAfter: 'They both say "after you"', admGrand: 'The admirals wage war on all of you' },
    shapes: { admExtend: [poke(38), poke(44), poke(58)], admMark: ball(52), admInspect: [['admSmack', { R: 34 }], ['admSmack', { R: 34, back: true }], poke(48)], admColors: ['admTear', { R: 56, life: 0.7 }], admCross: (V, o) => o.put('admDent', { R: o.last ? 48 : 36, T: ADM_IR, T2: o.b.def.admC ? BL : RD }),
      admFore: (V, o) => (o.b.def.admF === 'R' ? o.put('admPoke', { R: 44, T: RD, back: true }) : o.put('admSawn', { R: 40, n: 5, T: BL })), admUp: ['admTear', { R: 62, life: 0.75 }], admTurn: (V, o) => { const k = o.b.def.admT; if (k !== 1) o.put('admPoke', { R: k === 2 ? 58 : 38, T: RD }); else o.put('admRim', { R: 38 }); }, admAfter: (V, o) => (o.b.def.admA === 'R' ? o.put('admPoke', { R: 56, T: RD }) : o.put('admSawn', { R: 52, n: 6, T: BL })),
      admGrand: (V, o) => { const d = o.b.def; if (d.admX) o.put('admHalfX', { R: d.admX === 2 ? 34 : 26, lean: d.admL || 1, T: d.admX === 2 ? BL : RD }); else if (d.admRope != null) o.put('admRim', { R: 34, a: 0.5, T: d.admRope ? BL : RD }); else o.put('admDent', { R: 40, T: ADM_IR, T2: d.admGun ? BL : RD }); } },
    snd: { admExtend: 'fhBlade', admMark: 'fhClub', admInspect: ['fhClub', 'fhClub', 'fhBlade'], admColors: 'fhBlade', admCross: 'fhClub', admFore: 'fhBlade', admUp: 'fhBlade', admTurn: ['fhBlade', 'fhWood', 'fhBlade', 'fhWood', 'fhBlade'], admAfter: 'fhBlade', admGrand: ['fhClub', 'fhClub', 'fhClub', 'fhClub', 'fhWood', 'fhWood', 'fhBlade', 'fhBlade', 'fhBlade', 'fhBlade', 'fhBlade', 'fhBlade'] },
    hits: { admExtend: 3, admInspect: 3, admCross: 4, admFore: 2, admTurn: 5, admAfter: 2, admGrand: 8 }, rhythm: { admExtend: 3, admMark: 3, admInspect: 3, admColors: 3, admCross: 3, admFore: 4, admUp: 3, admTurn: 3, admAfter: 6, admGrand: 3 },
  });
  sfkHook('admiralblue', {
    tones: BL, drops, note: "Watch his hands, not the wheel. It goes wherever he leans. And don't stand still while he's holding it flat.",
    tells: { admTrip: 'The wheel rolls past {T}', admRoll: '{N} is on top of the wheel', admRepel: '{N} walks at {T} with a saw', admHands: '{N} jams {T} in the wheel', admSpatB: "The wheel slips from {n}'s hands" },
    shapes: { admTrip: [rim(42), rim(46, 0.3)], admRoll: [rim(46, 0.6), ['admFlop', { R: 58, life: 0.7 }]], admRepel: [sawn(32, 4), sawn(32, 4), sawn(34, 4), sawn(56, 6)], admHands: (V, o) => (o.b.def.admH === 1 ? o.put('admLoop', { R: 30 }) : o.put('admRim', { R: 48 })) },
    snd: { admTrip: 'fhWood', admRoll: ['fhWood', 'fhClub'], admRepel: 'fhBlade', admHands: ['fhWood', 'fhClub'] }, hits: { admTrip: 2, admRoll: 2, admRepel: 4, admHands: 2 }, rhythm: { admTrip: 3, admRoll: 3, admRepel: 3, admHands: 3 },
  });
}
// the picture stays sharp behind them while they're doing something (it's soft above the fighters, and her hat's up there)
if (typeof ART !== 'undefined') for (const k of ['admiralred', 'admiralblue']) if (ART[k]) ART[k].blurK = (v, t) => { const F = View.F, a = F && F.act, t0 = F && F.arrive && F.arrive[v.u.id], on = v.u.down || (a && (a.actor === v.u || (a.adm2 && a.adm2.u === v.u))) || (t0 != null && t < t0 + 3.8) ? 0.2 : 1, d = clamp(t - (v.sfBt ?? t), 0, 0.1); v.sfBt = t; v.sfBl = (v.sfBl ?? 1) + clamp(on - (v.sfBl ?? 1), -d * 3.4, d * 1.6); return v.sfBl; };
