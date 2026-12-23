'use strict';
// THE HARBOUR TOWN'S STAFF IN THE REST OF THE GAME (area 4 act 2, plan 75): the line under each move's name, the shape that's left where a hit lands,
// their colours, Tess's notes, icons, what they drop. Loads after all of them. js/foes/{porter,laundress,bellboy,cook,barber,nightclerk,bathhand,band}*.js

const TWN_ON = typeof document !== 'undefined';
const twnPut = (T, o) => { if (T) Object.assign(T, o); };
if (typeof EnPaint !== 'undefined') for (const f of TWN_SHAPES) f();
// (js/giveway.js: whoever an enemy walks through on its way to somebody else hops back. When one of these has come for one fighter only, that fighter stays put:
// it was hopping away from the very hand that had come to pick it up)
if (TWN_ON && typeof View !== 'undefined') { const G = () => { if (typeof GiveWay === 'undefined' || GiveWay.twn) return; GiveWay.twn = true; const g0 = GiveWay.taken; GiveWay.taken = function (V, a, v, t) { if (v.u.lndPeg || a.tw && a.blows.length && a.blows.every(b => b.twFor === v.u) || a.tw && a.move.carryAll) return false; return g0.apply(this, arguments); }; }; const r0 = View.reset; View.reset = function () { G(); return r0.apply(this, arguments); }; }
if (typeof FOE_TONES !== 'undefined') twnPut(FOE_TONES, { nightclerk: ["#4e3008", "#8a5414", "#d09030", "#f0c058", "#fff2b0"] });

// ---------------------------------------------------------------- the Night Clerk
if (typeof FOE_TELLS !== 'undefined') Object.assign(FOE_TELLS, {
  nckKey: '{N} takes out his keys', nckSign: '{N} needs your signature', nckFloor: '{N} is going up', nckRing: '{N} calls the staff on all of you', nckFee: '{N} adds up what you owe', nckHall: '{N} lays the carpet under everyone', nckOut: '{N} shows you to your room', nckDoors: '{N} opens the whole hotel on all of you',
});
if (typeof FOE_SHAPES !== 'undefined') {
  const NCK_BOARD = ['#241008', '#54301a', '#8c5630', '#bc8450', '#ecc890']; const K = (V, o) => { const n = o.b.def.nk; if (n === 'up') o.put('enKey', { R: 50, a: -0.6 }); else if (n === 'jab') o.put('enPierce', { R: 42 }); else if (n === 'slap') o.put('enHand', { R: 40, T: TWN_EN.linen }); else if (n === 'kick') o.put('enCrack', { R: 42, T: TWN_EN.blue }); else if (n === 'smash') o.put('enKey', { R: 54, a: 0.7 }); else if (n === 'wrap') o.put('enWhorl', { R: 36, T: TWN_EN.cream }); else if (n === 'ink') o.put('enBlot', { R: 34, T: TWN_EN.blue }); else if (n === 'tear') o.put('enTear', { R: 52, T: TWN_EN.cream }); else if (n === 'door' || n === 'leaf') o.put('enDoor', { R: 46, T: TWN_EN.wood }); else if (n === 'rug') o.put('enRug', { R: 46, T: TWN_EN.red }); else if (n === 'fall') o.put('a4Splint', { R: 48, y: 'floor', n: 7, fan: 2.7, T: NCK_BOARD, life: 0.85 }); else if (n === 'tall') o.put('a4Splint', { R: o.last ? 66 : 48, y: 'floor', n: o.last ? 9 : 7, fan: 2.9, wide: o.last ? 1.3 : 1, T: NCK_BOARD, life: o.last ? 1 : 0.8 }); else if (n === 'leap') o.put('enCrack', { R: 46, T: TWN_EN.blue }); else o.put('enKey', { R: 46, a: n === 'up' ? -0.8 : n === 'down' ? 0.6 : 0.1 }); };
  for (const id of KITS.nightclerk.moves) FOE_SHAPES[id] = K;
}
if (typeof FOE_HITS !== 'undefined') twnPut(FOE_HITS, { nckRing: 'one each, and one for every room key', nckFee: 'one, and one for every room key', nckHall: 'one each' });
if (typeof ELITE_KIND !== 'undefined') ELITE_KIND.nightclerk = true;
if (typeof DROPS_OF !== 'undefined') DROPS_OF.nightclerk = ['brassButton', 'candleEnd', 'roomKey'];
if (typeof STEPPE_FOES !== 'undefined') STEPPE_FOES.push('nightclerk');
if (typeof ARCHER_NOTES !== 'undefined') ARCHER_NOTES.nightclerk = "If you end up with one of his keys, block him clean and he takes it back. Three of them and you're going through the floor.";
clbIcons(A => { A.nckIn = { pal: { a: '#fff2b0', b: '#e8ac38', c: '#8a4c10' }, rows: ['.aab...', 'a...b..', 'a...b..', '.bbbc..', '...bc..', '...bbc.', '...bbc.'] }; });
if (typeof clbStatuses === 'function') { const s0 = clbStatuses; clbStatuses = function (F, u, add) { s0(F, u, add); nckStatuses(F, u, add); }; }

