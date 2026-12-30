'use strict';
// THE DEALER (docs/plan/56-three-more-secret-bosses.md, section 2, step 2): the pot, the Showdown and his plain moves.
// His body, table, entrance and fall: dealer.js. The cards, dice, chips, trails and sounds: dealer-fx.js. Everything of his starts with dl.
//
// HIS RULE. Half of all damage done, by either side, also goes into a pot on his table (F.dlPot). What a fighter's own hits put in is their
// chips (F.dlSeat, by unit id, so whoever is swapped in takes over the seat). Once everyone standing has had a turn (F.dlDone) comes
// THE SHOWDOWN, outside the turn order: he throws the card that has been lying face up on the table (F.dlCard) at whoever has the most chips.
//   blocked CLEAN    the whole pot hits him, and half his stagger bar fills. The pot is empty
//   blocked, dodged  a tie: no damage, and the pot stays for next round
//   missed           the whole pot hits them, never more than DL_CAP of their full health. The pot is empty
//   Brace            is folding: their chips leave the pot and the Showdown can't go to them, until they attack again
//   everyone folded  no Showdown: he takes a cut of the pot as health, and the rest stays
// He never lies: the card on the table is the card he throws, and each suit always flies the same way, in the same time (DL_SUITS).
//   from half health   two cards lie on the table (F.dlCard, F.dlCard2). He throws both, half the pot on each (b.def.dlPart)
//   from a quarter     they lie face down (F.dlHid). He turns each one over more than half a second before it leaves his hand
//   blind throws       after the first Showdown, every card goes up face down and hang in front of them, then snap over and strike (DL_BLIND)
// Full House, his ultimate: dealer2-moves.js.
//
//   dlDeal   Deal          three cards flicked one at a time, low, middle or high. Each can go to any of them
//   dlCut    Cut the Deck  he walks up springing the deck between his hands, and whips the ribbon of cards down across one of them and back up
//   dlBones  Bones         two big bone dice bounced along the floor through one of them. What they show goes into the pot
//   dlPalm   Palm          he walks up with a hand out to shake, and the other one cuts. It takes 2 Focus and puts it in the pot
//   dlAnte   Ante          no attack: his own chips go in, and his next attack hits harder

const DL_SUITS = {          // fly: how long it is in the air. say: how it flies, for the notes
  blade: { name: 'Blade', fly: 0.26, say: 'flat and fast' },
  cup: { name: 'Cup', fly: 1.05, say: 'high and slow, and drops from above' },
  leaf: { name: 'Leaf', fly: 0.8, say: 'out wide, and in from the side' },
  stone: { name: 'Stone', fly: 0.66, skip: 0.36, say: 'low, skips off the floor once, then hits' },
};
const DL_SUIT_IDS = Object.keys(DL_SUITS);
const DL_SHARE = 0.5, DL_CAP = 0.95, DL_STAG = 0.5, DL_RAKE = 0.25, DL_PIP = 3, DL_ANTE = 30, DL_UP = 1.35, DL_PALM = 12;          // (a pip on the dice, his Ante, each Focus he palms: what they put in. Share and cap were a third and 0.7 until step 6)
const DL_MOVES = ['dlDeal', 'dlCut', 'dlBones', 'dlPalm', 'dlAnte'];
const dlIs = u => !!u && u.kind === 'dealer', dlOf = F => (F && F.units.find(u => dlIs(u) && !u.down)) || null;

// ---------------------------------------------------------------- the pot
function dlAdd(F, n, o = {}) {          // o: { who: whose chips they are, from: where they come from, how }
  n = Math.round(n); if (n <= 0) return 0; F.dlPot += n;
  if (o.who && o.who.side === 'hero') { F.dlSeat[o.who.id] = (F.dlSeat[o.who.id] || 0) + n; F.dlFold.delete(o.who.id); }
  fightEmit(F, 'dlPot', { unit: o.from || o.who || null, n, pot: F.dlPot, how: o.how || 'hit' }); return n;
}
const dlSeatOf = (F, u) => (F && F.dlSeat && F.dlSeat[u.id]) || 0;
const dlIn = F => F.living('hero').filter(h => !F.dlFold.has(h.id));
// whoever has the most chips and hasn't folded (level: whoever has more health left)
function dlTop(F) { const L = F && F.dlSeat ? dlIn(F) : []; return L.length ? L.slice().sort((a, b) => dlSeatOf(F, b) - dlSeatOf(F, a) || b.hp - a.hp || a.id - b.id)[0] : null; }
function dlNewCard(F) {
  const u = F.units.find(dlIs), fo = F.dlForce ? F.dlForce.split(',') : [], pick = L => L[Math.floor(F.rng() * L.length)];
  F.dlCard = fo[0] || pick(DL_SUIT_IDS.filter(s => s !== F.dlCard)); F.dlCard2 = u.hp <= u.hpMax / 2 ? fo[1] || pick(DL_SUIT_IDS.filter(s => s !== F.dlCard)) : null; F.dlHid = u.hp <= u.hpMax / 4;
}
const dlCards = F => (F.dlCard2 ? [F.dlCard, F.dlCard2] : [F.dlCard]);
const dlLeft = F => F.units.filter(u => !u.down && !u.passive && !u.off && !F.dlDone.has(u.id));          // (who still has a turn to come before the Showdown)
// what one card does: its share of the pot, and never more than its share of the cap
const dlPotHit = (F, t, d) => { const n = d.dlOf || (F.dlCard2 ? 2 : 1); if (d.dlPart == null && d.dl2 && n < 2) return 0; return Math.max(1, Math.min(d.dlPart != null ? d.dlPart : Math.round(F.dlPot / n), Math.round(t.hpMax * DL_CAP / n))); };

