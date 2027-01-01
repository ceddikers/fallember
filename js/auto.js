'use strict';
// Auto-battle (v0.33.0). The user: "auto battle can be unlocked later on once you have the full party - develop AI for
// that too. and when new moves are made, develop it for those. have them analyze the whole situation."
//
// autoChoose(F) picks the hero's menu choice on their turn; the player still makes every press. It weighs every
// move on every target it can be used on, in health points (damage done, health saved, turns gained), from the
// whole fight as it stands:
//   - who is hurt or down, and how hard the enemies that act before this hero's next turn can hit (the forecast);
//   - each enemy's health, threat, weaknesses and resistances, Plate and shell plates, Evasion, Marks, statuses;
//   - the hero's own Focus, Heat, Echoes, Steady, Resonance, Marks and statuses (Blind, Silence, Weakened...);
//   - what each move does beyond damage: Haste, pushing a turn back, Sunder, wards, blessings, heals, raises,
//     cleansing, bleeding, Burn, Echo twists, Marks built and spent.
// Focus spent is a cost, so a costly move must earn more than the basic attack it replaces.
//
// When a new move or mechanic is added, teach it here (autoValue) in the same build and test it (memory: auto-battle-ai).
// Nothing here touches the page.

// The worth of one Focus point, as a share of this hero's basic attack on the chosen target
const AUTO_FOCUS = 0.25;

// What an enemy's moves carry on average (the STR of all their blows), read once from its kit
const AUTO_MOVE = {};
// (v0.62.0) what a move's blows add up to: a volley's (m.volley) by its rhythms' average count of shots
function autoMoveSum(m) {
  const one = b => (b.str || 0) + (b.mag || 0), B = m.blows || [];
  if (m.volley && B.length) { const n = m.volley.pats.reduce((k, p) => k + p.length, 0) / m.volley.pats.length; return one(B[0]) * (n - 1) + one(B[B.length - 1]); }
  return B.reduce((n, b) => n + one(b), 0);
}
function autoMoveStr(kind) {
  if (AUTO_MOVE[kind] != null) return AUTO_MOVE[kind];
  const L = (KITS[kind].moves || []).map(id => autoMoveSum(MOVES[id])).filter(n => n > 0);
  return (AUTO_MOVE[kind] = L.length ? L.reduce((a, b) => a + b, 0) / L.length : 2.6);
}
// A rough move of an enemy against a hero, taken in full, through the hero's defences, ward and Brace
function autoHit(F, e, h) {
  if (e.down || e.passive || fxHas(e, 'sleep') || fxHas(e, 'frozen') || fxHas(e, 'stun')) return 0;
  const blow = KITS[e.kind].vgNew && typeof vgAutoBlow === 'function' ? vgAutoBlow(F, e) : { str: autoMoveStr(e.kind) };
  const d = fightDamage(e, h, blow, {}, 1, F.K);
  const ward = h.ward ? h.ward.n : 0;
  // (plan 16, Thunder Ram) a kit with a shock blow (its Stun goes through any block short of perfect) is likelier to
  // cost a hero a turn: it counts a quarter more, so it is put down or stopped sooner
  return Math.max(0, d * (h.brace ? 0.5 : 1) * (autoShock(e.kind) ? 1.25 : 1) * autoLearnK(e, h) - ward);
}
// (plan 16, monsters learn) a monster with learned moves (u.learn, js/foes/learn-moves.js) is a little more dangerous:
// a learned move that puts to sleep or goes for the back row counts a fifth more against whoever stands at the back
// (the healer and the archer), the rest a tenth more; so the AI puts old monsters down sooner in acts 2 and 3
function autoLearnK(e, h) {
  if (!e.learn || !e.learn.length) return 1;
  const harsh = e.learn.some(id => MOVES[id] && (MOVES[id].aimBack || (MOVES[id].blows || []).some(b => b.inflict)));
  return harsh && h.kind !== 'hero' ? 1.2 : 1.1;
}
const AUTO_SHOCK = {};
const autoShock = kind => AUTO_SHOCK[kind] != null ? AUTO_SHOCK[kind]
  : (AUTO_SHOCK[kind] = (KITS[kind].moves || []).some(id => (MOVES[id].blows || []).some(b => b.shock && b.inflict)));

// The enemies' turns that come before unit u acts again, if u's move sets it back by `delay`
function autoBefore(F, u, delay) {
  const L = F.forecast(12, delay), out = [];
  for (let i = 1; i < L.length; i++) { if (L[i] === u) break; if (L[i].side === 'enemy') out.push(L[i]); }
  return out;
}

// What an enemy is worth removing: how hard it hits, per turn it would have had
function autoThreat(F, e) {
  const hs = F.living('hero');
  if (!hs.length) return 0;
  return hs.reduce((n, h) => n + autoHit(F, e, h), 0) / hs.length;
}

// Damage a move does to one target, from its blows (every press in time; crits and spread left out)
function autoDamage(F, u, m, t) {
  let phys = 0, mag = 0, n = 0, rend = 0;
  const worth = t.marks ? markWorth(F, spendableMarks(m, t)) : 0, X = fxMul(u, t);
  for (const b of m.blows || []) {
    if (!b.str && !b.mag) continue;
    const reap = b.reap && t.marks ? 1 + b.reap * worth : 1;
    const full = fightDamage(u, t, b, m, reap * (u.bless ? BLESS_MUL : 1), F.K);
    const p = (b.str || 0) * u.st.str, q = (b.mag || 0) * u.st.mag, sh = p + q ? p / (p + q) : 0;
    phys += full * sh; mag += full * (1 - sh); n++;
    // (Coup: 4 Marks or more and the whole string is a sure crit)
    // (v0.62.1: and Hawk Dive's sureCrit, on a clean shot)
    if ((b.sureAt && t.marks >= b.sureAt) || b.sureCrit) { const c = 1 + (50 + (u.st.cdmg || 0)) / 100; phys += full * sh * (c - 1); mag += full * (1 - sh) * (c - 1); }
    if (b.rend && t.marks) rend += Math.max(1, Math.round(b.rend * u.st.str * DMG_K * worth)) * (BLEED_TURNS + (t.gold || 0));
  }
  // a blind hero's physical blows land only on a clean press: count them at about half
  if (fxHas(u, 'blind')) phys *= 0.55;
  // Evasion: an evasive target can slip a press that isn't clean (the duelist's Marks wear it down)
  const eva = Math.max(0, (t.st.eva || 0) - (t.marks || 0) * EVA_PIN * (t.st.eva || 0));
  phys *= 1 - eva / 100 * 0.5;
  // a frozen target shatters on a physical blow
  if (fxHas(t, 'frozen') && phys > 0) phys *= FX.frozen.shatter || 1.5;
  void X;
  // (plan 21, Sable) a target that swallows spells takes only a share of them, and throws them back next turn (about
  // what the spell would have done, guarded like any blow): a spell at her costs more than it deals
  const sw = KITS[t.kind] && KITS[t.kind].swallow, back = sw ? mag * (1 - sw) * 0.4 : 0;
  if (sw) mag *= sw;
  return { dmg: phys + mag, rend, blows: n, back };
}

