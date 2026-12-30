# Effects and sounds that never happened (found and fixed 2026-12-30)

Some effects come a moment after a hit. They were asked for inside `K.hit(...)` or another `K.once(...)`, and that code runs for one frame only, so the later time never came: 88 in 29 enemies, found with `scripts/late.js`. The user on the question whether to fix them all: "yeah fix".

**What changed**

- `js/foes/re-kit.js` (`reDo`, used by every rebuilt enemy) keeps what a hit asks for and does it when its time comes. Nothing had to change in the enemies' own files for that.
- Eight older enemies don't use that helper and were changed by hand: `emptyboat-fx`, `hands-fx`, `host-fx`, `lampcrab-fx`, `swordfish-fx`, `strangerlast3-fx`, `brack2-fx`, `figurehead-fx`.
- A second look at the fix (one reviewer) found two more ways to lose an effect, both cured in `reDo`. A crack, its dust and its shake that shared a name in one move: only the first of them happened (17 enemies). A light with its color written before its strength: it was thrown away (10 enemies, 27 lights).
- A shake asked for ahead of time never cuts a stronger one short.

**Redrawn or moved, after looking at every new effect up close:** the Figurehead's ship breaks up in a bank of sand (it was glowing eggs), the Magistrate's and the Outrider's dust goes behind the fighter (it hid them), the crack and the split in the floor of the Stranger's second fight lie at the fighter's feet (they hung at the chest). The Magistrate's drag marks and the Tamer's hook marks only come if the fighter does get pulled.

**Checked:** about 900 moves of more than 100 enemies before and after, every blow hitting: nothing gone but the eggs. The finder run again over 101 enemies (814 moves) found only the Ammonite's six, and none since that is fixed. Ten whole fights in the real browser without an error.