// ---------------------------------------------------------------- poses
if (typeof dlPoseAdd === 'function') {
  const A = (n, o) => dlPoseAdd(n, o), W = (n, o) => Object.assign({}, DL_POSES[n], o);
  const far = { lEx: 5, lEy: -19, lHx: 9, lHy: -20, dka: -80 };          // (the far hand at his middle with the deck in it)
  // DEAL: the deck cut, the cards fanned, then a flick from low behind his hip, from across his chest, or from behind his ear
  A('dGet', Object.assign({ ff: 7, fb: -6, drop: 1, lean: 2, tip: 8, rEx: 3, rEy: -21, rHx: 9, rHy: -22, wa: -70, face: 4, cd: 1 }, far));
  const st = Object.assign({ ff: 10, fb: -8, drop: 3, cd: 1, face: 0 }, far);
  A('dLow0', W('dGet', Object.assign({}, st, { drop: 5, lean: -2, tip: 4, rEx: -8, rEy: -20, rHx: -11, rHy: -13, wa: 150 })));
  A('dLow1', W('dGet', Object.assign({}, st, { ff: 13, drop: 6, lean: 6, tip: 4, rEx: 3, rEy: -17, rHx: 11, rHy: -17, wa: -10, cd: 0 })));
  A('dMid0', W('dGet', Object.assign({}, st, { lean: -3, tip: -2, rEx: 3, rEy: -24, rHx: -1, rHy: -31, wa: -140, lHx: 7, lHy: -17 })));
  A('dMid1', W('dGet', Object.assign({}, st, { ff: 12, lean: 5, tip: 4, rEx: 4, rEy: -25, rHx: 12, rHy: -26, wa: 0, cd: 0 })));
  A('dHigh0', W('dGet', Object.assign({}, st, { drop: 1, lean: -5, tip: -10, rEx: -7, rEy: -34, rHx: -8, rHy: -42, wa: -120 })));
  A('dHigh1', W('dGet', Object.assign({}, st, { ff: 13, drop: 4, lean: 7, tip: 8, rEx: 4, rEy: -33, rHx: 11, rHy: -34, wa: 10, cd: 0 })));
  A('dEnd', Object.assign({ ff: 7, fb: -5, drop: 1, lean: 1, tip: 4, rEx: 3, rEy: -20, rHx: 9, rHy: -22, wa: -70, face: 0 }, far));
  // CUT THE DECK: the cards springing from the high hand to the low one, all the way over there; then the ribbon
  const k = { dk: 0, face: 0, sp: 1 };
  A('kSpr', Object.assign({ ff: 7, fb: -6, drop: 1, lean: 0, tip: -2, rEx: 5, rEy: -31, rHx: 11, rHy: -37, wa: -60, lEx: 4, lEy: -19, lHx: 10, lHy: -15 }, k));
  A('kSpr2', W('kSpr', { rHx: 9, rHy: -33, lHx: 12, lHy: -20, rEy: -28, tip: 2 }));
  A('kGo', W('kSpr', { adv: 0.06, lean: 3 })); A('kWalk', W('kSpr2', { adv: 0.94, lean: 4 })); A('kStop', W('kSpr', { adv: 1, ff: 10, fb: -8, drop: 2, lean: 0 }));
  const r = { adv: 1, dk: 0, sp: 0, rl: 1, face: 0, lEx: 2, lEy: -20, lHx: 6, lHy: -18 };
  A('kBack', Object.assign({}, r, { ff: 9, fb: -11, drop: 2, lean: -5, tip: -8, rEx: -6, rEy: -34, rHx: -5, rHy: -42, wa: -140, ra: -150 }));
  A('kBack2', W('kBack', { lean: -7, tip: -10, rHx: -8, rHy: -41, ra: -172, drop: 3 }));
  A('kDown', Object.assign({}, r, { ff: 15, fb: -11, drop: 5, lean: 6, tip: 8, rEx: 3, rEy: -28, rHx: 11, rHy: -30, wa: 10, ra: 12 }));
  A('kLow', Object.assign({}, r, { ff: 15, fb: -11, drop: 7, lean: 7, tip: 12, rEx: 2, rEy: -20, rHx: 8, rHy: -15, wa: 70, ra: 62 }));
  A('kLow2', W('kLow', { drop: 8, rHx: 5, rHy: -13, rEx: -2, ra: 80, tip: 8 }));
  A('kUp', Object.assign({}, r, { ff: 15, fb: -10, drop: 3, lean: 4, tip: 0, rEx: 4, rEy: -27, rHx: 12, rHy: -30, wa: -20, ra: -2 }));
  A('kHigh', Object.assign({}, r, { ff: 12, fb: -10, drop: 0, lean: -3, tip: -10, rEx: 2, rEy: -36, rHx: 7, rHy: -43, wa: -90, ra: -98 }));
  A('kSlap', Object.assign({}, r, { rl: 0, dk: 1, ff: 9, fb: -8, drop: 2, lean: 1, tip: 6, rEx: 4, rEy: -21, rHx: 11, rHy: -23, wa: -80, ra: -98, lEx: 6, lEy: -19, lHx: 11, lHy: -20, dka: -90 }));
  // BONES: into the blanket for them, rattled by his ear, and bowled along the floor
  A('bGet', Object.assign({ ff: 5, fb: -4, lean: 0, tip: 10, rEx: -3, rEy: -20, rHx: 2, rHy: -19, wa: -60, face: 4 }, far));
  A('bShA', Object.assign({ ff: 7, fb: -6, drop: 1, lean: -1, tip: -6, rEx: 4, rEy: -27, rHx: 6, rHy: -38, wa: -80, dc: 2, face: 3 }, far)); A('bShB', W('bShA', { rHx: 8, rHy: -34, tip: -2, drop: 2 }));
  A('bOne0', Object.assign({ ff: 11, fb: -10, drop: 6, lean: -2, tip: 4, rEx: -8, rEy: -21, rHx: -12, rHy: -14, wa: 160, dc: 2, face: 0 }, far));
  A('bOne1', Object.assign({ ff: 14, fb: -11, drop: 8, lean: 8, tip: 6, rEx: 2, rEy: -16, rHx: 9, rHy: -13, wa: -10, dc: 1, face: 0 }, far));
  A('bTwo0', W('bOne0', { dc: 1, drop: 4 })); A('bTwo1', W('bOne1', { dc: 0, drop: 6, rHx: 10, rHy: -20 })); A('bSee', W('dEnd', { lean: 4, tip: 14, face: 4 }));
  // PALM: the near hand out to shake, all the way over, and held there; then the far one out of its sleeve
  const p = { dk: 0, rEx: 5, rEy: -22, rHx: 13, rHy: -23, wa: 0, lEx: -1, lEy: -20, lHx: -4, lHy: -16 };
  A('pOut', Object.assign({ ff: 7, fb: -5, lean: 1, tip: 6, face: 2 }, p)); A('pGo', W('pOut', { adv: 0.06, lean: 2 })); A('pWalk', W('pOut', { adv: 0.94, lean: 3 })); A('pStop', W('pOut', { adv: 1, ff: 9, fb: -7, drop: 1, tip: 8 }));
  A('pNod', W('pStop', { tip: 16, lean: 4, rHx: 14, rHy: -22 }));
  A('pIn', W('pStop', { drop: 4, lean: -3, tip: -2, face: 0, rHx: 6, rHy: -20, rEx: 0, lEx: -5, lEy: -18, lHx: -9, lHy: -11, cl: 1, dka: 130 }));
  A('pCut', W('pStop', { ff: 13, fb: -10, drop: 3, lean: 6, tip: 4, face: 0, rHx: -2, rHy: -19, rEx: -6, lEx: 9, lEy: -24, lHx: 15, lHy: -25, cl: 1, dka: -20 }));
  A('pCutT', W('pCut', { drop: 0, lean: 2, tip: -8, lEx: 8, lEy: -33, lHx: 8, lHy: -41, dka: -100 }));
  A('pPut', W('pStop', { ff: 8, fb: -7, lean: 0, tip: 4, face: 2, rHx: 6, rHy: -20, rEx: 1, lEx: 3, lEy: -19, lHx: 5, lHy: -19 }));
  // round to the table behind him and back (fl 0: he faces away from them), the same for ANTE and the Showdown
  const t = { fl: 0, ff: 7, fb: -5, drop: 1, lean: 4, tip: 12, face: 4 };
  A('nGet', { ff: 5, fb: -4, lean: 1, tip: 8, rEx: -2, rEy: -17, rHx: 2, rHy: -18, lEx: 3, lEy: -18, lHx: 3, lHy: -21, chp: 1, dk: 0, face: 0 });
  A('nTurn', W('nGet', { fl: 0, tip: 4 })); A('nPut', Object.assign({}, t, { drop: 2, lean: 6, rEx: -1, rEy: -18, rHx: 3, rHy: -18, lEx: 9, lEy: -22, lHx: 14, lHy: -25, chp: 1, dk: 0 }));
  A('nPush', W('nPut', { chp: 0, lHx: 15, lHy: -24, lean: 7 })); A('nRub', { ff: 6, fb: -5, lean: 1, tip: -2, rEx: 3, rEy: -20, rHx: 9, rHy: -23, wa: -60, lEx: 5, lEy: -20, lHx: 10, lHy: -22, dk: 0, face: 2 }); A('nRub2', W('nRub', { rHx: 11, rHy: -22, lHx: 8, lHy: -23 }));
  A('sTurn', Object.assign({}, t, { tip: 6, rEx: 3, rEy: -20, rHx: 9, rHy: -23, wa: -60, lEx: 6, lEy: -20, lHx: 11, lHy: -24, dka: -90 }));
  A('sSq0', W('sTurn', { drop: 2, lean: 6, tip: 12, rHx: 13, rHy: -27, lHx: 14, lHy: -27 })); A('sSq1', W('sSq0', { rHy: -24, lHy: -24, tip: 14 }));
  A('sTake', W('sSq0', { rEx: 6, rEy: -22, rHx: 16, rHy: -26, wa: -60, lHx: 8, lHy: -21, cd: 2 }));
  A('sShow', Object.assign({ ff: 6, fb: -5, drop: -1, lean: 0, tip: -4, rEx: 4, rEy: -33, rHx: 9, rHy: -42, wa: -90, cd: 2, face: 0 }, far)); A('sShow2', W('sShow', { rHy: -43, rHx: 10, tip: -2 }));
  // the four throws: side-on from his ear; underarm and up; across his body and out; low from behind him
  const w = Object.assign({}, st, { cd: 2 });
  A('sBl0', W('dGet', Object.assign({}, w, { ff: 9, fb: -12, drop: 3, lean: -7, tip: -6, rEx: -9, rEy: -30, rHx: -14, rHy: -34, wa: 180 }))); A('sBl1', W('dGet', Object.assign({}, w, { ff: 17, fb: -12, drop: 5, lean: 9, tip: 6, rEx: 4, rEy: -27, rHx: 13, rHy: -28, wa: 0, cd: 0 })));
  A('sCu0', W('dGet', Object.assign({}, w, { ff: 8, fb: -7, drop: 8, lean: 3, tip: 8, rEx: -3, rEy: -17, rHx: -3, rHy: -9, wa: 100 }))); A('sCu1', W('dGet', Object.assign({}, w, { ff: 9, fb: -8, drop: -2, lean: -2, tip: -18, rEx: 5, rEy: -35, rHx: 8, rHy: -44, wa: -90, cd: 0 })));
  A('sLe0', W('dGet', Object.assign({}, w, { ff: 11, fb: -9, drop: 4, lean: -2, tip: 8, rEx: 4, rEy: -21, rHx: -4, rHy: -23, wa: 180, lHx: 3, lHy: -16 }))); A('sLe1', W('dGet', Object.assign({}, w, { ff: 12, fb: -10, drop: 3, lean: 3, tip: -2, rEx: 5, rEy: -28, rHx: 13, rHy: -31, wa: -30, cd: 0, lHx: 5, lHy: -17 })));
  A('sSt0', W('dGet', Object.assign({}, w, { ff: 11, fb: -12, drop: 8, lean: -4, tip: 6, rEx: -9, rEy: -20, rHx: -14, rHy: -16, wa: 170 }))); A('sSt1', W('dGet', Object.assign({}, w, { ff: 17, fb: -12, drop: 9, lean: 10, tip: 2, rEx: 3, rEy: -16, rHx: 11, rHy: -15, wa: 10, cd: 0 })));
  A('sGive', W('dGet', Object.assign({}, st, { ff: 9, fb: -7, drop: 1, lean: 1, tip: 8, rEx: 4, rEy: -19, rHx: 10, rHy: -20, wa: -40, cd: 2 })));          // (the second card, out of the far hand)
  A('sLay', W('sTake', { cd: 2 })); A('sLaid', W('sLay', { cd: 0, rHx: 14, rHy: -25 }));
  A('gRake', Object.assign({}, t, { drop: 2, lean: 7, tip: 14, rEx: 5, rEy: -22, rHx: 16, rHy: -25 })); A('gRake2', W('gRake', { rHx: 8, rHy: -23, lean: 3 })); A('gShrug', W('nRub', { tip: 8, dk: 1 }));
  for (const [n, o] of [['hTurnB', { adv: 1, fl: 0 }], ['hGoB', { adv: 0.05, fl: 0, lean: 3 }], ['hBackB', { adv: 0, fl: 0 }]]) A(n, W('dEnd', o));          // (going home)
}

