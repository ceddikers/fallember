'use strict';
// THE ENEMY GLOSSARY (plan 107, 2026-12-31). The user: "Can we separate the effects like those that are specific to bosses into a separate
// like boss journal", then: "I want to avoid the big lists so can we somehow make a new "enemy glossary" menu within it and then separate
// them based on area, type of enemy like normal elite road boss and act boss, etc. make it look more visually impressive".
//
// The Glossary's Enemies tab. Three steps in: the areas as tall slanted pictures of their places (level 0, inside the Glossary's window);
// an area's enemies as portrait cards, by type (level 1, the whole screen); one enemy standing in its place, with what is known of it and
// its own effects (level 2). Only enemies met are there. Harmful and Helpful keep what many fighters can have.
// The Glossary itself is in js/main.js and hands its Enemies tab over to Journal. The pictures of places: js/journal-places.js.
//
// The effects that belong to one enemy: [act it is met in, its kinds in js (the first gives the name and the picture), its effects, a title
// if the name isn't enough]. An act with a half: met in several acts of an area. 99: the Arena. Enemies without effects of their own need no
// row, only their act's pool. tools/journal-check.js says which effects have no home.
const JOURNAL = [
  [1, 'tusker', 'grudge'],
  [1, 'shellbeast shellbeastOld', 'tideHigh tideMid tideLow capsized'],
  [1, 'rockjaw', 'softBack'],
  [1, 'ogre', 'nailed'],
  [1, 'dealer', 'dlPot dlMost dlFold dlUp'],
  [2, 'stag stagOld', 'frostCrown'],
  [2, 'bearer bearerOld', 'frost darkBlade'],
  [2, 'stalker', 'inMist stillWater'],
  [2, 'inkmaster', 'ink inkRed ikSeal'],
  [2, 'hushowl', 'hoStare hoSeen hoBlind'],
  [2, 'netter', 'ntHolds ntTied ntStone'],
  [2, 'sawyers', 'sySlipB sySlipT syFirm syWindB syWindT syFileB syFileT sySharp'],
  [3, 'crawler', 'oreTail'],
  [3, 'bwtall bwquick', 'inTune sheltered', 'The Two Wardens'],
  [3, 'stranger strangerOld', 'smother lampWard hymn kept'],
  [9, 'strangerII', 'smother cwAsked cwKept cwKeeps cwLit cwOpen'],
  [18, 'strangerlast', 'slzFront slzLampF slzLampB'],
  [3, 'sable', 'gloom'],
  [3, 'kegrunner', 'krKegs krPowder krFed'],
  [3, 'swarm', 'flkCloud flkHold flkLost flkDark flkRing'],
  [3, 'lamplighter moth', 'wickFlames wickNone wickMoth'],
  [3.5, 'quickscale', 'qsRun'],
  [4, 'beetle', 'hotShell'],
  [4, 'ashwalker ashwalkerLit', 'awLit'],
  [4, 'smith smithWhite smithHalf', 'esCold esRed esWhite esForge'],
  [4, 'rival', 'onGuard opening emberLit practised rvLock rvBridge rvTrap'],
  [4, 'sixshot', 'cylinder sxOpen'],
  [4, 'doorman', 'dmanShut dmanAjar dmanOpen dmanLit dmanRush'],
  [4, 'strider', 'strdCalm strdJumpy strdWild strdBlown'],
  [4, 'drummer', 'thdLit'],
  [4, 'outrider outhorse', 'ouAfoot ouLoose ouWalk ouCanter ouGallop ouWindless ouWindBar'],
  [4, 'ashmother amcopy', 'amThree amBury'],
  [4, 'ashpainter', 'apJoined'],
  [5, 'rodbearer rbrod', 'rbRod rbNear rbHot'],
  [5, 'stormdancer stormdancerHalf', 'dcHead dcTail dcLeafFx dcKiteFx'],
  [5, 'kite', 'glideLine galeLine onLine'],
  [5, 'ram', 'headToHead facedDown'],
  [5, 'cairn', 'cnrStones cnrTall cnrPieces cnrOffered'],
  [5, 'reaper', 'mrpSeed mrpSprout mrpRipe'],
  [5, 'cloudeel', 'ceLoops'],
  [5, 'thknight', 'tnStorm tnRod'],
  [6, 'pilgrim', 'pgAsh pgCharged'],
  [6, 'whelp', 'stoked hotThroat hiccups'],
  [6, 'collector', 'cqHalberd cqHammer cqShield cqHooks cqFork cqStaff cqAxe cqWhip cqHand cqWoodS'],
  [6, 'saint', 'saiHalo saiHaloF'],
  [6, 'brazier', 'stoked'],
  [6, 'coaltoad', 'toadFire toadRock toadAsh toadPal toadHic'],
  [6, 'stiltwalker', 'stiltTwo stiltOne stiltNone'],
  [6, 'hollowmail', 'hmailIn hmailLost hmailDrift hmailWorn'],
  [6, 'tamer drake', 'tmChain tmLoose tmMark', 'Brood Tamer and Drake'],
  [6, 'hoard', 'hkTreasure hkOut hkSplit'],
  [6, 'lancer', 'lcBreath lcLit lcPin'],
  [6.5, 'shroud', 'shrOpen'],
  [6.5, 'asone', 'asoHim asoHer asoNoHim asoNoHer'],
  [6.5, 'flintfoot', 'rwHops'],
  [7, 'cinderpicker', 'cdrPan'],
  [7, 'glowmaw', 'glwRibs'],
  [7, 'chainwarden', 'cwdKey cwdLocked'],
  [7, 'beadcounter', 'bdcBeads'],
  [7, 'lamptail', 'lmtWary'],
  [7, 'sweeper swpile', 'swpHeap'],
  [7, 'ropedman', 'rmpRope rmpTied rmpPin'],
  [7, 'glutton', 'gltFed'],
  [8, 'roothanger', 'rtgDown'],
  [8, 'titheman', 'tthHas'],
  [8, 'coldblades', 'cblG'],
  [8, 'chaingang', 'cgnOne'],
  [8, 'skiffman', 'skfHas skfIn skfOver'],
  [8, 'surveyor', 'svyX'],
  [8, 'diver', 'dvrHose dvrFree'],
  [8, 'handR handL', 'hndCov hndUp hndSpot', "The Giant's Hands"],
  [8, 'magistrate', 'mjLaw_mend mjLaw_plain mjLaw_stay mjLaw_wait mjLaw_voice mjLaw_twice mjLaw_eye mjLaw_small mjWrit_half mjWrit_double mjWrit_rest mjWrit_nolaw mjWrit_pardon mjHeld mjDock mjRest mjOut'],
  [9, 'snuffer', 'flnCap'],
  [9, 'cantor', 'ctrRing'],
  [9, 'ringwalker', 'rgwNear rgwFar rgwBar'],
  [9, 'swordplanter', 'splHas'],
  [9, 'quiet', 'qutHush'],
  [9, 'sleeper', 'slpZ slpUp'],
  [9, 'onefell', 'oflHim oflUp'],
  [9, 'twostayed', 'twsTied'],
  [9.5, 'winterstoat', 'rwFar rwNear'],
  [10, 'climber clpack', 'clLight clLift clArm clPk clTrip clLent clc_hotSoles clc_longStraps clc_earlyStart clc_thickSocks clc_looseCoins clc_bigBreakfast clc_extraBounce clc_stubborn clc_nightLight clc_badInfluence clc_heavyReading clc_roomToGrow clGuard clSunk clStuck clDeep clTea'],
  [10, 'flatfoot', 'fltPud fltBack fltOut fltEye'],
  [10, 'lampcrab', 'lcbIn lcbLamp lcbOut lcbGls'],
  [10, 'barnacle', 'brnShl brnShp brnBar'],
  [10, 'sandray', 'ryaUnd ryaBack'],
  [10, 'gull', 'gulHas'],
  [10, 'figurehead', 'figWay figSlow figCalm'],
  [10, 'captain', 'cptHead cptGun cptFast'],
  [10, 'heron', 'hrnPat hrnRuf'],
  [10, 'pilot', 'pltSafe pltTide'],
  [11, 'juggler', 'jgSome jgFlow jgFew jgTada'],
  [11, 'porter', 'ptrBags ptrHas'],
  [11, 'laundress', 'lndSheet lndPeg'],
  [11, 'bellboy', 'blbHide blbSolo'],
  [11, 'cook', 'ckkPot ckkBump ckkFed'],
  [11, 'barber', 'brbIn brbFoam'],
  [11, 'nightclerk', 'nckIn'],
  [11, 'bathhand', 'bthHot'],
  [11, 'bandfiddle bandcello banddrum', 'bndTime bndOff', 'The Band'],
  [11, 'host', 'hstBed'],
  [12, 'emptyboat', 'ebtIn ebtFull'],
  [12, 'seals', 'salAwake'],
  [12, 'oilman', 'oilTank'],
  [12, 'ticketman', 'tkmNo tkmDone'],
  [12, 'signalman', 'sgmTrue'],
  [12, 'stevedore', 'stvBox stvWall'],
  [12, 'swimmer', 'swmAir swmUp'],
  [12.5, 'tailor', 'tlrCut tlrGone tlrGot tlrShown tlrPin tlrMeas'],
  [12.5, 'huefin', 'rwHue'],
  [13, 'octopus', 'octArm octBare octInk octGrab'],
  [13, 'rocketeer', 'rktRed rktGreen rktGold rktBlue'],
  [13, 'theeight', 'egtRate'],
  [13, 'swordfish', 'swfIn'],
  [13, 'walrus', 'wlrLow'],
  [13, 'loosecannon', 'lcnLit lcnAway'],
  [13, 'boarder', 'brdWet brdHas'],
  [13, 'jellies', 'jlySting'],
  [13, 'firechief', 'frcDuty frcWet'],
  [13, 'shipwright spwork', 'spwBuild spwWorks spwNailed spwBehind'],
  [13, 'castaway', 'casMop casUp casGone'],
  [13, 'whaler', 'whlOn whlSore'],
  [13, 'admiralred admiralblue', 'admRedF admBlueF admNone admTwo', 'The Two Admirals'],
  [13, 'fair foul', 'ffrSun ffrRain ffrMid ffrBeam', 'Fair and Foul'],
  [14, 'kitefighter kfkite', 'kfrFly kfrStrand kfrOpen kfrHold'],
  [14, 'stallholder', 'stlBuy stlGift stlTix'],
  [14, 'netmender', 'nmdNet'],
  [14, 'goose', 'gooYou gooEdge gooShy gooSt'],
  [14, 'jouster', 'jstNext jstFoot jstHype'],
  [14, 'shipscat', 'shcOn shcStay'],
  [14, 'postman', 'pstBill pstCard pstParcel pstSad pstChain'],
  [14, 'brack', 'brcOpen brcSalt'],
  [14, 'odile odlpup', 'odlTh'],
  [14, 'marit mrtstar', 'mrtSt mrtNo mrtBent'],
  [14, 'whiterider', 'whdNext whdLn whdNo'],
  [14, 'longshort', 'lshYou lshOne lshNone'],
  [14, 'spindle', 'spdIn'],
  [14, 'rank5', 'rnkSp rnkRf'],
  [14, 'albatross', 'albAway albBack albMad albLuck albHeal'],
  [14, 'modeller', 'mdlIn mdlGl mdlWl'],
  [15, 'shadowplayer', 'shpTiny shpBoth'],
  [15, 'glassblower', 'gblH gblC gblIn gblElC gblElH'],
  [15, 'puffins', 'pufIn pufKO'],
  [15, 'lampmoths', 'lmoLamp lmoMark'],
  [15, 'tinsailor', 'tnsSpring tnsStop tnsTurned'],
  [15, 'hornblower', 'hobAir hobFull'],
  [15, 'keeper', 'kprLamp'],
  [15, 'nell', 'nllUp nllDown'],
  [15, 'otto', 'ottUnd ottOut ottTwo'],
  [15, 'iris', 'prsRule prsCrack prsNo'],
  [15, 'tickman', 'tckSp tckNo'],
  [15, 'morays', 'mryIn mryKO'],
  [15, 'wronglight', 'wrlTwo wrlIn'],
  [15, 'lodger ldgknight ldgcastle ldgbishop ldgpawn', 'ldgDown ldgPin ldgBait ldgBlind'],
  [15.5, 'stormpatter', 'rwUp rwDown'],
  [16, 'hester', 'hesSeen'],
  [16, 'pendulum', 'pndSp pndHalt'],
  [16, 'hourglass', 'hglDn hglUp'],
  [16, 'kneeler', 'knlDown knlUp'],
  [16, 'orcas', 'orcSea'],
  [16, 'flock', 'murOpen murOne'],
  [16, 'wake', 'wkeShuts'],
  [16, 'siren', 'srnNote'],
  [16, 'drownedarmor', 'drwCrack drwKneel'],
  [16, 'banner', 'bnrHid bnrOut'],
  [16, 'horizon', 'hrzHeld'],
  [16, 'gunnar', 'gnrWalls gnrCome'],
  [16, 'smuggler', 'smgLit smgOwn'],
  [17, 'unseen', 'usnNot usnSand'],
  [17, 'lastarcher', 'hlaStar hlaMt hlaFall'],
  [17, 'longspear', 'lgsOut'],
  [17, 'legion', 'lgnMen lgnTide lgnShut'],
  [17, 'struck', 'skkTree'],
  [17, 'sidewinder', 'sdwOut'],
  [17, 'duneshand', 'dnhArm dnhAway'],
  [17, 'ninefaces', 'nfaMask'],
  [17, 'swift', 'swtGap swtWait'],
  [17, 'colossus', 'cloFoot cloHand cloKnee cloKnees'],
  [17, 'gatethorn gaterowan gateyew', 'ygtHas ygtBare', 'Thorn, Rowan, Yew'],
  [17, 'champion', 'chm91 chm60 chm35 chm19 chmOpen'],
  [18, 'fortyswords', 'ftySwords'],
  [18, 'theduel', 'tduTwo tduNight tduNoon tduOn'],
  [18, 'tiger', 'tgrIn tgrOpen tgrNear'],
  [18, 'skylark', 'lrkSong'],
  [18, 'ringdancer', 'rgdMown'],
  [18, 'sundogs', 'sdgDark sdgGone'],
  [18, 'shades', 'shwCopy shwBr'],
  [18, 'ringer', 'rgrRing rgrOut'],
  [18, 'thunderhead', 'tdhCloud tdhOut'],
  [18, 'sister lastsis', 'ospRing ospMine'],
  [18.5, 'glasscrab', 'rwEyes'],
  [99, 'arShaft', 'shGrip'],
  [99, 'arSable', 'ckHeld ckBack'],
  [99, 'arGolem', 'gmAOff'],
  [99, 'arStag', 'sgLit sgSnow'],
  [99, 'arSpider', 'wvFeet'],
  [99, 'arLion', 'lmRing'],
  [99, 'arOutrider', 'galWalk galCanter galGallop galTow'],
  [99, 'arSixshot', 'stcR stcSilver stcBlack'],
  [99, 'arBlacksun', 'blxLeft blxFree'],
  [99, 'arSmith', 'smiNotch'],
  [99, 'arSurveyor', 'srvTear'],
  [99, 'arDrummer arDrum', 'drmRing'],
  [99, 'arAmmonite', 'ammWall'],
  [99, 'arPeacock', 'pckEyes'],
  [99, 'arDiver', 'awUp0 awUp1 awUp2 awOff1 awOff2 awThree'],
  [99, 'arFell', 'fwnKnow'],
  [99, 'arHare', 'hrZ hrEar hrUp'],
  [99, 'arGiant', 'giaF1 giaF2 giaF3 giaF4 giaF5'],
  [99, 'arGale', 'gwkBare'],
  [99, 'arLode', 'ldhStuck ldhOne'],
  [99, 'arScald', 'sclIce'],
  [99, 'arNadir', 'nadLinks'],
  [99, 'arInk', 'ikWet ikThick ikRed'],
  [99, 'arKnight', 'aknHigh aknHigh2 aknLow aknLow2 aknBehind aknBehind2 aknRow aknStuck'],
  [99, 'arShroud', 'nigOpen nigNight'],
  [99, 'arLights', 'luxL4 luxL3 luxL2 luxS4 luxS3 luxS2'],
  [99, 'arNobody arNobodyB arNobodyC', 'anbCatch anbForm1 anbForm2 anbForm3'],
  [99, 'arTerminus', 'tmlTick'],
  [99, 'arLatch', 'ltcKey'],
  [99, 'arMarrow', 'mwrBone'],
  [99, 'arPulse', 'plsPipe'],
  [99, 'arMantle', 'mtlSkin'],
  [99, 'arSalvo', 'slvShell'],
  [99, 'arWeir', 'werKoi'],
  [99, 'arMargin', 'mgnFr'],
  [99, 'arGambit', 'gmbPc'],
  [99, 'arLancet', 'lncFeather'],
  [14, 'rival4', 'r4Ahead r4Level'],
];
// what belongs to a place, a boon or a fighter, and not to an enemy: [tab, heading, effects]
const JOURNAL_REST = [
  ['Battle', 'Places', 'embers fallen pulNext pulUp pulFoe pulPin heave hvLoose ofrN ofrHas lnLean bmLight wsDeep wsFoe'],
  ['Battle', 'Arena', 'arFirm arOpen arHigh'],
  ['Helpful', 'Boons and equipment', 'goodloot doubleDown packedLunch goodCatch keepUp longThrow standing letter spur runStart petalByPetal goodPosture longAfternoon gateSword glassMark moonwheat offcut uncut qnGlow mjLaw_btHard mjLaw_btEasy mjLaw_btSame mjLaw_btTricks mjLaw_btWorse'],
];
const JOURNAL_TESS = ['rodArrow', 'deep', 'upThere'];
// enemies outside their act's pools and without a row above: [act, kinds]
const JOURNAL_MORE = [[2, 'hunter'], [6.5, 'nobody nobody2 nobody3 nobody4'], [7, 'haru']];
// met in another area too, and as what: { kind: { area: type } }
const JOURNAL_ALSO = { rival: { 1: 'road' }, nobody: { 3: 'road' } };
// the types, in the order they are shown: [id, heading, one of them, its color]
const JOURNAL_TYPES = [['act', 'Act bosses', 'Act boss', '#ff8a4a'], ['road', 'Road bosses', 'Road boss', '#c9a0ff'], ['arena', 'Arena bosses', 'Arena boss', '#ff8a4a'], ['elite', 'Elites', 'Elite', '#ffd08a'], ['rare', 'Rare', 'Rare enemy', '#85f5cc'], ['normal', 'Normal enemies', 'Normal enemy', '#d8c4b0']];
// the act whose place stands for an area (if it has been reached), and the Arena's
const JOURNAL_FACE = { 1: 2, 2: 6, 3: 8, 4: 11, 5: 14, 6: 18, 7: 'arKnight' };
// arms that come in from the edge of the screen: they stay at the right edge of their slot
const JOURNAL_SIDE = { handR: 1, handL: 1 };

