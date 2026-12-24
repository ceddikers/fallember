'use strict';
// THE COMMON ENEMIES OF THE RAFT IN THE REST OF THE GAME (area 5 act 2, plan 77): the line under each move's name, the shape that's left where a hit lands and what it
// sounds like, their colors, Tess's notes, what they drop, and what two of them do together. Loads after all of them: js/foes/{stallholder,netmender,goose,jouster,shipscat}*.js
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { stallholder: 'She', netmender: 'He', jouster: 'He', shipscat: 'It' });
if (typeof sfkHook === 'function') {
// ---------------------------------------------------------------- the Goose
sfkHook('goose', {
  tones: GOO_WH, drops: ['patchedSail', 'lanternPaper', 'tinMedal'],
  note: "It'll pick one of us and that's that. Whoever it is, run at it. Nobody ever has, so it doesn't know what to do. The rest of us can stay well back.",
  tells: { gooHiss: '{N} hisses at {T}. The next press is harder', gooAnkles: "{N} goes for {T}'s ankles. Two bites", gooWing: '{N} gets up on its toes and beats its wings. Then it hits {T} with one', gooRun: '{N} walks off across the square. It is coming back, at {T}, and it does not slow down', gooStall: '{N} comes at {T} through the stall. Something falls off', gooStare: '{N} and the cat are staring at each other' },
  shapes: { gooAnkles: [['gooNip', { R: 26, dy: 9 }], ['gooNip', { R: 32, dy: 9 }]], gooWing: ['gooFan', { R: 56, T: GOO_WH, life: 0.8 }], gooRun: ['gooBarge', { R: 54, T: GOO_WH }], gooStall: ['gooBarge', { R: 54, T: GOO_WH }] },
  snd: { gooAnkles: 'fhBeak', gooWing: 'fhWing', gooRun: 'fhClub', gooStall: ['fhClub', 'fhShell'] }, hits: { gooAnkles: 2, gooStall: 2 }, rhythm: { gooAnkles: 4, gooWing: 3, gooRun: 3 },
});

// ---------------------------------------------------------------- the Stallholder
const STL_MARK = { plate: ['stlChip', { R: 40, n: 6 }], pot: ['stlChip', { R: 42, n: 8, T: ['#381c48', '#6c3480', '#c87cd4', '#ffe0ff', '#ffffff'] }], potion: ['enSplash', { R: 38, T: ['#6c1838', '#c83c64', '#ff88a0', '#ffd8e0', '#ffffff'] }], fish: ['enKnock', { R: 34, T: ['#24405c', '#5080a0', '#98c4d4', '#e8fcfc', '#ffffff'] }], bomb: ['stlBurst', { R: 40 }], vase: ['stlChip', { R: 62, n: 10, life: 0.8 }] };
const stlMark = (V, o) => { const S = STL_MARK[o.b.def.stl] || STL_MARK.plate; o.put(S[0], S[1]); };
sfkHook('stallholder', {
  tones: ['#143c38', '#24685c', '#e04838', '#f8f0d8', '#ffffff'], drops: ['lanternPaper', 'patchedSail', 'tinMedal'],
  note: "Catch it. Block clean and it's ours, and I counted what we'd have paid for the last lot. Not the fish. Send the fish back.",
  tells: { stlGo: '{N} throws whatever is on the table. Some of it lands before the rest', stlVase: '{N} brings {T} a very big vase', stlFold: '{N} pulls the cloth off and shuts the table on {T}, then hits {T} with it', stlTwo: '{N} throws {T} a plate, and another one', stlTix: '{N} sells tickets for the Jouster. His tilts do more' },
  shapes: { stlGo: stlMark, stlTwo: stlMark, stlVase: stlMark, stlFold: [['stlClap', { R: 46, T: ['#40200f', '#9c6030', '#f0c484', '#fff4d8', '#ffffff'] }], ['enSlab', { R: 50, own: 1, T: ['#40200f', '#9c6030', '#f0c484', '#fff4d8', '#ffffff'] }]] },
  snd: { stlGo: 'fhShell', stlTwo: 'fhShell', stlVase: 'fhShell', stlFold: ['fhWood', 'fhWood'] }, hits: { stlGo: '4-5', stlFold: 2, stlTwo: 2 }, rhythm: { stlGo: 4, stlVase: 3, stlFold: 3, stlTwo: 3 },
});

// ---------------------------------------------------------------- the Net Mender
sfkHook('netmender', {
  tones: ['#1c3860', '#30609c', '#c8b078', '#fff4c8', '#ffffff'], drops: ['patchedSail', 'hullOak', 'tinMedal'],
  note: "If one of us ends up in that net, somebody go and cut them out. Attack, and aim it at them. I know how that sounds. The net gets it, not them.",
  tells: { nmdCast: "{N} throws the net at {T}. Block it, or {T} can't do anything but Brace", nmdHaul: '{N} pulls the net in, with {T} in it, and kicks', nmdNeedle: '{N} puts two stitches in {T} and pulls the thread tight', nmdMend: '{N} sews up a friend. They get HP back' },
  shapes: { nmdCast: ['enGust', { R: 40, T: ['#1c2c2c', '#5c5438', '#c8b078', '#fff4c8', '#ffffff'] }], nmdHaul: ['enKnock', { R: 50, T: ['#0c1410', '#3c5c3c', '#94b87c', '#f0ffd8', '#ffffff'] }], nmdNeedle: [['nmdStitch', { R: 40 }], ['nmdStitch', { R: 44, a: -0.35 }], ['nmdTug', { R: 46 }]] },
  snd: { nmdCast: 'fhShell', nmdHaul: 'fhClub', nmdNeedle: ['fhBeak', 'fhBeak', 'fhWood'] }, hits: { nmdNeedle: 3 }, rhythm: { nmdCast: 4, nmdHaul: 4, nmdNeedle: 3 },
});

// ---------------------------------------------------------------- the Jouster
sfkHook('jouster', {
  tones: JST_T, drops: ['tinMedal', 'patchedSail', 'hullOak'],
  note: "Six people rowing, one boat, one big stick, and it stops when it gets to you. If you don't move, he does. Watch where he points. If it's the wrong one of us, trade.",
  tells: { jstTilt: '{N} comes down the canal at {T}. Block it clean and he goes in', jstHigh: '{N} jumps off the ladder at {T} with the pole under him. Block it clean and he goes in', jstFoot: '{N} has no boat. He hits {T} with the wrong end of the pole, twice', jstCrowd: '{N} waves to everybody. His next tilt does more' },
  shapes: { jstTilt: ['jstRam', { R: 58, T: JST_T, life: 0.75 }], jstHigh: ['jstRam', { R: 64, T: JST_T, a: 0.7, life: 0.8 }], jstFoot: [['jstScuff', { R: 34, T: JST_T }], ['jstScuff', { R: 40, T: JST_T, up: 1 }]] },
  snd: { jstTilt: 'fhClub', jstHigh: 'fhClub', jstFoot: ['fhWood', 'fhWood'] }, hits: { jstFoot: 2 }, rhythm: { jstTilt: 4, jstHigh: 3, jstFoot: 3 },
});

// ---------------------------------------------------------------- the Ship's Cat
sfkHook('shipscat', {
  tones: SHC_T, drops: ['patchedSail', 'lanternPaper', 'tinMedal'],
  note: "You can't hit it. I tried, and I felt terrible, and I missed. Lift it off slowly, or give it to one of them. They're not going to move it either.",
  tells: { shcSit: "{N} wants to sit on {T}. Block clean, or it's on you", shcNo: '{N} puts one paw out. That is all it does', shcDash: '{N} runs round everybody. Miss, and you trip over it', shcMove: '{N} goes and sits on somebody on its own side', shcDoze: '{N} is asleep', shcStare: '{N} is staring at the goose', shcLeave: '{N} has had enough' },
  shapes: { shcSit: ['enGust', { R: 22, T: SHC_T }], shcNo: ['shcScratch', { R: 24, T: SHC_T }], shcDash: ['shcZip', { R: 34, T: SHC_T }] },
  snd: { shcSit: 'fhBeak', shcNo: 'fhBeak', shcDash: 'fhBeak' }, rhythm: { shcSit: 3, shcNo: 3, shcDash: 3 },
});
}
// ---------------------------------------------------------------- two of them at once (tests and practice. What each pair does together is in their own files)
if (typeof FIGHTS !== 'undefined') {
  // (they stand where the road puts two: placeEnemies in js/run.js)
  const P = (n, name, list) => { if (!list.every(k => KITS[k])) return; for (const act of [0, 1]) { const f = { name, field: 'raftmarket', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: list.map((kind, i) => ({ kind, x: i ? 522 : 440, y: FIGHT_Y + (i ? -14 : 14) })) }; FIGHTS[n + (act ? 'Act' : '')] = act && typeof withParty === 'function' ? withParty(f, [{ kind: 'mage' }, { kind: 'duelist' }], []) : f; } };
  P('raftNet', 'The Stall and the Net', ['netmender', 'stallholder']); P('raftTicket', 'The Jouster Has Sold Out', ['jouster', 'stallholder']); P('raftStare', 'The Goose and the Cat', ['goose', 'shipscat']);
  P('raftCanal', 'The Jouster and the Goose', ['jouster', 'goose']); P('raftNap', 'The Cat on the Nets', ['netmender', 'shipscat']); P('raftGoose', 'The Goose in the Shop', ['goose', 'stallholder']);
}
// ---------------------------------------------------------------- the picture stays sharp behind them while it's their turn, or they're on their way in, or on their way out (as js/foes/sea-hooks.js does it)
for (const k of ['stallholder', 'netmender', 'goose', 'jouster']) if (typeof ART !== 'undefined' && ART[k]) ART[k].blurK = (v, t) => { const F = View.F, a = F && F.act, t0 = F && F.arrive && F.arrive[v.u.id], on = k === 'jouster' || v.u.down || (a && a.actor === v.u) || (t0 != null && t < t0 + ((ARRIVE[k] || {}).len || 2)) ? 0.2 : 1, d = clamp(t - (v.sfBt ?? t), 0, 0.1); v.sfBt = t; v.sfBl = (v.sfBl ?? 1) + clamp(on - (v.sfBl ?? 1), -d * 3.4, d * 1.6); return v.sfBl; };