// ---------------------------------------------------------------- timing
// (the user, 2026-12-20: "bring up the difficulty by having various timings on attacks") every plain move has three rhythms, never the same
// one twice running. What changes is how long he waits; the flick, the swing and the flight always take the same time, so they can be read
const DL_BEATS = {
  dlDeal: [{ h: ['low', 'mid', 'high'], g: [0.6, 0.6] }, { h: ['high', 'low', 'mid'], g: [0.6, 1.1] }, { h: ['mid', 'high', 'low'], g: [1.1, 0.6] }],
  dlCut: [[0.62, 0.62], [1.05, 0.62], [0.62, 1.1]],          // from standing in front of them to the first cut, and to the second
  dlBones: [0.55, 0.9, 1.3],                                  // between the dice
  dlPalm: [0.55, 0.95, 1.4],                                  // how long the hand is held out
  dlShow: [0, 0.45, 0.95],                                    // (plan 56 step 20) how long he holds the card up before he throws it
};
const DL_FLICK = 0.4, DL_ROLL = 0.78, DL_STOP = 1.95;          // (in the air: a dealt card; a die on its way along the floor. The walk over: when he is there)
const DL_GO = k => (k === 'k' ? [[0.3, 'kSpr', 0.28], [0.44, 'kSpr2', 0.14], [0.56, 'kGo', 0.12]] : [[0.4, 'pOut', 0.36], [0.56, 'pGo', 0.14]]).concat([[DL_STOP - 0.14, k + 'Walk', DL_STOP - 0.7, 'lin'], [DL_STOP, k + 'Stop', 0.14, 'out']]);
const dlHome = T => [[T, 'hTurnB', 0.24], [T + 1.2, 'hGoB', 1.18, 'lin'], [T + 1.3, 'hBackB', 0.1], [T + 1.6, 'idle', 0.28]];
function dlBeat(F, a) {
  const m = a.actor.mem, S = m.dlBt || (m.dlBt = {}), L = DL_BEATS[a.id], n = L.length, w = S[a.id];
  let i = F.dlBeat != null ? F.dlBeat % n : w == null ? Math.floor(F.rng() * n) : Math.floor(F.rng() * (n - 1)); if (F.dlBeat == null && w != null && i >= w) i++;
  S[a.id] = i; return L[i];
}
const dlKeys = (b, keys) => { b.def = Object.assign({}, b.def, { keys }); };
const dlLead = (a, lead, o) => { a.move = Object.assign({}, a.move, o, { lead }); };
const dlOpen = (F, a) => a.blows.forEach((b, i) => { b.open = Math.max(b.L - Math.max(OPEN_MIN, F.win.good + 0.08), i ? a.blows[i - 1].L + 0.02 : a.t0); });
const dlCapOf = h => h[0].toUpperCase() + h.slice(1);
function dlDealPlan(F, a) {
  const B = dlBeat(F, a); let L = a.t0 + 1.62;
  a.blows.forEach((b, i) => {
    const h = dlCapOf(B.h[i]), g = i ? B.g[i - 1] : 0.9; if (i) L += g; b.L = L; b.def = Object.assign({}, b.def, { hgt: B.h[i] });
    dlKeys(b, [...(g > 0.9 && i ? [[-DL_FLICK - 0.42, 'dGet', 0.26]] : []), [-DL_FLICK - 0.12, 'd' + h + '0', 0.2], [-DL_FLICK, 'd' + h + '1', 0.11, 'in']]);
  }); dlOpen(F, a);
}
function dlCutPlan(F, a) {
  const [w, g] = dlBeat(F, a), S = DL_STOP, at = S + w; a.blows[0].L = a.t0 + at; a.blows[1].L = a.t0 + at + g;
  dlLead(a, [...DL_GO('k'), ...(w > 0.8 ? [[S + 0.2, 'kSpr2', 0.18], [S + 0.4, 'kStop', 0.18]] : []), [at - 0.32, 'kBack', 0.26], [at - 0.19, 'kBack2', 0.13]]);
  // (the far end of the ribbon runs 0.07 s behind the hand: the hand is down first, and the cards get there on the beat)
  dlKeys(a.blows[0], [[-0.06, 'kDown', 0.12, 'in'], [0.12, 'kLow', 0.18, 'out'], ...(g > 0.9 ? [[g - 0.35, 'kLow', 0]] : []), [g - 0.18, 'kLow2', 0.16]]);
  dlKeys(a.blows[1], [[-0.03, 'kUp', 0.12, 'in'], [0.14, 'kHigh', 0.19, 'out']]); dlOpen(F, a);
}
function dlBonesPlan(F, a) {
  const g = dlBeat(F, a), R = 1.45; a.dlPips = a.blows.map(() => 1 + Math.floor(F.rng() * 6)); a.blows[0].L = a.t0 + R + DL_ROLL; a.blows[1].L = a.t0 + R + g + DL_ROLL;
  // (the second can leave his hand before the first one lands, so the arm is all in the lead; the watching comes after)
  dlLead(a, [[0.3, 'bGet', 0.28], [0.55, 'bShA', 0.22], [0.66, 'bShB', 0.1], [0.77, 'bShA', 0.1], [0.88, 'bShB', 0.1], [0.99, 'bShA', 0.1], [R - 0.14, 'bOne0', 0.28], [R, 'bOne1', 0.13, 'in'], [R + 0.12, 'bOne1', 0],
    ...(g > 0.8 ? [[R + g - 0.46, 'bShA', 0.24]] : []), [R + g - 0.14, 'bTwo0', 0.27], [R + g, 'bTwo1', 0.13, 'in'], [R + g + 0.2, 'bTwo1', 0]]);
  dlOpen(F, a);
}
function dlPalmPlan(F, a) {
  const w = dlBeat(F, a), S = DL_STOP, at = S + w + 0.36; a.blows[0].L = a.t0 + at;
  dlLead(a, [...DL_GO('p'), [S + 0.3, 'pNod', 0.22], [S + w, 'pNod', 0], [at - 0.1, 'pIn', 0.24]]); dlOpen(F, a);
}
// the Showdown: round to the table, the deck squared on it twice, the card picked up and shown, and thrown the way its suit flies
// (2026-12-21, the user: "make him harder, some throws hidden until late") a BLIND throw: the card is still the one on the table, and it still
// strikes the way its suit always does, but it leaves his hand face down, hangs spinning in front of them for a time nobody knows, then
// snaps face up and strikes. Never at the first Showdown of a fight; after that every card is (DL_BLIND 1, the user 2026-12-21: "Make every card blind").
const DL_BLIND = 1, DL_TOSS = 0.4, DL_HANG = [0.35, 1.15], DL_FLIP = 0.1, DL_STRIKE = { blade: 0.2, cup: 0.3, leaf: 0.26, stone: 0.28 };          // (from the flip to the hit: 0.3 to 0.4 s, about a fast reaction)
const dlFlyOf = (s, hang) => (hang != null ? DL_TOSS + hang + DL_FLIP + DL_STRIKE[s] : DL_SUITS[s].fly);
const DL_SECOND = 1.25;          // (the second card leaves his hand this long after the first, or later: they land at least 0.62 s apart)
const DL_SHOW = { sq: [0.5, 0.7], take: 0.95, show: 1.4, wind: 1.95, throw: 2.12 }, DL_SUIT_POSE = { blade: 'sBl', cup: 'sCu', leaf: 'sLe', stone: 'sSt' };
function dlShowPlan(F, a) {
  const S = a.dlSuits = dlCards(F), x = dlBeat(F, a), D = Object.assign({}, DL_SHOW, { wind: DL_SHOW.wind + x, throw: DL_SHOW.throw + x }), q = DL_SUIT_POSE[S[0]], n = S.length, m = a.actor.mem, first = !m.dlShowN; m.dlShowN = (m.dlShowN || 0) + 1;
  a.dlHang = S.map(() => (F.dlBlindAll || (!first && F.rng() < DL_BLIND) ? DL_HANG[0] + F.rng() * (DL_HANG[1] - DL_HANG[0]) : null)); const f = S.map((s, i) => dlFlyOf(s, a.dlHang[i])); a.dlHid = !!F.dlHid; a.dlN = F.dlPot; a.blows = a.blows.slice(0, n);
  const gap = n > 1 ? Math.max(DL_SECOND, f[0] + 0.62 - f[1]) : 0, T = D.throw + gap, q2 = n > 1 && DL_SUIT_POSE[S[1]]; a.dlT = [a.t0 + D.throw, a.t0 + T];
  a.blows.forEach((b, i) => { b.L = a.dlT[i] + f[i]; b.def = Object.assign({}, b.def, { dlPart: i ? F.dlPot - Math.ceil(F.dlPot / 2) : Math.ceil(F.dlPot / n), dlOf: n }); });
  dlLead(a, [[0.26, 'sTurn', 0.24], [0.4, 'sSq0', 0.14], [D.sq[0], 'sSq1', 0.07, 'in'], [0.6, 'sSq0', 0.1], [D.sq[1], 'sSq1', 0.07, 'in'], [0.8, 'sSq0', 0.1], [D.take, 'sTake', 0.14], [1.04, 'sTake', 0], [D.show, 'sShow', 0.28], [1.66, 'sShow2', 0.26],
    [D.wind, q + '0', 0.28], [D.throw, q + '1', 0.11, 'in'], [D.throw + 0.14, q + '1', 0],
    ...(n > 1 ? [[T - 0.8, 'sGive', Math.min(0.26, gap - 0.95)], [T - 0.54, 'sShow', 0.22], [T - 0.36, 'sShow2', 0.16], [T - 0.16, q2 + '0', 0.19], [T, q2 + '1', 0.11, 'in'], [T + 0.14, q2 + '1', 0]] : [])]);
  dlOpen(F, a);
}

