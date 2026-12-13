# 09 · The score: Final Fantasy's way of writing music, and hyuugame's songs

Written 2026-12-05. The user, after hearing "First Light": "same music philosophy but make it more final
fantasy esque? study ff music, especially games like FFX, FF14, FF16, FF9, FF7 (and the remakes) and design
music in that sort of way. i like the first light, that's a good way to keep the vibe."

The same philosophy as before: every song composed note by note in `js/songs/` and played on recorded
instruments by Gravecaller's engine (`js/score.js`). What this document adds is the way Final Fantasy scores
are built, so hyuugame's songs work the same way. **Nothing is copied.** Every melody here is new; what is
borrowed is method: themes, forms, instruments, harmony.

How this was studied: from what I know of these scores and of writing about them (I can't listen to audio),
checked against a few articles: Soken on FFXVI's choir-led victory theme and classical direction (Game
Informer's "Music of Final Fantasy 16" series), the FF7 Remake team on its many crossfading arrangements
(GameSpot, Square Enix's composer notes), and Sean Atkinson's analysis of FFIX's themes (First Person Scholar).

---

## 1. What the five scores do

**FFVII (Uematsu, 1997) and the Remake (Hamauzu, Suzuki and others, 2020 on)**
- Leitmotifs carry the story: the main theme, Aerith's theme and Sephiroth's motif come back in many
  arrangements. The world map *is* the main theme.
- The Remake keeps the old melodies but rewrites the music around them. Nearly every track exists in several
  arrangements that crossfade: walking music turns into a battle version of the same area's tune.
- Battle music: a hard, short introduction, then a driving low ostinato under a brass melody, a contrasting
  middle section, and a loop of about a minute.

**FFIX (Uematsu, 2000)**
- Medieval and Renaissance colour (recorder, lute, fiddle, small percussion), but not strictly in the old
  modes. Uematsu found that "a little boring", so the harmony stays warm and modern.
- A family of themes that are heard separately for the whole game and joined at the end ("Melodies of Life").
  Themes share shapes: repeated notes, falling phrases, a leap of a sixth.
- Towns waltz and lilt: woodwinds over plucked strings, often in 3/4 or 6/8.

**FFX (Uematsu, Hamauzu, Nakano, 2001)**
- Solo piano for grief and memory ("To Zanarkand"): a slow melody with wide leaps over arpeggios in the left hand.
- One sung hymn is threaded through the whole game: in temples, in battle, in the ending.
- Each place has its own instrument colour (an island's steel drums, a temple's choir and organ).
- The boss of a temple is organ, choir and low brass.

**FFXIV (Soken and others, 2010 on)**
- Each expansion has a main theme that turns up everywhere: town music, dungeons, boss fights, the last battle.
- Boss music is written with the fight: when the fight changes phase, the music changes with it. It might go
  from choir to rock, or into a new key and tempo. That moment is a big part of why the fights feel huge.
- Styles are mixed freely (orchestra, choir, rock, folk), but always on top of the shared themes.

**FFXVI (Soken, 2023)**
- Asked to be "very classical": orchestra and large choir, darker. The series' harp prelude comes back in a
  minor key, and in battle a big mixed choir sings a countermelody against it.
- The victory theme was rewritten for male choir to set a dark, heavy tone at once.
- Boss fights against giant summons are long pieces with several movements that follow the fight.

## 2. What hyuugame takes from them

1. **One main theme, everywhere.** The flute tune of "First Light" is hyuugame's main theme (the *ember
   theme*). Its first four notes, falling from the third to the root and dropping to the fifth below (3 2 1 ↓5),
   are its motif. Every song quotes it: warm in town, marching on the road, defiant in minor in battle,
   sung by the choir in the boss fight, crowned in the victory fanfare, alone on piano in defeat.
2. **The harp signature.** "First Light" opens on a harp breaking each chord up and over the octave and back.
   That figure is hyuugame's own signature, as the prelude is Final Fantasy's. It is not the same pattern: theirs
   climbs straight up four octaves, ours rises and turns back. Songs open or rest on it.
3. **One instrument colour per place.** The street: oboe, clarinet, plucked strings and marimba (warm
   evening). The road: horns and snare (setting out). Battle: brass over running strings. The boss: organ and choir.
4. **Battle form.** A two-bar strike to start, a running low line in minor, the brass melody, then a
   middle section that turns to the relative major with the ember motif, and back. About a minute a loop, 150 bpm.
5. **The boss changes with the fight (FFXIV).** The engine already has Gravecaller's phase 2: when the boss
   fight turns (an enemy falls or their health drops below half), a two-bar rise plays and a darker, faster
   second song lands on its downbeat, a half step higher.
6. **Harmony that sounds like the series.** Sus4 chords that open into thirds; the flat sixth and flat
   seventh rising to the tonic for heroic cadences (♭VI ♭VII I); the borrowed minor iv in a major key for
   ache; the "royal road" progression (IV V iii vi) for bittersweet melodies; pedal points under moving chords;
   minor endings that turn major at the very end (Picardy third).
7. **Songs that hand over smoothly (FF7 Remake).** Every song lives in E-flat major or its family (C minor,
   A-flat, the half step above for the boss's dread), so the crossfades between them never clash.

What hyuugame does not take: no copied melodies, no copied fanfare (the series' victory fanfare's rhythm and
notes are its own; hyuugame's fanfare is built from the ember motif), no lyrics (the choir sings ahs and oohs).

## 3. The songs (v0.23.0)

| id | Where | Title | Key, metre, tempo | Colour | The ember motif |
|---|---|---|---|---|---|
| `title` | the title | First Light | E-flat, 4/4, 72 | harp, flute, strings | the theme itself (kept as the user liked it) |
| `street` | the town | Lanternfall | A-flat, 6/8, 108 | oboe, clarinet, pizzicato, harp, marimba | as a lilting answer in the B section |
| `road` | the run's map | The Road Out | E-flat, 4/4, 96 | horns, strings, snare | the whole theme, marching |
| `fight` | fights | Steel and Cinder | C minor, 4/4, 150 | brass, running strings, timpani, snare | in minor in the brass, then major in the bridge |
| `boss` | the boss | The Wound Opens | D minor, 4/4, 138 | organ, choir, low brass, taiko | sung slow by the choir over the drive |
| `boss-2` | the boss, second phase | Cinderfall | E-flat minor, 4/4, 152 | full choir, brass, organ | shouted by brass and choir together |
| `won` | a fight won | Victory · Embers Rise | E-flat, 4/4, 112, once | brass, strings, timpani | climbing, crowned with a ♭VI ♭VII I cadence |
| `fallen` | a fight lost | Ashes | C minor, 4/4, 60, once | solo piano | alone, slow, ending unresolved |
| `rest` | a rest stop (v0.24.0) | Embers Low | E-flat, 3/4, 66 | solo piano, then cello | the piano's first bar; the B half walks IV V iii vi and aches through the minor iv |
| `event` | an event (v0.24.0) | Something on the Road | C minor, 4/4, 76 | piano ostinato, shakuhachi, temple bell | twice in the piano's B tune (in E-flat, then C minor); the last chord turns major |
| `shop` | a shop (v0.24.0) | A Wayside Stall | B-flat, 4/4, 112 | bouncing piano, clarinet, bassoon, woodblock | the flute, in the bassoon's B section |
| `treasure` | a chest opened (v0.24.0) | Something Bright | E-flat, 4/4, 100, once | harp sweep, glockenspiel, piano, chime | climbing (5 1 2 3), then A-flat's 3 2 1 home |

The map's stops (v0.24.0): the user asked for them, then said "more piano could be good for calmer themes", so
piano leads the rest and the event. `Music.stop` (js/music.js) picks them from `RunUI.mode`; the treasure jingle plays
once over a chest's reward, then quiet; the map itself and a fight's rewards keep the road.

Phase 2 is reached by `Music.pick` when a boss fight turns (js/music.js). A won fight plays `won`
once, then holds quiet over the results; a lost one plays `fallen`.

## 3b. Boss themes waiting for their bosses (2026-12-05; all in the game from v0.53.x)

The user: "each boss will get its own theme too in this game", then "start designing some new songs for the
potential bosses of the future, just for placeholders or even potential use for now". Each has a phase 2 with
a rise, as Gravecaller's bosses do. **None is in the game yet**; `tools/music.html` plays them (BOSSES). Only the
shell beast and the Duskwing are real creatures. The other two are written to a role, because boss designs are
the user's to choose (done/01-first-plan.md, section 2).

| id | For | Phase 1 | Phase 2 (when) |
|---|---|---|---|
| `boss-shell` | the shell beast, area 1 | **Plates Close**, F minor, 112: a crawling tuba motif, plates sliding shut on a 3+3+2 beat of staccato low brass, the ember motif trying on a muted horn while frost glints above | **The Shell Breaks**, F-sharp minor, 132, *when the shell breaks*: the plates shatter down the glockenspiel and harp, the ember motif runs free on trumpets, then the mage's flute sings the hero's motif |
| `boss-duskwing` | the Duskwing, if it becomes a boss | **Wings at Dusk**, G minor, 3/4, 168: a wingbeat on every downbeat, a broad climbing horn theme, swooping violin runs | **Into the Storm**, A-flat minor, 180: the same music a half step up, wings on every beat, choir and snare |
| `boss-trio` | area 2's boss (asks for hero, mage and duelist equally) | **Three Edges**, B-flat minor, 144: a section each, the duelist's 3+3+2 violins, the mage's flute and harp frost, the hero's ember motif on horns, over the boss's falling chromatic line | **One Blade**, B minor, 156: all three at once |
| `boss-rival` | a one-on-one rival duel, if the story has one | **Crossed Blades**, E minor, 152: a cold piano ostinato, a dark cello tune, then violins and horns trading blows | **Steel Unbound**, F minor, 164: horns take the tune, harpsichord, choir and organ |

When a boss is built: point `Music.pick` (js/music.js) at its id, decide its phase-2 moment, and load its file
in index.html.

**All three are in the game now (v0.53.x)**: the Frozen Bearer plays `boss-trio`, the rival's duel `boss-rival`, and
the Hunter `boss-duskwing` (rows in 3c).

## 3c. Music for everything built so far (v0.53.x, 2026-12-06)

The user: "make sure theres music for everything so far too". Every screen, fight and scene now has a song. New songs:

| id | Where | Title | Key, metre, tempo | Colour | The ember motif |
|---|---|---|---|---|---|
| `elite` | elite fights (the Golem elite, the White Stag, the Thing on the Roof) | Cinder and Bone | C minor, 4/4, 156 | horns, trombones and low strings on 3+3+2, choir oohs, taiko | horns open on it in minor (E-flat D C, G); the bridge sings it in E-flat on violins and choir |
| `fight-mist` | act 2's fights (Mistpine Hollow, the Frozen Mere) | Mist Between the Pines | G minor, 6/8, 176 | koto turning in the mist, shakuhachi call, trembling strings, taiko in six | horn opens on it in G minor (B-flat A G, D); flute and violins sing it in B-flat |
| `fight-deep` | act 3's fights in Hollowdeep mine | Hollowdeep | F minor, 4/4, 138 | marimba drips, shime, stabbing low brass, bassoon, the cave's hush (`amb: 'cave'`) | horns open on it in F minor (A-flat G F, C); violins and clarinet sing it in A-flat |
| `bells` | fights at the Lantern Abbey (the Bell Wardens) | Bronze and Lantern | C minor, 4/4, 144 | tubular bells pealing and tolling, organ and pedals, choir, running cellos | horns in minor; the choir sings it broad in E-flat |
| `yard` | the master's lessons in the Yard | The Way of the Blade | B-flat, 4/4, 120 | horn, oboe, pizzicato, woodblock, snare: a brisk march | horn opens on it (D C B-flat, F); the oboe has it in G minor |
| `story` | cutscenes (the default) | Along the Way | E-flat, 4/4, 80 | piano, then violin, then flute; soft strings, harp | the piano's first bar |
| `camp` | the camp between acts, and the scenes at a fire | Night at the Fire | A-flat, 6/8, 69 | piano rocking in six, harp, glockenspiel, then clarinet, cello | the piano's first bar (C B-flat A-flat, E-flat), and again to end the B half |
| `lantern` | the kind stranger's scenes | The Lantern Man | A-flat, 3/4, 92 | piano and music box waltz, harp, pizzicato, an inner line sliding down by half steps; organ and clarinet in the minor half | sweet in A-flat to open, then bent into F minor with a B natural leaning on the C |
| `ember` | the ember's voice (start of a run, carried home) | The Voice in the Blade | E-flat, 4/4, 56 | solo piano, a high harp now and then, a breath of strings | the first two bars, slow, half remembered |

The hooks (`Music.pick`, js/music.js):

| Moment | Song | Phase 2 |
|---|---|---|
| title; the opening cutscene | `title` | |
| other cutscenes (`Music.SCENES`) | `story`; scenes that come off an event (the shrine, meeting the duelist, the rival on the road) keep `event`; the stranger and the bearer's sword `lantern`; the ember `ember` | |
| town (every sub-screen: smith, yard, lore, gear) | `street` | |
| the run's map, rewards, the pack | `road` (a chest's reward: `treasure`) | |
| shop, event, rest | `shop`, `event`, `rest` | |
| the camp between acts; a set scene at a fire (CampTalk scene) | `camp` (a Talk at a rest stays on `rest`) | |
| the end of a run | cleared: `title` (home on the main theme); fallen: `fallen` once more | |
| the Shell Beast | `boss-shell` | `boss-shell-2` from half health |
| the Frozen Bearer | `boss-trio` | `boss-trio-2` the moment its blade is lit (`u.dark` cleared by `fightLight`, engine.js) |
| the rival's duel | `boss-rival` | `boss-rival-2` from his half health |
| the stranger (v0.57.5) | `boss-stranger`: **A Waltz by Lamplight**, F minor, 3/4, 168: his Lantern Man waltz as a weapon (harpsichord on two and three, the half-step slide in the viola, his tune on cello, the music box echoing; the motif held by choir and organ) | `boss-stranger-2` **Lanterns Out**, F-sharp minor, 180, from his second phase (72%): horns and trombones, choir shouting the motif |
| Sable (plan 21, 2026-12-07) | `boss-sable`: **The Slow Hour**, E-flat minor, 4/4, 54: First Light bent into minor, two octaves down on solo cello and bassoon, under a clock (wood tick on each beat, a piano tick-tock a fifth apart, a temple bell every other bar); violins take it up with a horn answering and wordless choir. `boss-sable-2`: **The Other Side**, E minor, 132, from her world opening (The Other Side): horns and trombones on the tune, strings in sixteenths, taiko, the clock twice as fast; then the choir shouts it over organ |
| the Ink Master (plan 44, 2026-12-12), from the end of her event's scene | `boss-inkmaster`: **Hold Still**, C minor, 4/4, 138: clappers speeding up like a curtain opening, then a shamisen over plucked basses and a small drum. The band stops dead every fourth bar and a clarinet says "no, no"; the shakuhachi sings First Light's opening over the koto; then one stroke, two, three, and the stamp | `boss-inkmaster-2` **The Long Scroll**, C-sharp minor, 156, with the Long Scroll's horses: galloping drums, her tune on violins and trumpets with no stops, the choir on First Light |
| the Collector (plan 45, 2026-12-13), from the end of his event's scene | `boss-collector`: **What Have You Got?**, F minor, 9/8, 158: his tune over plucked basses, then the same tune again with the instruments changing every bar, one for each weapon | `boss-collector-2` **Nine on the Rack**, F-sharp minor, 172, from Nine Rack on: his tune faster, with a stick-on-fence-rail run on the marimba |
| the Saint (plan 49, 2026-12-13), from the start of her fight | `boss-saint`: **Lights Out**, A minor, 6/8, 138: the tune she hums in her scene, rocking on piano and harp with a violin, low voices under it; First Light (C B A, down to E) is its second half | `boss-saint-2` **Eyes Open**, 168, as her eyes open: the same tune with the whole choir, a middle part in F with tower bells, then a tone higher. Nothing plays while the blindfold comes off |
| the Black Sun (plan 25, 2026-12-13), act 3's dragon. Four songs that follow his fight. His tune is First Light upside down (hers falls 3 2 1 to the 5; his climbs 1 2 3 and leaps), and he counts in seven, for his seven swords | `boss-blacksun`: **Seven Swords**, B-flat minor, 7/8, 152: seven notes, one per sword; horns and trombones on his tune over running cellos; winding sixteenths for his body; a solo cello and oboe with First Light for the seven he killed; then everything, with organ and choir | `boss-blacksun-sky` **Over the Hills**, E-flat minor, 7/8, 160, from Takes the Sky: violins, harp, falling runs that land. `boss-blacksun-dead` **Not a Sound**, while he plays dead: a slow heart, and his tune on a harp without its last note. `boss-blacksun-2` **The Hundred-Year Flame**, B minor, 4/4, 160, from the moment he moves: his tune and First Light trade blows, then play at once; a dark pause; then First Light alone in D major |
| any other boss (act 3's stand-in) | `boss` | `boss-2` when it turns |
| a fight the Hunter drops into | `boss-duskwing` while she is in it | `boss-duskwing-2` from her half health (and after she falls) |
| the master's lessons | `yard` | |
| other fights at the Abbey | `bells` | |
| the Road Ogre (v0.64.1) | `elite-ogre`: **The Nailed Club**, D minor, 126: bassoon and tuba lumbering over giant-drum footsteps, the club landing every fourth bar; then the horns stand up to him with the motif | |
| the White Stag | `elite-stag`: **The Frost Crown**, B minor, 6/8, 132: a shime gallop, the mist's shakuhachi, one more glockenspiel glint each bar as the crown grows; The Hollow Herd: horns and choir over the Neapolitan C, the crown shattering down the bells | |
| the Thing on the Roof | `elite-roof`: **Out of Reach**, C-sharp minor, 112: pizzicato creeping, drips, an organ pedal, six high violin eyes, a viola swaying on a half step; Brought Down: horns and taiko | |
| the Bell Wardens | `elite-wardens`: **Two Bells, One Rhythm**, F minor, 132: the great bell (tubes and horn) calls, the hand bells (glockenspiel and flute) answer; In Tune: together with choir and organ | |
| other elites | `elite` | |
| fights in the mine / Mistpine and the Mere | `fight-deep` / `fight-mist` | |
| every other fight, practice | `fight` | |
| a fight won / lost | `won` / `fallen` | |

Every boss and rival has a theme of their own (the user, 2026-12-07: "make sure rivals, bosses, etc. all have their own
music"). Only the act 2 and act 3 stand-ins still use `boss`. Each real boss gets a theme of its own when it is designed. The Abbey's boss arena (act 3's boss field) uses the boss song, not `bells`.

## 3d. Menu music (plan 41 step 5, 2026-12-11)

The user: "Sounds are important too! Menu music? good idea?" Yes, quietly (plan 41, "Answer to 5"). Written unheard:
it needs the user's ear.

| id | Where | Title | Key, metre, tempo | Colour | The ember motif |
|---|---|---|---|---|---|
| `menu` | every town menu (any `Town.mode` but `street`) | First Light, Quietly | E-flat, 4/4, 56 | piano, cello, violas, basses | First Light's tune itself, slowed, on the piano |

`js/songs/menu.js`. Two bars to open, then a sixteen-bar loop (about 69 s at 56 bpm; the opening adds 9 s once):

| Section | Bars | What plays |
|---|---|---|
| OPENING | 2 (once) | the piano's left hand rolling E-flat then A-flat, very soft; violas and basses breathe in under it |
| A · PIANO | 8 | First Light's flute tune note for note on the piano's right hand (p), the left hand rolling each chord in eighths (Eb Bb/D Cm Ab Fm Bb Eb/G Bb); violas and basses hold the chords at pp |
| B · CELLO | 8 | the title's violin swell two octaves down on the cello (Ab Bb Gm Cm Fm Bb Eb); the piano breaks the chords high in slow quarters; the cello settles on E-flat a bar early, and the last bar rests on B-flat with E-flat on top (sus4), which leans back into A's first E-flat chord for the loop |

Level: `gain` 0.8 with soft dynamics, so it sits under the menu sounds (SCORE.level already keeps all music under the
sound effects). It swells in and leaves over 2.5 s (`in`, `out`).

How it is hooked (`Music.pick`, js/music.js):

| Moment | Music |
|---|---|
| the town's street | `street`, as before |
| any town menu (Gate, a fighter's gear and skills, Forge, Stall, Archive, Storehouse, the Yard's list, the Hearth, the homecoming) | `menu`, crossfading from the street over about 2.5 s. `Score.want` keeps a song that is already playing, so moving between menus never restarts it |
| back to the street | `street` fades back in (it starts again from its opening) |
| the run's menu (Tab or I, `RunUI.mode === 'pack'`) | the map's song keeps playing at half volume (`Music.DUCK`, applied on `Music.out` in `Music.update` with the same 0.15 s glide as the volume setting) and comes back up on closing |

## 4. Writing more

- A new place: its own colour (one or two instruments only it uses), in the E-flat family, and the motif
  somewhere, even if only once, in passing.
- A new boss: `boss-<name>` and `boss-<name>-2`, the second with a `rise`. Use the boss's own motif with the
  ember motif against it when the party is winning.
- Check every song with `tools/music.html?check`: peaks under 0.9.
- Calm songs lead with piano (the user, 2026-12-05).
- Sample tuning (v0.24.0): the choir (`gmchoir`) samples were up to 37 cents flat, which made "The Wound Opens"
  sound flat; each note's `tune` in `music/samples/index.json` now holds its measured offset in cents (negative
  = flat). After changing that file run `python tools/mkmusicpacks.py`. Pack urls carry `?v=VERSION`
  (`SCORE.bust`), so players get retuned samples instead of their cached ones. The other sustained instruments
  measured in tune; the piano's top octave, the taiko and the woodblock couldn't be measured this way (bells and
  drums), and sound fine.