const Journal = {
  TAB: 'Enemies', of: {}, list: [], cache: {}, at: null, level: 0, area: 1, cur: null, pg: 0, direct: false,
  setup() {
    if (this.on) return; this.on = true;
    for (const [tab, cat, ids] of JOURNAL_REST) { const L = ids.split(' ').filter(id => GLOSS[id]); this.pull(L); GLOSSARY.push({ tab, cat }, ...L.map(id => Object.assign(GLOSS[id], { tab }))); }
    { const L = JOURNAL_TESS.filter(id => GLOSS[id]); this.pull(L); GLOSSARY.splice(GLOSSARY.findIndex(e => e.id === 'studied') + 1, 0, ...L.map(id => Object.assign(GLOSS[id], { tab: 'Characters' }))); }
    for (const [act, ks, fx, title] of JOURNAL) this.add(act, ks, fx.split(' '), title);
    GLOSS_TABS.push(this.TAB); GLOSSARY.push({ id: 'enemies', name: 'Enemies', tab: this.TAB, foes: [], menu: true, short: '', full: '' }); glossCat = null;
  },
  add(act, ks, fx = [], title) {
    const kinds = ks.split(' ').filter(k => KITS[k]), L = fx.filter(id => GLOSS[id]); if (!kinds.length) return;
    const p = { id: kinds[0], kinds, fx: L, act, get name() { return title || (act === 99 ? KITS[kinds[0]].name.split(',')[0] : KITS[kinds[0]].name); } };
    this.list.push(p);
    // its effects leave the general tabs: they are read on its page
    for (const id of L) { const e = GLOSS[id]; e.tab = undefined; e.foes = (e.foes || []).concat(kinds); (this.of[id] = this.of[id] || []).push(p); }
  },
  pull(ids) { for (const id of ids) { const i = GLOSSARY.indexOf(GLOSS[id]); if (i >= 0) GLOSSARY.splice(i, 1); } },
  // Everyone there is, with the areas each is met in: p.where = { area: { type, acts } }. Worked out at the first look, when every file has loaded
  all() {
    if (this.ready) return this.list; this.ready = true;
    const pool = {}, had = new Set(this.list.flatMap(p => p.kinds)), put = (k, n, t) => { (pool[k] = pool[k] || []).push([n, t]); };
    for (const n of Object.keys(ACTS).map(Number)) { const E = n === 1 ? ENCOUNTERS : ACTS[n].enc || {}; for (const [t, type] of [['boss', 'act'], ['elite', 'elite'], ['fight', 'normal'], ['early', 'normal'], ['late', 'normal']]) for (const e of E[t] || []) if (!e.standIn) for (const k of e.kinds || []) put(k, n, type); }
    for (const [act, ks] of JOURNAL_MORE) if (!had.has(ks.split(' ')[0])) { this.add(act, ks); ks.split(' ').forEach(k => had.add(k)); }
    for (const T of ARENA) for (const r of T.rounds) { const k = r.kinds && r.kinds[0]; if (k && /^ar[A-Z]/.test(k) && KITS[k] && !had.has(k)) { had.add(k); this.add(99, r.kinds.join(' ')); } }
    for (const k in pool) if (!had.has(k) && KITS[k] && foeKept(k)) { had.add(k); this.add(pool[k][0][0], k); }
    for (const p of this.list) {
      const W = p.where = {}, S = p.kinds.flatMap(k => pool[k] || []).sort((a, b) => a[0] - b[0]), k = p.id;
      for (const [n, t] of S) { const a = Math.ceil(n / 3), o = W[a] = W[a] || { type: t, acts: [] }; if (!o.acts.includes(n)) o.acts.push(n); (o.in = o.in || []).push(t); }
      // (a common enemy beside an elite or a boss is still a common enemy)
      for (const a in W) { const I = W[a].in, big = p.kinds.some(q => KITS[q].boss || KITS[q].bossy); W[a].type = I.includes('act') && big ? 'act' : I.includes('normal') ? 'normal' : I.includes('elite') ? 'elite' : 'act'; }
      if (!S.length) {
        const a = p.act === 99 ? 7 : Math.ceil(Math.floor(p.act) / 3), rare = k === 'quickscale' || (typeof RW_KINDS !== 'undefined' && RW_KINDS[k]);
        W[a] = { type: a === 7 ? 'arena' : rare ? 'rare' : ROAD_BOSS[k] || Object.values(SECRET).some(q => q.kind === k) ? 'road' : KITS[k].boss || KITS[k].bossy ? 'act' : ELITE_KIND[k] ? 'elite' : 'normal', acts: p.act % 1 || a === 7 ? [] : [p.act] };
      }
      p.first = Math.min(...Object.keys(W).map(Number));
      const also = JOURNAL_ALSO[k]; for (const a in also) W[a] = { type: also[a], acts: [] };
    }
    if (typeof ARENA !== 'undefined') for (const T of ARENA) for (const r of T.rounds) { const p = this.list.find(q => q.act === 99 && q.id === (r.kinds || [])[0]); if (p) p.cup = T.name; }
    return this.list;
  },
  // met in this save, on the road now, or here in this fight
  met(k) { return metKind(k) || !!(Run.s && Run.s.seen && Run.s.seen[k] && Run.s.seen[k].met) || !!(App.F && App.screen === 'fight' && App.F.units.some(u => u.kind === k)); },
  // An old save counts every effect as seen (metFx.all): there, an enemy's effects wait until the enemy has been met
  shown(e) { if (e.menu) return this.any(); const M = Bank.story.metFx; return !(M && M.all) || !!M[e.id] || e.foes.some(k => this.met(k)); },
  // (an effect two enemies share is only on the page of the one met)
  seen(p) { return p.fx.filter(id => glossShown(GLOSS[id]) && (this.of[id].length < 2 || p.kinds.some(k => this.met(k)))); },
  known(p) { return p.kinds.some(k => this.met(k)) || this.seen(p).length > 0; },
  any() { return this.all().some(p => this.known(p)); },
  // an enemy met again in a later area shows there once that area has been reached
  reached(a) { return a === 7 || Town.reachedActs().some(d => Math.ceil(d.id / 3) === a) || !!(Run.s && Run.s.act && areaOf(Run.s) >= a); },
  // the enemies of an area, by type: [{ T, L }]; kept for one picture's time
  groups(a) {
    const L = this.all().filter(p => p.where[a] && this.known(p) && (a <= p.first || this.reached(a)));
    return JOURNAL_TYPES.map(T => ({ T, L: L.filter(p => p.where[a].type === T[0]).sort((x, y) => (x.where[a].acts[0] || 99) - (y.where[a].acts[0] || 99)) })).filter(g => g.L.length);
  },
  areas() { const w = UIA.now(); if (this.arL && w - this.arT < 0.25 && w >= this.arT) return this.arL; this.arT = w; return (this.arL = [1, 2, 3, 4, 5, 6, 7].map(a => ({ a, G: this.groups(a) })).filter(q => q.G.length).map(q => ({ a: q.a, G: q.G, L: q.G.flatMap(g => g.L) }))); },
  here() { return this.areas().find(q => q.a === this.area) || this.areas()[0]; },
  areaName: a => (a === 7 ? 'Arena' : 'Area ' + a),
  place(p, a) { if (a === 7) return p.cup ? 'The Arena, ' + p.cup : 'The Arena'; const W = p.where[a], A = W ? W.acts : []; return A.length && A.length < 3 ? A.map(n => ACTS[n].name).join(', ') : 'Area ' + a; },
  type(p, a) { const t = (p.where[a] || p.where[p.first]).type; return JOURNAL_TYPES.find(T => T[0] === t); },
  beaten(p) { return Math.max(0, ...p.kinds.map(k => ((Bank.seen[k] || {}).felled || 0) + (((Run.s && !Run.s.result && Run.s.seen && Run.s.seen[k]) || {}).felled || 0))); },
  fresh(p) { return this.seen(p).some(id => Fresh.is('gloss.' + id)); },
  anyFresh() { return this.areas().some(q => q.L.some(p => this.fresh(p))); },

  // ---- opening it
  // a hover note's effect: whichever of its enemies is in this fight, else the first one met. Straight to its page; closing goes straight back
  open(id) {
    const key = id.startsWith('rwHue_') ? 'rwHue' : id, L = (this.of[key] || []); if (!L.length) return false; this.all();
    const K = L.filter(p => this.seen(p).includes(key)), F = App.screen === 'fight' && App.F, p = (F && K.find(q => F.units.some(u => q.kinds.includes(u.kind)))) || K[0]; if (!p) return false;
    const now = Run.s && areaOf(Run.s); this.arL = null; this.area = p.where[now] ? now : p.first; this.look(p); this.level = 2; this.direct = true; this.at = key;
    this.pg = Math.max(0, this.pages(p).findIndex(P => P.fx && P.fx.some(r => r.id === key))); return true;
  },
  home() { this.level = 0; this.direct = false; this.at = null; this.arL = null; const L = this.areas(); if (!L.some(q => q.a === this.area) && L.length) this.area = L[0].a; for (const q of L) this.pic(this.areaPic(q.a)); },
  look(p) { this.cur = p; this.pg = 0; this.at = null; },
  // the page's effects count as read once they are on the screen
  back() { if (this.level === 0 || this.direct) return false; this.level--; this.at = null; Sfx.play('uiBack'); return true; },
  enter() { const q = this.here(); if (!q) return; this.area = q.a; if (!q.L.includes(this.cur)) this.cur = q.L[0]; this.level = 1; Sfx.play('ui'); },
  toArea(d) { const L = this.areas(), i = L.findIndex(q => q.a === this.area), q = L[(i + d + L.length) % L.length]; if (q.a === this.area) return; this.area = q.a; if (this.level) this.look(q.L[0]); Sfx.play('uiMove'); },
  toFoe(d) { const L = this.here().L, i = L.indexOf(this.cur); if (L.length < 2) return; this.look(L[(i + d + L.length) % L.length]); Sfx.play('uiMove'); },
  turn(d) { const P = this.pages(this.cur); if (P.length < 2) return; this.pg = (this.pg + d + P.length) % P.length; this.at = null; Sfx.play('uiMove'); },
  // left and right: the next card, on into the next type. Up and down: the nearest card, and past the edge the next type
  move(dx, dy) {
    const q = this.here(), C = this.cards()[0].C, me = C.find(c => c.p === this.cur) || C[0], i = q.L.indexOf(me.p); let best = null, bd = 1e9;
    if (dx) { this.look(q.L[(i + dx + q.L.length) % q.L.length]); Sfx.play('uiMove'); return; }
    for (const c of C) { const y = c.y - me.y; if (y * dy <= 6) continue; const d = Math.abs(y) * 4 + Math.abs(c.x - me.x); if (d < bd) { bd = d; best = c.p; } }
    if (!best && q.G.length > 1) { const g = q.G.findIndex(z => z.L.includes(me.p)); best = q.G[(g + dy + q.G.length) % q.G.length].L[0]; }
    if (best) { this.look(best); Sfx.play('uiMove'); }
  },
  key(code) {
    const L = code === 'ArrowLeft' || code === 'KeyA', R = code === 'ArrowRight' || code === 'KeyD', U = code === 'ArrowUp' || code === 'KeyW', D = code === 'ArrowDown' || code === 'KeyS', d = code === 'KeyQ' ? -1 : code === 'KeyE' ? 1 : code === 'Tab' ? (App.shift ? -1 : 1) : 0;
    if (this.level && (code === 'Escape' || code === 'Backspace' || DODGE_KEYS.has(code))) return this.back();
    if (this.level === 0) { if (L || U) this.toArea(-1); else if (R || D) this.toArea(1); else if (ACT_KEYS.has(code)) this.enter(); else return false; return true; }
    if (code === 'KeyG') return false;
    if (this.level === 1) { if (d) this.toArea(d); else if (L || R) this.move(L ? -1 : 1, 0); else if (U || D) this.move(0, U ? -1 : 1); else if (ACT_KEYS.has(code)) { this.level = 2; this.pg = 0; Sfx.play('ui'); } }
    else if (d || L || R) this.toFoe(d || (L ? -1 : 1)); else if (U || D) this.turn(U ? -1 : 1); else if (ACT_KEYS.has(code)) this.turn(1);
    return true;
  },
  hover(x, y) {
    if (this.level === 0) { const b = this.banners().find(q => this.inBan(q, x, y)); if (b && b.q.a !== this.area) { this.area = b.q.a; Sfx.play('uiMove'); } }
    else if (this.level === 1) { const c = this.cardAt(x, y); if (c && c.p !== this.cur) { this.look(c.p); Sfx.play('uiMove'); } }
  },
  click(x, y) {
    if (this.level === 0) { const b = this.banners().find(q => this.inBan(q, x, y)); if (!b) return false; this.area = b.q.a; this.enter(); return true; }
    if (x < 84 && y > 332) { if (!this.back()) Glossary.close(); return true; }
    if (this.level === 1) { const t = this.tabs().find(q => x >= q.x - 6 && x < q.x + q.w + 6 && y >= 14 && y < 36), c = this.cardAt(x, y), z = y >= 40 && y < 58 && this.kinds().find(q => x >= q.x - 6 && x < q.x + q.w + 6); if (z) { this.look(z.g.L[0]); Sfx.play('uiMove'); } else if (t) this.toArea(this.areas().findIndex(q => q.a === t.a) - this.areas().findIndex(q => q.a === this.area)); else if (c) { this.look(c.p); this.level = 2; Sfx.play('ui'); } }
    else if (y >= 170 && y < 206 && x < 24) this.toFoe(-1); else if (y >= 170 && y < 206 && x >= 616) this.toFoe(1); else if (x > 270) this.turn(1);
    return true;
  },

  // ---- pictures
  im: {},
  pic(k) { const s = JOURNAL_PLACES[k]; if (!s) return null; let I = this.im[k]; if (!I) { I = this.im[k] = new Image(); I.src = s; } return I.complete && I.naturalWidth ? I : null; },
  picOf(p, a) { const W = p.where[a] || p.where[p.first]; return a === 7 ? JOURNAL_PLACES[p.id] ? p.id : JOURNAL_FACE[7] : W.acts.length ? W.acts[0] : p.act % 1 === 0 && Math.ceil(p.act / 3) === a ? p.act : this.areaPic(a); },
  areaPic(a) { if (a === 7) return JOURNAL_FACE[7]; const R = [a * 3 - 2, a * 3 - 1, a * 3].filter(n => (Run.s && Run.s.act >= n) || Town.reachedActs().some(d => d.id === n)), f = JOURNAL_FACE[a]; return R.includes(f) || !R.length ? R.length ? f : a * 3 - 2 : R[R.length - 1]; },
  // a place's picture filling a box (px: which part of it, 0 left to 1 right)
  cover(k, x, y, w, h, px = 0.5, zoom = 1) {
    const I = this.pic(k); if (!I) { uiBox(x, y, w, h, HY.coal[1]); return; }
    const g = UI.g, s = Math.max(w / I.naturalWidth, h / I.naturalHeight) * zoom, sw = w / s, sh = h / s; g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(I, (I.naturalWidth - sw) * px, (I.naturalHeight - sh) * 0.5, sw, sh, x, y, w, h); g.restore();
  },
  // Drawing an enemy for the first time takes a moment (a giant up to a tenth of a second): one new one a picture, so nothing stops
  left: 1,          // (set at the start of each picture)
  may() { return this.left-- > 0; },
  // THE SHARP LAYER. The interface is one sheet of 640 x 360, enlarged: an enemy made smaller to fit its slot would lose its detail there.
  // So places and enemies are drawn on the screen itself, under the sheet, in the same measures (uiBlit, at the end of this file).
  q: [], k: 2,
  hi(fn) { this.q.push([fn, UI.g.globalAlpha]); },
  flush(ctx) {
    const Q = this.q, save = UI.g; this.q = []; UI.g = ctx;
    try { for (const [fn, a] of Q) { ctx.save(); ctx.setTransform(this.k, 0, 0, this.k, view.ox, view.oy); ctx.beginPath(); ctx.rect(0, 0, AW, AH); ctx.clip(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'source-over'; fn(ctx); ctx.restore(); } } finally { UI.g = save; }
  },
  // an opening in the sheet, for what lies under it
  hole(x, y, w, h, lean) { for (let j = 0; j < h; j++) UI.g.clearRect(x + Math.round(lean * (1 - j / h)), y + j, w, 1); },
  figs: {},
  // the whole body, standing: the part of its picture that is drawn on
  fig(k) {
    if (k in this.figs) return this.figs[k]; if (!this.may()) return null; let f = null;
    try {
      const st = Portraits.of({ kind: k }), w = st.w, h = st.h, d = st.c.getContext('2d').getImageData(0, 0, w, h).data; let t = h, b = -1, l = w, r = -1;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { if (y < t) t = y; if (y > b) b = y; if (x < l) l = x; if (x > r) r = x; }
      const solid = [[l, t], [r, t], [l, b], [r, b]].every(([x, y]) => d[(y * w + x) * 4 + 3] > 200);          // (some of the Arena's are a painting with its own sky)
      if (b >= 0) f = { solid, c: st.c, x: l, y: t, w: r - l + 1, h: b - t + 1, t0: UIA.now() };
    } catch (err) { console.warn('Enemy picture', k, err); }
    if (!f && (this.tries = this.tries || {}, this.tries[k] = (this.tries[k] || 0) + 1) < 60) return null;          // (a picture still loading: asked again)
    return (this.figs[k] = f);
  },
  // An enemy at a scale, in the screen's own pixels: whole steps when they come close, else enlarged first and then shrunk, so it stays sharp
  sized: {}, nSized: 0,
  at_(k, f, s) {
    const key = k + ',' + s.toFixed(3) + ',' + this.k; if (this.sized[key]) return this.sized[key]; if (++this.nSized > 160) { this.sized = {}; this.nSized = 1; }
    const z = s * this.k, w = Math.max(1, Math.round(f.w * z)), h = Math.max(1, Math.round(f.h * z)), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), n = Math.ceil(z - 0.001); g.imageSmoothingQuality = 'high';
    if (z > 1.001 && Math.abs(z - Math.round(z)) > 0.01) { const b = document.createElement('canvas'); b.width = f.w * n; b.height = f.h * n; const bg = b.getContext('2d'); bg.imageSmoothingEnabled = false; bg.drawImage(f.c, f.x, f.y, f.w, f.h, 0, 0, b.width, b.height); g.imageSmoothingEnabled = true; g.drawImage(b, 0, 0, w, h); }
    else { g.imageSmoothingEnabled = z < 0.999; g.drawImage(f.c, f.x, f.y, f.w, f.h, 0, 0, w, h); }
    return (this.sized[key] = c);
  },
  // The whole enemy, standing at (cx, gy), never larger than W x H (sharp layer only). glow: the light round its edge
  stand(k, cx, gy, W, H, a = 1, max = 2, glow = null) {
    const f = this.fig(k); if (!f || f.solid) return; let s = Math.min(max, W / f.w, H / f.h); { const n = Math.floor(s * this.k + 0.001) / this.k; if (n > s * 0.86) s = n; }
    const g = UI.g, c = this.at_(k, f, s), w = f.w * s, h = f.h * s, x = JOURNAL_SIDE[k] ? cx + W * 0.6 - w : cx - w / 2; g.save(); g.globalAlpha *= a;
    g.fillStyle = 'rgba(0,0,0,0.4)'; g.beginPath(); g.ellipse(x + w / 2, gy - 1, Math.max(8, w * 0.42), Math.max(2, Math.min(8, w * 0.055)), 0, 0, Math.PI * 2); g.fill();
    g.imageSmoothingEnabled = false; const X = Math.round(x * this.k) / this.k, Y = Math.round((gy - h) * this.k) / this.k; if (glow) { g.shadowColor = glow; g.shadowBlur = 5 * this.k; g.drawImage(c, X, Y, w, h); g.shadowBlur = 1.5 * this.k; } g.drawImage(c, X, Y, w, h); g.restore();
  },
  // one of the Arena's paintings, filling a box
  paint(f, x, y, w, h) { const g = UI.g, s = Math.max(w / f.w, h / f.h), sw = w / s, sh = h / s, z = s * this.k; g.save(); g.imageSmoothingEnabled = z < 1; g.imageSmoothingQuality = 'high'; g.drawImage(f.c, f.x + (f.w - sw) / 2, f.y + (f.h - sh) * 0.35, sw, sh, x, y, w, h); g.restore(); },
  // a slanted window: the cut the game's menus have, down both sides
  slant(x, y, w, h, lean, fn) { const g = UI.g; g.save(); g.beginPath(); g.moveTo(x + lean, y); g.lineTo(x + w + lean, y); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.closePath(); g.clip(); fn(g); g.restore(); },
  edge(x, y, h, lean, c, n = 1) { for (let j = 0; j < h; j++) uiBox(x + Math.round(lean * (1 - j / h)), y + j, n, 1, c); },
  grad(x, y, w, h, a, b, col = '8,4,6') { const g = UI.g, G = g.createLinearGradient(0, y, 0, y + h); G.addColorStop(0, `rgba(${col},${a})`); G.addColorStop(1, `rgba(${col},${b})`); g.fillStyle = G; g.fillRect(x, y, w, h); },
  // embers drifting up (few, and still when motion is turned down)
  motes(x, y, w, h, n, t) { if (!uiMotion()) return; for (let i = 0; i < n; i++) { const v = 0.05 + hash2(i, 3, 7) * 0.07, k = (t * v + hash2(i, 5, 1)) % 1, a = Math.sin(k * Math.PI); if (a > 0.25) uiPx(Math.round(x + hash2(i, 9, 4) * w + Math.sin(t * 0.7 + i) * 6), Math.round(y + h * (1 - k)), a > 0.7 ? HY.hot[1] : HY.hot[2]); } },

  // ---- level 0: the areas
  BY: 74, BH: 238, LEAN: 22,
  banners() {
    const L = this.areas(), n = L.length, w = UIA.now(), gap = 5, room = 440 - this.LEAN, nar = Math.min(74, Math.floor((room - 156 - gap * (n - 1)) / Math.max(1, n - 1))), wide = n === 1 ? 260 : Math.min(230, room - (nar + gap) * (n - 1));
    const S = this.bw = this.bw || {}, dt = clamp(w - (this.bt || 0), 0, 0.1); this.bt = w; let sum = 0;
    for (const q of L) { const to = q.a === this.area ? 1 : 0; S[q.a] = S[q.a] === undefined || !uiMotion() ? to : S[q.a] + (to - S[q.a]) * (1 - Math.exp(-dt * 16)); if (Math.abs(S[q.a] - to) < 0.01) S[q.a] = to; sum += S[q.a]; }
    const W = L.map(q => nar + (wide - nar) * S[q.a] / Math.max(sum, 0.01)), tot = W.reduce((a, b) => a + b, 0) + gap * (n - 1); let x = 320 - (tot + this.LEAN) / 2;
    return L.map((q, i) => { const r = { q, x: Math.round(x), w: Math.round(W[i]), k: S[q.a] }; x += W[i] + gap; return r; });
  },
  inBan(b, x, y) { if (y < this.BY || y >= this.BY + this.BH) return false; const l = this.LEAN * (1 - (y - this.BY) / this.BH); return x >= b.x + l && x < b.x + b.w + l; },
  drawAreas(w) {
    this.left = 1;
    const Y = this.BY, H = this.BH, lean = this.LEAN, open = UIA.since('journal.lv0', this.level, w);
    this.banners().forEach((b, i) => {
      const { q, x, k } = b, bw = b.w, on = q.a === this.area, in_ = uiEase(open - i * 0.04, 0.2), y = Y + Math.round((1 - in_) * 24); if (in_ <= 0) return;
      const g = UI.g; g.save(); g.globalAlpha *= in_;
      uiBox(x + 4, y + H + 2, bw - 4, 2, 'rgba(0,0,0,0.5)');
      this.hole(x, y, bw, H, lean); this.hi(() => this.slant(x, y, bw, H, lean, () => uiBox(x, y, bw + lean, H, '#0a0506'))); g.globalAlpha = in_;
      this.hi(() => this.slant(x, y, bw, H, lean, () => {
        this.cover(this.areaPic(q.a), x, y, bw + lean, H, 0.5 + 0.12 * Math.sin(w * 0.12 + i), 1.12);
        uiBox(x, y, bw + lean, H, `rgba(10,5,10,${(0.36 * (1 - k)).toFixed(3)})`); this.grad(x, y + H - 120, bw + lean, 120, 0, 0.92);
        if (k > 0.85 && UIA.since('journal.area', this.area, w) > 0.12) { const B = q.G[0].L.filter(p => !(this.figs[p.id] || {}).solid), p = B[B.length - 1]; if (p) this.stand(p.id, x + bw / 2 + 11, y + H - 76, bw - lean - 8, 142, (k - 0.85) / 0.15, 1.5, 'rgba(255,190,120,0.55)'); }
        if (k > 0.3) this.grad(x, y + H - 84, bw + lean, 84, 0, 0.8);
      }));
      if (k > 0.3) this.motes(x + 8, y + 40, bw - 8, H - 60, 14, w);
      // its cut edges, hot on the one chosen
      this.edge(x - 1, y, H, lean, on ? HY.hot[1] : HY.coal[3]); this.edge(x + bw, y, H, lean, on ? HY.hot[1] : HY.coal[3]); if (on) { this.edge(x - 2, y, H, lean, HY.hot[3]); this.edge(x + bw + 1, y, H, lean, HY.hot[3]); uiBox(x + lean, y - 1, bw, 1, HY.hot[1]); uiBox(x, y + H, bw, 2, HY.hot[2]); uiTrail(x - 4, y + H + 3, Math.round(bw * 0.9), uiEase(UIA.since('journal.area', this.area, w), 0.2)); }
      const nm = q.a === 7 ? 'ARENA' : 'AREA ' + q.a;
      if (k > 0.5) {
        const a = (k - 0.5) * 2; g.globalAlpha *= a; const N = q.a === 7 ? ['The tournaments'] : [q.a * 3 - 2, q.a * 3 - 1, q.a * 3].filter(n => (Run.s && Run.s.act >= n) || Town.reachedActs().some(d => d.id === n)).map(n => ACTS[n].name); const top = y + H - 5; uiText(nm, x + 13, top - 12 - N.length * 10, { font: 'M', n: 2, color: '#ffd08a', track: 2, cut: true });
        N.forEach((l, j) => uiText(l, x + 10, top - 2 - (N.length - j) * 10, { color: HY.cream, edge: 'line' }));
        uiText(q.L.length + (q.L.length === 1 ? ' enemy met' : ' enemies met'), x + 10, y + H - 5, { color: HY.hot[1], edge: 'line' });
      } else { uiText(q.a === 7 ? 'ARENA' : 'AREA', x + bw / 2 + 2, y + H - 30, { color: HY.cream, align: 'center', track: 1, edge: 'line' }); if (q.a !== 7) uiText(String(q.a), x + bw / 2 + 1, y + H - 10, { font: 'M', n: 1, color: '#ffd08a', align: 'center' }); }
      if (q.L.some(p => this.fresh(p))) Fresh.draw(x + bw + lean - 8, y + 14);
      g.restore();
    });
    uiText('LEFT/RIGHT choose  ·  ' + shownKey('SPACE') + ' open  ·  ' + shownKey('Q') + '/' + shownKey('E') + ' tabs  ·  ' + shownKey('ESC') + (Options.open ? ' back to Help' : ' close'), 320, Glossary.Y + Glossary.H - 6, { color: HY.faint, align: 'center' });
  },

  // ---- level 1: an area's enemies
  CX: 26, CR: 614, CY: 64, CB: 297, SL: 8,
  // The cards of one type at a time (the chosen enemy's), as large as they can be: [{ T, C: [{ p, x, y, w, h }] }]
  cards() {
    const q = this.here(), G = q.G.find(g => g.L.includes(this.cur)) || q.G[0], key = q.a + ':' + G.L.map(p => p.id).join(); if (this.cdK === key) return this.cd; this.cdK = key;
    const n = G.L.length, ar = q.a === 7, W = this.CR - this.CX - this.SL, H = this.CB - this.CY, gap = 7; let best = null;
    for (let r = 1; r <= 5 && r <= n; r++) {
      const cols = Math.ceil(n / r), w = Math.min(ar ? 128 : 164, Math.floor((W + gap) / cols) - gap), h = Math.min(ar ? w : 233, Math.floor((H + gap) / r) - gap), fw = w - this.SL - 6, fh = h - (this.named(w, h) ? 26 : 10);
      // how large a person and an animal would stand in it
      const v = ar ? Math.min(w, h) : 0.6 * Math.min(1.6, fw / 62, fh / 98) + 0.4 * Math.min(1.6, fw / 125, fh / 78); if (!best || v > best.v + 0.001) best = { v, r, cols, w, h };
    }
    const { r, cols, w, h } = best, y0 = this.CY + Math.round((H - r * (h + gap) + gap) / 2), C = G.L.map((p, i) => { const row = Math.floor(i / cols), m = row === r - 1 ? n - row * cols : cols, x0 = this.CX + Math.round((W - m * (w + gap) + gap) / 2); return { p, x: x0 + (i % cols) * (w + gap), y: y0 + row * (h + gap), w, h }; });
    return (this.cd = [{ T: G.T, C }]);
  },
  // is there room for names on the cards?
  named: (w, h) => w >= 74 || (w >= 56 && h >= 95),
  // the name in one line, without "The" where that is what it takes, or in two
  label(p, w) { const s = p.name, t = s.replace(/^The (?=\S)/, ''), fits = q => uiTextW(q, {}) <= w - 4; return fits(s) ? [s] : fits(t) ? [t] : uiWrapLines(t, w - 4, {}).slice(0, 2); },
  kinds() { let x = this.CX; return this.here().G.map(g => { const s = g.T[1].toUpperCase(), w = uiTextW(s, { track: 1 }), n = String(g.L.length), t = { g, s, n, x, w: w + 5 + uiTextW(n, {}) }; x += t.w + 20; return t; }); },
  cardAt(x, y) { return this.cards().flatMap(s => s.C).find(c => { const l = this.SL * (1 - (y - c.y) / c.h); return x >= c.x + l - 3 && x < c.x + c.w + l + 3 && y >= c.y - 3 && y < c.y + c.h + 3; }); },
  tabs() { const L = this.areas().map(q => ({ a: q.a, s: this.areaName(q.a).toUpperCase() })); let x = this.CR; for (const t of L.slice().reverse()) { t.w = uiTextW(t.s, { track: 1 }); x -= t.w; t.x = x; x -= 18; } return L; },
  // the whole screen: the place far behind, darkened
  ground(k, w, dark) {
    UI.g.clearRect(-8, -8, AW + 16, AH + 16); const z = UIA.since('journal.bg', k, w);
    this.hi(g => { uiBox(0, 0, AW, AH, '#0a0506'); g.save(); g.globalAlpha = uiEase(z, 0.35); this.cover(k, 0, 0, AW, AH, 0.5 + 0.2 * Math.sin(w * 0.07), 1.08); g.restore(); uiBox(0, 0, AW, AH, `rgba(12,6,10,${dark})`); this.grad(0, 0, AW, 70, 0.85, 0); this.grad(0, AH - 90, AW, 90, 0, 0.95); });
    this.motes(0, 60, AW, 280, 26, w);
  },
  // a card's picture: its place, a light in the color of its type, and the whole enemy standing in it. Kept once made
  made: {}, nMade: 0,
  picture(p, w, h, T, on, i, name) {
    const f = this.fig(p.id); if (!f) return null; const pic = this.pic(this.picOf(p, this.area)), key = [p.id, w, h, on, this.k, this.area, !!pic].join(); if (this.made[key]) return this.made[key]; if (++this.nMade > 130) { this.made = {}; this.nMade = 1; }
    const L = this.SL, c = document.createElement('canvas'), save = UI.g; c.width = Math.ceil((w + L) * this.k); c.height = Math.ceil(h * this.k); const g = UI.g = c.getContext('2d');
    try {
      g.scale(this.k, this.k); const ar = this.area === 7, W = w - L - 4, base = h - (name ? 8 + 9 * this.label(p, w).length : 6), H = base - 7, tall = f.h * Math.min(3, W / f.w, H / f.h), foot = ar ? h : base - Math.min(16, (H - tall) * 0.3);          // (a low animal stands a little further back; the Arena's are busts, cut off below)
      this.slant(0, 0, w, h, L, () => {
        if (f.solid) this.paint(f, 0, 0, w + L, h);
        else {
          this.cover(this.picOf(p, this.area), 0, 0, w + L, h, 0.15 + hash2(i, 2, 8) * 0.7, 1.15); uiBox(0, 0, w + L, h, on ? 'rgba(24,10,12,0.12)' : 'rgba(14,8,14,0.42)');
          const [r, gg, b] = hexRGB(on ? '#ffc888' : T[3]), R = Math.max(w, h) * 0.62, G = g.createRadialGradient((w + L) / 2, foot * 0.6, 2, (w + L) / 2, foot * 0.6, R); G.addColorStop(0, `rgba(${r},${gg},${b},${on ? 0.62 : 0.4})`); G.addColorStop(1, `rgba(${r},${gg},${b},0)`); g.fillStyle = G; g.fillRect(0, 0, w + L, h);
          this.grad(0, h * 0.72, w + L, h * 0.28, 0, 0.55); this.stand(p.id, (w + L) / 2, foot, ar ? w - 2 : W, ar ? h - 3 : H, 1, 3, on ? 'rgba(255,226,170,0.95)' : `rgba(${hexRGB(T[3]).join()},0.6)`);
        }
        if (name) this.grad(0, h - 34, w + L, 34, 0, 0.95);
      });
    } finally { UI.g = save; }
    c.t0 = f.t0; return (this.made[key] = c);
  },
  drawCard(c, w, i, age) {
    const { p, x, w: cw, h } = c, on = p === this.cur, T = this.type(p, this.area), k0 = uiEase(age - 0.025 * Math.min(i, 24), 0.2); if (k0 <= 0) return;
    const y = c.y + Math.round((1 - k0) * 16) - (on ? 2 : 0), g = UI.g, L = this.SL, name = this.named(cw, h), col = on ? HY.hot[0] : toneOf(T[3], 0.75); g.save(); g.globalAlpha *= k0;
    const pic = this.picture(p, cw, h, T, on, i, name), a = pic ? uiEase(w - pic.t0, 0.22) : 0;
    this.hi(s => { const a0 = s.globalAlpha; this.slant(x + 3, y + 4, cw, h, L, () => uiBox(x, y, cw + L + 6, h + 8, 'rgba(0,0,0,0.5)')); this.slant(x, y, cw, h, L, () => uiBox(x, y, cw + L, h, '#160d10')); if (pic) { s.globalAlpha = a0 * a; s.imageSmoothingEnabled = false; s.drawImage(pic, x, y, pic.width / this.k, pic.height / this.k); } });
    this.edge(x - 1, y, h, L, col); this.edge(x + cw, y, h, L, col); uiBox(x + L - 1, y - 1, cw + 2, 1, col); uiBox(x - 1, y + h, cw + 2, 2, on ? HY.hot[1] : T[3]);
    if (on) { this.edge(x - 2, y, h, L, HY.hot[1]); this.edge(x + cw + 1, y, h, L, HY.hot[1]); this.edge(x - 3, y, h, L, HY.hot[3]); this.edge(x + cw + 2, y, h, L, HY.hot[3]); uiBox(x + L - 2, y - 2, cw + 4, 1, HY.hot[1]); uiBox(x - 2, y + h + 2, cw + 3, 1, HY.hot[3]); }
    if (name) { const l = this.label(p, cw); l.forEach((t, j) => uiText(t, x + cw / 2 + 1, y + h - 5 - (l.length - 1 - j) * 9, { color: on ? '#ffffff' : HY.cream, align: 'center', edge: 'line' })); }
    if (this.fresh(p)) { if (cw >= 74) Fresh.draw(x + cw + L - 6, y + 12); else { uiBox(x + cw + L - 9, y + 3, 5, 5, '#2a1206'); uiBox(x + cw + L - 8, y + 4, 3, 3, '#ffb84a'); } }
    g.restore();
  },
  head(w) { uiText('ENEMY GLOSSARY', this.CX, 30, { font: 'M', n: 1, color: '#ffd08a', track: 2 }); },
  foot(s) { uiText(shownKey('ESC') + (this.direct ? ' close' : ' back'), this.CX, 350, { color: HY.dim }); uiText(s, this.CR, 350, { color: HY.faint, align: 'right' }); },
  weak(p) { const E = ARCHIVE_ELS.map(([el, n]) => [n, p.kinds.map(k => Bank.affOf(k, el)).find(Boolean)]), a = E.filter(e => e[1] === 'weak').map(e => e[0]), b = E.filter(e => e[1] === 'resist').map(e => e[0]); return [a.length ? 'Weak: ' + a.join(', ') : '', b.length ? 'Resists: ' + b.join(', ') : ''].filter(Boolean); },
  drawArea(w) {
    const q = this.here(); this.area = q.a; if (!q.L.includes(this.cur)) this.look(q.L[0]); const age = UIA.since('journal.lv1', this.level + ':' + q.a + ':' + this.type(this.cur, q.a)[0], w);
    this.ground(this.areaPic(q.a), w, 0.58); this.head(w);
    const pt = UIA.since('journal.tab', q.a, w), M = App.mouse;
    for (const t of this.tabs()) {
      const on = t.a === q.a, over = !on && M && M[0] >= t.x - 6 && M[0] < t.x + t.w + 6 && M[1] >= 14 && M[1] < 36; uiText(t.s, t.x, 28, { color: on ? HY.gold : over ? '#ffffff' : HY.dim, track: 1, edge: 'line' });
      if (on) { const lw = Math.max(1, Math.round((t.w + 6) * uiEase(pt, 0.14))); uiBox(t.x - 3, 32, lw, 1, HY.hot[1]); uiBox(t.x - 3, 33, lw, 1, HY.hot[3]); } else if (this.areas().find(z => z.a === t.a).L.some(p => this.fresh(p))) uiBox(t.x + t.w + 2, 27, 3, 3, '#ffb84a');
    }
    // the types; one at a time
    { const tw = this.type(this.cur, q.a)[0], pk = UIA.since('journal.type', q.a + tw, w); for (const t of this.kinds()) {
      const T = t.g.T, on = T[0] === tw, over = !on && M && M[0] >= t.x - 6 && M[0] < t.x + t.w + 6 && M[1] >= 40 && M[1] < 58; const lw = uiText(t.s, t.x, 51, { color: on ? T[3] : over ? '#ffffff' : HY.dim, track: 1, edge: 'line' }); uiText(t.n, t.x + lw + 5, 51, { color: on ? HY.cream : HY.faint, edge: 'line' });
      if (on) { const l = Math.max(1, Math.round((t.w + 6) * uiEase(pk, 0.16))); uiBox(t.x - 3, 55, l, 1, T[3]); uiBox(t.x - 3, 56, l, 1, toneOf(T[3], 0.5)); } else if (t.g.L.some(p => this.fresh(p))) uiBox(t.x + t.w + 2, 50, 3, 3, '#ffb84a');
    } }
    const CL = this.cards()[0].C; CL.forEach((c, i) => { if (c.p !== this.cur) this.drawCard(c, w, i, age); }); { const i = CL.findIndex(c => c.p === this.cur); if (i >= 0) this.drawCard(CL[i], w, i, age); }
    // who the cursor is on
    const p = this.cur, T = this.type(p, q.a), ps = uiEase(UIA.since('journal.cur', p.id, w), 0.12), dx = Math.round((1 - ps) * 8), n = this.beaten(p), W2 = this.weak(p);
    uiCut(14, 304, 612, 34, { lean: 12, fade: 4, embers: 3, a: 0.9 }); const nx = 28 + dx, nw = uiText(p.name.toUpperCase(), nx, 319, { font: 'M', n: 1, color: '#ffd08a', track: 1 });
    if (this.fresh(p)) Fresh.draw(nx + nw + 32, 317);
    let x = nx; x += uiText(T[2], x, 332, { color: T[3] }) + 10; x += uiText(this.place(p, q.a), x, 332, { color: HY.cream }) + 10; uiText(n ? 'beaten ' + n : 'not beaten yet', x, 332, { color: HY.dim });
    W2.forEach((s, j) => uiText(s, 602, W2.length > 1 ? 317 + j * 13 : 325, { color: j || !s.startsWith('Weak') ? HY.dim : '#ff9a6a', align: 'right' }));
    this.foot('ARROWS choose  ·  ' + shownKey('SPACE') + ' open  ·  ' + shownKey('Q') + '/' + shownKey('E') + ' areas');
  },

  // ---- level 2: one enemy
  RX: 282, RW: 330, TOP: 116, END: 312,
  // its pages: effects laid out by height ({ fx: [{ id, y, h, lines }] }), then its attacks ({ mv: [[name, hits]] })
  pages(p) {
    const L = this.seen(p), key = L.join() + '|' + nameIn('{hero}{hsis}'), c = this.cache[p.id]; if (c && c.key === key) return c.out;
    const out = []; let y = this.TOP;
    for (const id of L) {
      const lines = uiWrapLines(GLOSS[id].full, this.RW - 14, { color: HY.cream }), h = 13 + lines.length * 11;
      if (!out.length || y + h - 11 > this.END) { out.push({ fx: [] }); y = this.TOP; }
      out[out.length - 1].fx.push({ id, y, h, lines }); y += h + 8;
    }
    const mv = [], had = new Set(); for (const k of p.kinds) for (const id of KITS[k].moves || []) { const m = MOVES[id]; if (!m || !m.name || had.has(m.name) || !this.met(k)) continue; had.add(m.name); mv.push([m.name, m.blows ? foeHits(id) : '']); }
    for (let i = 0; i < mv.length; i += 32) out.push({ mv: mv.slice(i, i + 32) });
    if (!out.length) out.push({ mv: [] });
    this.cache[p.id] = { key, out }; return out;
  },
  drawFoe(w) {
    const p = this.cur, a = this.area, P = this.pages(p), pg = Math.min(this.pg, P.length - 1), Q = P[pg], T = this.type(p, a), k = this.picOf(p, a), t = UIA.since('journal.foe', p.id, w), ease = uiEase(t, 0.22), g = UI.g;
    this.ground(k, w, 0.8);
    // the enemy, standing in its place
    const fx = 26 - Math.round((1 - ease) * 30), fy = 46, fw = 214, fh = 268, lean = 24;
    this.hi(() => this.slant(fx, fy, fw, fh, lean, () => {
      this.cover(k, fx, fy, fw + lean, fh, 0.5, 1.02); this.grad(fx, fy + fh - 90, fw + lean, 90, 0, 0.7);
      const [r, gg, b] = hexRGB(T[3]), G = g.createRadialGradient(fx + 120, fy + 150, 4, fx + 120, fy + 150, 120); G.addColorStop(0, `rgba(${r},${gg},${b},0.42)`); G.addColorStop(1, `rgba(${r},${gg},${b},0)`); UI.g.fillStyle = G; UI.g.fillRect(fx, fy, fw + lean, fh);
      const f = this.fig(p.id); if (f && f.solid) { UI.g.save(); UI.g.globalAlpha *= uiEase(w - f.t0, 0.25); this.paint(f, fx, fy, fw + lean, fh); UI.g.restore(); this.grad(fx, fy + fh - 60, fw + lean, 60, 0, 0.7); }
      else if (f) this.stand(p.id, fx + (fw + lean) / 2 + Math.round((1 - ease) * -26), fy + fh - (a === 7 ? 0 : 28), fw - (a === 7 ? 4 : lean + 8), fh - 44, uiEase(w - f.t0, 0.25), 3, `rgba(${r},${gg},${b},0.6)`);
    }));
    if (a === 7) { this.hi(() => this.slant(fx, fy, fw, fh, lean, () => this.grad(fx, fy + fh - 40, fw + lean, 40, 0, 0.75))); }
    this.motes(fx + 10, fy + 60, fw - 10, fh - 70, 16, w);
    for (const [x, d] of [[fx - 1, 0], [fx + fw, 1]]) { this.edge(x, fy, fh, lean, HY.hot[1]); this.edge(x + (d ? 1 : -1), fy, fh, lean, HY.hot[3]); } uiBox(fx + lean, fy - 1, fw, 1, HY.hot[2]); uiBox(fx, fy + fh, fw, 2, HY.hot[2]); uiTrail(fx - 4, fy + fh + 4, 190, uiEase(t, 0.3));
    const n = this.beaten(p); uiText(n ? 'Beaten ' + n + (n === 1 ? ' time' : ' times') : 'Not beaten yet', fx + 10, fy + fh - 7, { color: HY.cream, edge: 'line' });
    // who it is
    const X = this.RX + Math.round((1 - ease) * 14), R = this.RX + this.RW; this.head(w); const L = this.here().L, ix = L.indexOf(p); if (ix >= 0 && !this.direct) uiText((ix + 1) + ' of ' + L.length + ' in ' + (a === 7 ? 'the Arena' : 'Area ' + a), R, 28, { color: HY.dim, align: 'right' });
    const nm = p.name.toUpperCase(), two = uiTextW(nm, { font: 'M', n: 2, track: 2 }) <= this.RW; uiText(nm, X, two ? 70 : 66, { font: 'M', n: two ? 2 : 1, color: '#ffd08a', track: 2, cut: two });
    let x = X; const tw = uiTextW(T[2], {}); uiBox(x, 76, tw + 10, 13, toneOf(T[3], 0.32)); uiBox(x, 88, tw + 10, 1, T[3]); uiText(T[2], x + 5, 86, { color: T[3] }); x += tw + 18; uiText(this.place(p, a), x, 86, { color: HY.cream });
    const el = this.weak(p); if (el.length) uiText(el.join('  ·  '), X, 100, { color: el[0].startsWith('Weak') ? '#ff9a6a' : HY.dim });
    uiBox(X, 104, this.RW, 1, HY.hot[4]);
    const pq = UIA.since('journal.pg', p.id + ':' + pg, w), dx = Math.round((1 - uiEase(pq, 0.12)) * 8);
    if (Q.fx) for (const r of Q.fx) {
      const e = GLOSS[r.id], y = r.y, lit = this.at === r.id;
      uiBox(X, y - 9, 2, r.h, lit ? HY.hot[0] : HY.hot[3]); if (lit) { uiBox(X + 2, y - 9, this.RW, r.h, 'rgba(255,150,70,0.12)'); uiBox(X - 1, y - 9, 1, r.h, HY.hot[2]); }          // (lit: the one a hover note asked for)
      glossIcon(e.icon, X + 12 + dx, y - 3); uiText(e.name, X + 22 + dx, y, { color: lit ? HY.hot[0] : HY.hot[1] }); if (Fresh.is('gloss.' + e.id)) { Fresh.draw(R, y); Fresh.look('gloss.' + e.id); }
      r.lines.forEach((l, i) => uiText(l, X + 8 + dx, y + 13 + i * 11, { color: HY.cream }));
    } else {
      uiText('ATTACKS', X + dx, this.TOP, { color: HY.hot[1], track: 1 }); const half = Q.mv.length > 8 ? Math.ceil(Q.mv.length / 2) : Q.mv.length, cw = Q.mv.length > 8 ? 158 : 220;
      if (!Q.mv.length) uiText('None seen yet.', X, this.TOP + 15, { color: HY.dim });
      Q.mv.forEach(([s, h], i) => { const c = i >= half ? 1 : 0, x0 = X + dx + c * (cw + 14), y = this.TOP + 15 + (i - c * half) * 11; uiText(typeof r2Fit === 'function' ? r2Fit(s, cw - uiTextW(h) - 6) : s, x0, y, { color: HY.cream }); uiText(h, x0 + cw, y, { color: HY.dim, align: 'right' }); });
    }
    if (P.length > 1) { P.forEach((_, i) => uiBox(X + i * 11, 324, 9, 2, i === pg ? HY.hot[1] : HY.coal[3])); uiText((pg + 1) + ' / ' + P.length, R, 328, { color: HY.dim, align: 'right' }); }
    // to the one before and after
    if (L.length > 1) { const s = Math.round(Math.sin(w * 3)); for (let i = 0; i < 6; i++) { uiBox(8 + i - s, 188 - i, 2, 1 + 2 * i, HY.hot[i < 3 ? 1 : 2]); uiBox(630 - i + s, 188 - i, 2, 1 + 2 * i, HY.hot[i < 3 ? 1 : 2]); } }
    this.foot((P.length > 1 ? shownKey('SPACE') + ' next page  ·  ' : '') + (L.length > 1 ? 'LEFT/RIGHT other enemies' : ''));
  },
  draw(w) { this.left = 1; if (this.level === 1) this.drawArea(w); else this.drawFoe(w); },
};
Journal.setup();
// the sharp layer goes on the screen just before the sheet
uiBlit = (f => function (ctx) { if (ctx === App.ctx) Journal.k = view.s * APX; if (Journal.q.length) { if (ctx === App.ctx) Journal.flush(ctx); else Journal.q = []; } f(ctx); })(uiBlit);
