'use strict';
// SIMON'S FOUR LAST MOVES (2026-12-29, docs/plan/91-every-move-again-simon.md): what they do and how he stands in them. Triple Axel 33, Black Ice 38, Party of One 43 and Brilliant (an
// ultimate) 48. What's seen of the first three: js/plus/simon-end-axel.js, -ice.js and -party.js, on the normal stage (PtK, js/plus/party-kit.js). Brilliant is a film: simon-end-brilliant.js.
{
  const learn = (id, lv, m) => { MOVES[id] = Object.assign({ who: 'duelist', noCut: true, reach: 46 }, m); (m.ult ? ARTS.duelist.ults : ARTS.duelist.skills).push(id); LEARN.duelist[id] = { lv }; };
  learn('tripleAxel', 33, {
    name: 'Triple Axel', cost: 4, delay: 1.25, power: 0.72, kind: 'press', sweep: true, markBuild: true,
    hint: 'Carry one enemy up into the air, then drop onto it with the sword.',
    note: 'Each Clean turn adds 1 Mark. A Good drop adds 1, and a Clean drop adds 2.',
    lead: [[0.14, 'ready', 0.12]],
    blows: [
      { at: 1.05, input: 'q', wt: 5, str: 1.35, mark: 1, wind: -0.14, sfx: 'windA', keys: [[0, 'spCut', 0.06, 'in']] },
      { at: 1.8, input: 'q', wt: 5, str: 1.45, mark: 1, wind: -0.14, sfx: 'windA', keys: [[0, 'axA', 0.06, 'in']] },
      { at: 2.55, input: 'q', wt: 6, str: 1.6, mark: 1, wind: -0.14, sfx: 'windA', keys: [[0, 'axA', 0.06, 'in']] },
      { at: 4.1, input: 'q', wt: 14, str: 4.7, mark: 2, wind: -0.2, sfx: 'windC', thrust: true, keys: [[0, 'fxPtUp', 0.06, 'in']] },
    ],
    tail: [[1.3, 'home', 0.3]], end: 1.5,
  });
  learn('blackIce', 38, {
    name: 'Black Ice', cost: 5, delay: 1.4, power: 0.62, kind: 'press', all: true, sweep: true, markBuild: true,
    hint: 'Turn the floor to ice and skate through every enemy.',
    note: 'Each clean hit adds 1 Mark to every enemy.',
    lead: [[0.2, 'ready', 0.16]],
    blows: [
      { at: 1.7, input: 'q', all: true, wt: 5, str: 1.15, mark: 1, wind: -0.14, sfx: 'windA', keys: [[0, 'spCut', 0.06, 'in']] },
      { at: 2.6, input: 'q', all: true, wt: 5, str: 1.2, mark: 1, wind: -0.14, sfx: 'windA', keys: [[0, 'spCut', 0.06, 'in']] },
      { at: 3.5, input: 'q', all: true, wt: 6, str: 1.35, mark: 1, wind: -0.14, sfx: 'windA', keys: [[0, 'siA', 0.06, 'in']] },
      { at: 4.7, input: 'q', all: true, wt: 14, str: 3.4, mark: 1, wind: -0.2, sfx: 'windC', keys: [[0, 'dsSkid', 0.06, 'in']] },
    ],
    tail: [[1.5, 'home', 0.3]], end: 1.7,
  });
  learn('partyOfOne', 43, {
    name: 'Party of One', cost: 5, delay: 1.3, kind: 'press', string: true, blink: 0.5,
    hint: 'Spend all Marks. Each key adds a copy of Simon to the attack.',
    note: 'The last hit gains 50% damage per Mark.',
    lead: [[0.08, 'ready', 0.07], [0.42, 'ulBow', 0.26]],
    blows: [
      { at: 0.5, input: 'string', beat: true, wt: 0, keys: [[0, 'ulBow', 0.05]] },
      { at: 1.5, input: 'auto', wt: 7, str: 1.7, wind: -0.1, sfx: 'windA', keys: [[0, 'spCut', 0.05, 'in']] },
      { at: 2.75, input: 'auto', wt: 15, str: 2.9, reap: 0.5, wind: -0.2, sfx: 'windC', body: true, keys: [[0, 'dsSal', 0.05, 'in']] },
    ],
    tail: [[1.5, 'home', 0.3]], end: 1.7,
  });
}