// How much a move is worth on this target, in health points
// (plan 35) What the signature boons, pair boons and relics add to a choice (their rules: engine.js SIG). Worth about what
// they do, times how likely the presses are to earn it (the fight's clean share so far).
function sigAuto(F, u, id, m, t) {
  const M = modsOf(F, u), S = F.stats, n = (S.clean || 0) + (S.good || 0) + (S.miss || 0), clean = n >= 3 ? (S.clean || 0) / n : 0.45, inTime = n >= 3 ? ((S.clean || 0) + (S.good || 0)) / n : 0.7;
  const foes = F.living('enemy'), others = t && t.side === 'enemy' ? foes.filter(o => o !== t).length : 0, L = (arr, k) => (k ? sigLv(arr, k) : 0);
  const str = k => fightDamage(u, t && t.side === 'enemy' ? t : foes[0] || u, { str: k }, null, 1, F.K), mag = k => fightDamage(u, t && t.side === 'enemy' ? t : foes[0] || u, { mag: k }, null, 1, F.K);
  if (!foes.length) return 0;
  const hurt = m.ally ? 0 : (m.blows || []).reduce((s, b) => s + (b.str || 0) + (b.mag || 0), 0), phys = (m.blows || []).some(b => (b.str || 0) > (b.mag || 0));
  let v = 0;
  if (t && t.side === 'enemy') {
    // Brittle's Chill: a physical hit on a chilled enemy deals more
    if (t.chill && phys && hurt > 0) v += str(1.6) * t.chill.k * inTime;
    if (u.kind === 'hero' && id === 'heroChain') {
      if (M.sigGround && !t.ground) v += 70 * L(SIG.ground, M.sigGround) * inTime;
      if (M.sigFlare) v += others * str(1.6) * L(SIG.flare, M.sigFlare) * clean * clean;
    }
    if ((id === 'firebreak' || id === 'splitSecond') && skillStartHeat(F, u, m) >= TWO_EMBERS) {
      // Only the Clean hits earn these. Don't count them toward a guaranteed kill.
      const low = id === 'firebreak' && emberWardTarget(F);
      for (const b of m.blows) {
        if (b.emberCut) v += clean * b.emberCut * autoDamage(F, u, m, t).dmg;
        if (b.emberWard && low) v += clean * clean * low.hpMax * b.emberWard * M.wardMul;
      }
    }
    if (u.kind === 'mage' && m.kind === 'cast' && hurt > 0) {
      if (M.sigOverflow) v += mag(hurt) * L(SIG.overflow, M.sigOverflow) * clean * 0.6;
      if (M.sigBrittle && m.el === 'frost' && !t.chill) v += 70 * L(SIG.brittle, M.sigBrittle) / 0.4;
    }
    if (u.kind === 'duelist' && M.sigEcho && id === 'duelString') v += str(1.2) * L(SIG.echo, M.sigEcho) * inTime;
    if (u.kind === 'duelist' && M.sigEncore && m.blows && m.blows.some(b => b.reap || b.rend || b.expose) && t.marks && others && t.hp < str(3)) v += 40 * t.marks;
    if (u.kind === 'archer') {
      if (M.sigFireArrow && F.heroAct && t.heroHit === F.heroAct && !m.ally) v += 60 * L(SIG.fireArrow, M.sigFireArrow) * inTime;
      if (M.sigPin && id === 'pinShot') {          // (Spreading Roots) the delay on everybody else, and the stagger bars (times 4, measured: with less she hardly ever pinned, and the party came out worse)
        const R = rootsTo(F, t), bar = o => (o.stagMax && !o.broken ? (150 + autoThreat(F, o) * 1.5) * Math.min(1, o.stagMax * L(SIG.rootStag, M.sigPin) / Math.max(1, o.stagMax - o.stag)) : 0);
        v += 4 * clean * (R.length ? R.reduce((n, o) => n + autoThreat(F, o) * pushShare(o, SIG.roots) + bar(o), 0) : bar(t));
      }
      if (M.pairHunt && t.marks > 0 && hurt > 0) v += 30;
    }
  }
  if (u.kind === 'mage' && m.kind === 'cast' && m.el === 'water') {
    if (M.sigRain) { const low = F.living('hero').reduce((a, h) => Math.max(a, h.hpMax - h.hp), 0); v += Math.min(low, F.living('hero')[0].hpMax * L(SIG.rain, M.sigRain)) * 0.8; }
    if (M.pairSteam && foes.some(o => fxHas(o, 'burn'))) v += foes.length * mag(SIG.steam);
  }
  if (u.kind === 'healer' && m.song) {
    if (M.sigRing) v += mag(L(SIG.ring, M.sigRing)) * clean;
    if (M.sigToll && ((u.songs || 0) === 2 || (L(SIG.toll, M.sigToll) && M.sigToll >= 3 && (u.songs || 0) % 3 === 2))) v += 60 * F.living('hero').length * L(SIG.toll, M.sigToll);
  }
  if (u.kind === 'healer' && M.pairLantern && m.ally && (m.blows || []).some(b => b.heal || b.healParty)) v += 25;
  return v;
}