// ---------------------------------------------------------------- the moves
Object.assign(MOVES, {
  dlDeal: {
    name: 'Deal', who: 'dealer', ranged: true, spread: 'row', wild: true, delay: 1, prep: dlDealPlan,
    lead: [[0.35, 'dGet', 0.3], [0.8, 'dGet', 0]],
    blows: [0, 1, 2].map(i => ({ at: 1.62 + i * 0.6, input: 'guard', wt: 3, str: 0.62, dl: 'card', keys: [] })),
    tail: [[0.1, 'dEnd', 0.3], [0.7, 'idle', 0.34]], end: 0.75,
  },
  dlCut: {
    name: 'Cut the Deck', who: 'dealer', reach: 42, dlWalk: true, delay: 1.1, prep: dlCutPlan, lead: [],
    blows: [{ at: 2.6, input: 'guard', wt: 5, str: 0.85, dl: 'down', keys: [] }, { at: 3.2, input: 'guard', wt: 6, str: 0.95, dl: 'up', keys: [] }],
    tail: [[0.4, 'kHigh', 0], [0.62, 'kSlap', 0.18, 'in'], [0.8, 'kSlap', 0], ...dlHome(1.05)], end: 2.7,
  },
  dlBones: {
    name: 'Bones', who: 'dealer', ranged: true, delay: 1, prep: dlBonesPlan, lead: [],
    blows: [{ at: 2.2, input: 'guard', wt: 5, str: 0.8, dl: 'die', keys: [] }, { at: 3, input: 'guard', wt: 5, str: 0.8, dl: 'die', keys: [] }],
    tail: [[0.2, 'bSee', 0.3], [0.95, 'bSee', 0], [1.25, 'idle', 0.3]], end: 1.3,
  },
  dlPalm: {
    name: 'Palm', who: 'dealer', reach: 30, dlWalk: true, delay: 1, prep: dlPalmPlan, lead: [],
    aimAt: F => F.living('hero').slice().sort((a, b) => b.focus - a.focus || b.hp - a.hp)[0],
    blows: [{ at: 2.9, input: 'guard', wt: 6, str: 1.05, dl: 'palm', keys: [[0, 'pCut', 0.1, 'in'], [0.12, 'pCutT', 0.12, 'out']] }],
    tail: [[0.4, 'pCutT', 0], [0.7, 'pPut', 0.28], ...dlHome(1.0)], end: 2.65,
  },
  dlAnte: {
    name: 'Ante', who: 'dealer', hint: 'His next attack hits harder', ranged: true, bare: true, blows: [], delay: 0.9,
    lead: [[0.32, 'nGet', 0.3], [0.5, 'nGet', 0], [0.7, 'nTurn', 0.18], [0.98, 'nPut', 0.24], [1.06, 'nPush', 0.08], [1.3, 'nPush', 0], [1.58, 'nRub', 0.26], [1.72, 'nRub2', 0.12], [1.86, 'nRub', 0.12], [2.15, 'idle', 0.28]], tail: [], end: 2.15,
  },
  dlShow: {
    name: 'The Showdown', who: 'dealer', ranged: true, delay: 1, prep: dlShowPlan, noCounter: true, lead: [],
    blows: [{ at: 2.4, input: 'guard', wt: 12, str: 1, big: true, dl: 'show', keys: [] }, { at: 3.9, input: 'guard', wt: 12, str: 1, big: true, dl: 'show', dl2: true, keys: [] }],
    tail: [[0.5, 'dEnd', 0.3], [0.95, 'dEnd', 0], [1.2, 'sTurn', 0.22], [1.42, 'sLay', 0.2], [1.52, 'sLaid', 0.08], [1.66, 'sLaid', 0], [1.95, 'idle', 0.27]], end: 1.95,
  },
  dlFolded: {
    name: 'Everyone Folds', who: 'dealer', hint: 'He takes some of the pot and heals', ranged: true, bare: true, blows: [], delay: 1,
    lead: [[0.26, 'sTurn', 0.24], [0.55, 'gRake', 0.26], [0.85, 'gRake2', 0.28], [1.0, 'gRake2', 0], [1.3, 'gShrug', 0.26], [1.6, 'gShrug', 0], [1.85, 'idle', 0.24]], tail: [], end: 1.85,
  },
});

