'use strict';
// THE ENEMIES OF THE LONG PIER IN THE REST OF THE GAME (area 4 act 3, plan 75): the line under each move's name, the shape that's left where a hit lands and what
// it sounds like, their colours, Tess's notes, what they drop. Loads after all of them (sfkHook: js/foes/shore-hooks.js).

// ---------------------------------------------------------------- the Signalman
sfkHook('signalman', {
  elite: true, tones: ['#101a38', '#2c5cb0', '#f0504c', '#ffd44c', '#ffffff'], drops: ['fogGlass', 'tarRope', 'lampOil'],
  note: "He tells you what's coming. Every time! Red up is quick, blue across is slow. And it's the same one of us he goes for every time he does it. Write it down.",
  tells: { sgmRed: '{N} puts the red flag straight up', sgmBlue: '{N} holds the blue flag out', sgmBoth: '{N} points both flags at the floor', sgmCross: '{N} crosses the flags over his head', sgmTwo: '{N} gives you two signals, and does both', sgmAgain: '{N} does what he did last time', sgmOut: '{N} wraps a flag round {T} and pulls', sgmAll: 'Six flags light up, for all of you. Remember the order' },
  shapes: (() => { const S = { sgmRed: ['sgmPike', { R: 40 }], blue: (V, o) => o.put('sgmBand', { pts: [[o.x + 62, o.y + 16], [o.x + 6, o.y + 22], [o.x - 44, o.y - 20]], W: 24, T: SGM_BT2 }), both: (V, o) => o.put('sgmPlant', { R: o.b.def.sgD === 2 ? 46 : 36, y: 'floor' }), cross: (V, o) => o.put('sgmCrossed', { R: o.b.def.sgX === 2 ? 48 : 40 }) };
    const by = (V, o) => { const d = o.b.def; return d.sgR ? o.put('sgmPike', { R: 40 }) : d.sgL ? S.blue(V, o) : d.sgD ? S.both(V, o) : S.cross(V, o); };
    return { sgmRed: S.sgmRed, sgmBlue: S.blue, sgmBoth: S.both, sgmCross: S.cross, sgmTwo: by, sgmAgain: by, sgmOut: [['sgmSpin', { R: 22 }], ['sgmSpin', { R: 46 }]], sgmAll: (V, o) => o.put('sgmCrossed', { R: o.last ? 78 : 40 }) }; })(),
  snd: { sgmRed: 'fhWood', sgmBlue: 'fhGust', sgmBoth: 'fhWood', sgmCross: 'fhClub', sgmTwo: 'fhWood', sgmAgain: 'fhWood', sgmOut: ['fhGust', 'fhGust'], sgmAll: ['fhWood', 'fhWood', 'fhWood', 'fhWood', 'fhWood', 'fhWood', 'fhClub'] }, hits: { sgmBoth: 2, sgmCross: 2, sgmTwo: '2-4', sgmAgain: '1-2', sgmOut: 2, sgmAll: 7 }, rhythm: { sgmRed: 3, sgmBlue: 3, sgmBoth: 3, sgmCross: 3, sgmOut: 3 },
});