function autoValue(F, u, id, cmd, t, ctx) {
  const m = MOVES[id], K = KITS[u.kind], cost = F.costOf(m, u);
  let v = 0;
  const before = autoBefore(F, u, F.delayOf(m, u)), heroes = F.living('hero');
  const danger = h => before.reduce((n, e) => n + autoHit(F, e, h), 0) / Math.max(1, heroes.length) * 1.4;
  // ------------------------------------------------ allies
  if (m.ally) {
    for (const b of m.blows || []) {
      const tm = (1 + CHIME_STEP * Math.max(0, u.chime - F.resOf(m, u, t))) * (m.cost ? modsOf(F, u).skillMul : 1);
      const healOne = (h, k) => {
        const miss = h.hpMax - h.hp, amt = Math.min(miss, k * u.st.mag * DMG_K * tm);
        // health matters more the closer they are to falling, and most if the next blows could drop them
        const low = 1 - h.hp / h.hpMax, risk = danger(h) >= h.hp ? 2.2 : 1;
        return amt * (0.35 + 1.3 * low) * risk;
      };
      const cleanseOne = h => {
        let n = 0;
        for (const s in h.fx) if (FX[s] && FX[s].bad) n += FX_BUSY.includes(s) ? 220 : s === 'doom' ? 400 : 90;
        if (h.bleed) n += h.bleed.dmg * h.bleed.n * 0.8;
        if (h.slow) n += 60;
        return n;
      };
      if (b.heal) { v += healOne(t, b.heal); if (b.cleanse) v += cleanseOne(t); }
      if (b.healParty) for (const h of heroes) { v += healOne(h, b.healParty); if (b.cleanse) v += cleanseOne(h); }
      if (b.raise && !modsOf(F, u).upNoon) for (const h of F.units) if (h.side === 'hero' && h.down) v += 900 + h.hpMax * b.raise;
      if (b.ward) {
        // a ward on each ally until her next turn: worth the blows it would soak
        const n = b.ward * u.st.mag * DMG_K * modsOf(F, u).wardMul;
        for (const h of heroes) if (!h.ward) v += Math.min(n, danger(h)) * 0.9 * (b.party || m.party ? 1 : 0);
      }
      if (b.bless) {
        // a blessing on whoever hits hardest, if they will act soon (not on herself)
        if (t === u || t.bless) v -= 50;
        else v += autoBasic(F, t, ctx.foe) * (BLESS_MUL - 1) * b.bless * 1.1;
      }
      if (b.quicken && !t.haste) v += autoBasic(F, t, ctx.foe) * 0.75;          // (Tailwind: Haste)
      // (v0.44.0) a status granted (Stoneskin's Protect): worth part of the blows it would soften, on whoever is in danger
      // (v0.53.0) on the whole party for a party move (Sanctuary); Regen is worth the health it would put back
      if (b.grant) for (const h of m.party ? heroes : [t]) if (!fxHas(h, b.grant.id)) v += b.grant.id === 'protect' ? danger(h) * 0.35 + (h.hp < h.hpMax * 0.5 ? 40 : 0) : b.grant.id === 'regen' ? Math.min(h.hpMax - h.hp + danger(h) * 0.5, h.hpMax * 0.2) * 0.6 : b.grant.id === 'revive' ? (h.down ? 0 : 60 + h.hpMax * 0.25 * (danger(h) >= h.hp ? 1.2 : 0.35)) : 60;
      // (v0.82.0, plan 29, Mist Veil) she slips out of the enemies' aim until her next turn, and her next shot crits: worth
      // the blows she would have taken while others stand, and a share of a crit on her next shot
      if (b.veil && !u.veiled && heroes.length > 1) v += danger(u) * 0.6 + autoBasic(F, u, ctx.foe) * 0.9 + (u.hp < u.hpMax * 0.4 ? 60 : 0);
    }
    if (m.ward && !v) v = 0;
    if (typeof upAutoAlly === 'function') v += upAutoAlly(F, u, id, m, t, h => autoBasic(F, h, ctx.foe));          // (plan 70) Wind for All, Shared Blessing, Pass It On
  } else {
    // ------------------------------------------------ enemies: every one for a move on all, else the one aimed at
    // (v0.53.0, plan 17) a move that hops from enemy to enemy (Chain Spark) splits its blows among them
    const L = F.living('enemy'), hopShare = e => {
      if (!m.hops) return 1;
      const i0 = Math.max(0, L.indexOf(t)); let cur = i0, n = 0, all = 0;
      for (const b of m.blows || []) { if (b.hop != null) cur = (i0 + b.hop) % L.length; if (b.str || b.mag) { all++; if (L[cur] === e) n++; } }
      return all ? n / all : 1;
    };
    const foes = m.all || m.hops ? L : [t];
    for (const e of foes) {
      let { dmg, rend, back } = autoDamage(F, u, m, e);
      if (back) v -= back;          // (plan 21, Sable's orbs)
      dmg *= hopShare(e);
      if (!dmg && m.hops) continue;
      // (plan 16, Frozen Bearer) an enemy that can't fall below minHp (its dark blade) takes only what is above it
      const take = Math.min(dmg, e.hp - (e.minHp || 0)), threat = autoThreat(F, e);
      v += take * (1 + threat / 400);
      if (dmg >= e.hp && !e.minHp) v += 120 + threat * 2.5;          // a kill: its turns are gone
      // (v0.57.1, plan 18, the stranger's lamps) while one of these burns, an enemy it wards takes only part of every blow:
      // damage to a lamp is worth nearly double, and putting out the last one is worth a share of everything after it
      const wd = L.find(q => { const W = KITS[q.kind].ward; return W && W.by === e.kind && (q.lampWard || 1) < 1; });
      if (wd) { v += take * 0.9; if (dmg >= e.hp && L.filter(q => q.kind === e.kind).length === 1) v += Math.min(1500, wd.hp * 0.2); }
      // (plan 16, Frozen Bearer) the hero's fire lights a dark blade once it is low enough: it can fall after that, and
      // its plates are gone. Worth far more than the damage, the more so the longer it has stood at its floor
      if (e.dark && u.kind === 'hero' && m.el === 'fire' && e.hp - take <= e.hpMax * e.dark.from) v += 500 + threat * 3 + (e.hp <= (e.minHp || 0) + 1 ? 400 : 0);
      v += Math.min(rend, Math.max(0, e.hp - dmg)) * 0.7;
      // pushing a turn back is worth a share of that enemy's next blow (if it comes before ours)
      for (const b of m.blows || []) {
        const push = b.push ? b.push.clean : b.study && modsOf(F, u).upStudy ? modsOf(F, u).upStudy : b.pushAll || 0;
        if (push && dmg < e.hp) v += threat * pushShare(e, push) * (before.includes(e) ? 1.2 : 0.6);
        if (b.sunderBuffs && dmg < e.hp) {
          for (const id of ['protect', 'shell']) if (fxHas(e, id)) v += autoBasic(F, u, e) * 0.45;
          if (e.studied && !fxHas(e, 'weak') && !fxBlocked(e, 'weak')) v += 50 + threat * 0.3;
        }
        // Sunder: the plates go for the whole party's blows to come
        if (b.sunder && e.plates > 0) v += Math.min(b.sunder, e.plates) * e.plateEach * 3 * DMG_K * (e.boss ? 2 : 1);
        // (v0.82.0, plan 29) slows: its turns come less often; ground: one out of reach is brought down for the swords
        if (b.slows && !e.slow && dmg < e.hp && !(KITS[e.kind].immune || []).includes('slow')) v += 40 + threat * 0.4 * (b.cleanOnly ? 0.7 : 1);
        if (b.ground && dmg < e.hp) v += KITS[e.kind].aloft && !(e.grounded > 0) ? 160 + threat * 0.6 : threat * pushShare(e, 0.35) * (before.includes(e) ? 1.2 : 0.6);
        // (plan 27, her steppe lore) a copper arrow: worth it while someone here has storm moves to send at it; a Snatch:
        // what it takes off them and what she gets for it
        if (b.rod && !e.rodArrow && dmg < e.hp) v += heroes.some(q => (KITS[q.kind].skills || []).some(id => MOVES[id] && MOVES[id].el === 'storm')) ? 70 + Math.min(e.hp, autoBasic(F, u, e) * 3) * (ROD_MORE + 0.2) : 10;
        if (b.nab && typeof nabFind === 'function') { const g = nabFind(e); v += !g ? 50 : g.id === 'haste' ? 90 + threat * 0.7 : g.id === 'revive' ? 260 + threat : 100 + threat * 0.3; }
        // (v0.87.4) nothing for a status it can't take (immune, or a boss's guard after a Stun or Freeze)
        const effect = blowStatus(b.inflict, e);
        if (effect && !fxHas(e, effect.id) && !fxBlocked(e, effect.id)) v += ['frozen', 'stun', 'sleep'].includes(effect.id) ? 80 + threat * 0.8
          : effect.id === 'weak' && dmg < e.hp ? 80 + threat * 0.5 : 80;          // (Weak: its next blows land softer)
        // (v0.53.0, plan 17) Lullaby: the one aimed at falls asleep on an in-time song, every enemy on an all-clean one
        if (b.lull && !fxHas(e, 'sleep') && !fxBlocked(e, 'sleep')) v += threat * 0.9 * (e === t ? 0.85 : 0.4);          // (the party's next hits wake it)
        // (v0.44.0) Study: worth it on an enemy that isn't studied, whose lore she hasn't learned, and that will live a while
        if (b.study && !e.studied && LORE[e.kind] && !(KITS.archer.lore || []).includes(LORE[e.kind].move) && !((Bank.lore || {}).archer || []).includes(LORE[e.kind].move) && e.hp > autoBasic(F, u, e) * 2) v += autoBasic(F, u, e) * 1.3 + 120 + (e.boss ? 120 : 0);
      }
      // Burn: the hero's chance, by his Heat and the move's weight
      if (K.burns && (m.el === 'fire' || id === kitBasic(u))) v += burnChance(u, m.blows.find(b => b.str || b.mag) || {}) * u.st.str * 0.25 * DMG_K * 2;
      // (v0.53.0, plan 16) a hot shell burns whoever hits it up close: a physical close attack costs some Burn
      if (KITS[e.kind].hotShell && !e.shellCool && !m.ranged && m.kind !== 'cast' && (m.blows || []).some(b => b.str) && !fxHas(u, 'burn')) v -= u.hpMax * 0.1 + 40;
      // (plan 27) a lit Ashwalker: water or frost on it puts its blade out, and its next move is spent lighting it again
      if (typeof awIsLit === 'function' && KITS[e.kind].art === 'ashwalker' && awIsLit(e) && (m.el === 'water' || m.el === 'frost' || (m.blows || []).some(b => b.el === 'water' || b.el === 'frost'))) v += 90 + threat * 0.6;
      if (typeof esAutoValue === 'function') v += esAutoValue(F, u, e, m, threat);          // (plan 27 step 2) the Ember Smith's hot iron: water or frost held for white (js/foes/smith-moves.js)
      // (plan 16, Thing on the Roof) while it hangs out of reach, only arrows (and spells) fill its break bar well;
      // a break brings it down to the floor where swords hit in full, so arrows at it are worth more than their damage
      if (KITS[e.kind].aloftStag && e.stagMax && !e.broken && fightAloft(e, {}) < 1) {
        const fill = (m.blows || []).reduce((n, b) => n + (b.arrow && b.str ? b.wt || 0 : 0), 0);
        if (fill) v += Math.min(1, fill / Math.max(1, e.stagMax - e.stag)) * (150 + threat * 1.5);
      }
      if (!m.all && !m.hops) break;
    }
    // Open the Door heals once, regardless of the number of targets struck.
    if (id === 'openTheDoor') {
      const raw = m.blows.find(b => b.healParty).healParty * u.st.mag * DMG_K * (1 + CHIME_STEP * u.chime) * modsOf(F, u).skillMul;
      for (const h of heroes) v += Math.min(h.hpMax - h.hp, raw) * (1 - h.hp / h.hpMax);
    }
    if (typeof upAutoValue === 'function') v = upAutoValue(F, u, id, m, t, v);          // (plan 70) what their upgrades add to it
    // the last enemy falls to this: nothing after it matters, so only the cost counts
    const ends = F.living('enemy').every(e => (m.all || m.hops || e === t) && !e.minHp && autoDamage(F, u, m, e).dmg * hopShare(e) >= e.hp);          // (minHp: plan 16, Frozen Bearer)
    if (ends) return 5000 - cost * 100 - F.resOf(m, u) * 50;
    // Haste for the hero himself (Quick Slash, Gale Shot)
    if ((m.blows || []).some(b => b.haste) && !u.haste) v += autoBasic(F, u, t) * 0.7;
    // Echoes: a spell whose partner Echo she holds gets its twist; any spell leaves an Echo for later
    if (m.uses && (m.uses === 'all' ? u.echoes.length >= 3 : upEchoFor(F, u, m.uses))) v *= 1.3;
    if (m.echo && u.echoMax && !u.echoes.includes(m.echo)) v += 30;
    // Marks (the duelist): building them is worth what a finisher will make of them; spending them early wastes them
    if (u.markMax) {
      const add = (m.blows || []).reduce((n, b) => n + (b.mark || 0), 0);
      // (a Mark is worth most on an enemy that will live long enough for a finisher, more so one already marked)
      const bas = autoBasic(F, u, t), per = t.hp > 3 * bas ? 0.55 : t.hp > 1.5 * bas ? 0.25 : 0;
      if (add && !upNoMarks(u, m)) v += Math.min(add, u.markMax - t.marks) * bas * (per + (t.marks && per ? 0.1 : 0));
      if ((m.blows || []).some(b => b.reap || b.rend || b.expose)) {
        if (!t.marks) v -= 400;
        else if (!u.bare && !dmgKills(F, u, m, t)) v -= 150 * Math.max(0, (m.markLimit || 3) - t.marks);
        if ((m.blows || []).some(b => b.expose)) v += (t.st.eva || 0) >= EVA_HIGH ? 220 : (Math.min(100, (u.st.crit || 0) + EXPOSE_CRIT * markWorth(F, t)) - Math.min(100, u.st.crit || 0)) / 100 * (critMul(u) - 1) * EXPOSE_N * autoBasic(F, u, t) - 20;          // (what the surer crits on his next attacks add)
        if ((m.blows || []).some(b => b.rend) && (t.plates || t.st.plate)) v += 150;          // (bleeding goes through armour)
      }
    }
    // Steady (the archer): a full gauge makes the next clean shot a sure crit; spend it on a big shot
    if (upSteadyFull(u)) v *= 1 + (u.st.cdmg + 50) / 100 * 0.6;
    // (v0.53.0, plan 17) each clean release builds Steady: a move of many arrows (Quickdraw) fills it for the next big shot
    else if (u.steadyMax) v += Math.min((m.blows || []).filter(b => b.str && !b.beat).length - 1, u.steadyMax - u.steady) / u.steadyMax * autoBasic(F, u, t) * 0.8;
    // a big move on a nearly dead enemy wastes Focus
    if (!m.all && cost && autoDamage(F, u, MOVES[kitBasic(u)], t).dmg >= t.hp) v -= cost * 60;
  }
  // (plan 16, Bell Wardens) any song of hers undoes every harm a songUndo kit (the Bell Wardens) laid on the party:
  // worth what a cleanse of those would be, on everyone at once
  if (m.song) for (const h of F.living('hero')) for (const s in h.fx) {
    const by = h.fx[s].by != null && F.units[h.fx[s].by];
    if (by && FX[s] && FX[s].bad && KITS[by.kind].songUndo) v += FX_BUSY.includes(s) ? 240 : 110;
  }
  if (typeof vgAuto === 'function') v += vgAuto(F, u, id, m, t);
  if (typeof cwAuto === 'function') v += cwAuto(F, u, id, m, t);          // (plan 54) knocking down his lit swords
  if (typeof pgAuto === 'function') v += pgAuto(F, u, id, m, t);          // (plan 38, Ash Pilgrim) clear his ash cloud; no fire on him
  if (typeof rbAuto === 'function') v += rbAuto(F, u, id, m, t);          // (plan 25, Rod Bearer) its planted rods; the white-hot rod set off
  if (typeof dcAuto === 'function') v += dcAuto(F, u, id, m, t);          // (plan 25, Storm Dancer) spells and arrows into Leaf on the Wind
  if (typeof bw2Auto === 'function') v += bw2Auto(F, u, id, m, t);          // (plan 23, Bell Wardens) hit the one in tune; leave the sheltered one
  if (typeof sg2Auto === 'function') v += sg2Auto(F, u, id, m, t);          // (plan 23, White Stag) crits, finishers and fire hold its crown back
  if (typeof fb2Auto === 'function') v += fb2Auto(F, u, id, m, t);          // (plan 22, bearer) coffins to break with spells and fire          // (plan 22, stranger) kept lanterns to break, verses to sing back
  if (typeof sb2Auto === 'function') v += sb2Auto(F, u, id, m, t);          // (plan 31, the Shell Beast) fire against a high tide; anything on its back
  if (typeof rjAuto === 'function') v += rjAuto(F, u, id, m, t);          // (plan 30) save the big hit for its back
  if (typeof swAuto === 'function') v += swAuto(F, u, id, m, t);          // (plan 30) don't hit the still Stalker up close
  if (typeof otAuto === 'function') v += otAuto(F, u, id, m, t);          // (plan 30) break the Crawler's ore tail
  if (typeof lrAuto === 'function') v += lrAuto(F, u, id, m, t);          // (plan 30) wake a sleeper before the moth's drop
  if (typeof qsAuto === 'function') v += qsAuto(F, u, id, m, t);          // (plan 30) catch the Quickscale first, with the surest hits
  if (typeof rmAuto === 'function') v += rmAuto(F, u, id, m, t);          // (plan 30) lock horns with the Thunder Ram only with a strong presser
  if (typeof amAuto === 'function') v += amAuto(F, u, id, m, t);          // (plan 25, the Ash Mother) the lit eyes, not a copy
  if (typeof apAuto === 'function') v += apAuto(F, u, id, m, t);          // (plan 25, the Ash Painter) the two he has joined
  if (typeof ceAuto === 'function') v += ceAuto(F, u, id, m, t);          // (plan 25, the Cloud Eel) stagger it while its loops are down
  if (typeof tnAuto === 'function') v += tnAuto(F, u, id, m, t);          // (plan 25, the Thunder Knight) no swords on the rod
  if (typeof lcAuto === 'function') v += lcAuto(F, u, id, m, t);          // (plan 25, the Scaled Lancer) the big hits while he is on one knee
  if (typeof shrAuto === 'function') v += shrAuto(F, u, id, m, t);          // (plan 48, the Shrouded Man) how many pieces of his sword it shuts, and who shuts the last one
  if (typeof tmAuto === 'function') v += tmAuto(F, u, id, m, t);          // (plan 25, the Brood Tamer) her first, until the chain snaps; stop her and he loses his turn
  if (typeof hoAuto === 'function') v += hoAuto(F, u, id, m, t);          // (plan 46, the Hush Owl) not the one it is watching
  if (typeof bzAuto === 'function') v += bzAuto(F, u, id, m, t);          // (plan 25) fell the Brazier Bearer before the whelps it feeds
  if (typeof ntAuto === 'function') v += ntAuto(F, u, id, m, t);          // (plan 46, the Eel-Netter) daze her while she has two of them tied
  if (typeof syAuto === 'function') v += syAuto(F, u, id, m, t);          // (plan 46, the Sawyers) the same one twice; the one with the file
  if (typeof krAuto === 'function') v += krAuto(F, u, id, m, t);          // (plan 46, the Keg Runner) fire while there's powder down, water to be rid of it, a crawler with a keg in it
  if (typeof flkAuto === 'function') v += flkAuto(F, u, id, m, t);          // (plan 46, the Swarm) many small hits on the cloud, one big one on a held shape
  if (typeof clbAuto === 'function') v += clbAuto(F, u, id, m, t);          // (plan 54) a loaded pan, lit ribs: that one first
  if (typeof dlAuto === 'function') v += dlAuto(F, u, id, m, t);          // (plan 56, the Dealer) chips to the best guarder; a big hit waits while a poor guarder would hold the pot
  if (typeof wickAuto === 'function') v += wickAuto(F, u, id, m, t);          // (plan 46, the Lamplighter) a water spell puts out a flame; good effects can wait
  if (typeof toadAuto === 'function') v += toadAuto(F, u, id, m, t);          // (plan 46, the Coal Toad) with its mouth full, one hard move chokes it; a soft one only hurries it
  if (typeof stiltAuto === 'function') v += stiltAuto(F, u, id, m, t);          // (plan 46, the Stilt Walker) spells reach up there, swords break the stilts
  if (typeof hmailAuto === 'function') v += hmailAuto(F, u, id, m, t);          // (plan 46, the Hollow Mail) its friends first; water while its smoke is out
  if (typeof strdAuto === 'function') v += strdAuto(F, u, id, m, t);          // (plan 46, the Strider) loud or quiet, and everything while it's out of breath
  if (typeof cnrAuto === 'function') v += cnrAuto(F, u, id, m, t);          // (plan 46, the Cairn) save up, and bring it down at seven
  if (typeof dmanAuto === 'function') v += dmanAuto(F, u, id, m, t);          // (plan 46, the Doorman) two cheap ones to open the door, the best one third
  if (typeof whAuto === 'function') v += whAuto(F, u, id, m, t);          // (plan 30) hit the Ember Whelp while its throat glows
  if (typeof nobAuto === 'function') v += nobAuto(F, u, id, m, t);          // (plan 51) he leaves if he gets bored: different skills, and something big to finish on
  if (typeof sigAuto === 'function') v += sigAuto(F, u, id, m, t);          // (plan 35) the signature boons, pair boons and relics
  // Focus spent is worth something
  v -= cost * AUTO_FOCUS * autoBasic(F, u, ctx.foe);
  if (m.resCost) v -= F.resOf(m, u, t) * 25;
  // an ultimate is best saved for a target worth it: a boss, a full-health strong enemy, or a party in trouble
  if (m.ult && !m.ally && !m.all && t.hp < autoBasic(F, u, t) * 2) v -= 300;
  return v;
}