// ---------------------------------------------------------------- the Bath Attendant: hot is rose and amber, cold is blue, and the marks they leave say so too
if (typeof FOE_TONES !== 'undefined') twnPut(FOE_TONES, { bathhand: ['#4a2438', '#9c5468', '#dc9484', '#fcd0a4', '#fff0d0'] });
if (typeof FOE_TELLS !== 'undefined') Object.assign(FOE_TELLS, {
  bthBucket: '{N} swings the bucket', bthScrub: '{N} thinks you missed a spot', bthStones: '{N} shovels hot stones', bthPlunge: '{N} picks you up gently', bthWhip: '{N} wrings out a towel', bthBreath: '{N} breathes in for all of you', bthRinse: '{N} rinses everyone', bthBig: '{N} gives all of you a bath',
});
if (typeof FOE_SHAPES !== 'undefined') {
  const HOT = ['#4a2438', '#9c5468', '#dc9484', '#fcd0a4', '#fff0d0'], COLD = ['#0e2c50', '#2060a0', '#409cd4', '#80ccf0', '#d4f2ff'], SOAP = ['#2c3c60', '#54709c', '#8ca8d0', '#c4d8f0', '#f0f8ff'], WHIP = ['#14244c', '#2c5094', '#5080c0', '#88b0e0', '#c8e0f8'], SUDS = ['#24345c', '#4c68a0', '#88a8d8', '#c0dcf8', '#ffffff'], WD = TWN_EN.wood;
  const K = (V, o) => { const n = o.b.def.bt; if (n === 'bucket') o.put('enHoop', { R: 46, T: WD }); else if (n === 'water') o.put('enPour', { R: 40, T: HOT }); else if (n === 'scrub') o.put('enScrub', { R: 36, n: 2, T: SOAP }); else if (n === 'scrubB') o.put('a4Suds', { R: 46, T: SUDS, life: 0.95 }); else if (n === 'stone') o.put('enFlare', { R: 40 }); else if (n === 'plunge') o.put('a4Crown', { R: 52, y: 'floor', dy: -16, T: ['#0c2040', '#1c5490', '#3c90cc', '#80ccf0', '#e0f8ff'], life: 0.9, x: o.u.x + (o.g === 'hit' ? 34 : 0) }); else if (n === 'whip') o.put('enSnap', { R: 40, T: WHIP }); else if (n === 'whip2') o.put('enSnap', { R: 56, T: WHIP, up: true }); else if (n === 'breath') o.put('a4Shot', { R: 36, y: 'floor', dy: -14, T: ['#4a2438', '#a05868', '#e09484', '#f0b898', '#fcdcc0'], life: 0.8 }); else if (n === 'rinse') o.put('enSplash', { R: 44, T: COLD }); else if (n === 'wave') o.put('enCurl', { R: o.b.def.big ? 62 : 52, T: HOT }); else if (n === 'tap') o.put('enPour', { R: o.last ? 78 : 48, T: COLD }); };
  for (const id of KITS.bathhand.moves) FOE_SHAPES[id] = K;
}
if (typeof ELITE_KIND !== 'undefined') ELITE_KIND.bathhand = true;
if (typeof DROPS_OF !== 'undefined') DROPS_OF.bathhand = ['goodLinen', 'candleEnd', 'roomKey'];
if (typeof STEPPE_FOES !== 'undefined') STEPPE_FOES.push('bathhand');
if (typeof ARCHER_NOTES !== 'undefined') ARCHER_NOTES.bathhand = "The hot water isn't the bad part. If you're still steaming when the cold comes, that's the bad part. Block the hot stuff and she's just a lady with a bucket.";
clbIcons(A => { A.bthHot = { pal: { a: '#fff0d0', b: '#f8a878', c: '#c8506c' }, rows: ['.a..a..', '..a..a.', '.a..a..', '.......', 'bbbbbbb', '.cbbbc.', '..ccc..'] }; });
if (typeof clbStatuses === 'function') { const s0 = clbStatuses; clbStatuses = function (F, u, add) { s0(F, u, add); bthStatuses(F, u, add); }; }

