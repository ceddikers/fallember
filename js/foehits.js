'use strict';
// How many times an enemy's move really hits (polish, 2026-12-23), for the moves whose own list of blows doesn't say: they are planned when
// they start (one blow a fighter, a chain cut short, a pass that only does more at a gallop). The Archive counted the list, so Six-Shot's
// Three Shots said "1 hit". Counted by playing every move against three fighters with nobody blocking. A new move needs a line here only if
// what lands differs from its blows. 0: it does no damage.
const FOE_HITS = {
  dwStorm: 4, sg2Sweep: 3, bwPeal: 5, bw2Wrong: 3, sxNoon: 5, cqSling: 7, cqHay: 9, nobLeg1: 6, nobHandful: 11, nobBat: 5, nobBig: 12, nobHang: 7,
  nobDrop: 9, nobEdge: 15, nobPalmA: 3, nobWhole: 27, nobLast: 8, cdrFling: 1, amFangs: 2, cwHere: 4, cwAll: 5, cwKeep: 0, cwThin: 0, fgMirror: 1, bw2Last: 3,
  vgKind: 1, nobBluff: 0, nobRug: 9, nobBook: 9, nobCut: 3, nobBack: 10, toadBelch: 1, mrpReap: 1, cwTwo: 4, cwRound: 4, cwLast: 7, sg2Herd: 4,
  saCrush: 3, saSeam: 6, sxTwo: 2, sxChange: 1, nobPebble: 4, nobMine: 3, nobRoad: 9, nobMay: 11, nobRide: 6, nobSeat: 12, nobKeep: 21, wickRules: 3,
  ouPass: '1 to 3', cwGuard: 3, cwRest: 4, cwRaise: 0, cwAsk: 0, dwFeathers: 3, sg2Breath: 3, rbCall: 1, bw2Pend: 3, saHorizon: 11, saWell: 6,
  saWorld: 3, ikCarp: 3, ikScroll: 6, sxThree: 3, sxFan: 6, nobStones: 4, nobKnock: 5, nobUp: 12, nobHalf: 12, nobWhich: 9, nobWristA: 4, ntHaul: 1,
  syTimber: 3, cnrScatter: 3, apJoin: 2, dlShow: 1, cwFront: 3, cwSong: 5, cwSing: 5,
};
const foeHits = id => { const n = id in FOE_HITS ? FOE_HITS[id] : MOVES[id].blows.length; return !n ? 'no damage' : n + (n === 1 ? ' hit' : ' hits'); };