// (true if the basic attack alone would finish this target)
function dmgKills(F, u, m, t) { return autoDamage(F, u, m, t).dmg >= t.hp; }

// This hero's basic attack on this target (or the toughest enemy), for scale
function autoBasic(F, u, t) {
  t = t && !t.down ? t : F.living('enemy')[0];
  if (!t) return 0;
  return autoDamage(F, u, MOVES[kitBasic(u)], t).dmg;
}

// (v0.78.0) What a fighter's full ultimate gauge is worth here: its ultimate's damage (on every enemy it reaches), or,
// for one that helps the party, two basic attacks. 0 without gauges (the test pages).
function autoUltWorth(F, q, foe) {
  const m = F.odOn && q && MOVES[KITS[q.kind].ult];
  if (!m || !foe) return 0;
  if (m.ally) return 2 * autoBasic(F, q, foe);
  return (m.all ? F.living('enemy') : [foe]).reduce((n, e) => n + Math.min(e.hp, autoDamage(F, q, m, e).dmg), 0);
}

// Every choice the hero could make now, with its worth; the best first
function autoOptions(F) {
  const u = F.turn, K = KITS[u.kind], foes = F.living('enemy'), out = [];
  if (!u || u.side !== 'hero' || !foes.length) return out;
  // the enemy that matters most: the one about to act and hitting hardest, else the weakest
  const foe = foes.slice().sort((a, b) => autoThreat(F, b) / Math.max(1, b.hp) - autoThreat(F, a) / Math.max(1, a.hp) || a.id - b.id)[0];
  const ctx = { foe };
  const ok = (cmd, id, t) => {
    const m = MOVES[id];
    if (!m || t.down) return false;
    if (upNoMarks(u, m)) return false;
    if ((cmd === 'skill' || cmd === 'lore') && typeof cqLocked === 'function' && cqLocked(u, id)) return false;          // (plan 45, the Collector has taken it)
    if (cmd !== 'attack' && fxHas(u, 'silence') && fxSpell(m)) return false;
    if (cmd !== 'attack' && fxHas(u, 'smother') && m.el === 'fire') return false;          // (plan 18, stranger)
    if (m.ally ? t.side !== u.side : t.side === u.side) return false;
    const cost = F.costOf(m, u);
    if (cmd === 'skill' && (!K.skills.includes(id) || u.focus < cost)) return false;
    if (cmd === 'lore' && (!(K.lore || []).includes(id) || u.focus < cost)) return false;
    if (cmd === 'ult' && (!K.ult || !fightUltReady(F, u))) return false;          // (v0.62.0) its own gauge
    if (m.resCost && u.chime < F.resOf(m, u, t)) return false;
    return true;
  };
  const tryOne = (cmd, id) => {
    const m = MOVES[id];
    if (!m) return;
    const targets = m.ally ? (m.party ? [u] : F.living('hero')) : (m.all ? [foe] : foes);
    for (const t of targets) if (ok(cmd, id, t)) out.push({ cmd, move: id, target: t.id, v: autoValue(F, u, id, cmd, t, ctx) });
  };
  tryOne('attack', kitBasic(u));
  for (const id of K.skills || []) tryOne('skill', id);
  for (const id of K.lore || []) tryOne('lore', id);          // (v0.44.0) the archer's lore
  if (K.ult) tryOne('ult', K.ult);
  // Brace: half damage until the next turn, when the blows before it could drop this hero
  const heroes = F.living('hero'), before = autoBefore(F, u, MOVES.brace ? F.delayOf(MOVES.brace, u) : 1);
  const inc = before.reduce((n, e) => n + autoHit(F, e, u), 0) / Math.max(1, heroes.length) * 1.4;
  out.push({ cmd: 'brace', v: Math.max(inc >= u.hp * 0.7 ? inc * 0.6 + 60 : -1, typeof dlBraceV === 'function' ? dlBraceV(F, u) : -1) });          // (plan 56: folding out of the Dealer's pot)
  // (v0.48.0) the pouch. (plan 106) It fills up again every fight, so nothing is saved: Rising Ash on the fallen, a Potion weighed as any other heal, Clearwater on one
  // carrying bad statuses, a Focus Draught only when this one has none
  const P = typeof fightPouch === 'function' ? fightPouch(F) : null;
  if (P) for (const id of POUCH_ORDER) if (P[id] > 0) for (const t of F.units) {
    if (t.side !== 'hero' || !pouchFits(id, t)) continue;
    const I = POUCH[id], bad = Object.keys(t.fx || {}).filter(k => FX[k] && FX[k].bad).length + (t.slow ? 1 : 0);
    const low = 1 - t.hp / t.hpMax, v = I.raise ? Math.max(260, autoBasic(F, u, foe) * 1.5) : I.heal ? (low > 0.35 ? Math.min(t.hpMax - t.hp, Math.ceil(t.hpMax * I.heal)) * (0.35 + 1.3 * low) * (before.reduce((n, e) => n + autoHit(F, e, t), 0) / Math.max(1, heroes.length) * 1.4 >= t.hp ? 2.2 : 1) : -1) : I.focus ? (t === u && u.focus === 0 ? 50 : -1) : I.unburn ? (t === u ? F.living('hero').reduce((n, h) => n + (h.fx && h.fx.burn ? h.fx.burn.dmg * Math.min(2, h.fx.burn.n) * 0.8 : 0) + (h.place ? 60 : 0), -60) : -1) : I.unstatic ? (t.static >= 2 ? 75 * t.static : -1) : bad ? 70 * bad + (typeof lrAutoItem === 'function' ? lrAutoItem(F, t, id) : 0) : -1;          // (plan 30) Clearwater on a sleeper before the moth's drop
    if (v > 0) out.push({ cmd: 'item', item: id, target: t.id, v });
  }
  // (v0.77.0, plan 27) a pair move: saved for an elite, a boss, or a field with enough health left to use it all; it
  // costs the partner's turn too, so it must beat
  // that (his own turn is weighed against his other choices already)
  if (typeof pairMovesOf === 'function' && typeof pairOk === 'function' && typeof pairPartner === 'function') for (const id of pairMovesOf(u.kind)) {
    const m = MOVES[id], p = m && pairOk(F, u, m) ? pairPartner(F, u, m) : null; if (!p) continue;
    // (v0.78.0) blow by blow, each on the stats of the one who lands it (the whole move on his stats came out ~40% low)
    const got = new Map();
    for (const b of m.blows || []) { const mm = Object.assign({}, m, { blows: [b], el: b.el || m.el }), by = b.partner ? p : u;
      for (const e of (b.all || m.all ? foes : [foe])) got.set(e, (got.get(e) || 0) + autoDamage(F, by, mm, e).dmg); }
    let est = 0; for (const [e, n] of got) est += Math.min(e.hp, n);
    const heal = (m.blows || []).some(b => b.healParty) ? F.living('hero').reduce((n, h) => n + Math.min(h.hpMax - h.hp, h.hpMax * 0.25), 0) : 0;
    const big = typeof App !== 'undefined' && (App.runKind === 'boss' || App.runKind === 'elite'), left = foes.reduce((n, e) => n + e.hp, 0);
    // (v0.78.0) it spends both full ultimate gauges: worth his ultimate's place in his choices, plus what it deals
    // beyond both ultimates and the partner's turn
    const ultV = (out.find(o => o.cmd === 'ult') || { v: 0 }).v;
    const v = big || left > est * 0.8 ? ultV + est + heal - autoBasic(F, p, foe) * 1.2 - autoUltWorth(F, p, foe) - autoUltWorth(F, u, foe) : -1;
    if (v > 0) out.push({ cmd: 'skill', move: id, target: foe.id, v });
  }
  // (plan 106) damage grows far faster over the road than HP does, so what only an item can do is weighed against this turn's best
  // attack: a fallen ally back on their feet, and a Potion for one the next blows would drop. Not when the fight is nearly won.
  // (200 boss fights at 45%: 165 won, 137 without this)
  if (P) {
    const A = Math.max(1, ...out.filter(o => o.cmd === 'attack').map(o => o.v)), left = foes.reduce((n, e) => n + e.hp, 0), up = F.living('hero').length, soon = autoBefore(F, u, F.delayOf(MOVES[kitBasic(u)], u));
    for (const o of out) if (o.cmd === 'item') {
      const I = POUCH[o.item], t = F.units.find(q => q.id === o.target);
      if (I.raise && left > A * 3) o.v = Math.max(o.v, A * 1.3);
      if (I.heal && t.hp < t.hpMax * 0.4 && left > A * 2 && soon.reduce((n, e) => n + autoHit(F, e, t), 0) / Math.max(1, up) * 1.4 >= t.hp) o.v = Math.max(o.v, A * 1.2);
    }
  }
  out.sort((a, b) => b.v - a.v || (a.target || 0) - (b.target || 0));
  return out;
}
// (v0.77.0, plan 27) The swap: one on the stage (never him) burning at full Burn, or nearly down, goes to the bench
// for whoever there is fittest. The one whose turn it is hands it to the newcomer; the others cost nothing.
function autoSwap(F) {
  if (typeof fightSwap !== 'function' || !(F.bench || []).length) return false;
  // A dark lantern leaves a slot that even a raise cannot refill. Keep a
  // live lantern's owner in place so a rescue still returns them to the field.
  const lost = F.units.find(h => h.side === 'hero' && h.kind !== 'hero' && h.down && h.vgLost && !h.off);
  const fit = F.bench.filter(b => !b.down && !b.off && b.hp > (lost ? 0 : b.hpMax * 0.6)).sort((a, b) => b.hp / b.hpMax - a.hp / a.hpMax);
  if (!fit.length) return false;
  if (lost) return F.swap(lost, fit[0]);
  const burnt = h => (h.fx && h.fx.burn && h.fx.burn.k >= (FX.burn.cap || 3)) || (h.static || 0) >= STATIC_MAX || (h.place && h.place.n >= 2);          // (plan 27 step 9: a burning place, stamped out)          // (plan 27 step 6: full Static too)
  const worst = F.living('hero').filter(h => h.kind !== 'hero' && !h.off && (burnt(h) || h.hp < h.hpMax * 0.22 || (typeof tkThreat === 'function' && tkThreat(F, h)) || (typeof kgThreat === 'function' && kgThreat(F, h)) || (typeof cqThreat === 'function' && cqThreat(F, h)))).sort((a, b) => a.hp / a.hpMax - b.hp / b.hpMax)[0];          // (plan 30: a Tusker about to rampage at them)
  return worst ? F.swap(worst, fit[0]) : false;
}

