'use strict';
// THE ENEMIES OF THE DRY SEA FLOOR IN THE REST OF THE GAME (area 4 act 1, plan 75): the line under each move's name, the shape that's left where a hit
// lands and what it sounds like, their colours, Tess's notes, what they drop. Loads after all of them: js/foes/{flatfoot,lampcrab,barnacle,sandray,gull,
// figurehead,captain,heron}*.js
const SFK_LATE = [];          // (what belongs to files that load after this one)
// one enemy: { tones, tells, shapes, snd, hits, rhythm, elite, drops, note }
function sfkHook(kind, o) {
  if (typeof FOE_TELLS !== 'undefined') Object.assign(FOE_TELLS, o.tells); if (typeof FOE_TONES !== 'undefined') FOE_TONES[kind] = o.tones; if (typeof FOE_SHAPES !== 'undefined') Object.assign(FOE_SHAPES, o.shapes); if (typeof FOE_RHYTHM !== 'undefined') Object.assign(FOE_RHYTHM, o.rhythm);
  if (o.elite && typeof ELITE_KIND !== 'undefined') ELITE_KIND[kind] = true; if (typeof DROPS_OF !== 'undefined' && !DROPS_OF[kind]) DROPS_OF[kind] = o.drops; if (typeof STEPPE_FOES !== 'undefined' && !STEPPE_FOES.includes(kind)) STEPPE_FOES.push(kind); if (typeof ARCHER_NOTES !== 'undefined') ARCHER_NOTES[kind] = o.note;
  SFK_LATE.push(() => { if (typeof FOE_HIT_SND !== 'undefined') Object.assign(FOE_HIT_SND, o.snd); if (typeof FOE_HITS !== 'undefined') Object.assign(FOE_HITS, o.hits); });
}
if (typeof addEventListener === 'function') addEventListener('load', () => { for (const f of SFK_LATE) f(); });
// (2026-12-24) {T} in a line is whoever the move is after, by name
if (typeof foeTell === 'function') { const f0 = foeTell; foeTell = function (a, id) { const s = f0(a, id), h = a && a.target; return s && s.includes('{T}') ? s.replace(/\{T\}/g, () => !h ? 'you' : h.kind === 'hero' ? KITS.hero.name : h.name || KITS[h.kind].name) : s; }; }
// and the line at the foot of the screen says he or she where we know
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { captain: 'He', barnacle: 'He', signalman: 'He', stevedore: 'She', swimmer: 'She', oilman: 'He', linewalker: 'He', ticketman: 'He' });

// ---------------------------------------------------------------- the Heron
sfkHook('heron', {
  elite: true, tones: ['#0c2430', '#2c6468', '#7cc8b8', '#d8fff0', '#ffffff'], drops: ['gullFeather', 'driftglass', 'wreckNail'],
  note: "It'll stand there as long as it likes. Don't watch the beak, watch the neck. It folds right down just before it goes for you.",
  tells: { hrnStill: '{N} stops in front of you and waits', hrnStill2: '{N} waits for one of you, then for another', hrnStep: '{N} walks right through the middle of you', hrnShade: '{N} puts its wings around you', hrnTake: '{N} beats its wings and goes up', hrnLow: '{N} and its reflection come for all of you' },
  shapes: { hrnStill: ['hrnLance', { R: 46, a: 0.1 }], hrnStill2: [['hrnLance', { R: 42, a: 0.1 }], ['hrnLance', { R: 50, a: 0.42 }]], hrnStep: [['hrnLance', { R: 40, a: 0.34 }], ['hrnLance', { R: 48, a: 0.12 }]], hrnShade: ['hrnLance', { R: 52, a: Math.PI / 2 }],
    hrnTake: [['enGust', { R: 40 }], ['enGust', { R: 40 }], ['enGust', { R: 40 }], ['enSplash', { R: 56 }]], hrnLow: (V, o) => (o.last ? o.put('a4Crown', { R: 62, y: 'floor', life: 0.9, T: ['#0c2430', '#1c4854', '#3c8088', '#7cc4bc', '#d8fff0'] }) : o.put('hrnLance', { R: 38, a: -Math.PI / 2 + (o.i % 2 ? 0.12 : -0.2) })) },
  snd: { hrnStill: 'fhBeak', hrnStill2: 'fhBeak', hrnStep: 'fhBeak', hrnShade: 'fhBeak', hrnTake: ['fhWater', 'fhWater', 'fhWater', 'fhBeak'], hrnLow: ['fhBeak', 'fhBeak', 'fhBeak', 'fhBeak', 'fhBeak', 'fhWater'] }, hits: { hrnStill2: 2, hrnStep: 2, hrnTake: 4, hrnLow: 6 }, rhythm: { hrnTake: 2 },
});