**The Ammonite** (`js/foes/ar-ammonite-fx.js`, the Arena's last enemy in Salt) came last, after the user's yes. When the point of its shell isn't stopped, it now tears up the ground past the fighter, one heap after another. When it's stopped there is one heap. Both wait until the press has been judged. Before, a block pressed a little late got no heap at all. All ten of its moves compared with before: only the six heaps are new. It ran in the real browser without an error, and it can be won.

**To compare two copies:** `scripts/rec3.js` writes down everything a move starts, also what stands on the ground (`View.props`), which the first recorder missed. `--old=` wants the folder that holds `foes/`, not the one above it.

## Round two: every enemy of the game (2026-12-30, after "keep going")

A second finder, `scripts/uni.js`, watches every request in every move of all 286 enemies and of the party. It found three ways an effect gets lost:

1. **Late:** asked for in code that runs for one frame, for a moment later.
2. **Twice:** two things asked for at the same blow. Only the first came.
3. **Taken:** the move had used the blow's name itself (`'h0'` for a wind-up), so the blow with that name came to nothing.

**What changed**

- `js/foes/clb-body.js` (`clbDo`, used by 168 files) cures all three. The kinds that start with `ar` (the Arena) are left exactly as approved, by the switch `old` in that function.
- By hand: `reaper-fx.js` and `hunter.js` (two sounds under one name), `strangerlast2-six.js` (the party's moves with the Stranger's swords).
- `js/view.js`, `partyCounter`: when the enemy's place couldn't be read, the picture of the whole party striking back was lost. It only happened with old moves of the Hunter that no fight uses.
- Toned down after a look at each: the Laundress's and the Barber's swings were so wide that they hid the fighter.

**Compared:** all 286 enemies, about 2,560 moves, with the old helper and with the new one: 342 effects and sounds in 34 moves are new, 2,215 moves are the same, nothing is gone. The hoofbeat in the Lodger's `ldgMate` moved: it came 0.37 s after the horse had landed, now it comes with it.

New in: hunter huFeint, chaingang cgnHeave, surveyor svyFault, diver dvrPress, reaper mrpSow, figurehead figArm, captain cptHold, laundress lndWring lndBeat, barber brbLather brbShave brbPole brbTowel, bathhand bthWhip bthBig, pilot pltRound pltWhich pltHaul, host hstWaltz hstCarve hstFeast, harbourmaster hbmBring, theeight egtOver egtFin, netmender nmdHaul, glassblower gblTap, brack brcWhite, spindle spdWind, tickman tckHour, hourglass hglOver, ringdancer rgdBoth, olddusk odwBack, thunderhead tdhWeather. Only shakes or zooms, or only in some cases: onefell oflHome, otto ottRun, flatfoot fltFlop, rival4 r4One, whaler whlMorning, oilman oilTop, ticketman tkmPlease, captain cptLash, figurehead figAhead.

**Doubled by the cure, and put right** (found by a reviewer): `re-chaingang` cgnHeave, `re-anchorman` ancHaul and `spindle-fx` spdWind played a sound of their own at the hit because the first one never came; with the first one back they sounded twice. Haru's `hrMore` was never missing anything (`haru3-fx.js` plays its second cut), so `haru-fx.js` is as it was. Lesson: after bringing a lost sound back, look for the one put in to fill the silence.

**Left alone in the Arena** (the user on 2026-12-31: "Leave the Arena", so don't fix or offer it again): arAmmonite ammHook ammUlt, arEel (seven moves, second sounds under one name, `ar-eel-feel.js:103`), arGale gwkIron, arGiant giaCaught giaRun, arHaru chyOne chyTwo (look at `haru3-fx.js` first, it plays some cuts itself), arLights luxDua luxLong luxLoose luxUlt, arLode ldhSwing, arMammoth mmBump, arSalvo slvHalf, arWeir werLast, arSixshot stcTwo stcUlt stcWalk. Most would be cured by taking the switch `old` out.

**Harmless in the finder's list:** empty requests or things meant to come once (glassblower gblWave, harbourmaster hbmHand, hester, lodger `g*`, fair `r2`, inkmaster `stamp`, siren `all`, sundogs `all5/6`), and moves no fight uses (old Bearer, old Stag).

**To run it:** `node nlab.js uni.js --time=1 --arg="kinds=host,brack"` or `--arg="heroes=hero,mage"`. It prints LATE, TWICE or TAKEN with the file and line. `TWICE hit~…` is listed but does run since the cure. `scripts/recdiff.js OLD NEW` compares two outputs of `rec3.js`.

## The first list, as found in round one

| Enemy | Move | Key (seconds after the code that asks) |
|---|---|---|
| arAmmonite | ammPoint | `pl0` 0.07, `pl1` 0.09, `pl2` 0.11, `pl3` 0.12, `pl4` 0.14, `pl5` 0.16 |
| brack | brcSea | `sp5.4` 1.12, `sp8.52` 4.24 |
| cinderpicker | cdrFling | `ks00` 0.08, `ks01` 0.17, `ks02` 0.26 |
| dealer | dlShow | `tb0` 0.53 |
| drake | dkBurn | `es-1` 0.1, `es1` 0.1 |
| drake | dkHoop | `ot` 0.12 |
| drake | dkSlam | `wt0` 0.08, `wt1` 0.08, `wt2` 0.08 |
| emptyboat | ebtAll | `in` 0.43 |
| figurehead | figSail | `br` 1.48, `sl` 2.53, `fi` 2.99, `bk` 8.1 |
| glutton | gltFlop | `fj2` 0.01 |
| handL | hndStone | `dn0` 0.39, `dn1` 0.39, `dn2` 0.37 |
| handR | hndHammer | `j2` 0.04 |
| host | hstChair | `cl0` 0.49, `cl1` 0.49, `cl2` 0.5 |
| host | hstRope | `up` 0.89 |
| lampcrab | lcbGlass | `ln` 0.1 |
| magistrate | mjCharges | `sd0` 0.02, `sd1` 0.02, `sd2` 0 |
| magistrate | mjCross | `hd` 0.02, `bd` 0.03 |
| magistrate | mjDock | `dfa` 0.06, `dfb` 0.06, `dd` 0.34 |
| magistrate | mjOrder | `od` 0.04, `oe` 0.66 |
| magistrate | mjSentence | `sa` 0.03, `sb` 0.86 |
| miller | mlDrop | `hang` 0.08 |
| miller | mlFlour | `ln` 0.1 |
| moth | lmBuffet | `st5` 0.02 |
| moth | lmDart | `fu` 0.1 |
| moth | lmDust | `se0` 0.3, `se1` 0.3, `se2` 0.3 |
| moth | lmSwing | `br` 0.08, `br2` 0.1 |
| netter | ntEel | `sl` 0.1 |
| ogre | ogRang | `bf0` 0.34, `bf1` 0.33 |
| pilgrim | pgGrave | `g6` 0.05, `g7` 0.62 |
| rival | rv3Down | `sl6.76` 0.36, `ss6.76` 0.36 |
| rival | rv3Shrike | `sl2.31` 0.06, `ss2.31` 0.06 |
| rival | rvWave | `sd0` 0.33, `sd1` 0.33, `sd2` 0.48 |
| rockjaw | rjGrit | `gd3` 0.01, `gd4` 0.01 |
| roof | rfSnatch | `kcdp` 0.06 |
| sackhead | sqFling | `dt` 0.65 |
| sackhead | sqGrind | `kd` 0.7 |
| sackhead | sqRide | `fd` 0.56 |
| shellbeast | sbTideFall | `wcr` 0.02 |
| stag | sg2Breath | `fl0` 0.56, `fl1` 0.56, `fl2` 0.56 |
| stag | sg2Rut | `ck` 0.02, `dn` 1.2 |
| stormdancer | dcThrow | `wr` 0.03 |
| strangerlast | slzBear | `g~sh` 1.4 |
| swordfish | swfJelly | `off` 0.19 |
| swordfish | swfOver | `off` 0.19 |
| swordfish | swfThrough | `dn` 0.42 |
| tamer | tmGoad | `gd-4` 0.06, `gd5` 0.06, `gs` 0.08 |
| thknight | tnSweep | `fu0` 0.05, `fu2` 0.05 |