// ---------------------------------------------------------------- the Porter
if (typeof FOE_TONES !== 'undefined') twnPut(FOE_TONES, { porter: ['#3c1c08', '#8c5420', '#cc8c40', '#f8d48c', '#fff6d8'] });
if (typeof FOE_TELLS !== 'undefined') Object.assign(FOE_TELLS, {
  ptrTake: '{N} would like to carry that for you', ptrBacks: '{N} is coming through, all of you', ptrHat: '{N} has some hatboxes', ptrTrunk: '{N} puts the trunk down', ptrTop: '{N} is losing his balance',
});
if (typeof FOE_SHAPES !== 'undefined') {
  const K = (V, o) => { const n = o.b.def.pt; if (n === 'pluck') o.put('enTag', { R: 40 }); else if (n === 'bump') o.put('enBelly', { R: 46, T: TWN_EN.blue }); else if (n === 'hat') o.put('enLid', { R: 40, T: TWN_EN.red }); else if (n === 'jack') o.put('enSpring', { R: 44, T: TWN_EN.red }); else if (n === 'trunk') o.put('a4Splint', { R: 50, y: 'floor', dy: -4, a: -Math.PI * 0.68, fan: 2.1, n: 7, wide: 1.15, dir: o.dir < 0 ? 1 : -1, T: ['#241008', '#5c3418', '#9c6430', '#c89050', '#f0d090'], life: 0.8 }); else if (n === 'pile') o.put('enPile', { R: 58, T: TWN_EN.brass }); else if (n === 'last') o.put('enLid', { R: 38, T: TWN_EN.blue }); };
  for (const id of KITS.porter.moves) FOE_SHAPES[id] = K;
}
if (typeof DROPS_OF !== 'undefined') DROPS_OF.porter = ['brassButton', 'goodLinen', 'roomKey'];
if (typeof STEPPE_FOES !== 'undefined') STEPPE_FOES.push('porter');
if (typeof ARCHER_NOTES !== 'undefined') ARCHER_NOTES.porter = "Every attack knocks a bag off him. Never mind his health, count the bags. When the last one goes, the whole lot comes down on his head and you get your charm back.";
clbIcons(A => { A.ptrBags = { pal: { a: '#fff2b0', b: '#cc8c40', c: '#8c4c20', d: '#2c9080' }, rows: ['..aaa..', '..a.a..', '.ddddd.', '.ddddd.', 'bbbabbb', 'ccccccc', 'bbbbbbb'] }; A.ptrHas = { pal: { a: '#ffffff', b: '#ff9cd0', c: '#e03c94', d: '#d8dcec' }, rows: ['d.....d', '.d.a.d.', '..aab..', '.aabbc.', '..bcc..', '.d.c.d.', 'd.....d'] }; });
if (typeof clbStatuses === 'function') { const s0 = clbStatuses; clbStatuses = function (F, u, add) { s0(F, u, add); ptrStatuses(F, u, add); }; }