// The choice to make: the worthiest that the fight accepts
function autoChoose(F) {
  const u = F.turn;
  if (autoSwap(F) && F.turn !== u) return { cmd: 'swap' };          // the one whose turn it was went to the bench
  for (const c of autoOptions(F)) { const o = { cmd: c.cmd, target: c.target }; if (c.move && (c.cmd === 'skill' || c.cmd === 'lore' || c.cmd === 'sister')) o.move = c.move; if (c.item) o.item = c.item; if (F.choose(o)) return c; }
  return F.choose({ cmd: 'attack', target: F.living('enemy')[0].id }) ? { cmd: 'attack' } : null;
}

// (plan 25 section 3.1, the rival's duel 2) He remembers the hero's most-used skill and parries it, in time or not, the
// first three times: the AI leaves it alone until he has parried it three times. (His ember's turns are in the forecast,
// so its threat is counted like his; his calls are never read: only what he does.)
if (!autoValue.rv2) {
  const av0 = autoValue;
  autoValue = function (F, u, id, cmd, t, ctx) {
    const v = av0(F, u, id, cmd, t, ctx), R = t && t.kind === 'rival' && t.mem && t.mem.rv2;
    return R && u.kind === 'hero' && id === R.rem && R.remN < 3 && !t.broken ? v - 1e5 : v;
  };
  autoValue.rv2 = true;
}

