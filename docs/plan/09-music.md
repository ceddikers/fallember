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
notes are its own; hyuugame's fanfare is built from the ember motif). The choir sings no words, only ah, oh, eh and ooh.

## 3. The songs (v0.23.0)

| id | Where | Title | Key, metre, tempo | Colour | The ember motif |
|---|---|---|---|---|---|
| `opening` | the title screen (2026-12-14) | Before First Light | E-flat, 4/4, 74 | a concert grand (`grand`, `grandf`), low strings and violins under the second half | in the tune's sixth bar; whole, in octaves, at the top of the song |
| `title` | the opening scene, and a run come home (the title screen until 2026-12-14) | First Light | E-flat, 4/4, 72 | harp, flute, strings | the theme itself (kept as the user liked it) |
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
| the Saint (plan 49; written again from nothing 2026-12-14), from the start of her fight | `boss-saint`: **Lights Out**, G minor, 4/4, 144: one low violin with the tune she hums in her scene, over a held fifth and a slow heartbeat; her tune on violins over strings that rock in joined-up bows; horns (The Tide); low strings in one line; slow, a cello and a piano, then First Light on one violin; a climb; her tune in B-flat minor with everybody. Nothing plucked or chimed | `boss-saint-2` **Eyes Open**, A minor, 160, as her eyes open (nothing plays before that): a blow, one violin, a heart waking up; low violins over the racing heart; a quick tune on brass and piano over her chords; the horns' tune from the first song as a slow organ hymn, then with violins over it; First Light in C with the choir; a breath; her long tune and the quick one at once, a whole step higher |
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
- **The choir (2026-12-14).** Real recorded singers, from a free library the user agreed to download (epic-choir, made from the VocalSet
  recordings; CC BY 4.0, so the credit in `music/samples/CREDITS.txt` has to stay). Six instruments: women and men (`choirw?`, `choirm?`), each on
  ah, oh and eh (`a`, `o`, `e`). They sing no words. `House.sing` changes the vowel from note to note, which is what makes it sound sung.
  (A choir that sang Latin words, made by a program, was tried the same day and dropped with the new music.)
- Sample tuning (v0.24.0): the choir (`gmchoir`) samples were up to 37 cents flat, which made "The Wound Opens"
  sound flat; each note's `tune` in `music/samples/index.json` now holds its measured offset in cents (negative
  = flat). After changing that file run `python tools/mkmusicpacks.py`. Pack urls carry `?v=VERSION`
  (`SCORE.bust`), so players get retuned samples instead of their cached ones. The other sustained instruments
  measured in tune; the piano's top octave, the taiko and the woodblock couldn't be measured this way (bells and
  drums), and sound fine.

## 7. The house style (2026-12-14): between Final Fantasy and Kingdom Hearts

The user: "i want a general rescoring, take inspiration from games like ff and kingdom hearts. go research any sheet music from those games", then "I
want this to be what the game does moving forward and maybe even remix older songs, so please find that blend!" Also decided that day: a **real
recorded choir**; **orchestra only**, no guitar and no drum kit; and of the old tunes only First Light has to stay.

**What was read.** Chord-by-chord transcriptions (Hooktheory) of One-Winged Angel, the FFIV boss theme, FFV's Battle at the Big Bridge and
Kingdom Hearts II's The Other Promise; published piano and ensemble scores (MuseScore) of The Other Promise and Dancing Mad; the Kingdom Hearts
wiki on The Other Promise, Vector to the Heavens and Rage Awakened (speeds, instruments, what returns from other songs). Only ways of
writing were taken. Every tune is new.

| | Final Fantasy's bosses | Kingdom Hearts' bosses | Here |
|---|---|---|---|
| Who carries it | brass, organ, choir | piano and strings | **the piano runs all the way through; violins have the tune; brass, organ and choir are the weight** |
| Chords | diminished chords, the flat second, a strong five-one | go round (one, flat six, three, flat seven) and hardly ever resolve; added ninths and major sevenths | **go round for six bars, then resolve hard in the last two** |
| Start | a blow, then a march figure | a slow piano alone, a held breath, then twice the speed | **slow and alone, a pause, then everything** (heard once; the loop skips it) |
| The tune | short and hard | long, leaning across the beat, and it goes higher the second time | **long lines in threes and twos (6, 6, 4), the second half higher** |
| Shape | scenes that don't come back | one loop with a quiet middle | **scenes, one of them slow and nearly empty, and the tune back a minor third or a half step higher** |
| Second form | a choir, an organ solo, a change of metre | the character's own theme, broken open | **a second tune over the same chords as the boss's, so that at the end both can go at once; the choir for a few big moments (rule 12)** |

