'use strict';
// What a chosen move would do, told true (polish, 2026-12-23). The aim card's "clean 697-782" was the plain sum of the blows. It left out
// everything that grows a move: Marks (Coup on five of them really lands four times that), Heat, Steady, Resonance, Kindle, sure crits,
// used Echoes and Ash's extra last hit, and it counted Chain Spark's jumps to other enemies as hits on this one. This walks the move blow by
// blow, every press clean, with the same rules the engine uses (fightResolve). Lucky crits stay out: they are a surprise on top.
// Checked against real fights by tools/audit/foresee.js and tools/audit/shared-preview.js.

function foreseeDamage(F, me, u, m, aim) {          // (aim: the enemy the move is aimed at, when u is another one it hits)
  if (m === MOVES.allOfUs && typeof OFT !== 'undefined') {
    const crew = OFT.crew(F), W = OFU_LINE.filter(k => crew[k]);
    if (!crew.hero || W.length < 3) return 0;
    return Math.max(...OFT.lineups(W).map(team => foreseeBlows(F, me, u, m, crew, team, aim)));
  }
  return foreseeBlows(F, me, u, m, undefined, undefined, aim);
}
// (Full Quiver) is this the shot that hits every enemy?
const fuQuiver = (me, M, m) => !!M.quiver && me.kind === 'archer' && !m.ally && !m.all && ((me.cnt || {}).quiver || 0) + 1 >= M.quiver;
let foreseeEnd = null;          // how the last enemy asked about would stand: { marks, gold, broken } (js/followup-next.js)
function foreseeBlows(F, me, u, m, crew, team, aim = u) {
  const M = modsOf(F, me), id = Object.keys(MOVES).find(k => MOVES[k] === m), kin = fightKin(me) || {}, skill = m.cost ? M.skillMul : 1;
  if (!F.living('enemy').includes(u)) return 0;
  const L = F.living('enemy'), at = Math.max(0, L.indexOf(aim)), echoes = me.echoes || [], all = m.uses === 'all' ? echoes : [];
  // Resolve the same participants as fightStart and OFT.start. Never install a preview on MOVES.
  const partner = m.pair && typeof pairPartner === 'function' ? pairPartner(F, me, m) : null;
  const blows = (team ? team.blows : m.blows || []).slice();
  const damageMove = team ? { ...m, blows, power: OFT.power(team.who.length, L.length) } : m;
  if (typeof HERO_FIN !== 'undefined' && HERO_FIN[id] && me.kind === (HERO_FIN[id].who || 'hero')) blows.push(Object.assign({ input: 'auto' }, HERO_FIN[id].def));
  const startHeat = me.heatMax ? skillStartHeat(F, me, m) : 0;
  let heat = startHeat, steady = me.steady || 0, marks = u.marks || 0, gold = u.gold || 0, sum = 0, n = 0;
  const shared = !!(crew || m.pair), goldK = markWorth(F, { marks: 0, gold: 1 });
  let gilt = u.upGilt, damageTarget = u, sharedHits = 0;
  // what holds for the whole move
  let whole = fightKinMul(F, me) * M.glassMul * (M.firstMul && !me.acted ? 1 + M.firstMul : 1) * (M.lowMul && me.hp < me.hpMax / 3 ? 1 + M.lowMul : 1) * (M.fuseTurn && me.turnN === M.fuseTurn ? 2 : 1)
    * (M.calmMul ? 1 + M.calmMul * Math.max(0, (me.calm || 0) - 1) : 1) * (M.lowFoeMul && u.hp < u.hpMax / 4 ? 1 + M.lowFoeMul : 1) * (M.fallMul ? 1 + M.fallMul * (F.fallen || 0) : 1)
    * (me.bless ? BLESS_MUL : 1) * (u.broken ? M.breakMult : 1) * (1 + (me.primed || 0));
  if (typeof upPredict === 'function') whole *= upPredict(F, me, u, m, true);          // Apply Nothing in the Way per hit below.
  // Shared Target depends on the Marks still present after each finisher spends them.
  const markTarget = m.pair && typeof upPredict === 'function' && upParty(F, 'upShared') ? { ...u } : null;
  if (markTarget) whole /= upOn(F, me, u);
  // (some enemies take more or less, some of them only from certain moves: SFK_DMG, js/foes/flatfoot-moves.js. It's asked as if the move were on. asking: nothing has been hit yet)
  if (typeof SFK_DMG !== 'undefined' && SFK_DMG.length) { const G = Object.create(F, { act: { value: { actor: me, move: m, id, target: u, t0: F.t, done: false, asking: true } } }); for (const f of SFK_DMG) whole *= f(G, u) || 1; }
  let chill = u.chill ? u.chill.k : 0, volleySteady = 0;
  // (2026-12-29) and its Break: a long move can Break it halfway, and the rest of it hits harder
  let stag = u.stag || 0, broken = !!u.broken, weak = fxHas(u, 'vuln'), rod = false, breaker = (me.cnt || {}).breakEvery || 0;
  const quiver = aim !== u && fuQuiver(me, M, m);          // (Full Quiver: this shot hits every enemy)
  for (const b of blows) {
    const auto = b.input === 'auto' || !!(m.scene && !m.scene.film || m.pair && m.pair.area);          // (a move whose keys all come first: nothing builds up while it plays. scene.film: pressed as it goes, js/plus/ash-end-kit.js)
    if (!auto) volleySteady = 0;
    if (b.beat || !(b.str || b.mag)) continue;
    const hitIndex = shared ? sharedHits++ : n;
    const away = (b.hop != null ? L[(at + b.hop) % L.length] : aim) !== u;
    // A Kindled archer still hits the selected target on Night Hunt's jumps to other enemies.
    if (away && !((shared || aim !== u) && (b.all || quiver || kin.pierce))) continue;
    let k = DMG_MULT.clean * whole * skill;
    if (away && !b.all && !quiver) k *= kin.pierce;
    let points = 0;          // what a rule adds to the stagger bar
    if (me.heatMax) k *= 1 + HEAT_STEP * heat;
    const spendHeat = b.emberCut && heat >= TWO_EMBERS;
    if (spendHeat) k *= 1 + b.emberCut;
    if (me.steadyMax) k *= 1 + (STEADY_STEP + (M.steadyMore || 0)) * (volleySteady || steady);
    if (auto && b.el && all.includes(b.el)) k *= 2;
    // Follow Through counts every strike, while automatic shared blows don't add clean presses.
    if (M.streakMul) k *= 1 + M.streakMul * Math.min(M.streakCap, (F.streak || 0) + (shared ? 0 : n));
    if (F.mods.followThru && hitIndex) k *= 1 + F.mods.followThru * Math.min(hitIndex, 5);
    if (b.vent) { const B = u.fx && u.fx.burn; k *= B ? B.k || 1 : 0.35; }          // (js/plus/archer-lore2.js)
    // sure crits
    const full = upSteadyFull(me, steady), sure = M.upLoreCrit && upIsLore(me, m) || (M.critBroken && broken) || (M.openCrit && !n && !(u.opened && u.opened[me.kind])) || full || (b.sureAt && marks >= b.sureAt) || b.sureCrit;
    k *= sure ? critMul(me) : M.nonCritMul;
    if (b.reap && marks) {
      const paid = spendableMarks(m, { marks, gold });
      k *= 1 + (b.reap + (M.reapMore || 0)) * (shared ? markWorth(F, paid) : paid.marks + paid.gold * (goldK - 1));
      if (M.upPoints) points = u.stagMax * M.upPoints * paid.marks;          // (Weak Points)
      marks -= paid.marks; gold -= paid.gold;
    } else if ((b.rend || b.expose) && marks) marks = gold = 0;
    if (markTarget) { markTarget.marks = marks; k *= upOn(F, me, markTarget); }
    if (rod && (b.el || m.el) === 'storm') k *= 1 + ROD_MORE;
    // The leader supplies the action bonuses. STR, MAG and attacker effects belong to the striker.
    const striker = (b.partner && (crew ? crew[b.by] : partner)) || me;
    let d = fightDamage(striker, damageTarget, upThroughAll(M, me, b, steady), damageMove, k, F.K);
    if (chill && (b.str || 0) > (b.mag || 0)) { d *= 1 + chill; chill = 0; }
    if (full && M.steadyPierce) d = Math.round(d * (1 + M.steadyPierce));
    sum += d; n++;
    // (2026-12-29) what it does to them counts for the rest of the same move: Vulnerable, and Rod Arrow's rod
    if (blowStatus(b.inflict, u)?.id === 'vuln' && !weak && !fxBlocked(u, 'vuln')) { weak = true; whole *= FX.vuln.mul; }
    if (b.rod && !u.rodArrow) rod = true;
    // The shot that breaks the target still spends Steady. Open Season protects later shots.
    if (me.steadyMax) {
      if (steady >= me.steadyMax && !(M.upSeason && broken)) {
        volleySteady = steady;
        steady = steadyRetained(me, M);
      }
      else if (!auto) steady = Math.min(me.steadyMax, steady + 1);
    }
    if (M.breakEvery && ++breaker >= M.breakEvery) { breaker = 0; points += u.stagMax * 0.25; }          // (Breaker)
    if (M.upCrater && id === 'fallingStar' && b === blows[blows.length - 1]) points += u.stagMax * M.upCrater * (fightBossy(u) ? UP_BOSS : 1);          // (Crater)
    if (M.sigPin && id === 'pinShot' && b === blows[0] && aim === u && !rootsTo(F, u).length) points += u.stagMax * sigLv(SIG.rootStag, M.sigPin);          // (Spreading Roots, a lone enemy)
    if (!broken && u.stagMax && (b.wt || points)) {
      stag += (b.wt || 0) * (fightElement(u, b, m) > 1 ? 2 : 1) * M.stagMul * STAG_TAKE + points;
      if (stag >= u.stagMax) {
        broken = true; whole *= M.breakMult;
        // Later hits of a shared move ignore plate. Leave the actual enemy untouched.
        if (shared) damageTarget = { ...u, broken: true };
      }
    }
    if (me.heatMax) {
      if (!auto) heat = Math.min(me.heatMax, heat + 1);
      if (spendHeat || (b.emberWard && startHeat >= TWO_EMBERS && emberWardTarget(F))) heat -= TWO_EMBERS;
      if (b.burnEmber && u.fx?.burn) heat = Math.min(me.heatMax, heat + 2);
      if (me.upLockN > 0) heat = me.heatMax;
    }
    if (b.mark) {
      const marker = striker.markMax ? striker : me;
      if (marker.markMax) {
        const bonus = marker === me ? kin : fightKin(marker);
        marks = Math.min(marker.markMax, marks + b.mark + (M.markMore || 0) + (bonus?.mark || 0));
        if (shared && !gilt && modsOf(F, marker).upGold1) { gilt = true; gold ||= 1; }
      }
    }
  }
  foreseeEnd = { marks, gold, broken };
  return sum;
}
// Clean Tidemend heals twice. Stone Ward's second shield replaces the first.
// Mirror fightResolve's order of rounding and capping for each end of the range.
function foreseeCleanSupport(F, me, u, id, spread = 1) {
  const m = MOVES[id], M = modsOf(F, me), b = m.blows.find(q => q.heal || q.ward);
  const fin = typeof HERO_FIN !== 'undefined' && HERO_FIN[id];
  const extra = fin && fin.who === me.kind ? fin.def : null;
  const timing = DMG_MULT.clean * (me.steadyMax ? 1 + (STEADY_STEP + (M.steadyMore || 0)) * me.steady : 1)
    * (me.bless ? BLESS_MUL : 1);
  const amount = scale => Math.max(1, Math.round(scale * me.st.mag * DMG_K * timing / DMG_MULT.clean
    * (m.cost ? M.skillMul : 1) * spread * (b.ward ? M.wardMul : 1)));
  if (b.ward) return amount(extra?.ward || b.ward);
  const missing = u.hpMax - u.hp, main = Math.min(missing, amount(b.heal));
  // Moonwheat applies only to the first heal. Previewing it must leave the stacks intact.
  const bonus = F.mods.sheaf && u.sheafN ? Math.round(main * F.mods.sheaf * u.sheafN) : 0;
  return Math.min(missing, main + bonus + (extra?.healParty ? amount(extra.healParty) : 0));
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
    return n ? 'revives ' + n : 'no one to revive';
  }
  if (L.some(q => q.veil)) return 'hidden until her next turn';
  return '';
}