// ---------------------------------------------------------------- the Barber
if (typeof FOE_TONES !== 'undefined') twnPut(FOE_TONES, { barber: ['#3c0a14', '#8c1c2c', '#d83c40', '#ff9484', '#fff0ec'] });
if (typeof FOE_TELLS !== 'undefined') Object.assign(FOE_TELLS, {
  brbChair: '{N} has a chair free', brbLather: '{N} whips up some foam', brbTrim: '{N} takes a little off the top', brbShave: '{N} sharpens his razor', brbPole: '{N} picks up his pole', brbTowel: '{N} has a towel, a hot one',
});
if (typeof FOE_SHAPES !== 'undefined') {
  const ST = ['#1c2844', '#405c88', '#7898c0', '#b4cce4', '#ecf6ff'], SUD = ['#24345c', '#4c68a0', '#88a8d8', '#c0dcf8', '#ffffff'], A = [-0.9, 0.5, -0.15, 1.1, -0.5, 0.2];
  const K = (V, o) => { const n = o.b.def.bb; if (n === 'cape') o.put('enCape', { R: 46 }); else if (n === 'foam') o.put('a4Suds', { R: 34, T: SUD, life: 0.7 }); else if (n === 'foamB') o.put('a4Suds', { R: 46, T: SUD, life: 0.95 }); else if (n === 'snip') { const i = o.i; o.put('enSnip', { R: 22, T: ST, a: A[i % 6], x: o.u.x + [-6, 8, 0, 7, -8, 2][i % 6], dy: 28 - [38, 30, 42, 24, 34, 28][i % 6] }); } else if (n === 'cut') o.put('enSnip', { R: 60, T: ST, a: 0.7 }); else if (n === 'shave') o.put('enShave', { R: 52, T: ST }); else if (n === 'jab' || n === 'over') o.put('enStripe', { R: n === 'over' ? 56 : 42, T: TWN_EN.blue }); else if (n === 'kick') o.put('enCrack', { R: 44, T: TWN_EN.blue }); else if (n === 'towel') o.put('a4Shot', { R: 32, y: 'floor', dy: -14, T: ['#4a2438', '#a05868', '#e09484', '#f0b898', '#fcdcc0'], life: 0.7 }); else if (n === 'slap') o.put('enSlap', { R: 44, T: TWN_EN.red }); };
  for (const id of KITS.barber.moves) FOE_SHAPES[id] = K;
}
if (typeof FOE_RHYTHM !== 'undefined') FOE_RHYTHM.brbTrim = 2;
if (typeof DROPS_OF !== 'undefined') DROPS_OF.barber = ['goodLinen', 'brassButton', 'roomKey'];
if (typeof STEPPE_FOES !== 'undefined') STEPPE_FOES.push('barber');
if (typeof ARCHER_NOTES !== 'undefined') ARCHER_NOTES.barber = "Once you're in his chair he forgets about the rest of us. Block the last cut of the razor clean and he lets you up. You'll look better, too.";
clbIcons(A => { A.brbIn = { pal: { a: '#ff9484', b: '#d03c40', c: '#e8ac38', d: '#8c1c2c' }, rows: ['.bab...', '.bab...', '.bab...', '.bbbbb.', '.dbbbd.', '...c...', '.ccccc.'] }; A.brbFoam = { pal: { a: '#ffffff', b: '#d8e2f4', c: '#8094bc' }, rows: ['..aa...', '.aaaba.', 'aabaabb', 'abaabbc', '.abbbc.', '..bcc.a', 'a......'] }; });
if (typeof clbStatuses === 'function') { const s0 = clbStatuses; clbStatuses = function (F, u, add) { s0(F, u, add); brbStatuses(F, u, add); }; }