// ---------------------------------------------------------------- the Captain
const CPT_ROSE = ['#241408', '#6c3e12', '#a06c20', '#d4a040', '#f4d890'], CPT_SHOT = ['#1a2024', '#6a2c1c', '#d0561c', '#f4a03c', '#ffe4a0'], cptShot = R => ['a4Shot', { R, T: CPT_SHOT, life: 0.75 }];
// (a list gives the last blow of a move the last shape in it, which was the gun's, gun or no gun)
const cptBy = (...L) => (V, o) => { const S = o.b.def.cpB ? cptShot(50) : L[Math.min(o.i, L.length - 1)]; o.put(S[0], S[1]); };
sfkHook('captain', {
  elite: true, tones: ['#0c1c22', '#24484c', '#4c8478', '#94ccb4', '#dcf8e8'], drops: ['saltIron', 'wreckNail', 'driftglass'],
  note: "Watch the brass spoke on that wheel. When it gets to the top he's got a cannon coming, and I've no idea where he keeps it. Blocking clean winds it back.",
  tells: { cptHard: '{N} throws the wheel, and it comes back', cptSpokes: '{N} jams somebody in the wheel and turns it', cptCut: '{N} draws the cutlass', cptLash: '{N} rides the wheel over you', cptOars: '{N} calls the crew, and it hits all of you', cptHold: '{N} shoves you and stays behind the wheel', cptDown: '{N} takes you all down with the ship' },
  shapes: { cptHard: cptBy(['cptRose', { R: 40, a: 0.1, spin: -1.4, T: CPT_ROSE }], ['cptRose', { R: 44, a: 0.4, spin: 1.4, T: CPT_ROSE }]), cptSpokes: cptBy(['enKnock', { R: 34 }], ['enWhorl', { R: 50, T: ['#0c1c22', '#24484c', '#4c8478', '#94ccb4', '#dcf8e8'] }]), cptCut: cptBy(['enCut', { R: 40, a: 0.5 }], ['enCut', { R: 42, a: -0.5 }], ['enCut', { R: 54, a: 0.7 }]),
    cptLash: cptBy(['enCrack', { R: 42 }], ['cptRose', { R: 54, a: Math.PI / 2, T: CPT_ROSE }]), cptOars: (V, o) => (o.b.def.cpB ? o.put(...cptShot(50)) : o.put('enSplash', { R: o.last ? 46 : 38, T: EN.sea })), cptHold: ['cptRose', { R: 52, a: Math.PI, spin: -3, T: CPT_ROSE }],
    cptDown: (V, o) => (o.i < 4 ? o.put(...cptShot(42)) : o.i === 4 ? o.put('enCrack', { R: 52 }) : o.put('cptFall', { R: 84, x: o.u.x + 30, dy: -16, life: 0.7 })) },
  snd: { cptHard: 'fhWood', cptSpokes: ['fhWood', 'fhIron'], cptCut: 'fhBlade', cptLash: ['fhWood', 'fhClub'], cptOars: 'fhWood', cptHold: 'fhWood', cptDown: ['fhIron', 'fhIron', 'fhIron', 'fhIron', 'fhWood', 'fhBlade'] }, hits: { cptHard: 2, cptSpokes: 2, cptCut: 3, cptLash: 2, cptOars: '2-4', cptDown: 6 }, rhythm: { cptOars: 2 },
});

