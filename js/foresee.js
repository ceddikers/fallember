'use strict';
// What a chosen move would do, told true (polish, 2026-12-23). The aim card's "clean 697-782" was the plain sum of the blows. It left out
// everything that grows a move: Marks (Coup on five of them really lands four times that), Heat, Steady, Resonance, Kindle, sure crits,
// used Echoes and Ash's extra last hit, and it counted Chain Spark's jumps to other enemies as hits on this one. This walks the move blow by
// blow, every press clean, with the same rules the engine uses (fightResolve). Lucky crits stay out: they are a surprise on top.
// Checked against real fights by tools/audit/foresee.js.

function foreseeDamage(F, me, u, m) {
  const M = modsOf(F, me), id = Object.keys(MOVES).find(k => MOVES[k] === m), kin = fightKin(me) || {}, skill = m.cost ? M.skillMul : 1;
  if (!F.living('enemy').includes(u)) return 0;
  const L = F.living('enemy'), at = Math.max(0, L.indexOf(u)), echoes = me.echoes || [], all = m.uses === 'all' ? echoes : [];
  const blows = (m.blows || []).slice();
  if (typeof HERO_FIN !== 'undefined' && HERO_FIN[id] && me.kind === 'hero') blows.push(Object.assign({ input: 'auto' }, HERO_FIN[id].def));
  let heat = me.heat || 0, steady = me.steady || 0, marks = u.marks || 0, gold = u.gold || 0, sum = 0, n = 0, cutTo = null;
  const goldK = markWorth(F, { marks: 0, gold: 1 });
  // what holds for the whole move
  let whole = fightKinMul(F, me) * M.glassMul * (M.firstMul && !me.acted ? 1 + M.firstMul : 1) * (M.lowMul && me.hp < me.hpMax / 3 ? 1 + M.lowMul : 1) * (M.fuseTurn && me.turnN === M.fuseTurn ? 2 : 1)
    * (M.calmMul ? 1 + M.calmMul * Math.max(0, (me.calm || 0) - 1) : 1) * (M.lowFoeMul && u.hp < u.hpMax / 4 ? 1 + M.lowFoeMul : 1) * (M.fallMul ? 1 + M.fallMul * (F.fallen || 0) : 1)
    * (me.bless ? BLESS_MUL : 1) * (u.broken ? M.breakMult : 1) * (1 + (me.primed || 0));
  if (typeof upPredict === 'function') whole *= upPredict(F, me, u, m);
  // (some enemies take more or less, some of them only from certain moves: SFK_DMG, js/foes/flatfoot-moves.js. It's asked as if the move were on. asking: nothing has been hit yet)
  if (typeof SFK_DMG !== 'undefined' && SFK_DMG.length) { const G = Object.create(F, { act: { value: { actor: me, move: m, id, target: u, t0: F.t, done: false, asking: true } } }); for (const f of SFK_DMG) whole *= f(G, u) || 1; }
  let chill = u.chill ? u.chill.k : 0;
  for (const b of blows) {
    const auto = b.input === 'auto' || !!(m.scene || m.pair && m.pair.area);          // (a move whose keys all come first: nothing builds up while it plays)
    if (b.beat || !(b.str || b.mag)) continue;
    if (b.hop != null && L[(at + b.hop) % L.length] !== u) continue;          // (a jump to somebody else)
    let k = DMG_MULT.clean * whole * skill;
    if (me.heatMax) k *= 1 + HEAT_STEP * heat;
    if (me.steadyMax) k *= 1 + (STEADY_STEP + (M.steadyMore || 0)) * steady;
    if (auto && b.el && all.includes(b.el)) k *= 2;
    if (M.streakMul) k *= 1 + M.streakMul * Math.min(M.streakCap, (F.streak || 0) + n);
    if (F.mods.followThru && n) k *= 1 + F.mods.followThru * Math.min(n, 5);
    if (b.vent) { const B = u.fx && u.fx.burn; k *= B ? B.k || 1 : 0.35; }          // (js/plus/archer-lore2.js)
    // sure crits
    const full = me.steadyMax && steady >= me.steadyMax, sure = (M.critBroken && u.broken) || (M.openCrit && !n && !(u.opened && u.opened[me.kind])) || full || (b.sureAt && marks >= b.sureAt) || b.sureCrit;
    k *= sure ? critMul(me) : M.nonCritMul;
    if (b.reap && marks) {
      const paid = spendableMarks(m, { marks, gold });
      k *= 1 + (b.reap + (M.reapMore || 0)) * (paid.marks + paid.gold * (goldK - 1));
      marks -= paid.marks; gold -= paid.gold;
    } else if ((b.rend || b.expose) && marks) marks = gold = 0;
    let d = fightDamage(me, u, b, m, k, F.K);
    if (chill && (b.str || 0) > (b.mag || 0)) { d *= 1 + chill; chill = 0; }
    sum += d; n++;
    if (me.heatMax && !auto) heat = Math.min(me.heatMax, heat + 1);
    if (me.steadyMax && !auto) steady = sure && full ? 0 : Math.min(me.steadyMax, steady + 1);
    if (me.markMax && b.mark) marks = Math.min(me.markMax, marks + b.mark + (M.markMore || 0) + (kin.mark || 0));
  }
  return sum;
}
// the same for a heal: her Resonance after the move has taken its share
function foreseeHeal(F, me, u, m) {
  const M = modsOf(F, me), b = (m.blows || []).find(q => q.heal || q.healParty); if (!b) return 0;
  const left = (me.chime || 0) - (F.resOf ? F.resOf(m, me, u) : m.resCost || 0);
  return (b.heal || b.healParty) * me.st.mag * DMG_K * (1 + CHIME_STEP * Math.max(0, left)) * (m.cost ? M.skillMul : 1);
}
// what a move for allies says on the card, when it is no number: what it gives, in the words its status uses
function foreseeGift(m, u) {
  const L = m.blows || [], b = L[L.length - 1] || {}, W = [];
  if (L.some(q => q.quicken)) return 'Haste: 2 turns if clean';
  for (const q of L) if (q.grant) { const T = (typeof GLOSSARY !== 'undefined' && Array.isArray(GLOSSARY) && GLOSSARY.find(e => e.id === q.grant.id)) || null, n = q.grant.n || (FX[q.grant.id] || {}).n || 0; W.push((T ? T.name : q.grant.id[0].toUpperCase() + q.grant.id.slice(1)) + (n ? ': ' + n + ' turns' : '')); }
  if (W.length) return W.slice(0, 2).join(', ');
  const bl = L.find(q => q.bless), ra = L.find(q => q.raise); if (bl) return '+' + Math.round((BLESS_MUL - 1) * 100) + '% damage: ' + bl.bless + ' attacks, ' + (bl.bless + 1) + ' if clean';
  if (ra) {
    const F = App.F;
    if (modsOf(F, F.turn).upNoon) return 'Bright Noon prevents revival';
    const bench = F.comeIn && !F.swapOnly ? F.bench.filter(q => !q.amBury) : [];
    const n = F.units.concat(bench).filter(q => q.side === 'hero' && q.down).length;
    return n ? 'brings back ' + n : 'nobody has fallen';
  }
  if (L.some(q => q.veil)) return 'hidden until her next turn';
  return '';
}