// (plan 54, the rival's duel 3) His trap: a cut whose first press isn't clean is caught. Quick Slash has the fewest presses
// to lose; a spell doesn't set it off. One Cut is left to the presses.
if (!autoValue.rv3) {
  const av3 = autoValue;
  autoValue = function (F, u, id, cmd, t, ctx) {
    const v = av3(F, u, id, cmd, t, ctx), R = t && t.kind === 'rival' && t.mem && t.mem.rv3;
    if (!R || !R.trap || !t.stance || t.broken || v <= 0) return v;
    const m = MOVES[id]; return id === 'quickSlash' ? v * 2.5 : m && !m.ally && (m.blows || []).some(b => b.str) ? v * 0.45 : v;
  };
  autoValue.rv3 = autoValue.rv2 = true;
}

// (plan 27 step 8) The nest: the one the Hunter has marked goes to the bench if someone fit can take their place (her
// Reckoning then crashes into the empty spot), and every move is worth more while she lies grounded, Vulnerable or panting.
if (!autoSwap.nest) {
  const sw0 = autoSwap;
  autoSwap = function (F) {
    const N = F.nest, mk = N && N.stage === 2 && N.marked;
    if (mk && !mk.down && mk.kind !== 'hero' && F.units.includes(mk) && !mk.off && typeof fightSwap === 'function') {
      const fit = (F.bench || []).filter(b => !b.down && b.hp > b.hpMax * 0.5).sort((a, b) => b.hp / b.hpMax - a.hp / a.hpMax);
      if (fit.length) return F.swap(mk, fit[0]);
    }
    return sw0(F);
  };
  autoSwap.nest = true;
}
if (!autoValue.nest) {
  const av1 = autoValue;
  autoValue = function (F, u, id, cmd, t, ctx) {
    const v = av1(F, u, id, cmd, t, ctx), N = F.nest;
    if (!N || !t || t !== N.u || v <= 0) return v;
    // (plan 39) and while she pants after a big move (hits then do 30% more): the moment to spend Focus on her
    return (t.nsDown || (t.fx && t.fx.vuln)) ? v * 1.3 : t.nsOpen ? v * 1.25 : v;
  };
  autoValue.nest = true;
}