// ---------------------------------------------------------------- the Stevedore
sfkHook('stevedore', {
  elite: true, tones: ['#24140a', '#5c3a1c', '#b47c40', '#f0c478', '#fff4d0'], drops: ['tarRope', 'giantStone', 'lampOil'],
  note: "Whatever she throws at you, keep it! Next time you hit her, it goes back with you. Don't wait too long or she tidies them all up into a wall.",
  tells: { stvMind: '{N} throws a crate at {T}', stvTwo: '{N} throws two, and the second takes longer', stvRoll: '{N} has three barrels and one boot', stvWalk: '{N} is walking that way. You are in it', stvStack: '{N} stacks the crates up in front of her', stvLabel: '{N} picks {T} up and looks for the label', stvLot: '{N} lifts the pier with all of you on it' },
  shapes: { stvMind: ['stvBreak', { R: 42 }], stvTwo: [['stvBreak', { R: 36 }], ['stvBreak', { R: 43 }]], stvRoll: ['stvStaves', { R: 40 }], stvWalk: [['stvShove', { R: 50, y: 'floor' }], ['stvShove', { R: 60, y: 'floor' }]], stvLabel: (V, o) => o.put('stvKick', { R: 54, y: 'floor', x: o.b.grade === 'clean' ? o.x : (o.b.tgt || V.F.act.target).x + V.F.act.sf.gdx }), stvLot: (V, o) => (o.b.def.stZ ? o.put('stvKick', { R: 88, y: 'floor' }) : o.put(o.i ? 'stvBreak' : 'stvStaves', { R: o.i === 4 ? 50 : 38 })) },
  snd: { stvMind: 'fhWood', stvTwo: 'fhWood', stvRoll: 'fhWood', stvWalk: 'fhClub', stvLabel: 'fhClub', stvLot: ['fhWood', 'fhWood', 'fhIron', 'fhWood', 'fhWood', 'fhClub'] }, hits: { stvTwo: 2, stvRoll: 3, stvWalk: '1-2', stvLot: 6 }, rhythm: { stvMind: 3, stvTwo: 3, stvRoll: 3, stvWalk: 3, stvLabel: 3 },
});

// ---------------------------------------------------------------- the Swimmer
sfkHook('swimmer', {
  elite: true, tones: SWM_T, drops: ['fogGlass', 'tarRope', 'lampOil'],
  note: "See the bubbles? That's all the air she's got! Block her clean and she loses one. Save your big hits for when she comes up.",
  tells: { swmCrawl: '{N} is coming through, arm over arm', swmFly: '{N} comes up out of the fog, arms wide', swmBack: "{N} is looking at the sky. Mind her feet", swmTurn: '{N} needs a wall to turn on, and picks {T}', swmBoard: '{N} climbs up and starts to bounce', swmSave: '{N} has decided that {T} is drowning', swmSea: '{N} swims the Channel, right through all of you' },
  shapes: { swmCrawl: ['swmCurl', { R: 34, y: 'floor' }], swmFly: ['swmWings', { R: 46 }], swmBack: ['swmFan', { R: 34, y: 'floor' }], swmTurn: ['swmSoles', { R: 34, T: ['#3c1c14', '#8c4c34', '#d8946c', '#ffe0bc', '#ffffff'] }], swmBoard: ['swmPlume', { R: 40, y: 'floor' }], swmSave: ['swmBelt', { R: 38 }], swmSea: (V, o) => o.put(o.b.def.swZ ? 'swmPlume' : 'swmCurl', { R: o.b.def.swE ? 56 : o.b.def.swZ ? 38 : 36, y: 'floor' }) },
  snd: { swmCrawl: 'fhWater', swmFly: 'fhWater', swmBack: 'fhKick', swmTurn: 'fhKick', swmBoard: 'fhWater', swmSave: 'fhKick', swmSea: 'fhWater' }, hits: { swmCrawl: 3, swmFly: 2, swmBack: 2, swmSea: '5-7' }, rhythm: { swmCrawl: 3, swmFly: 3, swmBack: 3, swmTurn: 3, swmBoard: 3, swmSave: 3 },
});

// ---------------------------------------------------------------- the Oil Man
sfkHook('oilman', {
  tones: OIL_T, drops: ['lampOil', 'fogGlass'],
  note: "That tank's full of our ultimate charge! Hang on to the hose and he'll lose his grip. And if it's over half full, try fire.",
  tells: { oilTop: '{N} hooks his hose on {T} and pulls', oilDrip: '{N} pours oil round all of you', oilLit: '{N} drops a match in the oil on the floor', oilJet: '{N} is full, and burns all of you at once', oilWipe: '{N} comes along on his knees, spanner first' },
  shapes: { oilTop: (V, o) => { if (!o.b.olBack) o.put('oilGout', { R: 38, T: OIL_T }); }, oilLit: ['oilRing', { R: 34, y: 'floor' }], oilJet: ['oilLick', { R: 46 }], oilWipe: ['oilWhack', { R: 46 }] },
  snd: { oilTop: 'fhWater', oilLit: 'fhBurn', oilJet: 'fhBurn', oilWipe: 'fhIron' }, hits: { oilLit: '1-3', oilJet: '2-3', oilWipe: '1-2' }, rhythm: { oilTop: 3, oilLit: 3, oilJet: 3, oilWipe: 3 },
});

