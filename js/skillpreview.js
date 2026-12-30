'use strict';
// Generate a single isolated action for the pose track and cue timings. Never
// step the encounter or send its events to the live battle.
const SkillPreview = {
  // Short enough for the portrait panel. Show the reason to try the move there,
  // leaving the exact conditions and numbers to the unlock and equipped cards.
  tips: {
    firebreak: 'Two Clean cuts can spend 2 embers on a ward.',
    kilnfall: 'Hit all enemies with stone. Add Burn with Fire Echo.',
    halfMeasure: 'Spend up to 2 Marks and keep the rest.',
    sunderShot: 'Strip Protect and Shell with a clean shot.',
    vespers: 'Cut magic damage to the party for 2 turns.',
    holdOnTight: 'All 3 notes Clean confuse one enemy for 2 turns.',
    openTheDoor: 'Hit all enemies twice and heal the party.',
    lighthouse: 'Sweep one enemy three times, then hold the light on them.',
    asLoud: 'Hit all enemies with every key, and hardest with the last.',
    cinderWheel: 'Cut through the group twice.',
    heartfire: 'Land one massive thrust. Long recovery.',
    twinEmbers: 'Three cuts. Recover sooner than Last Ember.',
    callPeacock: 'Play back 5 notes. Every enemy takes 9 hits.',
    callMammoth: 'Tap with every step. Every enemy takes 6 hits.',
    callLion: 'Enter 7 keys. Every enemy takes 7 hits.',
    callAmmonite: 'Draw 3 times. Every enemy takes 5 hits.',
    callSpider: 'Press 5 keys. Every enemy takes 7 hits.',
    searBrand: 'Weaken one enemy before it attacks.',
    blazingRush: 'Land all 3 hits and finish cleanly for Burn.',
    phoenixSpiral: 'Finish a 6-hit chain cleanly to delay one enemy.',
    sunbreaker: 'Hit every enemy hard. Long recovery.',
    backdraft: 'Time both strikes. A clean finish Stuns.',
    wildfire: 'Start on one enemy and spread Burn to all.',
    furnace: 'Press 5 keys. Every enemy takes 18 hits.',
    runawayBlade: 'Tap to throw, kick, catch and land.',
    ashfall: 'Hit every enemy 3 times. Miss nothing and land cleanly to Blind them.',
    splitSecond: 'A Clean slash can spend 2 embers for +25% damage.',
    everyEmber: 'Press 7 keys. One enemy takes 10 hits.',
    hearthguard: 'Cut physical damage to the party for 3 turns.',
    stoneWard: "Ward the party until Sophie's next turn.",
    tailwind: "Bring an ally's next turn forward with Haste.",
    stormLattice: 'All Clean paralyzes the main target for 2 turns.',
    hailbloom: 'Freeze all enemies with a clean cast.',
    riptide: 'Push one enemy back in the turn order.',
    chainSpark: 'Bounce 4 hits between enemies.',
    fireLark: 'Burn one enemy with a two-hit spell.',
    thinIce: 'Hit all enemies twice. A Water Echo adds Slow.',
    cloudNine: 'Strike one enemy. A Water Echo adds Stun.',
    closedBook: 'Hit all enemies. An Earth Echo adds Silence.',
    smallWorld: 'Each Echo doubles its matching element.',
    rend: 'Spend Marks to make an enemy bleed for 3 turns.',
    expose: "Stop dodges and boost Simon's crit chance.",
    feint: 'Wait for the thrust to delay an enemy and add Marks.',
    estoc: 'Pierce thick Plate while building Marks.',
    waltz: 'Build Marks with six quick hits.',
    arabesque: 'Earn Haste with three clean hits.',
    fleche: 'Aim for gold to add 3 Marks in one thrust.',
    deathSpiral: 'Finish the keys for Doom or, against immune enemies, Vulnerable.',
    tripleAxel: 'Lift one enemy, add Marks, then drop on it.',
    blackIce: 'Hit every enemy 4 times and Mark them all.',
    partyOfOne: 'Spend Marks. More keys bring more copies.',
    brilliant: 'Press 7 keys. Spend Marks to hit every enemy.',
    joyride: 'Hold 3 shots. Ride a giant arrow into one enemy.',
    timber: 'Hold 3 shots. Drop a tree on every enemy.',
    longShot: 'Hold one long shot for one huge hit.',
    runWild: 'Press 7 keys. Every animal runs through every enemy.',
    heartseeker: 'Pierce armor. A Clean shot inflicts Poison for 2 turns.',
    arrowRain: 'Hit all enemies 3 times. Flying enemies take full damage.',
    piercingShot: 'Pierce every enemy and ignore 25% of Plate.',
    hawkDive: 'Land a critical hit with a clean shot.',
    quickdraw: 'Build Steady with 5 quick shots.',
    blessing: "Boost an ally's damage before a big attack.",
    benediction: 'Heal the party. Hit every note to cure ailments.',
    dazzle: 'Delay the whole enemy group.',
    lullaby: 'Put all enemies to Sleep with a clean song.',
    sanctuary: 'Give everyone Protect and healing over time.',
    lanternComet: 'Blind one enemy with a clean song.',
  },
  // Give a concrete example when the second half of a combination unlocks.
  // A recruit may already know both skills, even if one isn't equipped.
  links: {
    firebreak: ['heartfire', 'Aim Heartfire at a Burning enemy. With 2 embers ready, land both Firebreak cuts cleanly.'],
    splitSecond: ['phoenixSpiral', 'Build Heat with six Clean cuts. Spend 2 embers on a Clean slash for +25% damage.'],
    partyOfOne: ['waltz', 'Start with 8 Focus. A Clean Blade Waltz sets up 5 Marks for Party of One.'],
    longShot: ['bowShot', 'Fill Steady with two Clean attacks. Save the guaranteed crit for Long Shot.'],
    openTheDoor: ['lanternComet', 'Build Resonance first to heal more HP with Open the Door.'],
    kilnfall: ['fireLark', 'Fire Lark leaves a Fire Echo. Kilnfall uses it to spread Burn.'],
    halfMeasure: ['coup', 'Spend normal Marks first. Save a golden Mark for Coup to make its last hit count.'],
    sunderShot: ['study', 'Study first. A clean Sunder Shot also weakens that enemy for 2 turns, or 1 on a boss.'],
    vespers: ['blessing', 'Bless an ally first to give them an extra turn of Shell.'],
    blazingRush: ['heartfire', 'Burn the enemy, then land Heartfire cleanly for an extra ember.'],
    wildfire: ['heartfire', 'Spread Burn, then pick a target for Heartfire.'],
    estoc: ['rend', 'Open with Rend. A clean Estoc adds 2 Marks while the target bleeds.'],
    heartseeker: ['study', "A clean Study lets Heartseeker pierce all of that enemy's Plate."],
    blessing: ['mendLight', 'On a Blessed ally, a clean Mending Light clears all curable ailments.'],
    stoneWard: ['frostLance', 'A Frost Echo makes wards hit back when they break.'],
    stormLattice: ['mend', 'A Water Echo makes lightning jump to the other enemies for half damage.'],
    hailbloom: ['mend', 'With a Water Echo, good keys can freeze enemies too.'],
    riptide: ['tailwind', 'A Wind Echo lets the wave delay the entire enemy group.'],
    chainSpark: ['frostLance', 'A Frost Echo lets each bolt delay the enemy it hits.'],
    fireLark: ['tailwind', 'A Wind Echo lets the spell apply Burn twice.'],
  },
  drawLink(g, kind, id) {
    const link = this.links[id];
    if (!link || !Levels.knows(kind, link[0])) return;
    const x = LevelShow.swap ? 18 : 308, y = LevelShow.swap ? 279 : 272;
    r2Panel(g, x, y, 262, 44, { lean: 6 });
    uiText('TRY WITH   ' + MOVES[link[0]].name.toUpperCase(), x + 14, y + 12, { color: HOT[1], track: 1 });
    uiWrapLines(link[1], 234).forEach((line, i) => uiText(line, x + 14, y + 25 + 10 * i, { color: CREAM }));
  },
  begin(kind, id) {
    const m = MOVES[id], F = makeFight({
      heroes: [{ kind, x: 218, y: FIGHT_Y }], enemies: [{ kind: 'golem', x: 442, y: FIGHT_Y }]
    }, { seed: 73, windows: Settings.windows });
    const actor = F.turn = F.units[0], foe = F.units[1];
    if (m.string) foe.marks = 3;
    fightStart(F, actor, id, m.ally ? actor : foe);
    const a = F.act;
    const last = a.blows[a.blows.length - 1].L;
    const full = { ...a, done: true, bi: a.blows.length, lastL: last };
    const art = ART[artOf(kind)], track = actionKeys(full);
    const presses = fightPresses(a);
    this.clip = { id, a, art, presses, keys: art.keysOf ? art.keysOf(full, track) : track, last, st: {}, tick: -1 };
  },
  cue(a) {
    const m = a.move;
    if (a.pc || a.str) return 'Enter the keys in order';
    if (m.song) return keyWords('Listen, then repeat with Space');
    if (m.kind === 'hold') return keyWords('Hold Space, release at the notch');
    if (m.sweep) return 'Press ' + shownKey('Q') + ' at each crossing';
    if (m.keyed) return 'Follow the displayed keys';
    if (m.kind === 'cast') return fightPresses(a).map(b => shownKey(b.input.toUpperCase())).join('   ');
    return keyWords('Press Space on impact');
  },
  draw(g, E, age) {
    const id = E.learned[LevelShow.skillI];
    if (!this.clip || this.clip.id !== id) this.begin(E.kind, id);
    const c = this.clip, { a, art, last } = c, m = a.move;
    const duration = last + (m.end || 0.6) + 0.55, t = uiMotion() ? Math.max(0, age - 0.28) % duration : last;
    const tick = Math.floor(t * 30);
    if (tick !== c.tick) {
      c.tick = tick;
      const p = c.pose = { ...poseAt(c.keys, art.poses, art.rest, tick / 30) };
      art.draw(p, c.st, {});
    }
    r2Panel(g, 16, 82, 264, 192, { lean: 8 });
    uiText('PREVIEW', 35, 99, { color: HOT[1], track: 2 });
    uiText(m.ally ? 'SUPPORT' : m.all ? 'ALL ENEMIES' : m.hops || id === 'wildfire' ? 'MULTIPLE TARGETS' : 'SINGLE TARGET', 263, 99, { align: 'right', color: HY.dim });
    // an endgame move: the move itself (js/moveclips.js)
    const film = typeof MoveClips !== 'undefined' && MoveClips.draw(g, id, 24, 105, 248, 130, age - 0.12);
    if (!film) {
    g.save(); g.beginPath(); g.rect(28, 103, 240, 126); g.clip();
    const floor = 218, tx = 221, ty = 176, p = c.pose;
    const x = Math.round(82 + (p.adv || 0) * (m.ranged ? 0 : 55));
    // Bow releases precede the impact. Spell keys light up the casting hand,
    // and the spell travels during the gap before the automatic hit.
    const flight = m.kind === 'hold' ? 0.13 : 0;
    let hit = null, f = 0;
    for (const b of a.blows) {
      const dt = t - b.L - flight;
      if (!b.def.beat && dt >= 0 && dt < 0.26) { hit = b; f = 1 - dt / 0.26; }
    }
    const light = g.createRadialGradient(x, 186, 2, x, 186, 109);
    light.addColorStop(0, HOT[2]); light.addColorStop(1, '#120e16');
    g.globalAlpha *= 0.4; g.fillStyle = light; g.fillRect(28, 103, 240, 126); g.restore();
    g.save(); g.beginPath(); g.rect(28, 103, 240, 126); g.clip();
    uiBox(32, floor + 1, 230, 1, HY.faint);
    for (const r of [18, 11, 4]) {
      g.strokeStyle = f > 0.45 ? CREAM : HOT[2]; g.lineWidth = 2;
      g.beginPath(); g.arc(tx, ty, r + 5 * f, 0, TAU); g.stroke();
    }
    if (m.ally) { uiBox(tx - 9, ty - 2, 18, 4, CREAM); uiBox(tx - 2, ty - 9, 4, 18, CREAM); }
    g.save(); g.translate(x, floor - Math.round((p.jy || 0) * 1.5)); g.scale(1.65, 1.65);
    sprDraw(g, c.st, 0, 0, { flip: (p.fl || 0) > 0.5, roll: (p.roll || 0) * D2R }); g.restore();
    if (m.kind === 'cast' || m.kind === 'hold' || m.song) {
      for (const b of a.blows) {
        if (b.def.beat) continue;
        const span = flight || 0.3, u = (t - b.L - flight) / span + 1;
        if (u < 0 || u > 1) continue;
        for (let i = 0; i < 7; i++) {
          const v = Math.max(0, u - i * 0.042), r = i < 2 ? 3 : 2;
          const px = lerp(x + 22, tx, v), py = lerp(floor - 46, ty, v) - (flight ? 0 : Math.sin(Math.PI * v) * 30);
          uiBox(Math.round(px) - r, Math.round(py) - r, r * 2, r * 2, i ? HOT[i < 4 ? 1 : 2] : CREAM);
        }
      }
    }
    if (typeof TechniqueFx !== 'undefined') TechniqueFx.preview(g, a, tx, ty, t - last - flight);
    if (hit) for (let i = 0; i < 10; i++) {
      const theta = i * TAU / 10 + 0.28, r = 10 + (1 - f) * 36;
      g.strokeStyle = i % 2 ? CREAM : HOT[1]; g.beginPath();
      g.moveTo(tx + Math.cos(theta) * r, ty + Math.sin(theta) * r);
      g.lineTo(tx + Math.cos(theta) * (r + f * 16), ty + Math.sin(theta) * (r + f * 16)); g.stroke();
    }
    g.restore();
    const scale = 220 / duration;
    uiBox(36, 236, 220, 2, HY.faint); uiBox(36, 236, Math.round(t * scale), 2, HOT[2]);
    const seq = a.str || a.pc;
    if (seq) uiBox(36 + Math.round(seq.t0 * scale), 234, Math.round(seq.T * scale), 6, HOT[1]);
    else for (const b of c.presses) uiBox(35 + Math.round(b.L * scale), 233, 3, 8, t >= b.L ? HOT[1] : HY.dim);
    uiBox(35 + Math.round(t * scale), 231, 2, 12, CREAM);
    }
    uiText(this.cue(a), 146, film ? 254 : 260, { align: 'center', color: CREAM });
    this.drawLink(g, E.kind, id);
    if (!LevelShow.swap) {
      const labels = m.ult ? [shownKey('E') + '   EQUIP', shownKey('SPACE') + '   KEEP CURRENT'] : [shownKey('SPACE') + '   EQUIP', 'K   DO NOT EQUIP'];
      labels.forEach((label, i) => {
        const X = 23 + i * 126;
        blade(g, X, 283, 125, 26, 6, 7, steel);
        uiText(label, X + 63, 299, { align: 'center', color: mouseIn(X, 283, 125, 26) || !i ? HOT[0] : CREAM });
      });
    }
  },
};
