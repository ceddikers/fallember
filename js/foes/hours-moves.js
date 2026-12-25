'use strict';
// THE SMALL HOURS, what the six of them share: rules (docs/plan/82, section 1; 2026-12-25)
//
// Six people who died and aren't having it. A number and one small gold clock hand is all they have in common.
//   HRS[kind] = { h: the hour they died, name }      hrsHour(kind)
// Their arrival, their mark and the way they fall asleep are drawn in hours-fx.js. Each has files of their own.
const HRS = {
  odile: { h: 1, name: 'Odile' }, brack: { h: 2, name: 'Brack' }, otto: { h: 3, name: 'Otto' },
  nell: { h: 4, name: 'Nell' }, gunnar: { h: 5, name: 'Gunnar' }, hester: { h: 6, name: 'Hester' },
};
const HRS_WORD = ['', "ONE O'CLOCK", "TWO O'CLOCK", "THREE O'CLOCK", "FOUR O'CLOCK", "FIVE O'CLOCK", "SIX O'CLOCK"], hrsHour = k => (HRS[k] ? HRS[k].h : 0);