Menu.predict = function (m, u) {
  if (m.pouch) return [0, 0];
  const F = App.F, me = this.hero(), sp = v => [Math.round(v * (1 - SPREAD)), Math.round(v * (1 + SPREAD))];
  if (m.ally || m.party) {
    const id = m === MOVES.mend ? 'mend' : m === MOVES.stoneWard ? 'stoneWard' : m === MOVES.shellWard ? 'shellWard' : null;
    if (id) return [1 - SPREAD, 1 + SPREAD].map(s => foreseeCleanSupport(F, me, u, id, s));
    const b = (m.blows || []).find(q => q.ward); if (b) return sp(b.ward * me.st.mag * DMG_K * (m.cost ? modsOf(F, me).skillMul : 1));
    const h = foreseeHeal(F, me, u, m), all = (m.blows || []).some(q => q.healParty) || (fightKin(me) || {}).party, need = all ? Math.max(...F.living('hero').map(q => q.hpMax - q.hp)) : u.hpMax - u.hp;
    return h ? sp(h).map(v => Math.min(v, need)) : [0, 0];
  }
  return u.side === 'enemy' ? sp(foreseeDamage(F, me, u, m)) : [0, 0];
};

// His free last hit (js/herofin.js) said on the card of every move that has one.
if (typeof HERO_FIN !== 'undefined') for (const id in HERO_FIN) { const m = MOVES[id]; if (m && m.who === 'hero' && m !== MOVES[KITS.hero.basic] && !/one more hit/.test(m.note || '')) m.note = (m.note ? m.note + ' ' : '') + (id === 'everyEmber' ? 'Enter every key' : id === 'splitSecond' || m.blows && m.blows.filter(b => b.input !== 'auto').length === 1 ? 'Make the hit Clean' : 'Get every press Clean') + ' for one more hit.'; }