// ---------------------------------------------------------------- the Line Walker
sfkHook('linewalker', {
  tones: LWK_T, drops: ['tarRope'],
  note: "I can't reach him up there! Wait for the pier to jump, then he's hanging by his hands. Or block him clean when he swings, and he's off.",
  tells: { lwkSwing: '{N} swings down at {T}, hook first', lwkHooks: '{N} hangs by his knees over your heads', lwkLoad: '{N} cuts a load loose over {T}', lwkRope: '{N} runs the rope and drops on your heads' },
  shapes: { lwkSwing: ['lwkGaff', { R: 46, T: LWK_STL }], lwkHooks: (V, o) => o.put('lwkBarb', o.i === 3 ? { R: 38, pair: true } : { R: 40, a: o.i % 2 ? 1 : -1 }), lwkLoad: ['stvStaves', { R: 48, T: STV_WK }], lwkRope: (V, o) => o.put('lwkStamp', { R: o.i === 2 ? 52 : 38, T: LWK_STL }) },
  snd: { lwkSwing: 'fhBlade', lwkHooks: 'fhBlade', lwkLoad: 'fhWood', lwkRope: 'fhKick' }, hits: { lwkHooks: 4, lwkRope: 3 }, rhythm: { lwkSwing: 3, lwkHooks: 3, lwkLoad: 3, lwkRope: 3 },
});

// ---------------------------------------------------------------- the Ticket Man
sfkHook('ticketman', {
  tones: TKM_T, drops: ['tarRope', 'fogGlass'],
  note: "He's sending us to the back of the queue for not having tickets! Block him clean and he'll punch one for you. Get everyone a ticket and he'll leave us alone.",
  tells: { tkmPlease: '{N} would like to see a ticket from {T}', tkmValid: "{N} says {T}'s ticket isn't valid, four times", tkmGap: '{N} stamps on one end of a plank. {T} is on the other', tkmRoll: '{N} wraps {T} in tickets and pulls', tkmSalute: '{N} has seen all your tickets. He salutes' },
  shapes: { tkmPlease: ['tkmCard', { R: 40, n: 14 }], tkmValid: (V, o) => o.put('tkmCard', { R: o.i === 3 ? 36 : 22, a: [-20, 16, -8, 24][o.i], n: o.i === 3 ? 14 : 6 }), tkmGap: ['tkmPlank', { R: 40, y: 'floor' }], tkmRoll: (V, o) => { if (o.i !== 1) return; const C = o.a.sf && o.a.sf.carry, c = C && C(o.u, o.t - o.a.t0, 0); o.put('tkmBurst', { R: 42, x: o.x + (c ? c.dx : 0) }); } },
  snd: { tkmPlease: 'fhIron', tkmValid: 'fhIron', tkmGap: 'fhWood', tkmRoll: ['fhWing', 'fhIron'] }, hits: { tkmValid: 4, tkmRoll: 2 }, rhythm: { tkmPlease: 3, tkmValid: 3, tkmGap: 3, tkmRoll: 3 },
});