// ---------------------------------------------------------------- the Laundress
if (typeof FOE_TONES !== 'undefined') twnPut(FOE_TONES, { laundress: ['#1a2c58', '#30509a', '#98b4e8', '#dfe8ff', '#ffffff'] });
if (typeof FOE_TELLS !== 'undefined') Object.assign(FOE_TELLS, {
  lndHang: '{N} shakes out a clean sheet', lndWring: '{N} wrings a sheet into a rope', lndBeat: '{N} beats the dust out of you', lndSnap: '{N} has some long johns to dry', lndDry: '{N} looks for a spare peg',
});
if (typeof FOE_SHAPES !== 'undefined') {
  const CN = ['#4c2a0c', '#84501c', '#b88038', '#dcac60', '#f4dca8'], WR = ['#182448', '#2c4688', '#5878b8', '#88a4d8', '#c4d4f0'], DU = ['#3c3028', '#645240', '#8c7658', '#b09870', '#ccb48c'], RD = TWN_EN.red, SH = { sheet: ['enBillow', { R: 48, T: WR }], side: ['enWrung', { R: 44, T: WR }], crack: ['enWrung', { R: 58, arch: true, T: WR }], beat1: ['enCane', { R: 40, T: CN, D: DU, a: 0 }], beat2: ['enCane', { R: 42, T: CN, D: DU, a: -0.5 }], beat3: ['enCane', { R: 52, T: CN, D: DU, a: 0.4 }], boot: ['enBoot', { R: 34, T: RD }], boots: ['enBoot', { R: 52, T: RD, two: true }], grab: ['enPegged', { R: 42 }] };
  const K = (V, o) => { const S = SH[o.b.def.ld]; if (!S) return; const p = Object.assign({}, S[1]); if (o.b.def.ld === 'boot') { p.dy = [6, -10, -2][o.i % 3]; } if (p.a != null && o.dir > 0) p.a = Math.PI - p.a; o.put(S[0], p); }; for (const id of KITS.laundress.moves) FOE_SHAPES[id] = K;
}
if (typeof DROPS_OF !== 'undefined') DROPS_OF.laundress = ['goodLinen', 'candleEnd', 'roomKey'];
if (typeof STEPPE_FOES !== 'undefined') STEPPE_FOES.push('laundress');
if (typeof ARCHER_NOTES !== 'undefined') ARCHER_NOTES.laundress = "Watch the shadows, they swing when she swings. Block the last hit clean and the sheet comes down on whoever threw it. Or let Ash burn it.";
clbIcons(A => { A.lndSheet = { pal: { a: '#fff0d0', b: '#dcb494', c: '#a8848c', d: '#a4703c' }, rows: ['d.d.d.d', 'aabaaba', 'aabaaba', 'abbaabc', 'aabaabc', 'abbabbc', 'bc.bc.c'] }; A.lndPeg = { pal: { a: '#ffe0a8', b: '#dcac6c', c: '#8c5428', d: '#e8ecf8' }, rows: ['..aa...', '..ab...', '..ab...', '.dddd..', '..ab...', '.a..b..', '.c..c..'] }; });
if (typeof clbStatuses === 'function') { const s0 = clbStatuses; clbStatuses = function (F, u, add) { s0(F, u, add); lndStatuses(F, u, add); }; }

// ---------------------------------------------------------------- the Cook
if (typeof FOE_TONES !== 'undefined') twnPut(FOE_TONES, { cook: ['#6c2408', '#c8581c', '#f09438', '#f8c060', '#fff0b8'] });
if (typeof FOE_TELLS !== 'undefined') Object.assign(FOE_TELLS, {
  ckkTaste: '{N} wants you to try the soup', ckkMallet: '{N} makes the meat tender', ckkFlip: '{N} picks up his biggest pan', ckkOrder: '{N} throws plates at the whole table', ckkServe: '{N} feeds everyone on his side',
});
if (typeof FOE_SHAPES !== 'undefined') {
  const WD = ['#3c1c0c', '#7c4420', '#c08448', '#ecc488', '#fff0d0'], CH = ['#283c74', '#4c6ca8', '#8ca8d4', '#c8d8f0', '#f4f8ff'], BL = ['#1c3470', '#30509a', '#4c78cc', '#8cb0f0', '#c8dcff'], IR = ['#24242e', '#444858', '#8890a4', '#d0d8e8', '#ffffff'], SH = { soup: ['enSlop', { R: 42 }], bonk: ['a4Crown', { R: 46, y: 'floor', dy: -20, T: ['#4c1808', '#90340c', '#c8601c', '#e8a048', '#fce0a0'], life: 0.75 }], pat: ['enWaffle', { R: 26, n: 2, T: WD }], wham: ['enWaffle', { R: 40, T: WD }], scoop: ['enFlip', { R: 46, T: IR }], catch: ['enSizzle', { R: 48 }], plate: ['enPlate', { R: 42, T: CH, B: BL }], dinner: ['enStew', { R: 44, T: ['#4c1808', '#90340c', '#c8601c', '#e8a048', '#fce0a0'] }] };
  const K = (V, o) => { const S = SH[o.b.def.ck]; if (!S) return; const p = Object.assign({}, S[1]); if (o.b.def.ck === 'pat') p.dy = o.i % 2 ? 8 : -6; if (o.b.def.ck === 'catch') p.dy = -8; o.put(S[0], p); }; for (const id of KITS.cook.moves) FOE_SHAPES[id] = K;
}
if (typeof FOE_RHYTHM !== 'undefined') FOE_RHYTHM.ckkOrder = 3;
if (typeof DROPS_OF !== 'undefined') DROPS_OF.cook = ['goodLinen', 'brassButton', 'candleEnd'];
if (typeof STEPPE_FOES !== 'undefined') STEPPE_FOES.push('cook');
if (typeof ARCHER_NOTES !== 'undefined') ARCHER_NOTES.cook = "Watch the pot, not him. Once it goes gold they all eat, and then they all hit harder. Hit him with two big moves before his next turn and it goes over on his own side.";
clbIcons(A => { A.ckkPot = { pal: { a: '#ffe49c', b: '#f4a040', c: '#8890a4', d: '#444858', e: '#24242e' }, rows: ['..a.b..', '.b...a.', 'cabbabc', 'dcdddcd', 'ddddddd', '.ddede.', '..eee..'] }; A.ckkBump = { pal: { a: '#ffe49c', b: '#f4a040', c: '#8890a4', d: '#444858' }, rows: ['a......', 'ba.cc..', '.bacdc.', '..cddd.', '.cdddd.', '..ddd..', '...d...'] }; A.ckkFed = { pal: { a: '#ffffff', b: '#c0c8dc', c: '#f4a040', d: '#c8581c', e: '#68b44c' }, rows: ['..a.a..', '.a.a...', '.cecdc.', 'aaaaaaa', 'babbbab', '.bbbbb.', '..bbb..'] }; });
if (typeof clbStatuses === 'function') { const s0 = clbStatuses; clbStatuses = function (F, u, add) { s0(F, u, add); ckkStatuses(F, u, add); }; }