**Rules for a new song**
1. First Light goes in it, in a place worth finding: in the minor on the solo start, in the slow middle, and whole, in major, in a second form.
2. One instrument belongs to the character (his: the piano alone; hers: one violin, and a heartbeat) and has the first notes.
3. Write the boss's tune and the second form's tune over the same chords. Songs about two people use the same chords, and the second person's tune moves
   where the first one's holds, so that both can be played whole at the same time (the two as one).
4. A slow part every time. A part may have its own speed (`bpm`), its own bar (`barLen`) and a place where it slows down (`slow: [step, how much]`).
5. The choir waits for the second form, and even there it sings little (rule 12).
6. Use `js/songs/house.js` (chords by name, the piano's figures, choir, drums, levels) and wrap the song in `House.song`, which keeps inner notes out
   of a tune's way and starts fast string notes where the bow has already spoken.
7. `node tools/songcheck.js <id>` looks for clashes and notes nobody can play. `tools/music.html?check` for peaks under 0.9.

**More scores, and a bigger sound (the same day).** The user heard the first six and asked: "find any other resources to help make the songs epic / look up
other final fantasy music too!! like find the most popular themes and go from there / look up way more scores please and study them".

Read for it: two fan votes on the best Final Fantasy music; about twenty more songs chord by chord (Hooktheory: Find the Flame, Ascension, Apocalypsis Noctis,
Omnis Lacrima, Dancing Mad, The Decisive Battle, Atma Weapon, Force Your Way, Fight On, Jenova, FFIX's and FFX's battles, To Zanarkand, You're Not Alone,
and five by Two Steps From Hell); and full scores looked through page by page (MuseScore): Liberi Fatali, Apocalypsis Noctis, Omnis Lacrima, Dancing Mad for
orchestra, Waves of Darkness and Find the Flame for choir. Again only ways of writing were taken.

| What the famous ones do | What ours lacked | Now |
|---|---|---|
| Basses, low brass and drums all play **one rhythm in octaves** | every low instrument had its own | `H.riff`, with timpani tuned to the bass note (`H.tuned`) |
| All the voices on **one line in octaves** | only tunes with chords under them | low violins, horns and the piano on one line (THE LEFT HAND, LOW STRINGS, SEVEN). Theirs is a chanting choir; the user didn't like that, see rules 11 and 12 |
| The big tune is in **three or four octaves**, played by every family | two instruments at most | `H.tutti` |
| The whole string section **hammers one chord** while the choir holds | strings only ran | `H.hammer` |
| A climb: **the bass goes up a step a bar**, louder each time, to one held chord | a climb that went straight on | `H.stairs`, before every big return |
| **Silence** before the blow, and one voice left alone | drums all the way through | `H.hush`; the second songs start and end with a bar for piano and violins by themselves |
| A section sounds like many players | one recording a line | `o.wide` in js/score.js: a second player, a hair late and on the other side of the hall |
| A finished recording has deep lows, air and width | ours was thin below 60 Hz, dull on top and narrow | `big` on a song (House.song sets it): an equaliser and a widener on its way out |

8. Save the biggest sound. The first time through a tune, leave out the organ and the fast violins; the second time, add them.
9. Before every big return: climb, held chord, one beat of nothing.
10. A joint needs a chord that pulls: the five of the new key, with a seventh.
11. **The choir is always legato.** The user on the chanted version: "its very choppy ... id prefer more legato". No short notes and no gaps inside a phrase;
    a note said twice is held once. `H.sing` and `H.unison` join the notes by themselves. The hard rhythm belongs to the orchestra under them.
12. **The choir is rare; piano and violins lead.** The user: "maybe we can use the choir sparingly and focus on the other instruments more, namely the piano
    and violin and orchestra." In a second form it sings in about a quarter of the bars: the first chord, the last bars of the climb, First Light, and the last
    time through. `H.lead` (violins in two octaves with the piano on the tune) and `H.grand` (the piano's tune in octaves) carry everything else.
13. **Voices swell, ease and breathe.** The user: "when it sings a note it just holds that note and transitions to the next note jarringly ... like a robot
    switching pitches." Each phrase of four bars starts held back, grows, and eases; long notes swell by themselves; women and men breathe two bars apart; notes melt
    into each other over about a third of a second, and nobody changes at quite the same moment. No sliding between pitches. House does all of this, and a milder
    version of the same shaping for violins, cellos, horns and winds.
14. **No plinking.** The user on the Saint's second version: "too much plink plink plink", while the Shrouded Man's "is nice". Counted: hers had 13 to 22 notes a second
    on harp, music box, harpsichord, pizzicato or marimba, and a tune of 3.2 to 3.8 notes a second; his had next to none of those, and a tune of 2. So: no plucked or chimed
    running figures (one harp part in a broad major section is the most), and a tune with about two notes a second or fewer. What runs under a slow tune is `H.wave`
    (strings rocking in joined-up bows) and the piano's low left hand.

**The first three**

| Fight | First song | Second song |
|---|---|---|
| the Shrouded Man, `boss-shroud` | **A Clear Night**, C minor, 4/4, 156: First Light in the minor on a piano alone; his tune on violins over running piano; horns in E-flat; brass saying one phrase three times, a minor third higher each time; a slow piano and one cello with First Light over A-flat; a climb; his tune in E-flat minor with everybody | **One Wing**, D minor, 160: three blows, the choir on the first; violins low over a hard rhythm in the piano, then First Light's four notes; a second tune on violins and piano; his tune; both; the bass coming down by half steps; First Light in F with the choir over it; violin and piano alone; both, a half step up |
| the Saint, `boss-saint` | **Lights Out** (row in 3c) | **Eyes Open** (row in 3c) |
| the two as one, `boss-asone` | **Back to Back**, B-flat minor, 4/4, 150: her violin, his piano; four bars hers, four bars his, then the other way round; a tune that does both, his bar and then her bar; one phrase three times, a minor third higher each time (her turn, then his three notes up); slow, his whole tune on the piano and her whole tune on one violin at the same time; a climb; both, all sixteen bars, in C-sharp minor | **One**, C minor, 156: a blow; a part in seven, which fits neither of them; both tunes at once; the bass coming down; **First Light in E-flat, its own key, sung whole by the choir**, the one place in the game; a breath; both, a half step up |

**The secret boss (plan 51), four songs, `boss-nobody` to `boss-nobody-4`:** First Light on a whistle of his own (`whistle`, tools/mkwhistle.py), the same notes every time over a new floor: nothing, G minor, C minor, then all of it and E-flat major.
Everybody stops where the last note should be; it lands once, in the fourth song. He has two tunes of his own over the same chords. Verdict pending.

**The boss and fight songs, written again (2026-12-14).** The user, on the better instruments: "much better, please use the study today to remake boss and important fight themes to be
more epic". 36 songs, each from its own tune, in the way of the six above. `js/songs/epic.js` has the parts they share (bed, round, calm, climb, thrice, First Light for each length of bar); a song's own tune, rhythm
and shape are in its file. The descriptions of these songs in sections 3, 3b and 3c are the first versions. The notes at the top of each file say what is in it now.
- **Shape of a first song:** a short start, the tune, the tune with everybody, a second idea, a slow part for one player and a piano, a climb and a beat of nothing, then the tune again in a higher key with the organ and all
  the brass. A second song starts on a blow with the choir, and has First Light in major with the choir before the climb.
- **What each one kept:** the rival's cold running piano and the violins and horns trading blows; the Shell Beast's tune in the bass; the Frozen Bearer's First Light two octaves down; the Stranger's waltz and his old piano; the
  Duskwing's wingbeats and swoops; Sable's clock; the Ink Master's band that stops when she says so, with the clarinet's "no, no"; Six-Shot's six bangs and a click; the Collector's bars of nine and the tune that goes round eight
  players; the Black Sun's count of seven, and his tune against First Light; the Smith's anvil; the Wardens' bells.
- **What went:** shamisen, koto, harp, music box, marimba and plucked basses (rule 14).
- **Songs:** `fight`, `fight-mist`, `fight-deep`, `fight-ash`, `bells`, `elite`, `elite-ogre`, `-stag`, `-roof`, `-wardens`, `-smith`, and every `boss` song except the approved six, the secret boss's, `boss-blacksun-dead` (kept as it was)
  and `boss-trio` (no fight plays it now). `boss-stranger-2` is gone: the Stranger goes from his waltz to The Vigil.
- Approved 2026-12-15: "sounds amazing".

**The better instruments (2026-12-14).** The user: "any other higher quality instruments we can get?", then "Can we download all of these please and redo all the
important music with them".
- `piano` is now the concert grand with two recordings to a note, soft and loud (tools/mkgrand.py; `grand` and `grandf` name them one by one). The old one was the softest of its
  set, and the player darkened soft notes on top of that.
- `vln`, `vla`, `vc`, `horn`, `oboe`: soft and loud recordings (tools/mkvsco2.py). Before, every horn, cello and oboe note was the softest recording there is. The
  player takes the soft one under half, the loud one over it, and goes from one to the other over a held note that swells. Violins are in stereo.
- `svln`: one violinist, new. `H.solo` uses it. The flute has a second set that swells, for long notes. Four missing horn notes (C4 to D5) are made from their neighbours.
- **js/songs/renew.js** redoes the songs written before js/songs/house.js and not written again since (title, town, road, camp, shop and story songs, the yard), from their own files: the recorded choir for the synthetic one, piano and violas for the harp and harpsichord runs in
  fights, phrases shaped, and a second time round with a new arrangement ('solo', 'strings' or 'full'). Tunes, chords and beats are unchanged. One line a song in its table.
  It loads last. A new song in the house style doesn't go through it.
- Looked at and turned down: Spitfire's free orchestra, Pianobook, the Philharmonia's recordings (their notes may not be shipped in a game). Kept for later: TinySOL (CC BY 4.0, 1 GB, dry, every horn
  note at three loudnesses). Nothing free and clearly licensed beats the choir or the violin section we have.

**Area 5 (2026-12-24).** 29 songs in js/songs/area5.js: a map song and a fight song for each act, one for each elite, two for each boss, the four optional fights, the dance on the Raft and the end.
Orchestra only, First Light somewhere in every one. Nobody has listened to them yet.

**The Arena (2026-12-27).** 24 songs in js/songs/arena-songs-last.js, arena-songs-glass.js and arena-songs-more.js: two for each boss that's new or never had a song (the Mammoth, the Lion, the Spider, the Ammonite, Gale,
Scald, Lode, Nadir, the Black Peacock, the Golem, the Cloud Eel, Lord Haru). The second one starts at half health with a two-bar rise and one hit, and has First Light with the choir in it.
Five more in js/songs/arena-songs-end.js for The Last: two for the Ash Knight, two for the Four Lights, and one for ???'s last form, which is a piano alone. The Four Lights' tune is First Light's first four notes, one to a bar over dark chords. Its second song starts quietly when it turns out to be morning and then plays all of First Light, both halves (the part called whole).

Iron's songs are in js/songs/arena-songs-iron.js. Terminus: "Count the Cars" (two notes the same, then three, then four, over the knock of the wheels) and "Last Stop".
Latch: "Door After Door" (a waltz in E minor, every bar starts one step higher, and four clicks go across two bars before the bell) and "Every Door There Is".
Marrow: "Something Knocking" (a lullaby in 6/8, F-sharp minor, with a music box: something knocks two, three, four, five times under a held note, and in the next bar the tune does the same) and "It Wants Out".
Pulse: "Count Along" (C minor, 150 bpm: every bar goes three steps up and then jumps, and the big drum counts one, two, three, four with it) and "Top Gear" (180 bpm).
Mantle: "Breathe In" (B minor, then D minor, 138 bpm: a tune goes up for one bar and comes down again backwards in the next, and the drums swell in and fade out with it) and "Breathe Out" (164 bpm).
Light's songs are in js/songs/arena-songs-light.js. Salvo: "See It First" (G minor, then A minor, 156 bpm: a high short note, then nothing, and the answer comes a little later every bar, with the big drum) and "Then Hear It" (178 bpm).
Weir: "Thirty Years Under It" (A minor, then B minor, 144 bpm: every bar comes down the same stairs to the same E, the higher it starts the longer it takes, and the big drum's at the bottom) and "The Water's Still Coming" (166 bpm).
Margin: "Every Panel's Bigger" (C-sharp minor, then D-sharp minor, 152 bpm: four notes to a bar and each one's longer than the last, with a bigger drum under every one) and "Off the Page" (174 bpm).
Gambit: "Three Moves Ahead" (B-flat minor, then C minor, 100 bpm: a clock that ticks once for every square, and the tune's made of knight's moves, two on and one across) and "The Other Board" (120 bpm).
Lancet: "The Light Goes Round" (E-flat minor, then F minor, 3/4, 138 bpm: a wheel turning in three, and glass notes that climb a scale and get to E-flat on the first beat, which is the note you block on) and "The Whole Window" (164 bpm).

All of them are put together by js/songs/arena-parts.js: you give it the tune, the broad tune, the chords and the figure only that boss has, and it makes the parts. Which boss plays what: `AR_SONG` in js/arena.js.
The other remade bosses play the song they have on the road. Nobody has listened to them yet.