// ---------------------------------------------------------------- the Seals
sfkHook('seals', {
  tones: SAL_SK, drops: ['fogGlass', 'tarRope'],
  note: "They're asleep! Every hit wakes one, and then they all hit back. Let's use one big hit, not lots of little ones.",
  tells: { salSnore: '{N} are fast asleep', salSlide: 'Whoever is awake slides at you, belly first', salSlap: 'Whoever is awake turns round. Watch the tails', salPass: '{N} pass a glass ball around, then at {T}', salPile: 'All of them are awake, and they jump on {T}' },
  shapes: { salSlide: (V, o) => o.put('salSkid', { R: o.b.def.slS === 0 ? 58 : o.b.def.slS === 4 ? 34 : 46 }), salSlap: (V, o) => o.put('salFeet', { R: o.b.def.slT === 0 ? 34 : o.b.def.slT === 4 ? 21 : 28, T: ['#2c1420', '#6c3446', '#ac6a74', '#d8a49c', '#f0ccb8'] }), salPass: ['salShard', { R: 40, T: ['#082420', '#146450', '#34a07c', '#7cd4a4', '#c0f0d4'] }], salPile: (V, o) => { if (!o.b.def.slL) o.put('salFlop', { R: 40, y: 'floor', n: 7, T: SAL_DU }); } },
  snd: { salSlide: 'fhKick', salSlap: 'fhKick', salPass: 'fhIron', salPile: ['fhKick', 'fhKick', 'fhKick', 'fhKick', 'fhClub'] }, hits: { salSlide: '1-5', salSlap: '1-5', salPile: '1-5' }, rhythm: { salSlide: 3, salSlap: 3, salPass: 4, salPile: 3 },
});

// ---------------------------------------------------------------- the Empty Boat
sfkHook('emptyboat', {
  tones: EBT_T, drops: ['tarRope'],
  note: "It wants a passenger! If it picks one of us up, hit it from the inside, that counts double. Block it clean if you'd rather walk.",
  tells: { ebtAll: '{N} puts its bow down and comes to pick {T} up', ebtOars: '{N} stands up and swings both oars', ebtRam: '{N} is backing off. {T} should get ready', ebtBrolly: '{N} opens its umbrella. Everything in it falls out' },
  shapes: { ebtAll: ['ebtScoop', { R: 48 }], ebtOars: (V, o) => o.put('ebtBlade', { T: ['#1c1010', '#5c3c24', '#94704c', '#c4a47c', '#dcc4a0'], R: o.i === 2 ? 28 : 23, a: o.i === 2 ? -1.2 : o.b.def.ebS > 0 ? -0.5 : 0.35 }), ebtRam: ['ebtProw', { R: 52, y: 'floor', T: EBT_WD }], ebtBrolly: (V, o) => o.put(['ebtBonk', 'ebtPlume', 'ebtWreck'][o.i], [{ R: 26, T: ['#1c242c', '#4c5c66', '#8ca2ac', '#c0d2d6', '#dfeaea'] }, { R: 34, T: EBT_CU }, { R: 56, y: 'floor', T: EBT_WD }][o.i]) },
  snd: { ebtAll: 'fhWood', ebtOars: 'fhWood', ebtRam: 'fhWood', ebtBrolly: ['fhIron', 'fhWing', 'fhWood'] }, hits: { ebtOars: 3, ebtBrolly: 3 }, rhythm: { ebtAll: 3, ebtOars: 4, ebtRam: 4, ebtBrolly: 3 },
});