// ---------------------------------------------------------------- his mind
function dlAi(F, u) {
  if (F.dlTry) return F.dlTry; const m = u.mem, H = F.living('hero'), top = Math.max(0, ...H.map(h => h.focus || 0)), big = F.dlPot > Math.max(...H.map(h => h.hpMax)) * 0.4; m.dlN = (m.dlN || 0) + 1;
  const L = [['dlDeal', 1.3], ['dlCut', 1.2], ['dlBones', big ? 1.6 : 0.8], ['dlPalm', top >= 2 ? 0.5 + 0.15 * top : 0], ['dlAnte', m.dlN > 1 && !big && !u.dlUp && m.dlN - (m.dlAnteN || -9) > 3 ? 1.1 : 0]].filter(q => q[1] > 0 && q[0] !== m.last);
  let r = F.rng() * L.reduce((s, q) => s + q[1], 0), id = L[0][0]; for (const q of L) { r -= q[1]; if (r < 0) { id = q[0]; break; } }
  if (id === 'dlAnte') m.dlAnteN = m.dlN; return (m.last = id);
}
KITS.dealer = { pickY: 34, topBar: true, name: 'The Dealer', art: 'dealer', bossy: true, hp: 18000, stats: { str: 47, mag: 10, def: 12, res: 12, spd: 42, eva: 0 }, stagger: 40, weak: [], resist: [],
  moves: DL_MOVES.concat('dlShow'), ai: dlAi,
  onLand(F, a, b, r) {
    const t = a.target, u = a.actor, clean = r.g === 'clean' && b.key === 'act', stopped = r.g === 'clean' || (b.key === 'dodge' && r.inTime), k = b.def.dl;
    if (k === 'die') dlAdd(F, a.dlPips[b.i] * DL_PIP, { from: t, how: 'die' });
    if (k === 'palm' && !stopped && !b.sidestep && !t.down) { const n = Math.min(2, Math.floor(t.focus || 0)); if (n > 0) { t.focus -= n; fightEmit(F, 'dlPalmed', { unit: t, n }); dlAdd(F, n * DL_PALM, { from: t, how: 'palm' }); } }
    if (k === 'show') {
      const n = b.def.dlPart, how = clean ? 'back' : r.inTime ? 'tie' : 'house';
      if (clean) {
        const was = u.hp; F.dlQuiet = true; fightHurt(F, u, n); F.dlQuiet = false; const d = was - u.hp; F.stats.dealt += d; if (d > F.stats.best) { F.stats.best = d; F.stats.bestBy = [a.target.kind, 'counter']; }
        if (!u.down && u.stagMax && !u.broken) u.stag = Math.min(u.stagMax - 0.01, u.stag + u.stagMax * DL_STAG / b.def.dlOf);          // (the block itself adds a little more, and that can daze him)
      }
      if (how !== 'tie') { const left = F.dlPot - n, k = left / Math.max(1, F.dlPot); F.dlPot = left; if (left <= 0) F.dlSeat = {}; else for (const i in F.dlSeat) F.dlSeat[i] = Math.round(F.dlSeat[i] * k); }
      b.dlHow = how; fightEmit(F, 'dlPaid', { unit: t, by: u, how, n, i: b.i, pot: F.dlPot });
    }
  } };
