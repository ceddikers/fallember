'use strict';
// Generate a single isolated action for the pose track and cue timings. Never
// step the encounter or send its events to the live battle.
const SkillPreview = {
  // Short enough for the portrait panel. Show the reason to try the move there,
  // leaving the exact conditions and numbers to the unlock and equipped cards.
  tips: {
    firebreak: 'Spend Heat to shield a hurt ally as you attack.',
    kilnfall: 'Rain stone on a group. Fire Echo adds Burn.',
    halfMeasure: 'Spend two Marks and keep the rest.',
    sunderShot: 'Strip Protect and Shell with a clean release.',
    vespers: 'Shield the party against spells.',
    cinderWheel: 'Sweep the group twice and recover quickly.',
    heartfire: 'Trade a longer wait for one massive thrust.',
    searBrand: 'Weaken a dangerous enemy before it acts.',
    blazingRush: 'Finish cleanly to start a Burn.',
    phoenixSpiral: 'Land six hits and delay one enemy.',
    sunbreaker: 'Trade a longer wait for a heavy group hit.',
    backdraft: 'Time the second strike to Stun.',
    wildfire: 'Focus on one foe and spread Burn to the rest.',
    furnace: 'An ultimate that Burns the entire group.',
    hearthguard: 'Protect the party from physical attacks.',
    stoneWard: 'Shield the party until Sophie acts again.',
    tailwind: 'Give an ally Haste to move them up the line.',
    stormLattice: 'Spend 4 Focus on a single lightning strike.',
    hailbloom: 'Freeze a group with clean keys.',
    riptide: 'Push one enemy back in the turn order.',
    chainSpark: 'Bounce four hits between remaining foes.',
    fireLark: 'Set a foe on fire with a two-hit spell.',
    rend: 'Spend Marks on a bleed that lasts for turns.',
    expose: 'Stop dodges and set up critical hits.',
    feint: 'Wait out the fake to delay a foe and add Marks.',
    estoc: 'Pierce thick Plate while building Marks.',
    waltz: 'Build Marks with six quick hits.',
    arabesque: 'Earn Haste with three clean hits.',
    fleche: 'Build up to three Marks in one thrust.',
    deathSpiral: 'Spend Marks to open a target up for the team.',
    heartseeker: 'Bypass half the Plate on a tough target.',
    arrowRain: 'Hit a flying group three times at full power.',
    piercingShot: 'Pierce a line of armored enemies for 2 Focus.',
    hawkDive: 'Guarantee a critical hit with a clean release.',
    quickdraw: 'Build Steady over five quick draws.',
    blessing: 'Strengthen an ally before a big attack.',
    benediction: 'Heal the group and clear harmful effects.',
    dazzle: 'Buy time by delaying the whole enemy group.',
    lullaby: 'Put enemies to sleep with a clean melody.',
    sanctuary: 'Protect the party and heal over time.',
    lanternComet: 'Blind one threat with clean notes.',
  },
  // Give a concrete example when the second half of a combination unlocks.
  // A recruit may already know both skills, even if one isn't equipped.
  links: {
    firebreak: ['heartfire', 'Build Heat on a Burning foe, then turn two embers into a ward.'],
    kilnfall: ['fireLark', 'Fire Lark leaves a Fire Echo. Kilnfall uses it to spread Burn.'],
    halfMeasure: ['coup', 'Keep Marks on the enemy for Coup. Half Measure spends plain Marks first.'],
    sunderShot: ['study', 'Study the target first to weaken its attacks when your shot lands clean.'],
    vespers: ['blessing', 'Bless an ally first for an extra turn of magic protection.'],
    blazingRush: ['heartfire', 'Burn the enemy, then land Heartfire cleanly for an extra ember.'],
    wildfire: ['heartfire', 'Spread Burn, then pick a target for Heartfire.'],
    estoc: ['rend', 'Spend Marks on Rend. A clean Estoc rebuilds two while the bleed lasts.'],
    heartseeker: ['study', 'Land Study cleanly first to shoot through all of its Plate.'],
    blessing: ['mendLight', 'While Blessed, an ally gets a full cleanse from a clean Mending Light.'],
    stoneWard: ['frostLance', 'A Frost Echo makes wards hit back when they break.'],
    stormLattice: ['mend', 'A Water Echo makes lightning jump to the other enemies for half damage.'],
    hailbloom: ['mend', 'With a Water Echo, good keys can freeze enemies too.'],
    riptide: ['tailwind', 'A Wind Echo lets the wave delay the entire enemy group.'],
    chainSpark: ['frostLance', 'A Frost Echo delays each enemy struck by the chain.'],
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
    uiText(this.cue(a), 146, 260, { align: 'center', color: CREAM });
    this.drawLink(g, E.kind, id);
    if (!LevelShow.swap) {
      const labels = m.ult ? [shownKey('E') + '   EQUIP', shownKey('SPACE') + '   KEEP CURRENT'] : [shownKey('SPACE') + '   EQUIP', 'K   LEAVE OUT'];
      labels.forEach((label, i) => {
        const X = 23 + i * 126;
        blade(g, X, 283, 125, 26, 6, 7, steel);
        uiText(label, X + 63, 299, { align: 'center', color: mouseIn(X, 283, 125, 26) || !i ? HOT[0] : CREAM });
      });
    }
  },
};