// ---------------------------------------------------------------- shapes of their own go through the block of pixels, as the rest do, and last about this long
for (const [k, s] of Object.entries({ sgmBand: 0.56, sgmCrossed: 0.6, sgmPike: 0.5, sgmPlant: 0.72, sgmSpin: 0.62, stvBreak: 0.62, stvStaves: 0.62, stvShove: 0.62, stvKick: 0.85, stvBang: 0.8, stvGlass: 1, swmCurl: 0.66, swmWings: 0.62, swmFan: 0.56, swmSoles: 0.56, swmPlume: 0.7, swmBelt: 0.66, oilRing: 0.95, oilWhack: 0.5, oilGout: 0.72, oilLick: 0.6, lwkGaff: 0.6, lwkBarb: 0.62, lwkStamp: 0.5, tkmPlank: 0.8, tkmCard: 0.74, tkmBurst: 0.8, salSkid: 0.62, salFeet: 0.6, salShard: 0.8, salFlop: 0.7, ebtScoop: 0.62, ebtBlade: 0.52, ebtProw: 0.66, ebtBonk: 0.46, ebtPlume: 1.0, ebtWreck: 0.8 })) if (typeof FX_KINDS !== 'undefined' && FX_KINDS[k]) { EN_LIFE[k] = s; if (/^(stv|swm|oilWh|oilGo|lwk|tkm|sal|ebt)/.test(k)) FX_KINDS[k] = EnPaint.wrap(FX_KINDS[k]); }
// anything of theirs that goes round goes round in a curve, not in straight pieces (js/foes/a4-kit.js)
if (typeof A4_ARC !== 'undefined') A4_ARC.add('signalman');
// what these hold over their heads stays sharp while it's their turn (the picture is soft above the fighters)
for (const k of ['signalman', 'stevedore', 'swimmer', 'linewalker', 'oilman', 'ticketman', 'seals', 'emptyboat']) if (typeof ART !== 'undefined' && ART[k]) ART[k].blurK = (v, t) => { const F = View.F, a = F && F.act, t0 = F && F.arrive && F.arrive[v.u.id], on = k === 'linewalker' || (a && a.actor === v.u) || (t0 != null && t < t0 + ((ARRIVE[k] || {}).len || 2)) ? 0.25 : 1, d = clamp(t - (v.sfBt ?? t), 0, 0.1); v.sfBt = t; v.sfBl = (v.sfBl ?? 1) + clamp(on - (v.sfBl ?? 1), -d * 3, d * 1.6); return v.sfBl; };
// the practice fights are on the act's own field
if (typeof FIELDS !== 'undefined' && FIELDS.longpier && typeof FIGHTS !== 'undefined') for (const k of ['signalman', 'stevedore', 'swimmer', 'oilman', 'linewalker', 'ticketman', 'seals', 'emptyboat']) for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS[k + e] && FIGHTS[k + e].field === 'seafloor') FIGHTS[k + e].field = 'longpier';

// somebody who's been picked up can't also be hopping out of the way (js/giveway.js)
if (typeof View !== 'undefined') { const G = () => { if (typeof GiveWay === 'undefined' || GiveWay.qay) return; GiveWay.qay = true; const g0 = GiveWay.taken, s0 = GiveWay.step; GiveWay.taken = function (V, a, v) { return v.qayOn || (a.sf && a.sf.carry && a.blows.some(b => b.tgt === v.u)) ? false : g0.apply(this, arguments); }; GiveWay.step = function (V) { for (const v of V.vis) if (v && v.qayOn) v.give = null; return s0.apply(this, arguments); }; }; const r0 = View.reset; View.reset = function () { G(); return r0.apply(this, arguments); }; if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', G); }
// ---------------------------------------------------------------- the boat's name goes up out of the way while somebody is sitting in it
if (typeof ART !== 'undefined' && ART.emptyboat) { const d0 = ART.emptyboat.tagDown || 0; Object.defineProperty(ART.emptyboat, 'tagDown', { configurable: true, enumerable: true, get: () => d0 - (typeof View !== 'undefined' && View.F && View.F.units.some(u => u.kind === 'emptyboat' && u.ebWho) ? 22 : 0) }); }
// ---------------------------------------------------------------- the dark under the pier (Stevedore's finisher) is painted as her fight opens, not in the middle of the move
if (typeof View !== 'undefined') { const r0 = View.reset; View.reset = function (F) { const r = r0.apply(this, arguments); try { if (typeof stvDark === 'function' && F && F.units && F.units.some(u => u.kind === 'stevedore')) for (let i = 0; i < 4; i++) stvDark(i); } catch (e) { console.error(e); } return r; }; }
