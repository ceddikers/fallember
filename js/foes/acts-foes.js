'use strict';
// PLAN 16'S MONSTERS IN THE ACTS (v0.53.0): docs/plan/done/16-monsters.md. The user: "each act should have more monsters
// added / areas change monsters entirely".
//
//  - Act 1, plates: the Tusker and the Duskwing, now with Shellbacks and Rockjaws, and (v0.61.0, plan 19) the
//    Sackhead and the Quarry Ox, quarry hands who carry their weapons.
//  - Act 2, mist and dodging: some of act 1's (Duskwing, Tusker, Shellback) with Fogfang packs and Mire Stalkers.
//    The White Stag is the real elite now (it was a recoloured Tusker).
//  - Act 3, out of reach and harms: Tuskers, Rockjaws and Fogfangs, with Lantern Moths and Mine Crawlers. (This also
//    takes out the stand-in fight of four, which placeEnemies has no places for.)
//  - Area 2's monsters (Ash Jackal, Cinder Beetle, Storm Kite, Thunder Ram, Ember Whelp) are built but wait for
//    area 2. They can be seen with tools/foe.html and filmed with tools/film.html (&fight=ID).
// A fight never has more than three enemies (placeEnemies' places). A kind that failed to load is left out.

(function () {
  const has = k => !!(KITS[k] && ART[KITS[k].art]);
  const ok = L => L.filter(e => e.kinds.every(has));

  // act 1 keeps its old fights and gains these
  ENCOUNTERS.early.push(
    { name: 'Two Shellbacks', kinds: ['shellback', 'shellback'] },
    { name: 'A Rockjaw', kinds: ['rockjaw'] },
    { name: 'Shellback and Duskwing', kinds: ['shellback', 'duskwing'] },
    // (v0.61.0, plan 19) the quarry hands: foes that carry something
    { name: 'A Sackhead', kinds: ['sackhead'] },
    { name: 'Sackhead and Duskwing', kinds: ['sackhead', 'duskwing'] },
    { name: 'A Quarry Ox', kinds: ['quarryox'] },
    { name: 'The Millstone Man', kinds: ['miller'] });
  ENCOUNTERS.late.push(
    { name: 'Rockjaw and Tusker', kinds: ['rockjaw', 'tusker'] },
    { name: 'Two Shellbacks and a Duskwing', kinds: ['shellback', 'shellback', 'duskwing'] },
    { name: 'Rockjaw and two Shellbacks', kinds: ['rockjaw', 'shellback', 'shellback'], scale: { hp: 0.8, str: 1 } },
    { name: 'The Quarry', kinds: ['sackhead', 'quarryox'], scale: { hp: 0.85, str: 1 } },
    { name: 'Quarry Ox and Shellback', kinds: ['shellback', 'quarryox'] },
    { name: 'Sackhead and Tusker', kinds: ['sackhead', 'tusker'] },
    { name: 'Millstone Man and Duskwing', kinds: ['miller', 'duskwing'] },
    { name: 'The Mill', kinds: ['sackhead', 'miller'] });
  for (const t of ['early', 'late']) ENCOUNTERS[t] = ok(ENCOUNTERS[t]);
  // (v0.63.0) the Road Ogre takes the Sparring Golem's place as act 1's elite (the user picked look A, the Nailed Club)
  if (has('ogre')) { ENCOUNTERS.elite = [{ name: 'Elite: the Road Ogre', kinds: ['ogre'] }, { name: 'Elite: Road Ogre and Duskwing', kinds: ['ogre', 'duskwing'] }]; if (typeof ELITE_KIND !== 'undefined') ELITE_KIND.ogre = true;
    if (typeof STORY_STOPS !== 'undefined') for (const st of STORY_STOPS) if (st[2] === 'elite' && st[3].kinds[0] === 'golem') st[3] = { name: 'Elite: the Road Ogre', kinds: ['ogre'], scale: { hp: 0.55, str: 0.6 } }; }          // (the story map is a first run: a softer ogre. v0.64.3: 0.85 to 0.55 hp, 0.6 str; on 33 full first runs he ended 17 of the 40% runs and 7 of the 60% ones, met before any campfire)

  const A2 = ACTS[2].enc, A3 = ACTS[3].enc;
  A2.early = ok([
    { name: 'Fogfang pack', kinds: ['fogfang', 'fogfang', 'fogfang'] },
    { name: 'Mire Stalker and Duskwing', kinds: ['stalker', 'duskwing'] },
    { name: 'Two Fogfangs and a Shellback', kinds: ['fogfang', 'fogfang', 'shellback'] },
    { name: 'Hush Owl and Fogfang', kinds: ['fogfang', 'hushowl'] }, // (plan 46)
    { name: 'Eel-Netter and Fogfang', kinds: ['fogfang', 'netter'] },
    { name: 'The Sawyers', kinds: ['sawyers'] },
    { name: 'A Mire Stalker', kinds: ['stalker'], scale: { hp: 1.76, str: 1.1 } },
  ]);
  A2.late = ok([
    { name: 'Mire Stalker and two Fogfangs', kinds: ['stalker', 'fogfang', 'fogfang'] },
    { name: 'Hush Owl and two Fogfangs', kinds: ['hushowl', 'fogfang', 'fogfang'] },
    { name: 'Two Hush Owls', kinds: ['hushowl', 'hushowl'] },
    { name: 'Eel-Netter and Mire Stalker', kinds: ['stalker', 'netter'] },
    { name: 'The Sawyers and a Tusker', kinds: ['tusker', 'sawyers'], scale: { hp: 0.8, str: 0.85 } },
    { name: 'Two Mire Stalkers', kinds: ['stalker', 'stalker'] },
    { name: 'Tusker and two Fogfangs', kinds: ['tusker', 'fogfang', 'fogfang'] },
    { name: 'Mire Stalker, Fogfang and Duskwing', kinds: ['stalker', 'fogfang', 'duskwing'] },
  ]);
  if (has('stag')) A2.elite = [{ name: 'Elite: The White Stag', kinds: ['stag'] }];

  A3.early = ok([
    { name: 'Lantern Moth and Rockjaw', kinds: ['moth', 'rockjaw'] },
    { name: 'Two Mine Crawlers', kinds: ['crawler', 'crawler'] },
    { name: 'Mine Crawler and Tusker', kinds: ['crawler', 'tusker'] },
    { name: 'Two Lantern Moths', kinds: ['moth', 'moth'] },
    { name: 'The Keg Runner', kinds: ['kegrunner'] }, // (plan 46)
    { name: 'The Swarm', kinds: ['swarm'] },
    { name: 'The Lamplighter and a Lantern Moth', kinds: ['moth', 'lamplighter'], scale: { hp: 0.83, str: 1.1 } },
  ]);
  A3.late = ok([
    { name: 'Lantern Moth and two Mine Crawlers', kinds: ['moth', 'crawler', 'crawler'] },
    { name: 'Lantern Moth, Fogfang and Tusker', kinds: ['moth', 'fogfang', 'tusker'] },
    { name: 'Two Lantern Moths and a Rockjaw', kinds: ['moth', 'moth', 'rockjaw'] },
    { name: 'Mine Crawler, Rockjaw and Fogfang', kinds: ['crawler', 'rockjaw', 'fogfang'] },
    { name: 'The Keg Runner and a Mine Crawler', kinds: ['crawler', 'kegrunner'] },
    { name: 'The Swarm and a Lantern Moth', kinds: ['swarm', 'moth'] },
    { name: 'The Lamplighter and a Rockjaw', kinds: ['rockjaw', 'lamplighter'] },
    { name: 'The Lamplighter and the Swarm', kinds: ['swarm', 'lamplighter'], scale: { hp: 0.76, str: 1 } },
  ]);
  // plan 16, Thing on the Roof: the act-3 elite in Hollowdeep (replaces the 'two Golems' stand-in, as the Stag did in act 2)
  if (has('roof')) { A3.elite = [{ name: 'Elite: The Thing on the Roof', kinds: ['roof'] }]; if (typeof ELITE_KIND !== 'undefined') ELITE_KIND.roof = true; }          // (v0.56.0: it gave a normal fight's experience)
  // (plan 16, Bell Wardens) a second act-3 elite next to the roof: the pair who raised the healer
  if (has('bwtall') && has('bwquick')) { A3.elite = A3.elite || []; A3.elite.push({ name: 'Elite: The Bell Wardens', kinds: ['bwquick', 'bwtall'], field: 'abbey' }); if (typeof ELITE_KIND !== 'undefined') Object.assign(ELITE_KIND, { bwtall: true, bwquick: true }); }
  // (an act with nothing left falls back to the old fights)
  for (const E of [A2, A3]) for (const t of ['early', 'late']) if (!E[t].length) delete E[t];

  // what they drop: the parts there are, by what each is most like
  Object.assign(DROPS_OF, {
    shellback: DROPS_OF.shellbeast, rockjaw: DROPS_OF.golem, fogfang: DROPS_OF.tusker, stalker: DROPS_OF.duskwing,
    moth: DROPS_OF.duskwing, crawler: DROPS_OF.shellbeast, jackal: DROPS_OF.tusker, beetle: DROPS_OF.golem,
    kite: DROPS_OF.duskwing, ram: DROPS_OF.tusker, whelp: DROPS_OF.shellbeast, roof: DROPS_OF.duskwing,
    bwtall: DROPS_OF.golem, bwquick: DROPS_OF.tusker, // (plan 16, Bell Wardens)
    hushowl: DROPS_OF.duskwing, // (plan 46)
    netter: DROPS_OF.tusker, sawyers: DROPS_OF.golem, kegrunner: DROPS_OF.golem, swarm: DROPS_OF.duskwing, lamplighter: DROPS_OF.duskwing,
    sackhead: DROPS_OF.golem, quarryox: DROPS_OF.golem, miller: DROPS_OF.golem, ogre: DROPS_OF.golem, // (plan 19)
  });
  for (const k in DROPS_OF) if (!DROPS_OF[k]) delete DROPS_OF[k];
})();