// ---------------------------------------------------------------- the Figurehead
const FIG_T = { sea: ['#0e1c34', '#22487a', '#4a8cb8', '#8cccdc', '#dcf4f8'], sand: ['#1c302c', '#3c5c50', '#6c9080', '#a8c4a0', '#e0ecc8'], gold: ['#3c2208', '#8c5a14', '#cc9030', '#eccc74', '#fff2c0'], oak: ['#2a1a14', '#5c3c28', '#946840', '#c89c68', '#f0dcb0'] };
sfkHook('figurehead', {
  elite: true, tones: ['#0e1c34', '#2a5c8c', '#6cb4cc', '#ffe8a4', '#ffffff'], drops: ['wreckNail', 'driftglass', 'saltIron'],
  note: "She's quicker every time she comes round, and past a certain point she can't stop. So don't let her. Hit her with something that burns.",
  tells: { figCast: '{N} leans back, and then comes at you arm first', figBow: '{N} rocks, and a wave comes off each side', figArm: '{N} goes round, and then the arm does', figSplit: '{N} cracks, and bits of her fly off', figCome: '{N} turns round, and hits all of you doing it', figAhead: '{N} goes through you, off the edge, and back in', figStill: '{N} has stopped. She does nothing', figSail: '{N} sends the rest of her ship at all of you' },
  shapes: { figCast: [['figProw', { R: 46, a: Math.PI, T: FIG_T.sea }], ['figProw', { R: 46, a: 0, T: FIG_T.sea }]], figBow: [['enSplash', { R: 44, T: FIG_T.sand }], ['enSplash', { R: 54, T: FIG_T.sand }]], figArm: [['enCut', { R: 48, a: 0.05, T: FIG_T.gold }], ['enHand', { R: 46, T: FIG_T.oak }]], figSplit: (V, o) => o.put('figBits', { R: o.last ? 46 : 36, a: 0, T: FIG_T.oak }),
    figCome: ['enEnso', { R: 42, T: FIG_T.sea }], figAhead: [['figProw', { R: 58, a: Math.PI, T: FIG_T.gold }], ['figProw', { R: 66, a: 0, T: FIG_T.gold }]], figSail: (V, o) => [() => o.put('enSplash', { R: 48, T: FIG_T.sand }), () => o.put('enSplash', { R: 52, T: FIG_T.sand }), () => o.put('enAnchor', { R: 52, T: EN.iron }), () => o.put('figProw', { R: 72, a: Math.PI, T: FIG_T.sea, life: 0.6 }), () => o.put('figProw', { R: 80, a: Math.PI / 2 + 0.36, T: FIG_T.gold, life: 0.8 })][o.i]() },
  snd: { figCast: 'fhWood', figBow: 'fhWater', figArm: ['fhWood', 'fhClub'], figSplit: 'fhTalon', figCome: 'fhWood', figAhead: 'fhWood', figSail: ['fhWater', 'fhWater', 'fhIron', 'fhWood', 'fhWood'] }, hits: { figCast: '1-2', figBow: 2, figArm: 2, figSplit: 3, figCome: '1-4', figAhead: 2, figSail: 5 }, rhythm: { figCome: 2 },
});

// ---------------------------------------------------------------- the Flatfoot
sfkHook('flatfoot', {
  tones: ['#1c281e', '#4c5a34', '#98a05c', '#58e0d0', '#f0f4cc'], drops: ['driftglass', 'saltIron', 'wreckNail'],
  note: "Don't bother while it's in the puddle. It has to come out to hit you, and it always jumps. Block the jump and it can't work out how to get up.",
  tells: { fltFlop: '{N} wriggles, and then jumps on you', fltSkip: '{N} skips off you like a flat stone', fltMud: '{N} fills its cheeks with mud and spits it', fltFin: '{N} gets its fin up and starts slapping', fltSpat: '{N} goes to sort out the other one first' },
  shapes: { fltFlop: ['fltBlot', { R: 50, T: FLT_BLOT }], fltSkip: [['fltSkim', { R: 34, T: FLT_ST }], ['fltSkim', { R: 34, T: FLT_ST }], ['fltBlot', { R: 42, T: FLT_BLOT }]], fltMud: ['fltBlot', { R: 30, T: FLT_BLOT }], fltFin: [['fltPalm', { R: 30, a: Math.PI - 0.5, T: FLT_PT }], ['fltPalm', { R: 30, a: Math.PI + 0.5, T: FLT_PT }], ['fltPalm', { R: 30, a: Math.PI - 0.5, T: FLT_PT }], ['fltPalm', { R: 46, a: Math.PI * 0.74, T: FLT_ST }]] },
  snd: { fltFlop: 'fhWater', fltSkip: 'fhWater', fltMud: 'fhWater', fltFin: 'fhClub' }, hits: { fltSkip: 3, fltFin: 4 }, rhythm: { fltSkip: 2, fltFin: 2 },
});

