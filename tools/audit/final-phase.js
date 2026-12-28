// node tools/audit.js tools/audit/final-phase.js result.json 1
// Load the real enemy scaling, party multiplier, damage floor and XP hooks in
// a disposable game. Check both sides of the oar transition at every level.
async S => {
  if (S) return [];
  const out = [];
  for (let lv = 30; lv <= 50; lv++) {
    const s = AU.run({ act: 3, area: 6, lv, party: ['mage', 'duelist', 'archer', 'healer'] });
    const enc = ACTS[s.act].enc.boss[0];
    const e = runEnemy({ kind: enc.kinds[0], x: 500, y: 200 }, enc, 'boss', s, enc.scale);
    const def = withParty({ name: enc.name, heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [e], act: 3, area: 6 },
      [{ kind: 'mage' }, { kind: 'duelist' }], [{ kind: 'archer' }, { kind: 'healer' }]);
    const F = makeFight(def, { seed: lv }), u = slzHim(F);
    if (!u || F.slzP !== 1 || u.minHp !== Math.round(u.hpMax * SLZ_FLOOR)) throw Error('Wrong opening at ' + lv);
    u.hp = u.minHp + 1;
    const ai = () => KITS[u.kind].ai(F, u);
    if (ai() === 'slzBreak' || u.mem.brk) throw Error('Early break at ' + lv);
    fightHurt(F, u, u.hpMax);
    if (u.hp !== u.minHp || ai() !== 'slzBreak' || !u.mem.brk) throw Error('Missing break at ' + lv);

    if (lv > LV_MAX) { out.push({ lv, hp: u.hpMax, floor: u.minHp }); continue; }          // (nobody earns XP above the cap)
    Bank.story.cleared6 = false;
    const pay = (props = {}, kind = 'boss') => Levels.xpOf({ units: F.units, bench: F.bench, def: { ...F.def, ...props } }, kind);
    const first = pay();
    Bank.story.cleared6 = true;
    const repeat = pay();
    // AU.run puts companions a level behind Ash. At 29 they also earn 35% catch-up.
    const companion = lv === 30 ? 6048 : 4480;
    if (first.hero !== 2240 || repeat.hero !== 4480 || repeat.archer !== first.archer * 2 ||
        repeat.archer !== companion / 2 || repeat.mage !== companion) throw Error('Wrong finale XP at ' + lv);
    for (const other of [{ act: 2 }, { arena: { i: 4 } }, { duel: true }]) {
      if (pay(other).hero !== first.hero) throw Error('Bonus outside a rematch at ' + lv);
    }
    if (pay({}, 'fight').hero !== 210) throw Error('Unexpected normal fight bonus at ' + lv);
    out.push({ lv, hp: u.hpMax, floor: u.minHp, first: first.hero, repeat: repeat.hero });
  }
  return out;
}
