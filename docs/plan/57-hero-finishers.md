# Plan 57: the hero's finishing hits

Written 2026-12-15 from the user's request:

> after pressing the last button of an ability, there should always be at least one more hit that ends in like a slow
> mo/cool animation to really make it feel like "ah man i did that" when all the presses are clean. can we add these
> extra hits? i know it'll but damage but i think its needed

## The rule

- Every press of a hero attack clean: after the last press lands, he goes on into one more hit of his own. No key for
  it; it is the reward for the presses before it.
- It is a new blow at the end of the move (engine: `HERO_FIN` in `js/herofin.js`, added to the move's blows as it
  resolves its last press, so a good or missed press never sees it).
- It lands in slow motion: the clock slows as he winds up, snaps to full speed for the cut, all but stops on
  contact, then he holds his finish (`CLEAN_STAND`) before going home.
- It does its own damage (about half of the move's last press). Statuses, Haste and pushes stay on the presses.
- Each move gets its own body and its own new effect. No borrowed bursts.
- Since 2026-12-28 (plan 91, "make sure every move, if completed fully Clean, has a final extra hit") the ultimates, the ultimates won in the
  Arena and Hearthguard have one too. Not the pair moves: they're scenes.
- If the last press would have felled the enemy, it leaves them on 1 HP and the extra hit fells them (`left1` in js/engine.js). On a move that hits
  every enemy, it goes on while any stands.
- On a film (js/plus/ash-end-*.js) it's an `encore`: `at` says when, and `more` how much longer the film is for it. The three older ultimates' are in
  js/ash-again-fin.js and the Old Mammoth's is in js/arena-call-mammoth.js.

## The hits

| Move | Bonus hit | Body (pose set) | New effect |
|---|---|---|---|
| Three cuts | Oathbreaker: turns his back, then one huge rising backhand that ends tall on his toes | OATHB | a tall ember pillar where the cut went up |
| Quick Slash | Severance: gone through it in a blink; he stands still behind it, back turned, and the cut opens late | SEVER | one long thin line across it that splits and burns |
| Rising Ember | Vital Thrust: out of the slam's crouch, everything behind one long thrust rising as it goes in | VITAL | a lance of heat out the far side |
| Heartfire | Rising Fang: the blade still in it, he drops and rips it up and out | RISING | the fire inside it torn out in a fountain |
| Cinder Wheel | Crescent Reap: a full spin on the lead foot, blade at arm's length, through every enemy | REAP | a burning wheel that rolls through them all |
| Searing Brand | Last Watch: one straight cut down the middle into a long lunge, point along the floor | LWATCH | a brand mark seared on the floor under it |
| Blazing Rush | Broken Leash: a third pass, flat out and low, the X turned into a star | PROWL | a third line across the X, all three bursting |
| Phoenix Spiral | Riposte: up out of the slam in one rising backhand, finishing tall | RIPOSTE | the tornado drawn back up after the blade |
| Sunbreaker | Umbral Rend: from where he stands, a draw cut that throws a crescent over the fire | REND | a crescent of fire across every enemy |
| Backdraft | Great Toll: down from the blast's height, the blade hauled down into the floor | GTOLL | the column driven back down into a floor ring |
| Wildfire Relay | Bloodwing: a low spin, arms like wings, through the burning target | BWING | the burns on every enemy flare together |

## Steps

1. Engine: the bonus blow, its damage and its place in the move; the clean stand moves onto it.
2. View: its slow motion (contact at the slow motion's hit), the camera on it, the stand.
3. Poses for each body, built from the pose sets with his own spacing (`bk`, `air`, `spin`).
4. One new effect for each.
5. Film every move with all presses clean; check the contact pose, no jumps, the walk home.
6. Check win rates still hold (the bonus adds damage only on clean strings).
