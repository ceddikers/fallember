'use strict';
// THE QUARRY OX: HIS ROUTINE (plan 30, docs/plan/30-enemy-audit.md, "Quarry Ox (polish): the work routine"). His rule and
// the engine hooks (data only: tools/check.js loads it in Node); how it looks is js/foes/quarryox2-fx.js.
//
// He works in order. Where every other foe's moves come in a random mix, the Ox does his four in the same order every
// time: Splitter, Hammer Throw, Quarry Drive, Butt End, and round again. He's a craftsman; it's his routine. Break his
// stagger and he loses his place: when he gets up he scratches his head and looks at the maul, and he starts again from
// the top. By the second time round the player knows what comes next.
const QX_ROUTINE = ['qxSplit', 'qxSpin', 'qxDrive', 'qxButt'];
KITS.quarryox.ai = function (F, u) {
  const m = u.mem;
  m.step = m.step || 0;
  const id = QX_ROUTINE[m.step % QX_ROUTINE.length];
  m.step++; m.prev = id;
  return id;
};
{
  const fe0 = fightEmit;
  fightEmit = function (F, type, data) {
    if (type === 'recover' && data && data.unit && data.unit.kind === 'quarryox') {
      const u = data.unit; u.mem.step = 0; u.stance = 'qxScratch';          // lost his place: back to the top
      fe0(F, 'qxLost', { unit: u });
    }
    return fe0(F, type, data);
  };
}
{
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (actor.kind === 'quarryox' && actor.stance === 'qxScratch') actor.stance = null;
    return fs0(F, actor, moveId, target);
  };
}
// which move comes next, for the Archive and the status icon's hover
function qxNext(u) { return QX_ROUTINE[(u.mem.step || 0) % QX_ROUTINE.length]; }
FIGHTS.qxLost = Object.assign({}, FIGHTS.quarryox || { name: 'Quarry Ox', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'quarryox', x: 452, y: FIGHT_Y }] }, { qxLost: true });
{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0(def, o);
    if (def.qxLost) for (const u of F.units) if (u.kind === 'quarryox') u.stance = 'qxScratch';
    return F;
  };
}
