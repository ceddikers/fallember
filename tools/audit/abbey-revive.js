// node tools/audit.js tools/audit/abbey-revive.js "" 1
// Stage a fall, then check the actual menu, item command and Abbey lantern rules.
async (S, N) => {
  if (N !== 1 || !window.__errs) throw Error('Run in one disposable audit tab');
  const check = (ok, why) => { if (!ok) throw Error(why); };
  const start = boss => {
    AU.run({ act: 3, lv: 7, party: ['mage', 'healer'] });
    const F = boss ? AU.start(ACTS[3].enc.boss[0], 'boss') : AU.start({ name: 'A Tusker', kinds: ['tusker'] }, 'fight');
    F.intro = null; F.phase = 'menu'; F.turn = F.living('hero')[0]; F.pouch = { ash: 1 };
    Menu.mode = 'target'; Menu.pick = { item: 'ash' };
    return F;
  };
  const rise = u => ({ cmd: 'item', item: 'ash', target: u.id });
  const blocked = (F, u, why) => {
    const turn = F.turn;
    check(!Menu.itemOk('ash') && !Menu.foes().includes(u), why + ' offered as a target');
    check(!F.choose(rise(u)) && F.turn === turn && F.phase === 'menu', why + ' used a turn');
    check(F.pouch.ash === 1 && !F.used?.ash, why + ' spent Rising Ash');
  };
  const F = start(true), boss = vgBoss(F), ally = F.units.find(u => u.kind === 'mage');
  fightHurt(F, ally, 50); // A single hit cannot knock out a full-health fighter.
  fightHurt(F, ally, ally.hp);
  check(ally.down && ally.vgKept != null, 'Expected a kept ally');
  blocked(F, ally, 'Kept ally');
  const lamp = F.units[ally.vgKept];
  fightHurt(F, lamp, lamp.hp);
  check(!ally.down && ally.vgKept == null && ally.hp === Math.ceil(ally.hpMax * VG_KEEP_HP), 'Lantern rescue failed');
  check(Menu.itemHelps('potion', ally) && !Menu.itemHelps('ash', ally), 'Rescued ally');
  fightHurt(F, ally, ally.hp);
  for (let i = 0; i < VG_DIM; i++) fightStrangerEnd(F, { actor: boss, move: MOVES.vgCenser });
  check(ally.down && ally.vgLost && ally.vgKept == null, 'Expected an expired lantern');
  blocked(F, ally, 'Lost ally');

  const normal = start(false), mage = normal.units.find(u => u.kind === 'mage');
  fightHurt(normal, mage, 50);
  fightHurt(normal, mage, mage.hp);
  check(Menu.itemOk('ash') && Menu.foes().length === 1 && Menu.foes()[0] === mage, 'Ordinary target missing');
  check(normal.choose(rise(mage)), 'Ordinary revival rejected');
  for (let i = 0; i < 600 && mage.down; i++) normal.step();
  check(!mage.down && mage.hp === Math.round(mage.hpMax * POUCH.ash.raise), 'Ordinary revival failed');
  check(normal.pouch.ash === 0 && normal.used.ash === 1, 'Ordinary revival cost');
  return ['Rising Ash, kept and lost allies, lantern rescue and normal revival passed'];
}