// (plan 25 3.3) The Black Sun. Lying there he is not dead, and whoever hits him is bitten for it: nobody does, the turn goes on
// the party instead. His heart open, frost and water do half as much again; on the ground in his second stage he is in reach.
if (!autoValue.blk) {
  const av2 = autoValue;
  autoValue = function (F, u, id, cmd, t, ctx) {
    const v = av2(F, u, id, cmd, t, ctx); if (!t || t.kind !== 'blackSun' || !t.mem) return v;
    if (t.mem.dead && !t.mem.answer) return v - 1e5;
    if (v <= 0) return v;
    const m = MOVES[id], el = m && (m.el || (m.blows || []).map(b => b.el).find(Boolean));
    return t.mem.open && (el === 'frost' || el === 'water') ? v * 1.4 : t.mem.st === 2 && (t.grounded > 0 || t.broken) ? v * 1.2 : v;
  };
  autoValue.blk = true;
}

// (plan 44) WET INK, the Ink Master's rule. With her block out, her next turn is the Seal: what it does to a hero is what
// their own strokes do, so healing, wards and Brace go to whoever carries the most. A water spell of the mage's is worth the
// strokes it would wash off (red ones don't wash): most with the block out, and then it costs her the turn as well.
if (!autoValue.ink) {
  const inkBlow = () => MOVES.ikSign && MOVES.ikSign.blows[0], hit0 = autoHit, av2 = autoValue;
  const boom = (F, e, h) => h.ink.reduce((n, s) => n + fightDamage(e, h, inkBlow(), MOVES.ikSign, inkTimes(s), F.K), 0);
  autoHit = function (F, e, h) { return e && h && h.ink && KITS[e.kind].ink && e.stance === 'ikSealUp' && !e.broken && inkBlow() ? Math.max(0, boom(F, e, h) * (h.brace ? 0.5 : 1) - (h.ward ? h.ward.n : 0)) : hit0(F, e, h); };
  autoValue = function (F, u, id, cmd, t, ctx) {
    const v = av2(F, u, id, cmd, t, ctx), m = MOVES[id], e = m && u.kind === 'mage' ? F.units.find(q => q.side === 'enemy' && !q.down && !q.broken && KITS[q.kind].ink) : null;
    if (!e || !inkBlow() || !(m.el === 'water' || (m.blows || []).some(b => b.el === 'water'))) return v;
    let n = 0, k = 0;
    for (const [L, w] of [[F.living('hero'), 0.55], [F.bench || [], INK_BENCH]]) for (const h of L) if (!h.down) for (const s of h.ink) if (!s.red) { n++; k += w * fightDamage(e, h, inkBlow(), MOVES.ikSign, 1, F.K); }
    if (n && e.mem && !e.mem.scrolled && e.stance !== 'ikSealUp' && e.hp < e.hpMax * 0.62) k *= 2;          // (at half health the Long Scroll ends in a stamp, with no turn to clean up in between)
    if (n && e.stance === 'ikSealUp' && n === inkCount(F)) k += hit0(F, e, F.living('hero')[0]) * 0.7;          // (nothing left to stamp: she loses the turn)
    return n ? Math.max(v, 0) + k * (e.stance === 'ikSealUp' ? 1.2 : n >= 3 ? 0.6 : 0.25) : v;
  };
  autoValue.ink = true;
}