// ---------------------------------------------------------------- the Bell Boy
if (typeof FOE_TONES !== 'undefined') twnPut(FOE_TONES, { bellboy: ['#4c0c24', '#a41c38', '#f0605c', '#ffb09c', '#ffffff'] });
if (typeof FOE_TELLS !== 'undefined') Object.assign(FOE_TELLS, {
  blbFront: '{N} calls for somebody else', blbRight: '{N} is in a terrible hurry', blbRoom: "{N} doesn't know what's in there", blbDoor: '{N} goes round and round you',
});
if (typeof FOE_SHAPES !== 'undefined') {
  const SV = ['#1c2840', '#405478', '#7c94b8', '#b8cce4', '#f0f8ff'], BR = ['#4c2404', '#8c500c', '#c48820', '#e8bc54', '#fbeab0'], FE = ['#3c4868', '#6c7c9c', '#a4b4cc', '#d8e4f0', '#ffffff'], BK = ['#5c2004', '#a84c08', '#d88420', '#ecb84c', '#fbe8a8'];
  const SH = { ding: ['enDing', { R: 40, T: BR, dy: -24 }], tray1: ['enTray', { R: 36, T: SV, a: 1.4, fl: 0.6 }], tray2: ['enTray', { R: 38, T: SV, a: 0.1, fl: 0.3, dy: 14 }], tray3: ['a4Gong', { R: 38, T: SV, life: 0.8 }], gull: ['enFluff', { R: 38, T: FE }], peck: ['enPeck', { R: 30, T: BK }], dive: ['enPeck', { R: 46, T: BK, n: 3 }], tap: ['enTap', { R: 30 }], trip: ['enTrip', { R: 46 }] };
  const K = (V, o) => { const S = SH[o.b.def.bl]; if (!S) return; const p = Object.assign({}, S[1]), k = o.b.def.bl; if (k === 'tap') { p.sd = o.i % 2 ? -1 : 1; p.dy = [-8, 4, -2, 8][o.i % 4]; } if (k === 'peck') p.a = o.dir < 0 ? Math.PI : 0; if (k === 'dive') p.a = o.dir < 0 ? Math.PI * 0.66 : Math.PI * 0.34; if (k === 'gull' || k === 'peck' || k === 'dive') p.dy = -8; if (/^tray/.test(k) && o.dir > 0) p.a = Math.PI - p.a; o.put(S[0], p); }; for (const id of KITS.bellboy.moves) FOE_SHAPES[id] = K;
}
if (typeof DROPS_OF !== 'undefined') DROPS_OF.bellboy = ['brassButton', 'roomKey', 'goodLinen'];
if (typeof STEPPE_FOES !== 'undefined') STEPPE_FOES.push('bellboy');
if (typeof ARCHER_NOTES !== 'undefined') ARCHER_NOTES.bellboy = "He hides the first time you go for him, so hit him twice. Block that bell clean or he'll have the next one on you before you've got it off your head. On his own he runs himself out of breath.";
clbIcons(A => { A.blbHide = { pal: { a: '#f0605c', b: '#a41c38', c: '#f8c89c', d: '#1a1428', e: '#8890a4' }, rows: ['eee.aa.', 'eeeabba', 'eeecccc', 'eeedcdc', 'eeecccc', 'eeeabba', 'eee.bb.'] }; A.blbSolo = { pal: { a: '#fffbe0', b: '#ffdc70', c: '#e8a828', d: '#a86410', e: '#5c2c04' }, rows: ['...b...', '..ddd..', '.abccd.', '.abccd.', 'abcccdd', 'ddddddd', '.eeeee.'] }; });
if (typeof clbStatuses === 'function') { const s0 = clbStatuses; clbStatuses = function (F, u, add) { s0(F, u, add); blbStatuses(F, u, add); }; }