// ---------------------------------------------------------------- the Sand Ray
sfkHook('sandray', {
  tones: ['#101c2e', '#2c4864', '#6c94a4', '#3cc8f4', '#e0f0e4'], drops: ['driftglass', 'saltIron', 'wreckNail'],
  note: "Watch the float, not the sand. It goes for whoever's sunk deepest, so pull your feet out. And block it when it comes down, not when it comes up.",
  tells: { ryaBreach: 'The float goes under, and {n} comes up', ryaTail: "{N}'s tail comes up behind you", ryaUnder: '{N} goes round and round {T}', ryaGlide: '{N} goes through all of you, wings out' },
  shapes: { ryaBreach: [['ryaGush', { R: 52, T: RYA_SA }], ['ryaPress', { R: 46, T: RYA_SA }]], ryaTail: [['ryaLash', { R: 42, a: 0.08, T: RYA_BL }], ['ryaLash', { R: 52, a: 1.15, T: RYA_BL }]], ryaUnder: [['ryaSlice', { R: 26, a: -0.5, T: RYA_BL }], ['ryaSlice', { R: 26, a: 0.5, dir: -1, T: RYA_BL }], ['enWhorl', { R: 46, T: FIG_T.sand }]], ryaGlide: ['ryaSlice', { R: 34, a: 0.24, T: RYA_BL }] },
  snd: { ryaBreach: 'fhGust', ryaTail: 'fhBlade', ryaUnder: 'fhWater', ryaGlide: 'fhWing' }, hits: { ryaBreach: 2, ryaTail: 2, ryaUnder: 3, ryaGlide: 3 }, rhythm: { ryaBreach: 3, ryaTail: 3, ryaUnder: 3 },
});

// ---------------------------------------------------------------- the Lamp Crab
sfkHook('lampcrab', {
  tones: ['#38101c', '#982c2c', '#ee8450', '#f4a834', '#fff8c8'], drops: ['saltIron', 'driftglass', 'wreckNail'],
  note: "Whoever it shines on, everything goes for. Break the lamp first. Celestia can do it with one arrow, or block it clean twice.",
  tells: { lcbPoint: '{N} points its light at one of you', lcbClaw: '{N} winds up its big claw', lcbSide: '{N} runs past, pinching', lcbGlass: '{N} narrows its light till it burns', lcbWick: '{N} looks for a match' },
  shapes: { lcbClaw: ['lcbNip', { R: 40, T: LCB_RD }], lcbSide: [['enTongs', { R: 26, T: LCB_RD }], ['enTongs', { R: 18, T: LCB_RD }], ['enTongs', { R: 32, T: LCB_RD }]], lcbGlass: [['lcbBurn', { R: 22, a: 0.2, T: LCB_HT }], ['lcbBurn', { R: 36, a: 0, T: LCB_HT }]] },
  snd: { lcbClaw: 'fhShell', lcbSide: 'fhShell', lcbGlass: 'fhBurn' }, hits: { lcbSide: 3, lcbGlass: 2 }, rhythm: { lcbSide: 3, lcbClaw: 3, lcbGlass: 3 },
});

