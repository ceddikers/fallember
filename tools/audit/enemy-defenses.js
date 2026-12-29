// node tools/audit.js tools/audit/enemy-defenses.js report.json 1
// Check the live encounter pools, including team variants and practice fights.
async S => {
  if (S) return [];
  const checks = [], used = new Set();
  const assert = (ok, label) => { if (!ok) throw Error(label); };
  for (let act = 1; act <= 18; act++) {
    for (const stage of ['early', 'late', 'elite', 'boss']) {
      const kind = ['early', 'late'].includes(stage) ? 'fight' : stage;
      for (const enc of actPool({ act }, stage)) {
        const sc = enc.scale || (kind === 'fight' && ACTS[act].foeScale);
        for (const id of enc.kinds) {
          const kit = KITS[id], original = JSON.stringify([kit.hp, kit.stats, kit.stagger]);
          const run = road => runEnemy({ kind: id }, { ...enc }, kind, { act }, sc, road);
          const foe = run(false), tune = encounterDefense(foe, enc, kind, { act });
          const label = [act, stage, id].join('/');
          if (tune) used.add(tune);
          if (act === 1) assert(!tune, 'Opening encounter changed ' + label);
          const stats = { ...STATS0, ...kit.stats, ...foe.stats };
          const base = Math.round(kit.hp * (sc?.hp || 1));
          assert((foe.hpMax ?? kit.hp) === Math.round(base * (tune?.hp || 1)), 'HP ' + label);
          for (const key of ['def', 'res']) {
            assert(stats[key] === (kit.stats[key] || 0) + (tune?.[key] || 0), key + ' ' + label);
          }
          assert(stats.str === Math.round(kit.stats.str * (sc?.str || 1)), 'STR ' + label);
          const late = kind === 'elite' && act >= LATE_ELITE.from;
          const speed = kit.stats.spd || STATS0.spd;
          assert(stats.spd === (late ? Math.round(speed * LATE_ELITE.spd) : speed), 'Speed ' + label);
          let bar = kit.stagger || 0;
          if (late) bar = Math.round(bar * LATE_ELITE.stag);
          if (sc?.stag) bar = Math.round(bar * sc.stag);
          assert((foe.stagMax ?? kit.stagger ?? 0) === Math.round(bar * (tune?.stag || 1)), 'Break ' + label);
          assert(original === JSON.stringify([kit.hp, kit.stats, kit.stagger]), 'Changed base kit ' + label);
          assert(JSON.stringify(foe) === JSON.stringify(run(false)), 'Scaling applied twice ' + label);
          checks.push(label);
        }
      }
    }
  }
  for (const [key, group] of Object.entries(RUN_DEFENSES)) for (const [id, tune] of Object.entries(group)) {
    assert(KITS[id], 'Unknown enemy ' + id);
    if (key !== 'boss') assert(used.has(tune), 'Unused tuning ' + key + '/' + id);
  }
  const pair = actPool({ act: 11 }, 'late').find(q => q.kinds.includes('porter') && q.kinds.includes('bellboy'));
  const single = actPool({ act: 11 }, 'early').find(q => q.kinds[0] === 'bellboy');
  const normal = enc => runEnemy({ kind: 'bellboy' }, enc, 'fight', { act: 11 }, enc.scale);
  assert(normal(pair).hpMax > KITS.bellboy.hp * pair.scale.hp, 'Bell Boy group');
  assert(normal(single).hpMax === Math.round(KITS.bellboy.hp * single.scale.hp), 'Bell Boy alone');
  assert(normal({ ...pair, name: 'Test event' }).hpMax === Math.round(KITS.bellboy.hp * pair.scale.hp), 'Event override');
  return [{ checked: checks.length, applied: used.size }];
}