// ---------------------------------------------------------------- the House Band
if (typeof FOE_TONES !== 'undefined') twnPut(FOE_TONES, { bandfiddle: ['#4c1408', '#a03c10', '#f08c34', '#ffd088', '#fff6dc'], bandcello: ['#141c50', '#2c4490', '#5c84dc', '#a8ccff', '#ffffff'], banddrum: ['#4c0c18', '#a0202c', '#e85048', '#ffa890', '#fff0e4'] });
if (typeof FOE_TELLS !== 'undefined') Object.assign(FOE_TELLS, {
  bndBow: '{N} hops in and saws at you', bndPluck: '{N} pulls the strings right back', bndSolo: '{N} gets to his favourite part', bndLow: '{N} plays it down through the floor', bndWalk: "{N}'s chair goes for a walk", bndSpike: '{N} gets up', bndRoll: '{N} plays on whatever is in front of him', bndRim: '{N} has a joke for you', bndBass: '{N} takes the big drum off', bndLast: 'All three of them play their last song to everyone',
});
if (typeof FOE_SHAPES !== 'undefined') {
  const S = BND_IN && { VR: ['#3c1008', '#843010', '#c86c24', '#e8a860', '#f8e0b0'], GT: ['#6c4020', '#a87840', '#d8b078', '#f0dcb0', '#fffaf0'], DP: ['#101840', '#24407c', '#4c70bc', '#8cb0e8', '#e0ecff'], BS: ['#4c2404', '#84480c', '#bc8420', '#e4b84c', '#f8ecb8'], RD: ['#3c0a14', '#841c28', '#c04040', '#e88c78', '#fcd8c8'], WD: ['#30160a', '#683a1a', '#a87038', '#d4a870', '#f4deb4'], ST: ['#283048', '#58688c', '#a8b8d8', '#e0ecff', '#ffffff'] };
  const SH = { saw1: ['enSaw', { R: 58, T: S.VR, a: 0.42, n: 3 }], saw2: ['enSaw', { R: 58, T: S.VR, a: -0.5, n: 3 }], saw3: ['enSaw', { R: 54, T: S.VR, a: 0.62, n: 3, two: 1 }], pluck: ['enTwang', { R: 34, T: S.GT }], slide: ['enStave', { R: 34, T: S.VR }], high: ['enStave', { R: 46, T: S.VR, up: 1 }], low: ['enLow', { R: 42, T: S.DP }], leg: ['enChair', { R: 50, T: S.WD }], legs: ['enChair', { R: 34, T: S.WD, all: 1 }], spike: ['enNeedle', { R: 44, T: ['#1c2038', '#3c4668', '#6c7c9c', '#a0b0cc', '#dce8f4'] }], tick: ['enTick', { R: 46, T: S.BS }], rolled: ['enTick', { R: 48, T: S.RD, n: 7, a: -Math.PI / 2 }], clash: ['a4Gong', { R: 34, T: ['#4c2404', '#84480c', '#b8741c', '#dca03c', '#f4d480'], life: 0.8 }], over: ['enTread', { R: 34, T: S.RD }], boom: ['enBoom', { R: 50, T: S.RD }],
    lbow: ['enWaltz', { R: 40, T: S.VR, a: 0.9, w: 3.4, fl: 0.8 }], lbow2: ['enWaltz', { R: 40, T: S.VR, a: 2.8, w: 3.4, fl: 0.8, tl: 0.2 }], lcel: ['enWaltz', { R: 46, T: S.BS, a: 2.2, w: 4.2, fl: 0.42 }], lcel2: ['enWaltz', { R: 46, T: S.BS, a: 2.9, w: -3.4, fl: 0.5, dy: 12 }], ldrum: ['enBoom', { R: 40, T: S.RD }], ldip: ['enNeedle', { R: 44, T: S.VR, dy: 6 }], lend: ['enGrand', { R: 54, T: S.VR }] };
  const K = (V, o) => { const k = o.b.def.bn, Q = SH[k]; if (!Q) return; const p = Object.assign({}, Q[1]); if (k === 'saw1' || k === 'saw2' || k === 'saw3') { if (o.dir > 0) p.a = Math.PI - p.a; } if (k === 'tick') { p.a = -Math.PI / 2 + (o.i % 2 ? -0.7 : 0.7); p.dy = -14 + (o.i % 3) * 5; p.dx = o.i % 2 ? -5 : 5; } if (k === 'over') p.sd = o.i ? 1 : -1; if (k === 'slide') p.sd = o.i ? -1 : 1; o.put(Q[0], p); }; for (const k in BND_IN) for (const id of KITS[k].moves) FOE_SHAPES[id] = K;
}
if (typeof ELITE_KIND !== 'undefined') for (const k in BND_IN) ELITE_KIND[k] = true;
if (typeof DROPS_OF !== 'undefined') { DROPS_OF.bandfiddle = ['candleEnd', 'brassButton', 'roomKey']; DROPS_OF.bandcello = ['goodLinen', 'brassButton', 'roomKey']; DROPS_OF.banddrum = ['brassButton', 'candleEnd', 'roomKey']; }
if (typeof STEPPE_FOES !== 'undefined') STEPPE_FOES.push('bandfiddle', 'bandcello', 'banddrum');
if (typeof ARCHER_NOTES !== 'undefined') Object.assign(ARCHER_NOTES, { bandfiddle: "Tap your foot. Everything they do comes in on the beat. While all three play they're quicker, so pick one and put him down.", bandcello: "Block everything in one go of his, clean, and he loses his place and stops playing. Then they all slow down. And if he ever stands up, get ready.", banddrum: "He speeds up when he's drumming on you, so don't rush the first one. Leave one of them till last and he'll play for all three, and that's the worst of it." });
clbIcons(A => { A.bndTime = { pal: { a: '#fff6dc', b: '#ffd088', c: '#f08c34', d: '#a03c10' }, rows: ['..aaaaa', '..bbbbb', '..b...b', '..b...b', 'ccb.ccb', 'cdb.cdb', '.d...d.'] }; A.bndOff = { pal: { a: '#e8ecf4', b: '#a8b4cc', c: '#6c7894', r: '#f0605c' }, rows: ['r..aa.r', '.r.b.r.', '..rbr..', '...r...', '.crbr..', '.r.c.r.', 'r.....r'] }; });
if (typeof clbStatuses === 'function') { const s0 = clbStatuses; clbStatuses = function (F, u, add) { s0(F, u, add); bndStatuses(F, u, add); }; }

// ---------------------------------------------------------------- where they're fought, until the town has its own place
if (TWN_ON && typeof FIELDS !== 'undefined' && !FIELDS[TWN_FIELD]) for (const k in FIGHTS) if (FIGHTS[k].field === TWN_FIELD) FIGHTS[k].field = FIELDS.nightsquare ? 'nightsquare' : FIGHTS.hero ? 'yard' : FIGHTS[k].field;
