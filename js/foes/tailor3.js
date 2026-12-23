'use strict';
// THE TAILOR's last poses (the move: tailor3-moves.js). From skT on the skirt is off: black trousers, black boots, and somebody about two thirds the size.
{
  const P = TLR_POSES, b = (o, from = TLR_BASE) => Object.assign({}, from, o), F0 = { tp: 0 }, C = { ...F0, bh: 1, lf: 1 };
  // ---- one seam, found with a thumb, and the thread pulled right out of it; the waist in both hands; round, off, and up
  P.skN = b({ ...F0, sm: 3, lean: 8, tip: 28, drop: 3, rHx: 11, rHy: -24, lHx: 4, lHy: -27, lf: 1, ff: 6, fb: -6 }); P.skU = b({ ...F0, sm: 3, lean: -3, tip: 6, rHx: 29, rHy: -50, lHx: 3, lHy: -26, lf: 1, ff: 7, fb: -7, sf: 0.2 }); P.skN2 = b({ rHx: 9, rHy: -20, lean: 11, drop: 4 }, P.skN); P.skU2 = b({ rHx: 30, rHy: -68, lean: -9, tip: -8, sf: 0.6 }, P.skU);
  P.skG = b({ ...F0, sm: 3, lean: 13, tip: 18, drop: 8, rHx: 12, rHy: -20, lHx: -9, lHy: -21, ff: 11, fb: -11, sf: 0.3 }); P.skR = b({ ...F0, sm: 3, lean: -14, tip: -4, drop: 6, rHx: -12, rHy: -34, lHx: -22, lHy: -40, ff: 15, fb: -14, sf: 1.4 });
  P.skD = b({ ...F0, sm: 3, lean: 20, tip: 8, drop: 14, rHx: -6, rHy: -14, lHx: -20, lHy: -20, ff: 18, fb: -15 }); P.skT = b({ ...F0, sm: 3, op: 1, lean: -9, tip: -30, drop: 0, rHx: 15, rHy: -80, lHx: -4, lHy: -79, ff: 9, fb: -8, ffy: 2, fby: 6 }); P.skL = b({ ...F0, sm: 3, op: 1, lean: 2, tip: -20, rHx: 22, rHy: -36, lHx: -20, lHy: -38, ff: 5, fb: -5 });
  // ---- the cuts: from under; down across; straight down out of the air; and flat, all of their weight behind it
  P.ucR = b({ ...C, lean: 5, drop: 5, sa: -6, so: 20, rHx: 8, rHy: -39, ff: 12, fb: -11, go: 0 });
  P.uc1a = b({ ...C, lean: -3, tip: -2, drop: 13, sa: -34, so: 40, rHx: 4, rHy: -37, ff: 18, fb: -17 }); P.uc1 = b({ ...C, lean: 13, tip: -10, drop: 6, sa: -26, so: 0, rHx: 18, rHy: -41, ff: 21, fb: -18, fby: 4 });
  P.uc2a = b({ ...C, lean: -14, tip: -6, drop: 1, sa: 24, so: 46, rHx: 3, rHy: -44, ff: 12, fb: -14, fby: 5 }); P.uc2 = b({ ...C, lean: 23, tip: 8, drop: 11, sa: 33, so: 0, rHx: 19, rHy: -44, ff: 24, fb: -19 });
  P.uc3a = b({ ...C, lean: 8, tip: 14, drop: 0, sa: 50, so: 46, rHx: 10, rHy: -44, ff: 10, fb: -9, ffy: 14, fby: 17 }); P.uc3 = b({ ...C, lean: 27, tip: 14, drop: 16, sa: 56, so: 0, rHx: 20, rHy: -46, ff: 20, fb: -18 });
  P.uc4a = b({ ...C, lean: -22, tip: -8, drop: 9, sa: 4, so: 50, rHx: -8, rHy: -39, ff: 17, fb: -20 }); P.uc4 = b({ ...C, lean: 27, tip: 4, drop: 12, sa: 5, so: 0, rHx: 21, rHy: -36, ff: 29, fb: -26 });
  // ---- the thread through the handles, held up and pulled to see that it holds
  P.usB = b({ ...F0, lean: -8, drop: 3, sa: 90, rHx: 14, rHy: -43, lHx: -14, lHy: -44, ff: 9, fb: -10, nd: 0 }); P.usN = b({ ...F0, lf: 1, lean: 5, tip: 20, sa: 78, rHx: 25, rHy: -40, lHx: 27, lHy: -49, ff: 7, fb: -7, nd: 0 }); P.usN2 = b({ ...F0, lean: -8, tip: 4, drop: 4, sa: 62, rHx: 20, rHy: -42, lHx: -24, lHy: -52, ff: 11, fb: -12 });
  // ---- the stitches: through; up from the floor; down on it; round and through; and the big one
  const S = { ...F0, lf: 1, sa: 0 };
  P.us1a = b({ ...S, lean: -12, tip: -2, drop: 9, sa: 4, rHx: -9, rHy: -36, lHx: 8, lHy: -40, ff: 15, fb: -17 }); P.us1 = b({ ...S, lean: 29, tip: -4, drop: 11, sa: 2, rHx: 29, rHy: -33, lHx: 18, lHy: -35, ff: 28, fb: -25 });
  P.us2a = b({ ...S, lean: 12, tip: -14, drop: 18, sa: -30, rHx: 3, rHy: -26, lHx: 14, lHy: -31, ff: 20, fb: -13 }); P.us2 = b({ ...S, lean: 8, tip: -20, drop: 1, sa: -34, rHx: 27, rHy: -40, lHx: 18, lHy: -33, ff: 15, fb: -15, ffy: 2, fby: 6 });
  P.us3a = b({ ...S, lean: 6, tip: 14, sa: 60, rHx: 11, rHy: -68, lHx: 4, lHy: -72, ff: 9, fb: -12, ffy: 15, fby: 19 }); P.us3 = b({ ...S, lean: 28, tip: 14, drop: 17, sa: 46, rHx: 30, rHy: -36, lHx: 21, lHy: -40, ff: 19, fb: -20 });
  P.us4a = b({ ...S, lean: 4, tip: 2, drop: 7, sa: 172, rHx: -13, rHy: -36, lHx: -5, lHy: -40, ff: 8, fb: -7, fby: 6 }); P.us4 = b({ ...S, lean: 25, tip: 0, drop: 9, sa: -8, rHx: 30, rHy: -42, lHx: 19, lHy: -40, ff: 25, fb: -22, fby: 5 });
  P.us5a = b({ ...S, lean: -10, tip: 0, drop: 12, sa: 6, rHx: -4, rHy: -38, lHx: 12, lHy: -40, ff: 19, fb: -19 }); P.us5b = b({ ...S, lean: -25, tip: -4, drop: 16, sa: 2, rHx: -18, rHy: -40, lHx: 1, lHy: -41, ff: 23, fb: -21 }); P.us5 = b({ ...S, lean: 33, tip: -4, drop: 13, sa: 0, rHx: 32, rHy: -34, lHx: 20, lHy: -34, ff: 33, fb: -29 });
  // ---- the last: set; opened as far as their arms go; leaning on it; back; shut
  P.ucW = b({ ...C, go: 1, lean: 5, sa: -4, so: 10, rHx: 9, rHy: -39 }); P.ulS = b({ ...C, lean: 3, tip: 2, drop: 7, sa: 0, so: 6, rHx: 10, rHy: -39, ff: 16, fb: -15 }); P.ulO = b({ ...C, lean: -7, tip: -8, drop: 11, sa: 0, so: 34, rHx: 6, rHy: -40, ff: 21, fb: -20 }); P.ulH = b({ ...C, lean: 9, tip: 2, drop: 13, sa: 0, so: 25, rHx: 13, rHy: -38, ff: 23, fb: -20 }); P.ulB = b({ ...C, lean: -17, tip: -10, drop: 13, sa: 0, so: 38, rHx: 0, rHy: -41, ff: 21, fb: -24 }); P.ulX = b({ ...C, lean: 26, tip: 6, drop: 15, sa: 0, so: 0, rHx: 19, rHy: -37, ff: 29, fb: -27 });
  P.ulJ = b({ ...C, lean: 16, tip: 14, drop: 11, sa: 4, so: 1, rHx: 14, rHy: -36, ff: 23, fb: -20 }); P.ulE = b({ ...F0, sm: 1, lean: -2, tip: -24, drop: 1, sa: 90, rHx: 19, rHy: -41, lHx: -14, lHy: -36, ff: 5, fb: -5 }); P.skR2 = b({ ...F0, sm: 1, sa: 90, lean: -5, tip: -2, drop: 4, rHx: 18, rHy: -40, lHx: -16, lHy: -24, ff: 9, fb: -8, sf: 1.4 });
  for (const k of 'skR skD skT skL ucR uc1a uc1 uc2a uc2 uc3a uc3 uc4a uc4 usB usN usN2 us1a us1 us2a us2 us3a us3 us4a us4 us5a us5b us5 ucW ulS ulO ulH ulB ulX ulJ ulE'.split(' ')) P[k].sx = 1;
}