// (plan 44) SIX-SHOT's cylinder. He takes 50% more while he reloads (fightDamage knows) and his stagger bar fills twice as
// fast, so an ultimate waits for it unless it would finish him. While it is open: every blow counts toward
// the health he has to lose or he starts his next turn with a free cut, and filling his bar costs him half the rounds.
const AUTO_CYL = { ult: 0.2, near: 3 };          // (an ultimate waits when he has this few rounds left, and counts for this much meanwhile. Holding longer, or holding dear skills too, lost it fights)
if (!autoValue.cyl) {
  const av3 = autoValue;
  autoValue = function (F, u, id, cmd, t, ctx) {
    const v = av3(F, u, id, cmd, t, ctx), m = MOVES[id], C = t && t.side === 'enemy' && t.cyl;
    if (!C || t.broken || !m || !m.blows || v <= 0) return v;
    const dmg = m.blows.reduce((n, b) => n + (b.str || b.mag ? fightDamage(u, t, b, m, 1, F.K) : 0), 0); if (!dmg || dmg >= t.hp) return v;
    if (!C.open) return m.ult && sxLeft(C) <= AUTO_CYL.near ? v * AUTO_CYL.ult : v;
    const free = C.hurt < C.need ? autoHit(F, t, F.living('hero')[0]) * 1.6 * Math.min(1, dmg / Math.max(1, C.need - C.hurt)) : 0;
    const fill = m.blows.reduce((n, b) => n + (b.wt || 0), 0) * CYL_STAG, left = KITS[t.kind].stagger - (t.stag || 0);
    return v + free + (fill >= left ? autoHit(F, t, F.living('hero')[0]) * 3 : 0);
  };
  autoValue.cyl = true;
}

// (plan 51 section 7) THE RALLY. An ally move ends it and gives up what it has built, so nobody heals in the middle of a good one unless
// somebody could fall; the free turn after a dropped one is when to do it.
if (!autoValue.rally) {
  const av51 = autoValue;
  autoValue = function (F, u, id, cmd, t, ctx) {
    const v = av51(F, u, id, cmd, t, ctx), R = F.rally, m = MOVES[id]; if (!R || !m || !m.ally || v <= 0) return v; const low = Math.min(...F.living('hero').map(h => h.hp / h.hpMax));
    return R.calm ? v * 1.5 : R.n && low > 0.38 ? v * Math.max(0.3, 1 - 0.1 * R.n) : v;
  };
  autoValue.rally = true;
}
