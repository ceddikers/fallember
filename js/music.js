'use strict';
// Which song plays where (v0.22.0; every screen has its song since v0.23.0, docs/plan/09-music.md). The songs are
// composed note by note in js/songs/*.js and played on recorded instruments by js/score.js, Gravecaller's engine.
// Music has its own switch (Settings.music, Options and the N key), apart from the sound effects. Nothing sounds
// before the first key or click, as with every sound (Sfx.start).
SCORE.level = 0.32;  // under the sound effects, which carry the timing
// First Light F: BBC Symphony Orchestra with the original violin parts from 0:40.
// The score still supplies the loop points and can play if the recording is unavailable.
SCORE.recordings = { title: 'first-light/hybrid.mp3' };
const PACKS = 'a4b4c370';          // (2026-12-14) changes whenever tools/mkmusicpacks.py finds new recordings: a browser that kept the old list played the new piano as silence
SCORE.bust = '?v=' + VERSION + '-' + PACKS;   // (v0.24.0) retuned samples reach players who have the old packs cached

// (plan 76) who has which song in area 5; the third is what a fighter carries once its second half has begun ('' : one song for the whole fight)
const A5_BOSS_SONGS = [[['whaler', 'whale'], 'boss-whaler', 'whlHalf'], [['admiralred', 'admiralblue'], 'boss-admirals', 'admHalf'], [['keeper'], 'boss-keeper', 'kprHalf'], [['fair', 'foul'], 'boss-fairfoul', ''], [['modeller'], 'boss-modeller', 'mdlHalf'], [['lodger'], 'boss-lodger', 'ldgHalf'], [['rival4'], 'boss-rival4', ''], [['brack'], 'boss-brack', 'brcHalf'], [['nell'], 'boss-nell', 'nllHalf'], [['odile'], 'boss-odile', 'odlHalf'], [['otto'], 'boss-otto', 'ottHalf'], [['hester'], 'boss-hester', 'hesHalf']];          // (plan 82) and the Small Hours
const Music = {
  out: null, ac: null, preloading: false,

  // The song for what is on screen now, or null for quiet.
  pick() {
    const s = App.screen;
    if (s === 'title') return 'opening';          // (2026-12-14) one piano; First Light itself waits for the opening scene
    if (s === 'cutscene') return this.scene();          // (v0.53.x) each story scene has its music; the opening rides on the main theme
    // (plan 41 step 5) the street keeps its song; every town menu (Gate, gear, Forge, Stall, Archive, Storehouse...) has
    // the quiet menu piece. Score.want keeps a song that is already playing, so moving between menus never restarts it.
    if (s === 'town') return typeof Town !== 'undefined' && Town.mode && Town.mode !== 'street' && Town.mode !== 'home' ? 'menu' : 'street';
    if (s === 'run') return this.stop();
    if (s !== 'fight' || !App.F) return null;
    const F = App.F, has = k => F.units.find(u => u.kind === k);
    if (F.over === 'won') return typeof rv3Won === 'function' && rv3Won(F) ? 'rival-rest' : 'won';          // (plan 54: after One Cut, one piano)
    if (F.over === 'lost') return 'fallen';
    // every boss has its own theme (docs/plan/09-music.md 3b), and its second from the moment the fight turns
    // (v0.25.0) the shell beast: from half health (when Deepwake comes)
    if (has('shellbeast')) return this.turned(F) ? 'boss-shell-2' : 'boss-shell';
    // (v0.53.x) the Frozen Bearer asks for hero, mage and duelist equally: "Three Edges", then "One Blade" once the
    // hero's fire lights its dark blade (fightLight in js/engine.js clears u.dark)
    const fb = has('bearer');
    // (plan 22) the new Bearer has his own: "The Long Winter", then "Under the Ice" from the sword driven into the floor (its rise lands as they go under)
    if (fb && KITS.bearer && KITS.bearer.coffins) { const G = fb.mem && fb.mem.under; return fb.down || (G ? F.t >= G.drive : fb.mem && fb.mem.phase >= 2) ? 'boss-bearer-2' : 'boss-bearer'; }
    if (fb) return fb.down || (KITS.bearer && KITS.bearer.darkBlade && !fb.dark) ? 'boss-trio-2' : 'boss-trio';
    // (v0.53.x) the rival's duel, one on one: "Crossed Blades", then "Steel Unbound" from his half health
    // (plan 25) duel 2, in area 2: "Encore", then "Heaven's Applause" from his half health (js/songs/boss-rival.js)
    const area2 = typeof areaOf === 'function' && Run.s && areaOf(Run.s) === 2;
    // (plan 54) duel 3, on the bridge: his tune slow over First Light, then from the moment the bridge starts to fall the second part (its rise
    // is the fall, its first beat the landing); nothing at all for One Cut (js/foes/rival3-moves.js, rv3Song)
    const r3 = typeof rv3In === 'function' && rv3In(F); if (r3) return rv3Song(F, r3);
    if (has('handR') || has('handL')) return this.turned(F) ? 'boss-hands-2' : 'boss-hands';          // (plan 54) "Right and Left", then "Both Hands"
    if (has('rival') || (Run.s && Run.s.duel)) return area2 ? (this.turned(F) ? 'boss-rival-b-2' : 'boss-rival-b') : this.turned(F) ? 'boss-rival-2' : 'boss-rival';
    // (plan 18, stranger) his lamps going out doesn't turn it: his second phase does (72% of his health)
    // (plan 54) his second fight: "Carefully", then "Every One of Them" from his own sword coming out of the floor, then "The Right Note" once Celestia has sung it back right (js/songs/boss-stranger2.js)
    const s2 = has('strangerII');
    if (s2) return s2.mem && s2.mem.cwSung ? 'boss-stranger2-sung' : s2.cwDrawn && F.t >= s2.cwDrawn.t0 ? 'boss-stranger2-all' : 'boss-stranger2';
    const sg = has('stranger');
    const vg = sg && sg.mem && sg.mem.vgVigilAt;          // (plan 22, stranger) rebuilt: "The Vigil" from the moment the Vigil's lanterns rise, to the end
    if (sg && KITS[sg.kind] && KITS[sg.kind].vgNew) return vg && (vg.filmed || F.t >= vg.rise) ? 'boss-stranger-vigil' : 'boss-stranger';
    if (sg) return sg.down || sg.hp <= sg.hpMax * 0.72 ? 'boss-stranger-vigil' : 'boss-stranger';          // (v0.57.5: his own, "A Waltz by Lamplight" and "Lanterns Out"; was the shared boss song)
    // (plan 21) Sable: "The Slow Hour", then "The Other Side" as her world opens (js/foes/sable-moves.js, saWorld)
    const sa = has('sable');
    if (sa) return sa.down || (sa.mem && sa.mem.worldAt && F.t >= sa.mem.worldAt.lift) ? 'boss-sable-2' : 'boss-sable';
    // (plan 44) the Ink Master: "Hold Still", then "The Long Scroll". The turn is asked for as she drops the scroll, so that the
    // two-bar rise ends about where the line she painted gets up and gallops (js/foes/inkscroll.js, ikHerdT)
    const ik = has('inkmaster');
    if (ik) return ik.down || (ik.mem && ik.mem.scrolled && !(F.act && F.act.id === 'ikScroll' && F.t < F.act.t0 + 0.7)) ? 'boss-inkmaster-2' : 'boss-inkmaster';
    // (plan 44) Six-Shot: "Six Left", then "High Noon" from the turn he fans the hammer
    // (plan 66) the Storm Drummer: "Keep Time", then "Five Thunders" from the first time all five drums are lit
    const thd = has('drummer');
    if (thd) return thd.thdUlts || (thd.thdLit || 0) >= 5 || (F.act && F.act.actor === thd && F.act.id === 'thdUlt') ? 'boss-drummer-2' : 'boss-drummer';
    // (plan 67) the Moon Reaper: "Gleaning", then "Harvest Moon" from Moonrise
    const mrp = has('reaper');
    if (mrp) return mrp.mrpMoon ? 'boss-reaper-2' : 'boss-reaper';
    // (plan 56) the Outrider: "Neck and Neck", then "The Long Ride" from the moment she turns for the horizon
    const our = has('outrider');
    if (our) return our.mem && our.mem.rode ? 'boss-outrider-2' : 'boss-outrider';
    // (plan 56) the Magistrate: "All Rise", then "Final Ruling" from his third knock, so the two-bar rise ends as the great maul first falls
    const mgs = has('magistrate');
    // (plan 56) the Dealer: "Cut the Deck", then "Full House" from the turn he goes for it
    const dlr = has('dealer');
    if (dlr) return dlr.mem && dlr.mem.dlFull ? 'boss-dealer-2' : 'boss-dealer';
    // (plan 72) the Juggler: "Tonight Only", "The Second Half" from her finger going up, "Everything at Once" from the lights going out
    const jgl = has('juggler');
    // (plan 72) the Climber: "One More Time", then "Nothing to Carry" from the pack coming off
    const clb = has('climber');
    if (clb) return clb.clOff ? 'boss-climber-2' : 'boss-climber';
    if (jgl) return jgl.mem && jgl.mem.dark ? 'boss-juggler-3' : jgl.mem && jgl.mem.half ? 'boss-juggler-2' : 'boss-juggler';
    if (mgs) return F.mjCourt && F.mjCourt.t3 != null ? 'boss-magistrate-2' : 'boss-magistrate';
    const six = has('sixshot');
    if (six) return six.down || (six.mem && (six.mem.fanned || six.mem.nooned)) ? 'boss-sixshot-2' : 'boss-sixshot';
    // (plan 45) the Collector: "What Have You Got?", then "Nine on the Rack" as he sets the rack down for Nine Rack
    const cq = has('collector');
    if (cq) return cq.mem && cq.mem.cqNine ? 'boss-collector-2' : 'boss-collector';
    // (plan 48) the Shrouded Man: "A Clear Night", nothing at all while the sword breaks and the wing opens, then "One Wing"
    const sh = has('shroud');
    if (sh) { const A = F.act && F.act.actor === sh && F.act.id === 'shrWing' ? F.t - F.act.t0 : null; return A != null && A < SHR_WING_SONG ? null : sh.shrWing || A != null || sh.down ? 'boss-shroud-2' : 'boss-shroud'; }
    // (plan 49) the Saint: "Lights Out", nothing while the blindfold comes off, then "Eyes Open" so that its first full bar is the eye opening
    const st = has('saint');
    if (st) { const A = F.act && F.act.actor === st && F.act.id === 'saiEyes' ? F.t - F.act.t0 : null; return A != null && A < SAI_EYES_SONG ? null : st.saiOpen || A != null || st.down ? 'boss-saint-2' : 'boss-saint'; }
    // (plan 50) the two as one: nothing while the two of them become one, "Back to Back" from the moment it lands, nothing while it opens, then "One"
    const ao = has('asone');
    if (ao) { const A = F.act && F.act.actor === ao && F.act.id === 'asoOpen' ? F.t - F.act.t0 : null, r = F.arrive && F.arrive[ao.id]; return r != null && F.t - r < ASF.land - 0.1 || A != null && A < ASW.wide - 0.05 ? null : ao.asoWide || A != null || ao.down ? 'boss-asone-2' : 'boss-asone'; }
    // (plan 51) the secret boss: a song for each form (js/songs/boss-nobody.js). The scenes between them start the next one themselves (js/foes/nobody-rise.js)
    const nb = F.units.find(u => /^nobody[234]?$/.test(u.kind)); if (nb) return 'boss-nobody' + (nb.kind === 'nobody' ? '' : '-' + nb.kind[6]);
    // (plan 25) the Black Sun: "Seven Swords" on the ground, "Over the Hills" from the take-off, "Not a Sound" while he lies
    // there, and "The Hundred-Year Flame" from the moment he moves (js/songs/boss-blacksun.js)
    const bs = has('blackSun');
    if (bs) {
      const m = bs.mem || {}, on = F.act && F.act.actor === bs ? F.act.id : '';
      if (bs.down || m.st === 3 || on === 'blkWake' || on === 'blkAnswer') return 'boss-blacksun-2';
      return m.dead ? 'boss-blacksun-dead' : m.st === 2 || on === 'blkSky' ? 'boss-blacksun-sky' : 'boss-blacksun';
    }
    // (v0.53.x) the Hunter dropping into a fight takes it over: "Wings at Dusk", "Into the Storm" from her half health
    const hu = has('hunter');
    if (hu) return hu.down || hu.hp <= hu.hpMax / 2 ? 'boss-duskwing-2' : 'boss-duskwing';
    // (plan 75) area 4's bosses and the Tailor: a second song from the moment each one's second half starts (js/songs/area4.js)
    for (const [k, half] of [['pilot', 'pltHalf'], ['host', 'hstHalf'], ['harbourmaster', 'hbmHalf'], ['tailor', '']]) { const u = has(k); if (u) return (half ? u[half] : u.hp <= u.hpMax / 2) || u.down ? 'boss-' + k + '-2' : 'boss-' + k; }
    // (plan 76) area 5's bosses, the three nobody told you about, and the rival's fourth duel (js/songs/area5.js)
    for (const [ks, id, half] of A5_BOSS_SONGS) { const us = F.units.filter(u => ks.includes(u.kind)); if (us.length) return id + (half && (us.some(u => half && u[half]) || us.reduce((a, u) => a + Math.max(0, u.hp), 0) <= us.reduce((a, u) => a + u.hpMax, 0) / 2) ? '-2' : ''); }
    if ((App.runKind || App.yardKind) === 'boss' && !has('hunter')) return this.turned(F) ? 'boss-2' : 'boss';          // (v0.66.0: the hunter's nest plays her theme) (2026-12-25: after area 4's and 5's own, not before them. They all played this one)
    for (const k of ['octopus', 'rocketeer', 'theeight', 'firechief', 'shipwright', 'kitefighter', 'postman', 'shadowplayer', 'glassblower', 'marit', 'whiterider', 'iris']) if (has(k)) return 'elite-' + k;
    if (F.units.some(u => /^band(fiddle|cello|drum)$/.test(u.kind))) return 'elite-band';          // (plan 75) and its elites
    for (const k of ['figurehead', 'captain', 'heron', 'nightclerk', 'bathhand', 'signalman', 'stevedore', 'swimmer']) if (has(k)) return 'elite-' + k;
    // (v0.64.1) each elite has its own theme (js/songs/elites.js); before the Abbey's bells, so the Wardens play theirs
    if (has('smith')) return 'elite-smith';          // (plan 25) the Ember Smith, "Hammer Song" (js/songs/area2.js)
    { const z = has('sleeper'); if (z) return z.slpUp && !z.down ? 'elite-sleeper-2' : 'elite-sleeper'; }          // (plan 54) a lullaby until it wakes, and again when it lies back down
    for (const k of ['sweeper', 'ropedman', 'glutton', 'skiffman', 'surveyor', 'diver', 'onefell', 'twostayed']) if (has(k)) return 'elite-' + k;          // (plan 54) area 3's (js/songs/climb.js, edge.js, wound.js)
    if (has('ogre')) return 'elite-ogre';
    if (has('stag')) return 'elite-stag';
    if (has('roof')) return 'elite-roof';
    if (has('bwtall') || has('bwquick')) return 'elite-wardens';
    if (App.runKind === 'lesson') return 'yard';          // the master's lessons
    // (v0.53.x) the acts' places colour their fights: the Abbey's bells (the Bell Wardens), the mine, the mist
    const field = typeof Stage !== 'undefined' ? Stage.field : null;
    if (field === 'abbey') return 'bells';
    if ((App.runKind || App.yardKind) === 'elite') return 'elite';
    if (area2 && Run.s.act === 4 && (App.runKind || App.yardKind) !== 'boss') return 'fight-ash';          // (plan 25) the Ash Flats' fights, "Ash on the Wind"
    if (typeof Run !== 'undefined' && Run.s && Run.s.act === 7 && (App.runKind || App.yardKind) !== 'boss') return 'fight-climb';          // (plan 54) the last climb, "Thin Air"
    if (typeof Run !== 'undefined' && Run.s && Run.s.act === 8 && (App.runKind || App.yardKind) !== 'boss') return 'fight-edge';          // (plan 54) the torn edge, "Hold On to Something"
    if (typeof Run !== 'undefined' && Run.s && Run.s.act === 9 && (App.runKind || App.yardKind) !== 'boss') return 'fight-wound';          // (plan 54) inside the wound, "Nobody's Talking"
    if (typeof Run !== 'undefined' && Run.s && Run.s.act >= 10 && Run.s.act <= 12 && (App.runKind || App.yardKind) !== 'boss') return ['fight-shore', 'fight-town4', 'fight-pier'][Run.s.act - 10];          // (plan 75) "Low Tide", "Make Yourself at Home", "All Together, Pull"
    if (typeof Run !== 'undefined' && Run.s && Run.s.act >= 13 && Run.s.act <= 15 && (App.runKind || App.yardKind) !== 'boss') return ['fight-sea', 'fight-dark', 'fight-tower'][Run.s.act - 13];          // (plan 76) "Downhill", "Mind the Step"; (plan 82) "Lamps Out"
    if (field === 'mine') return 'fight-deep';
    if (field === 'mistpine' || field === 'mere') return 'fight-mist';
    return 'fight';
  },
  // (v0.53.x) a cutscene's song: the opening keeps "First Light"; a scene that comes off an event keeps the event's
  // music under it; the stranger has his own theme, the ember its own; the rest play the story theme
  SCENES: { intro: 'title', shrine: 'event', duelistMeet: 'event', rivalMeet: 'event', stranger: 'lantern', bearerAfter: 'lantern', ember: 'ember', strangerAbbey: 'lantern', strangerThanks: 'lantern', strangerSwords: 'lantern', area3Truth: 'truth', a4Edge: 'ember', a4Sea: 'title', a5Star: 'camp', a5Hum: 'camp', a5Turn: 'one-turn', a5Push: 'title', a5Dance: 'both-dance', hrTurn: 'one-turn', hrMeet: 'lantern', hrDark: 'camp', hrTwo: 'event', hrSize: 'event' },
  scene() { const id = typeof Cutscene !== 'undefined' && Cutscene.id; return (id && this.SCENES[id]) || 'story'; },
  // (v0.24.0) the run's map plays the road; each stop on it has its own song, and an opened chest its jingle
  stop() {
    const m = RunUI.mode, rs = typeof Run !== 'undefined' && Run.s;
    // (v0.53.x) the end of a run: a cleared area comes home on the main theme; a fallen run hears Ashes once more
    if (m === 'over') return rs && (rs.result === 'won' || rs.result === 'home') ? 'title' : 'fallen';
    // (v0.53.x) the camp between acts, and the scenes played at a fire, have the campfire's own lullaby
    if (m === 'rest' && ((rs && rs.actCamp) || (typeof CampTalk !== 'undefined' && CampTalk.on && CampTalk.kind === 'scene'))) return 'camp';
    if (m === 'event' && typeof RoadEv !== 'undefined' && RoadEv.phase === 'scene') return RoadEv.scene().song();          // (v0.65.0) quiet once she looks up
    if (m === 'shop' || m === 'rest' || m === 'event') return m;
    if (m === 'reward' && RunUI.reward && RunUI.reward.title === 'TREASURE') return 'treasure';
    return typeof Run !== 'undefined' && Run.s && Run.s.act >= 13 && Run.s.act <= 15 ? ['road-sea', 'road-raft', 'road-tower'][Run.s.act - 13] : 'road';          // (plan 76) area 5's maps have their own
  },
  // A boss fight has turned (FFXIV's phase change) once an enemy has fallen or the enemies are down to half
  turned(F) {
    const foes = F.units.filter(u => u.side === 'enemy');
    let hp = 0, max = 0; for (const u of foes) { hp += Math.max(0, u.hp); max += u.hpMax; }
    return foes.some(u => u.down) || hp <= max / 2;
  },
  // What may come next from each song, loaded ahead so a fight never starts in silence
  NEXT: { opening: ['title', 'street', 'menu', 'yard', 'story'], title: ['street', 'menu', 'yard', 'story'], street: ['menu', 'road', 'fight', 'yard'], menu: ['street', 'road', 'fight', 'yard'], road: ['fight', 'won', 'fallen', 'elite', 'elite-ogre', 'elite-stag', 'elite-roof', 'elite-wardens', 'elite-smith', 'fight-ash', 'fight-climb', 'fight-edge', 'fight-wound', 'elite-sweeper', 'elite-ropedman', 'elite-glutton', 'elite-skiffman', 'elite-surveyor', 'elite-diver', 'elite-sleeper', 'elite-onefell', 'elite-twostayed', 'boss-rival-b', 'boss', 'boss-shell', 'shop', 'rest', 'event', 'treasure', 'fight-mist', 'fight-deep', 'boss-trio', 'boss-duskwing', 'boss-stranger', 'boss-stranger2', 'boss-sable', 'boss-inkmaster', 'boss-blacksun', 'boss-bearer', 'bells', 'camp', 'story', 'ember'],
    fight: ['won', 'fallen', 'road'], elite: ['won', 'fallen'], 'elite-ogre': ['won', 'fallen'], 'elite-stag': ['won', 'fallen'], 'elite-roof': ['won', 'fallen'], 'elite-wardens': ['won', 'fallen'], 'fight-mist': ['won', 'fallen'], 'fight-deep': ['won', 'fallen'], bells: ['won', 'fallen'], yard: ['won', 'story', 'street'],
    boss: ['boss-2', 'won', 'fallen'], 'boss-2': ['won', 'fallen'], 'boss-shell': ['boss-shell-2', 'won', 'fallen'], 'boss-shell-2': ['won', 'fallen', 'lantern'],
    'boss-trio': ['boss-trio-2', 'won', 'fallen'], 'boss-trio-2': ['won', 'fallen', 'lantern'], 'boss-rival': ['boss-rival-2', 'won', 'fallen', 'story'], 'boss-rival-2': ['won', 'fallen', 'story'],
    'boss-rival-b': ['boss-rival-b-2', 'won', 'fallen', 'story'], 'boss-rival-b-2': ['won', 'fallen', 'story'], 'elite-smith': ['won', 'fallen'], 'fight-ash': ['won', 'fallen', 'road'],          // (plan 25)
    'boss-inkmaster': ['boss-inkmaster-2', 'won', 'fallen', 'road'], 'boss-inkmaster-2': ['won', 'fallen', 'road'],          // (plan 44)
    'fight-climb': ['won', 'fallen', 'road'], 'elite-sweeper': ['won', 'fallen'], 'elite-ropedman': ['won', 'fallen'], 'elite-glutton': ['won', 'fallen'], 'fight-edge': ['won', 'fallen', 'road'], 'elite-skiffman': ['won', 'fallen'], 'elite-surveyor': ['won', 'fallen'], 'elite-diver': ['won', 'fallen'], 'fight-wound': ['won', 'fallen', 'road'], 'elite-sleeper': ['elite-sleeper-2', 'won', 'fallen'], 'elite-sleeper-2': ['elite-sleeper', 'won', 'fallen'], 'elite-onefell': ['won', 'fallen'], 'elite-twostayed': ['won', 'fallen'],
    'boss-rival-c': ['boss-rival-c-2', 'fallen'], 'boss-rival-c-2': ['rival-rest', 'won', 'fallen', 'road'], 'rival-rest': ['road'],          // (plan 54)
    'boss-drummer': ['boss-drummer-2', 'won', 'fallen', 'road'], 'boss-drummer-2': ['won', 'fallen', 'road'],
    'boss-hands': ['boss-hands-2', 'won', 'fallen', 'road'], 'boss-hands-2': ['won', 'fallen', 'road'],          // (plan 54)
    'boss-outrider': ['boss-outrider-2', 'won', 'fallen', 'road'], 'boss-outrider-2': ['won', 'fallen', 'road'],          // (plan 56)
    'boss-magistrate': ['boss-magistrate-2', 'won', 'fallen', 'road'], 'boss-magistrate-2': ['won', 'fallen', 'road'],          // (plan 56)
    'boss-dealer': ['boss-dealer-2', 'won', 'fallen', 'road'], 'boss-dealer-2': ['won', 'fallen', 'road'],          // (plan 56)
    'boss-juggler': ['boss-juggler-2', 'won', 'fallen', 'road'], 'boss-juggler-2': ['boss-juggler-3', 'won', 'fallen', 'road'], 'boss-juggler-3': ['won', 'fallen', 'road'], 'boss-climber': ['boss-climber-2', 'won', 'fallen', 'road'], 'boss-climber-2': ['won', 'fallen', 'road'],          // (plan 72)
    // (plan 76) area 5, an act at a time (js/songs/area5.js)
    'road-sea': ['fight-sea', 'won', 'fallen', 'event', 'rest', 'shop', 'treasure', 'elite-octopus', 'elite-rocketeer', 'elite-theeight', 'boss-whaler', 'boss-fairfoul', 'camp', 'story'],
    'road-raft': ['fight-dark', 'boss-brack', 'boss-odile', 'elite-marit', 'elite-whiterider', 'won', 'fallen', 'event', 'rest', 'shop', 'treasure', 'elite-firechief', 'elite-shipwright', 'elite-kitefighter', 'boss-admirals', 'boss-rival4', 'boss-modeller', 'both-dance', 'camp', 'story'],
    'road-tower': ['fight-tower', 'boss-nell', 'boss-otto', 'elite-iris', 'won', 'fallen', 'event', 'rest', 'shop', 'treasure', 'elite-postman', 'elite-shadowplayer', 'elite-glassblower', 'boss-keeper', 'boss-lodger', 'camp', 'story', 'one-turn'],
    'boss-whaler': ['boss-whaler-2', 'won', 'fallen', 'road-sea'], 'boss-admirals': ['boss-admirals-2', 'won', 'fallen', 'road-raft'], 'boss-keeper': ['boss-keeper-2', 'won', 'fallen', 'one-turn'],
    'boss-brack': ['boss-brack-2', 'won', 'fallen', 'road-raft'], 'boss-nell': ['boss-nell-2', 'won', 'fallen', 'one-turn'], 'boss-hester': ['boss-hester-2', 'won', 'fallen'], 'boss-odile': ['boss-odile-2', 'won', 'fallen', 'road-raft'], 'boss-otto': ['boss-otto-2', 'won', 'fallen', 'road-tower'], 'fight-dark': ['won', 'fallen', 'road-raft'], 'elite-marit': ['won', 'fallen'], 'elite-whiterider': ['won', 'fallen'], 'elite-iris': ['won', 'fallen'],          // (plan 82)
    'boss-modeller': ['boss-modeller-2', 'won', 'fallen', 'road-raft'], 'boss-lodger': ['boss-lodger-2', 'won', 'fallen', 'road-tower'], 'boss-fairfoul': ['won', 'fallen', 'road-sea'], 'boss-rival4': ['won', 'fallen', 'road-raft'],
    road4: ['fight-shore', 'fight-town4', 'fight-pier', 'elite-figurehead', 'elite-captain', 'elite-heron', 'elite-nightclerk', 'elite-bathhand', 'elite-band', 'elite-signalman', 'elite-stevedore', 'elite-swimmer', 'won', 'fallen', 'shop', 'rest', 'event', 'treasure', 'boss-pilot', 'boss-host', 'boss-harbourmaster', 'boss-tailor', 'camp', 'story', 'ember', 'boss-climber', 'boss-juggler'],
    'fight-shore': ['won', 'fallen', 'road'], 'fight-town4': ['won', 'fallen', 'road'], 'fight-pier': ['won', 'fallen', 'road'], 'elite-figurehead': ['won', 'fallen'], 'elite-captain': ['won', 'fallen'], 'elite-heron': ['won', 'fallen'], 'elite-nightclerk': ['won', 'fallen'], 'elite-bathhand': ['won', 'fallen'], 'elite-band': ['won', 'fallen'], 'elite-signalman': ['won', 'fallen'], 'elite-stevedore': ['won', 'fallen'], 'elite-swimmer': ['won', 'fallen'],
    'boss-pilot': ['boss-pilot-2', 'won', 'fallen', 'road'], 'boss-pilot-2': ['won', 'fallen', 'road'], 'boss-host': ['boss-host-2', 'won', 'fallen', 'road'], 'boss-host-2': ['won', 'fallen', 'road'], 'boss-harbourmaster': ['boss-harbourmaster-2', 'won', 'fallen', 'road'], 'boss-harbourmaster-2': ['won', 'fallen', 'road'], 'boss-tailor': ['boss-tailor-2', 'won', 'fallen', 'road'], 'boss-tailor-2': ['won', 'fallen', 'road'],          // (plan 75)
    'boss-reaper': ['boss-reaper-2', 'won', 'fallen', 'road'], 'boss-reaper-2': ['won', 'fallen', 'road'],          // (plan 67)
    'boss-sixshot': ['boss-sixshot-2', 'won', 'fallen', 'road'], 'boss-sixshot-2': ['won', 'fallen', 'road'],
    'boss-shroud': ['boss-shroud-2', 'won', 'fallen', 'road'], 'boss-shroud-2': ['won', 'fallen', 'road'], 'boss-saint': ['boss-saint-2', 'won', 'fallen', 'road'], 'boss-saint-2': ['won', 'fallen', 'road'], 'boss-asone': ['boss-asone-2', 'won', 'fallen', 'road'], 'boss-asone-2': ['won', 'fallen', 'road'],          // (plans 48, 49)
    'boss-nobody': ['won', 'fallen', 'boss-nobody-2'], 'boss-nobody-2': ['boss-nobody-3', 'fallen'], 'boss-nobody-3': ['boss-nobody-4', 'fallen'], 'boss-nobody-4': ['won', 'fallen', 'road'],          // (plan 51)
    'boss-collector': ['boss-collector-2', 'won', 'fallen', 'road'], 'boss-collector-2': ['won', 'fallen', 'road'],          // (plan 45)
    'boss-blacksun': ['won', 'fallen'], 'boss-blacksun-sky': ['boss-blacksun-dead', 'won', 'fallen'], 'boss-blacksun-dead': ['won', 'fallen'], 'boss-blacksun-2': ['won', 'fallen', 'story'],
    'boss-sable': ['boss-sable-2', 'won', 'fallen', 'road'], 'boss-bearer': ['boss-bearer-2', 'won', 'fallen', 'lantern'], 'boss-bearer-2': ['won', 'fallen', 'lantern'], 'boss-sable-2': ['won', 'fallen', 'road'],
    'boss-stranger': ['boss-stranger-vigil', 'won', 'fallen', 'lantern'], 'boss-stranger-vigil': ['won', 'fallen', 'lantern'],          // (plan 22, stranger: the Vigil)
    'boss-stranger2': ['boss-stranger2-all', 'won', 'fallen', 'truth'], 'boss-stranger2-all': ['boss-stranger2-sung', 'won', 'fallen', 'truth'], 'boss-stranger2-sung': ['won', 'fallen', 'truth'], truth: ['road', 'title', 'camp'],          // (plan 54)
    'boss-duskwing': ['boss-duskwing-2', 'won', 'fallen'], 'boss-duskwing-2': ['won', 'fallen'],
    won: ['road', 'story', 'camp'], fallen: ['ember', 'story', 'road'],
    shop: ['road'], rest: ['road', 'camp'], camp: ['road', 'rest', 'title'], event: ['road', 'fight', 'boss-rival', 'boss-rival-c', 'boss-inkmaster', 'boss-sixshot', 'boss-drummer', 'boss-reaper', 'boss-outrider', 'boss-magistrate', 'boss-dealer', 'boss-juggler', 'boss-climber', 'boss-collector', 'boss-shroud', 'boss-saint', 'boss-asone', 'story'], treasure: ['road'],
    story: ['road', 'street', 'menu'], lantern: ['road', 'camp', 'boss-stranger2'], ember: ['road', 'fallen'] },

  // (plan 41 step 5) how loud the music is under a menu that keeps the song playing: the run's menu (Tab or I) lowers
  // the field's song to half rather than changing it, and it comes back up on closing (the 0.15 s glide below)
  DUCK: 0.5,
  duck() { return App.screen === 'run' && typeof RunUI !== 'undefined' && RunUI.mode === 'pack' ? this.DUCK : 1; },

  // Each frame: what should play, then lay the next notes
  update() {
    const ac = Sfx.ac; if (!ac) return;
    if (this.ac !== ac) { this.ac = ac; this.out = ac.createGain(); this.out.connect(ac.destination); }
    this.out.gain.setTargetAtTime(Settings.music ? Settings.musicVol / 10 * this.duck() : 0, ac.currentTime, 0.15);          // (v0.32.0: volume)
    if (Sfx.out) Sfx.out.gain.setTargetAtTime(0.55 * Settings.sfxVol / 10, ac.currentTime, 0.05);
    const id = Settings.music && !Score.failed ? this.pick() : null;
    Score.want(SONGS[id] ? id : null, ac, this.out);
    Score.update();
    if (id && Score.ready(id) && !Score.loading && !this.preloading) {
      const far = id === 'road' && typeof Run !== 'undefined' && Run.s && Run.s.act >= 10, more = this.list(far ? 'road4' : id).find(k => SONGS[k] && !Score.readyAhead(k));          // (2026-12-30: only the first that isn't ready is looked for. To see which were, every song in the list was composed on the spot, a second of standing still)
      if (more) { this.preloading = true; Score.need(more).catch(() => {}).finally(() => { this.preloading = false; }); }
      else if (/^road/.test(id)) this.letGo(id, far); else if (App.screen === 'town') this.gone = '';
    }
  },
  // (2026-12-30) The road's list holds the elites and bosses of nine acts (28 MB of notes to have ready, and most of a second to work them out). Those that only
  // come in one act are left for that act. A song that isn't named here is always got ready, so a new one needs nothing done.
  ONLY: { 1: 'elite-ogre boss-shell', 2: 'elite-stag boss-bearer boss-trio boss-inkmaster', 3: 'elite-roof elite-wardens boss-stranger boss-sable', 4: 'elite-smith fight-ash boss-rival-b', 5: 'boss-rival-b', 6: 'boss-blacksun boss-rival-b', 7: 'elite-sweeper elite-ropedman elite-glutton fight-climb',
    8: 'elite-skiffman elite-surveyor elite-diver fight-edge', 9: 'elite-sleeper elite-onefell elite-twostayed fight-wound boss-stranger2', 10: 'elite-figurehead elite-captain elite-heron fight-shore boss-pilot boss-climber', 11: 'elite-nightclerk elite-bathhand elite-band fight-town4 boss-host boss-juggler', 12: 'elite-signalman elite-stevedore elite-swimmer fight-pier boss-harbourmaster' },
  near(k) {
    if (!this.only) { this.only = {}; for (const n in this.ONLY) for (const q of this.ONLY[n].split(' ')) (this.only[q] = this.only[q] || []).push(+n); }
    const n = App.screen !== 'town' && App.screen !== 'title' && typeof Run !== 'undefined' && Run.s && !(typeof Arena !== 'undefined' && Arena.on) ? Run.s.act || 1 : 0; return !n || !this.only[k] || this.only[k].includes(n);
  },
  // (the recording of First Light is kept on every road: it plays on the way home from any act, and would be missed for seconds)
  list(id) { const L = (this.NEXT[id] || []).filter(k => this.near(k)); return /^road/.test(id) && !L.includes('title') ? L.concat('title') : L; },
  // ...and once everything that may come in this act is there, what only other acts play is let go
  gone: '', letGo(id, far) {
    const s = Run.s, key = id + '.' + (s && s.act); if (!s || this.gone === key || typeof Arena !== 'undefined' && Arena.on || Score.old.length) return; this.gone = key;
    const L = [id, ...this.list(far ? 'road4' : id), 'opening', 'street', 'menu', 'yard', 'story', 'camp', 'rest', 'road']; for (const k of [...L]) L.push(...(this.NEXT[k] || []).filter(q => /-[2-9]$/.test(q)));
    if (typeof Chimes !== 'undefined' && (Chimes.ok || Chimes.loading)) L.push('healBells'); Score.release([...new Set(L)]);
  },
};