FIGHTS.dealer = { name: 'The Dealer', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'dealer', x: 452, y: FIGHT_Y }] };
for (const s of DL_SUIT_IDS) FIGHTS['dealer' + dlCapOf(s)] = Object.assign({}, FIGHTS.dealer, { dlForce: s });          // (test fights: that suit every time)
for (const [n, f] of [['CupBlade', 'cup,blade'], ['LeafStone', 'leaf,stone']]) FIGHTS['dealer' + n] = Object.assign({}, FIGHTS.dealer, { dlForce: f });
if (typeof withParty === 'function') FIGHTS.dealerAct = withParty(FIGHTS.dealer, [{ kind: 'mage' }]);

// ---------------------------------------------------------------- his rule, round the engine
{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0(def, o), u = dlOf(F); if (!u) return F;
    F.dlForce = def.dlForce || ''; F.dlPot = 0; F.dlSeat = {}; F.dlFold = new Set(); F.dlDone = new Set(); dlNewCard(F);
    // its place on the turn strip: after the last of those who haven't had a turn yet
    const card = Object.assign(Object.create(u), { dlStrip: true, id: 100 + u.id, stance: null, name: 'The Showdown' });          // (a stand-in for him, so the auto-battle can weigh it like any turn of his)
    F.extraClock = () => {
      const a = F.act, acting = !!a && a.id === 'dlShow'; if (!dlOf(F)) return null; if (acting) return { card, acting, at: Infinity, wait: Infinity };
      const L = dlLeft(F).filter(q => q !== F.turn || F.phase === 'gap'), d = dlOf(F); if ((d.broken || d.skip || (typeof fxHelpless === 'function' && fxHelpless(d))) && !L.includes(d)) L.push(d);          // (dazed: it waits until he has got up)
      // Once everyone has played, fightNextTurn resolves the Showdown
      // before a regular turn even when that fighter is ready at this instant.
      const at = L.length ? Math.max(F.now, ...L.map(q => q.next)) + 1e-6 : F.now - 1e-6;
      return { card, at, wait: Infinity };
    };
    return F;
  };
  const fh0 = fightHurt;
  fightHurt = function (F, u, dmg) {
    if (!F.dlSeat || F.dlQuiet || !dlOf(F) || (F.act && F.act.id === 'dlShow')) return fh0(F, u, dmg);
    const was = u.hp, r = fh0(F, u, dmg), n = Math.max(0, was - u.hp), a = F.act;
    if (n > 0) dlAdd(F, Math.max(1, n * (a && a.id === 'dlHouse' ? 1 : DL_SHARE)), u.side === 'enemy' ? { who: a ? (a.actor.side === 'hero' ? a.actor : a.target && a.target.side === 'hero' ? a.target : null) : null, from: u } : { from: u });
    return r;
  };
  // what is in the pot is what the card does: no armour, no luck
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) {
    if (d && d.dl === 'show') return from.dlF ? dlPotHit(from.dlF, to, d) : 1;
    return fd0(from, to, d, m, dlIs(from) && from.dlUp && d && d.dl ? (mul == null ? 1 : mul) * DL_UP : mul, K);
  };
  // a tie: blocked in time is as good as stopped
  const cg0 = cqGuarded;
  cqGuarded = function (F, a, b, dmg, g) { if (a && a.id === 'dlShow' && (g === 'good' || g === 'clean')) return 0; return cg0(F, a, b, dmg, g); };
  const fb0 = fightBrace;
  fightBrace = function (F, u) {
    if (F.dlSeat && u.side === 'hero' && dlOf(F)) { const n = dlSeatOf(F, u); F.dlPot = Math.max(0, F.dlPot - n); delete F.dlSeat[u.id]; F.dlFold.add(u.id); fightEmit(F, 'dlFold', { unit: u, n, pot: F.dlPot }); }
    return fb0(F, u);
  };
  const fs0 = fightStart;
  fightStart = function (F, actor) { if (dlIs(actor)) actor.dlF = F; return fs0.apply(this, arguments); };
  const up0 = fightUpdate;
  fightUpdate = function (F) {
    const a = F.act;
    if (a && dlIs(a.actor) && F.dlSeat) {
      if (a.id === 'dlAnte' && !a.dlPut && F.t >= a.t0 + 1.06) { a.dlPut = true; a.actor.dlUp = true; a.actor.dlUpBy = a; dlAdd(F, DL_ANTE, { from: a.actor, how: 'ante' }); }
      if (a.id === 'dlFolded' && !a.dlPut && F.t >= a.t0 + 0.8) { const u = a.actor, n = Math.round(F.dlPot * DL_RAKE), h = Math.min(u.hpMax - u.hp, n); a.dlPut = true; F.dlPot -= n; u.hp += h; fightEmit(F, 'dlRake', { unit: u, n, pot: F.dlPot }); if (h) fightEmit(F, 'heal', { unit: u, heal: h }); }
      if (a.id === 'dlShow' && a.done && !a.dlNew && F.t >= a.lastL + 1.5) { a.dlNew = true; dlNewCard(F); fightEmit(F, 'dlLaid', { unit: a.actor, suit: dlCards(F).join(',') }); }
    }
    return up0(F);
  };
  const en0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act, u = a.actor; en0(F); if (!F.dlSeat) return;
    if (dlIs(u) && u.dlUp && u.dlUpBy !== a && a.id !== 'dlShow' && a.id !== 'dlFolded') u.dlUp = false;
    if (a.id === 'dlShow' || a.id === 'dlFolded') { if (a.id === 'dlShow' && !a.dlNew) { dlNewCard(F); fightEmit(F, 'dlLaid', { unit: u, suit: dlCards(F).join(',') }); } F.dlDone.clear(); F.dlFold.clear(); } else if (!a.free) F.dlDone.add(u.id);
  };
  const em0 = fightEmit;
  fightEmit = function (F, type, data) { if (type === 'lost' && F.dlDone && data.unit) F.dlDone.add(data.unit.id); return em0(F, type, data); };
  const nt0 = fightNextTurn;
  fightNextTurn = function (F) {
    const u = F.dlDone && !F.over && dlOf(F);
    if (u && F.dlDone.size && !dlLeft(F).length && !u.broken && !u.skip && !(typeof fxHelpless === 'function' && fxHelpless(u))) {
      const t = dlTop(F); F.turn = u; fightStart(F, u, t ? 'dlShow' : 'dlFolded', t || F.living('hero')[0]); F.act.free = F.act.hasted = true; return;
    }
    return nt0(F);
  };
}
