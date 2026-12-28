'use strict';
// AREA 6: WHICH SONG PLAYS WHEN (2026-12-28). The songs are js/songs/area6.js; what the rest of the game plays is js/music.js, and this goes in front of it. Three of these songs know what's going on in the fight:
//   "A Line Each" (the dunes)      five players, one for each fighter. When somebody's down theirs stops, and it comes back when they do
//   "They Said Yes" (the six)      six players, one for each sword. When it's caught, its line stops
//   "Whose Is It" (Nine Faces)     one tune and nine players, and the only one you hear is whoever's face it has on
// It's done note by note, as they're laid (Score.note), so a line stops within a second and never in the middle of a note.
if (typeof Music !== 'undefined' && typeof Score !== 'undefined') {
  const has = (F, k) => F.units.find(u => u.kind === k), act6 = () => { const s = typeof Run !== 'undefined' && Run.s, n = s ? s.act - 16 : -1; return n >= 0 && n < 3 ? n : -1; };
  const ELITES = ['siren', 'drownedarmor', 'banner', 'horizon', 'duneshand', 'ninefaces', 'swift', 'colossus', 'shades', 'ringer', 'olddusk', 'thunderhead'], ROAD = ['road-fleet', 'road-beach6', 'road-dunes'], FIGHT = ['fight-fleet', 'fight-beach6', 'fight-dunes'];
  // a boss's, an elite's or the spar's own song. undefined: none of them is here. null: nothing plays
  const own = F => {
    if (F.units.some(u => /^gate(yew|rowan|thorn)$/.test(u.kind))) return F.ygtHalf ? 'boss-gate-2' : 'boss-gate';
    if (has(F, 'strangerlast')) return [null, 'boss-last', 'boss-last-2', 'boss-last-3', null][F.slzP || 1];          // (when he goes for the top there's only the lamp)
    if (has(F, 'gunnar')) return F.gnr && F.gnr.half ? 'boss-gunnar-2' : 'boss-gunnar';
    if (has(F, 'smuggler')) return F.smg && F.smg.half ? 'boss-smuggler-2' : 'boss-smuggler';
    if (has(F, 'champion')) return (F.act && F.act.id === 'chmNinety') || (F.chm && F.chm.ninety) ? 'boss-champion-5' : ['boss-champion', 'boss-champion-2', 'boss-champion-3', 'boss-champion-4'][F.chm ? F.chm.age : 0];
    if (has(F, 'lastsis')) return 'last-spar';
    const e = ELITES.find(k => has(F, k)); return e ? 'elite-' + e : undefined;
  };
  const pk0 = Music.pick; Music.pick = function () {
    const F = App.screen === 'fight' && App.F; if (F && !F.over) { const id = own(F); if (id !== undefined) return id; }
    // the last picture has no music, and neither does the start of her goodbye
    if (App.screen === 'cutscene') { const A = Cutscene.anim; if (Cutscene.id === 'a6Check' || (Cutscene.id === 'a6Apple' && A && A.sAt && A.tc < A.sAt('call', -2))) return null; }
    const id = pk0.apply(this, arguments), n = id === 'elite' || id === 'road' || /^fight/.test(id || '') ? act6() : -1; return n < 0 ? id : id === 'road' ? ROAD[n] : FIGHT[n];
  };
  Object.assign(Music.SCENES, { a6Fleet: 'road-fleet', a6Blanket: 'camp', a6Sandbar: 'lantern', a6Still: 'story', a6Beach: 'road-beach6', a6Chips: 'camp', a6Gate: 'road-beach6', a6Pass: 'story', a6Camp: 'all-of-us', a6Knock: 'lantern', a6Cuff: 'lantern', a6Apple: 'she-goes', a6Path: 'she-goes', a6Light: 'one-turn', a6Jump: 'the-jump', a6Home: 'camp', a6Bench: 'all-of-us' });
  // what to have ready: an act at a time, and each boss's next part
  const stops = ['won', 'fallen', 'event', 'rest', 'shop', 'treasure', 'camp', 'story'], N = Music.NEXT, wf = ['won', 'fallen'];
  N['road-fleet'] = ['fight-fleet', 'elite-siren', 'elite-drownedarmor', 'elite-banner', 'elite-horizon', ...stops, 'boss-hester', 'boss-gunnar', 'boss-smuggler', 'lantern'];
  N['road-beach6'] = ['fight-beach6', 'elite-duneshand', 'elite-ninefaces', 'elite-swift', 'elite-colossus', ...stops, 'boss-gate', 'boss-champion'];
  N['road-dunes'] = ['fight-dunes', 'elite-shades', 'elite-ringer', 'elite-olddusk', 'elite-thunderhead', ...stops, 'last-spar', 'all-of-us', 'lantern', 'boss-last'];
  FIGHT.forEach((k, i) => { N[k] = [...wf, ROAD[i]]; }); for (const k of ELITES) N['elite-' + k] = wf;
  for (const [k, r] of [['boss-gate', 'road-beach6'], ['boss-gunnar', 'road-fleet'], ['boss-smuggler', 'road-fleet']]) { N[k] = [k + '-2', ...wf, r]; N[k + '-2'] = [...wf, r]; }
  N['boss-last'] = ['boss-last-2', 'boss-last-3', ...wf]; N['boss-last-2'] = ['boss-last-3', ...wf]; N['boss-last-3'] = [...wf, 'lantern', 'she-goes', 'one-turn', 'the-jump'];
  N['boss-champion'] = ['boss-champion-2', 'boss-champion-3', 'boss-champion-4', 'boss-champion-5', ...wf]; N['boss-champion-2'] = ['boss-champion-3', 'boss-champion-4', 'boss-champion-5', ...wf]; N['boss-champion-3'] = ['boss-champion-4', 'boss-champion-5', ...wf]; N['boss-champion-4'] = ['boss-champion-5', ...wf]; N['boss-champion-5'] = wf;
  N['last-spar'] = [...wf, 'road-dunes']; N['all-of-us'] = ['road-dunes', 'lantern', 'boss-last']; N['she-goes'] = ['one-turn', 'the-jump', 'camp']; N['the-jump'] = ['camp'];
  // whether a note of one of the lines gets played. Anywhere but in the fight itself, they all do, and the nine take a bar each
  const heard = e => {
    const o = e.o, F = typeof App !== 'undefined' && App.screen === 'fight' ? App.F : null;
    if (o.a6by) return !(F && F.units.some(u => u.kind === o.a6by && u.down));
    if (o.a6six) { const S = F && F.slz6; return !S || (S.L.includes(o.a6six) && !S.got.includes(o.a6six)); }
    const u = F && has(F, 'ninefaces'); return o.a6face === (u ? (u.nfaK == null ? 0 : u.nfaK) : Math.floor(e.t / 16) % 9);
  };
  const n0 = Score.note; Score.note = function (P, e) { const o = e.o; if (o && (o.a6by || o.a6six || o.a6face != null) && !heard(e)) return; return n0.apply(this, arguments); };
}