// ---------------------------------------------------------------- the Barnacle Man
sfkHook('barnacle', {
  tones: ['#18242a', '#445656', '#8a9d8e', '#ecdcb4', '#fffdf0'], drops: ['driftglass', 'wreckNail', 'saltIron'],
  note: "Every hit knocks a clump of shell off him. Get them all and he's just an old statue. Until then, watch your hands.",
  tells: { brnRudder: '{N} heaves at a rudder stuck in the sand', brnPort: '{N} swings right round, twice', brnShake: '{N} shakes his shells off at you', brnKeel: '{N} hooks {T} to drag through the sand' },
  shapes: { brnRudder: ['brnSlab', { R: 46, T: ['#2c2018', '#543c28', '#80603c', '#b08c58', '#dcc490'] }], brnPort: [['brnHelm', { R: 36, a: 1, T: BRN_PT }], ['brnHelm', { R: 44, a: -1, T: BRN_SB }]], brnShake: ['brnShell', { R: 17, T: BRN_BN }], brnKeel: [['enTongs', { R: 24, T: BRN_SW }], (V, o) => o.put('brnTrench', { R: 44, y: o.fy + 2, T: BRN_SD, life: 0.6 })] },
  snd: { brnRudder: 'fhWood', brnPort: 'fhWood', brnShake: 'fhShell', brnKeel: ['fhWood', 'fhStone'] }, hits: { brnPort: 2, brnShake: 3, brnKeel: 2 }, rhythm: { brnRudder: 3, brnPort: 3, brnShake: 3, brnKeel: 3 },
});

// ---------------------------------------------------------------- the Gull
sfkHook('gull', {
  tones: ['#1c2430', '#46525e', '#7c8a98', '#f8c838', '#fff8e8'], drops: ['gullFeather', 'driftglass', 'saltIron'],
  note: "It'll have a bottle off you. Hit it before its next turn and it drops it, on whoever hit it. Block the snatch clean and it goes home with nothing.",
  tells: { gulSnatch: '{N} wants something out of your bag', gulDive: '{N} goes round and round, and then straight down', gulChips: '{N} thinks {T} has food', gulMine: '{N} is going to stand on {T}', gulScream: '{N} yells at its friend to hurry up', gulUse: '{N} uses what it took' },
  shapes: { gulSnatch: ['gulRake', { R: 48, T: GUL_WT }], gulDive: (V, o) => o.put('gulQuill', { R: 46, fy: o.fy + 2, T: GUL_FT, life: 0.6 }), gulChips: (V, o) => o.put('gulNeb', { R: o.i < 5 ? 17 : 34, a: o.i < 5 ? (o.i % 2 ? 0.5 : -0.2) : 0.12, big: o.i > 4, T: GUL_YT, life: o.i < 5 ? 0.24 : 0.5 }), gulMine: [['gulFoot', { R: 25, a: 0.1, dy: -16, T: GUL_PT }], ['gulClap', { R: 42, T: GUL_FT }]] },
  snd: { gulSnatch: 'fhTalon', gulDive: 'fhBeak', gulChips: 'fhBeak', gulMine: ['fhClub', 'fhWing'] }, hits: { gulChips: 6, gulMine: 2 }, rhythm: { gulSnatch: 3, gulDive: 3, gulChips: 3, gulMine: 3 },
});

// ---------------------------------------------------------------- what these hold over their heads stays sharp while it's their turn (the picture is soft above the fighters)
for (const k of ['heron', 'captain', 'figurehead', 'barnacle', 'gull', 'sandray']) if (typeof ART !== 'undefined' && ART[k]) ART[k].blurK = (v, t) => { const F = View.F, a = F && F.act, t0 = F && F.arrive && F.arrive[v.u.id], on = k === 'gull' || (a && a.actor === v.u) || (t0 != null && t < t0 + ((ARRIVE[k] || {}).len || 2)) ? 0.25 : 1, d = clamp(t - (v.sfBt ?? t), 0, 0.1); v.sfBt = t; v.sfBl = (v.sfBl ?? 1) + clamp(on - (v.sfBl ?? 1), -d * 3, d * 1.6); return v.sfBl; };
// (2026-12-24) the act's own field, once js/fields-shore.js has it: the practice fights stand on it too
if (typeof FIELDS !== 'undefined' && FIELDS.shore && typeof FIGHTS !== 'undefined') for (const k of ['heron', 'captain', 'figurehead', 'flatfoot', 'sandray', 'lampcrab', 'barnacle', 'gull']) for (const e of ['', 'Act', 'Low', 'One', 'Two']) if (FIGHTS[k + e] && FIGHTS[k + e].field === 'seafloor') FIGHTS[k + e].field = 'shore';