Menu.predict = function (m, u) {
  if (m.pouch) return [0, 0];
  const F = App.F, me = this.hero(), sp = v => [Math.round(v * (1 - SPREAD)), Math.round(v * (1 + SPREAD))];
  if (m.ally || m.party) {
    const b = (m.blows || []).find(q => q.ward); if (b) return sp(b.ward * me.st.mag * DMG_K * (m.cost ? modsOf(F, me).skillMul : 1));
    const h = foreseeHeal(F, me, u, m), all = (m.blows || []).some(q => q.healParty) || (fightKin(me) || {}).party, need = all ? Math.max(...F.living('hero').map(q => q.hpMax - q.hp)) : u.hpMax - u.hp;
    return h ? sp(h).map(v => Math.min(v, need)) : [0, 0];
  }
  return u.side === 'enemy' ? sp(foreseeDamage(F, me, u, m)) : [0, 0];
};

// His free last hit (js/herofin.js) said on the card of every move that has one.
if (typeof HERO_FIN !== 'undefined') for (const id in HERO_FIN) { const m = MOVES[id]; if (m && m.who === 'hero' && m !== MOVES[KITS.hero.basic] && !/one more hit/.test(m.note || '')) m.note = (m.note ? m.note + ' ' : '') + 'Get every press clean for one more hit.'; }