// ---------------------------------------------------------------- how he stands (page only)
if (typeof DUEL_POSES !== 'undefined' && typeof SiM !== 'undefined') SiM.P({
  // TRIPLE AXEL. Backwards along his own line, looking over his shoulder; round, onto the other foot; up; turning (his legs crossed, arms in), and the cut each turn gives; the top, everything open, upside
  // down; point first; and out of it, backwards, on one foot
  taBk: { from: 'abIn', fl: 1, adv: 0, ff: 3, fb: -15, fby: 8, drop: 4, lean: 5, tip: 1, rEx: -5, rEy: -21, rHx: -13, rHy: -20, wa: 176, lEx: 7, lEy: -22, lHx: 15, lHy: -23, wb: 0 },
  taRd: { from: 'taBk', fl: 0, ff: 6, fb: -13, fby: 5, drop: 6, lean: 2, tip: 2, rEx: -6, rEy: -18, rHx: -13, rHy: -14, wa: 160, lEx: 6, lEy: -20, lHx: 13, lHy: -22, wb: -10 },
  taCr: { from: 'axCr', ff: 9, fb: -4, drop: 9, lean: 5, tip: 6, rEx: -5, rEy: -14, rHx: -10, rHy: -8, wa: 148, lEx: -5, lEy: -16, lHx: -11, lHy: -12, wb: 150 },
  taUp: { from: 'fxRise', bk: 0, fl: 0, air: 0, ff: 7, ffy: 11, fb: -4, fby: 0, drop: -1, lean: 2, tip: -10, rEx: 6, rEy: -26, rHx: 14, rHy: -30, wa: -46, lEx: -6, lEy: -20, lHx: -13, lHy: -16, wb: 170 },
  taA: { from: 'axA', air: 0, ff: 3, ffy: 6, fb: -1, fby: 1, drop: 2 }, taB: { from: 'axA', air: 0, ff: 3, ffy: 6, fb: -1, fby: 1, drop: 2, fl: 1 },
  taCut: { from: 'spCut', ff: 3, ffy: 5, fb: -5, fby: 2, drop: 1, lean: 5, tip: 4, rEx: 8, rEy: -21, rHx: 16, rHy: -21, wa: -4 }, taCutF: { from: 'spCutF', ff: 3, ffy: 6, fb: -4, fby: 2, drop: 1, lean: 4, tip: 2, rHx: 12, rHy: -15, wa: 48 },
  taTop: { from: 'spA', ff: 2, fb: -2, fby: 0, drop: -1, lean: 0, tip: 8, rEx: 7, rEy: -24, rHx: 15, rHy: -27, wa: -14, lEx: -7, lEy: -24, lHx: -15, lHy: -27, wb: 194 },
  taTop2: { from: 'taTop', ff: 4, ffy: 6, fb: -2, rHy: -29, wa: -22, lHy: -29 },
  taDv: { from: 'spTk', ff: 1, fb: 0, fby: 1, drop: -2, tip: 0, rEx: 2, rEy: -28, rHx: 2, rHy: -36, wa: -90, lEx: -1, lEy: -28, lHx: 1, lHy: -35, wb: -90 }, taDvB: { from: 'taDv', fl: 1 },
  taLn: { from: 'abEnd', ff: 3, fb: -17, fby: 12, drop: 4, lean: 5, tip: -2, rEx: 7, rEy: -23, rHx: 15, rHy: -25, wa: -12, lEx: -9, lEy: -22, lHx: -17, lHy: -24, wb: 196 }, taLn2: { from: 'taLn', fby: 14, drop: 2, tip: -7, rHy: -27, wa: -18, lHy: -26 },
  taTg: { from: 'taLn', ff: 5, fb: -10, fby: 3, drop: 6, lean: -4, tip: -6, rEx: 1, rEy: -20, rHx: -4, rHy: -20, wa: -6, lEx: -8, lEy: -20, lHx: -14, lHy: -17, wb: 180 },
  taSt: { from: 'ready' },

  // BLACK ICE. A tap of the toe; long low strides; leaning right over, his free hand on the ice; round behind them the other way; low and turning; flat out; his skates sideways, sat back against it
  biUp: { from: 'spA', adv: 0, ff: 6, ffy: 5, fb: -1, fby: 0, drop: 1, lean: -1, tip: 8, rEx: -6, rEy: -20, rHx: -11, rHy: -15, wa: 150, lEx: 5, lEy: -20, lHx: 10, lHy: -17, wb: 30 }, biTap: { from: 'biUp', ff: 8, ffy: 0, drop: 2, tip: 12, lHy: -14 },
  biS1: { from: 'fcGlide', adv: 0, ff: 13, fb: -15, fby: 7, drop: 6, lean: 10, tip: 7, rEx: -4, rEy: -19, rHx: -11, rHy: -14, wa: 170, lEx: 8, lEy: -18, lHx: 14, lHy: -13, wb: 30 }, biS2: { from: 'biS1', ff: 8, ffy: 0, fb: -4, fby: 4, drop: 7, rHx: -14, rHy: -17, lHx: 5, lHy: -10 },
  biLow: { from: 'spCut', adv: 0, ff: 14, fb: -10, fby: 0, drop: 10, lean: 9, tip: 12, rEx: 8, rEy: -21, rHx: 16, rHy: -22, wa: -16, lEx: 5, lEy: -12, lHx: 9, lHy: -2, wb: 80 }, biLowG: { from: 'biLow', rEx: -4, rEy: -20, rHx: -10, rHy: -16, wa: 168 },
  biSit: { from: 'siA', adv: 0, drop: 11, lean: 3, rHx: 15, rHy: -14, wa: 2 }, biSitB: { from: 'siB', adv: 0, drop: 11, lean: 3, rHx: 15, rHy: -14, wa: 2 },
  biStop: { from: 'dsSkid', adv: 0, bk: 0, fl: 0, ff: 15, ffy: 0, fb: 2, fby: 0, drop: 9, lean: -9, tip: -8, rEx: -6, rEy: -18, rHx: -13, rHy: -20, wa: 196, lEx: 3, lEy: -20, lHx: 11, lHy: -19, wb: -20 },
  biStand: { from: 'idle', adv: 0, ff: 3, fb: -3, drop: 0, lean: -1, tip: -6, rEx: 5, rEy: -17, rHx: 8, rHy: -11, wa: 58, lEx: -5, lEy: -17, lHx: -4, lHy: -11, wb: 90 }, biKn: { from: 'biStand', ff: 9, fb: -6, drop: 7, lean: 4, tip: 14, rEx: 7, rEy: -14, rHx: 12, rHy: -7, wa: 62, lEx: -4, lEy: -15, lHx: -3, lHy: -10 },

  // PARTY OF ONE. The bow; what each of them stands in; all the swords up; through; their backs to it; the flick; and his cuff
  poBow: { from: 'ulBow', adv: 0 }, poUp: { from: 'flour', adv: 0, tip: -12, rHx: 3, rHy: -41, wa: -88 }, poGo: { from: 'spCut', adv: 0 }, poBack: { from: 'biStand', tip: -4, wa: 40 },
  poFlG: { from: 'biStand', drop: 4, tip: 6, rEx: 6, rEy: -15, rHx: 5, rHy: -9, wa: 110 }, poFl: { from: 'biStand', drop: 1, tip: -8, rEx: -4, rEy: -22, rHx: -11, rHy: -22, wa: 188 },
  poAr: { from: 'gl', adv: 0 }, poSal: { from: 'flour', adv: 0, rHx: 6, rHy: -31, wa: -86, lHx: -9, lHy: -20 }, poLu: { from: 'ba', adv: 0 }, poToe: { from: 'spA', adv: 0, ff: 0, fb: 1, fby: 9, drop: -2, tip: 0 }, poEnd: { from: 'abEnd', adv: 0 }, poBal: { from: 'baHop', adv: 0, air: 0, drop: 3 }, poHi: { from: 'fxHi', adv: 0, bk: 0, air: 0, ff: 6, fb: -5 }, poSit: { from: 'siA', adv: 0 },
  poCuf: { from: 'biStand', tip: 8, rEx: 4, rEy: -19, rHx: 4, rHy: -16, wa: 70, lEx: -3, lEy: -19, lHx: 3, lHy: -17, wb: 10 }, poWave: { from: 'biStand', tip: -4, lEx: -7, lEy: -24, lHx: -13, lHy: -31, wb: 240 },
});
