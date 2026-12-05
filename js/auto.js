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
function autoMoveStr(kind) {
  if (AUTO_MOVE[kind] != null) return AUTO_MOVE[kind];
  const L = (KITS[kind].moves || []).map(id => (MOVES[id].blows || []).reduce((n, b) => n + (b.str || 0) + (b.mag || 0), 0)).filter(n => n > 0);
  return (AUTO_MOVE[kind] = L.length ? L.reduce((a, b) => a + b, 0) / L.length : 2.6);
}
// A rough move of an enemy against a hero, taken in full, through the hero's defences, ward and Brace
function autoHit(F, e, h) {
  if (e.down || e.passive || fxHas(e, 'sleep') || fxHas(e, 'frozen') || fxHas(e, 'stun')) return 0;
  const d = fightDamage(e, h, { str: autoMoveStr(e.kind) }, {}, 1, F.K);
  const ward = h.ward ? h.ward.n : 0;
  return Math.max(0, d * (h.brace ? 0.5 : 1) - ward);
}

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
  const worth = t.marks ? markWorth(F, t) : 0, X = fxMul(u, t);
  for (const b of m.blows || []) {
    if (!b.str && !b.mag) continue;
    const reap = b.reap && t.marks ? 1 + b.reap * worth : 1;
    const full = fightDamage(u, t, b, m, reap * (u.bless ? BLESS_MUL : 1), F.K);
    const p = (b.str || 0) * u.st.str, q = (b.mag || 0) * u.st.mag, sh = p + q ? p / (p + q) : 0;
    phys += full * sh; mag += full * (1 - sh); n++;
    // (Coup: 4 Marks or more and the whole string is a sure crit)
    if (b.sureAt && t.marks >= b.sureAt) { const c = 1 + (50 + (u.st.cdmg || 0)) / 100; phys += full * sh * (c - 1); mag += full * (1 - sh) * (c - 1); }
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
  return { dmg: phys + mag, rend, blows: n };
}

// How much a move is worth on this target, in health points
function autoValue(F, u, id, cmd, t, ctx) {
  const m = MOVES[id], K = KITS[u.kind], cost = F.costOf(m);
  let v = 0;
  const before = autoBefore(F, u, F.delayOf(m)), heroes = F.living('hero');
  const danger = h => before.reduce((n, e) => n + autoHit(F, e, h), 0) / Math.max(1, heroes.length) * 1.4;
  // ------------------------------------------------ allies
  if (m.ally) {
    for (const b of m.blows || []) {
      const tm = (1 + CHIME_STEP * Math.max(0, u.chime - (m.resCost || 0))) * (m.cost ? F.mods.skillMul : 1);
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
      if (b.raise) for (const h of F.units) if (h.side === 'hero' && h.down) v += 900 + h.hpMax * b.raise;
      if (b.ward) {
        // a ward on each ally until her next turn: worth the blows it would soak
        const n = b.ward * u.st.mag * DMG_K * F.mods.wardMul;
        for (const h of heroes) if (!h.ward) v += Math.min(n, danger(h)) * 0.9 * (b.party || m.party ? 1 : 0);
      }
      if (b.bless) {
        // a blessing on whoever hits hardest, if they will act soon (not on herself)
        if (t === u || t.bless) v -= 50;
        else v += autoBasic(F, t, ctx.foe) * (BLESS_MUL - 1) * b.bless * 1.1;
      }
      if (b.quicken && !t.haste) v += autoBasic(F, t, ctx.foe) * 0.75;          // (Tailwind: Haste)
    }
    if (m.ward && !v) v = 0;
  } else {
    // ------------------------------------------------ enemies: every one for a move on all, else the one aimed at
    const foes = m.all ? F.living('enemy') : [t];
    for (const e of foes) {
      const { dmg, rend } = autoDamage(F, u, m, e);
      const take = Math.min(dmg, e.hp), threat = autoThreat(F, e);
      v += take * (1 + threat / 400);
      if (dmg >= e.hp) v += 120 + threat * 2.5;          // a kill: its turns are gone
      v += Math.min(rend, Math.max(0, e.hp - dmg)) * 0.7;
      // pushing a turn back is worth a share of that enemy's next blow (if it comes before ours)
      for (const b of m.blows || []) {
        const push = b.push ? b.push.clean : b.pushAll || 0;
        if (push && dmg < e.hp) v += threat * push * (before.includes(e) ? 1.2 : 0.6);
        // Sunder: the plates go for the whole party's blows to come
        if (b.sunder && e.plates > 0) v += Math.min(b.sunder, e.plates) * e.plateEach * 3 * DMG_K * (e.boss ? 2 : 1);
        if (b.inflict && !fxHas(e, b.inflict.id)) v += 80;
      }
      // Burn: the hero's chance, by his Heat and the move's weight
      if (K.burns && (m.el === 'fire' || id === kitBasic(u))) v += burnChance(u, m.blows.find(b => b.str || b.mag) || {}) * u.st.str * 0.25 * DMG_K * 2;
      if (!m.all) break;
    }
    // the last enemy falls to this: nothing after it matters, so only the cost counts
    const ends = F.living('enemy').every(e => (m.all || e === t) && autoDamage(F, u, m, e).dmg >= e.hp);
    if (ends) return 5000 - cost * 100 - (m.resCost || 0) * 50;
    // Haste for the hero himself (Quick Slash, Gale Shot)
    if ((m.blows || []).some(b => b.haste) && !u.haste) v += autoBasic(F, u, t) * 0.7;
    // Echoes: a spell whose partner Echo she holds gets its twist; any spell leaves an Echo for later
    if (m.uses && (m.uses === 'all' ? u.echoes.length >= 3 : u.echoes.includes(m.uses))) v *= 1.3;
    if (m.echo && u.echoMax && !u.echoes.includes(m.echo)) v += 30;
    // Marks (the duelist): building them is worth what a finisher will make of them; spending them early wastes them
    if (u.markMax) {
      const add = (m.blows || []).reduce((n, b) => n + (b.mark || 0), 0);
      // (a Mark is worth most on an enemy that will live long enough for a finisher, more so one already marked)
      const bas = autoBasic(F, u, t), per = t.hp > 3 * bas ? 0.55 : t.hp > 1.5 * bas ? 0.25 : 0;
      if (add && !u.bare) v += Math.min(add, u.markMax - t.marks) * bas * (per + (t.marks && per ? 0.1 : 0));
      if ((m.blows || []).some(b => b.reap || b.rend || b.expose)) {
        if (!t.marks) v -= 400;
        else if (t.marks < 3 && !u.bare && !dmgKills(F, u, m, t)) v -= 150 * (3 - t.marks);
        if ((m.blows || []).some(b => b.expose)) v += (t.st.eva || 0) >= EVA_HIGH ? 220 : markWorth(F, t) * autoBasic(F, u, t) * 0.35 - 120;
        if ((m.blows || []).some(b => b.rend) && (t.plates || t.st.plate)) v += 150;          // (bleeding goes through armour)
      }
    }
    // Steady (the archer): a full gauge makes the next clean shot a sure crit; spend it on a big shot
    if (u.steadyMax && u.steady >= u.steadyMax) v *= 1 + (u.st.cdmg + 50) / 100 * 0.6;
    // a big move on a nearly dead enemy wastes Focus
    if (!m.all && cost && autoDamage(F, u, MOVES[kitBasic(u)], t).dmg >= t.hp) v -= cost * 60;
  }
  // Focus spent is worth something
  v -= cost * AUTO_FOCUS * autoBasic(F, u, ctx.foe);
  if (m.resCost) v -= m.resCost * 25;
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
    if (u.bare && m.markBuild) return false;
    if (cmd !== 'attack' && fxHas(u, 'silence') && fxSpell(m)) return false;
    if (m.ally ? t.side !== u.side : t.side === u.side) return false;
    const cost = F.costOf(m);
    if (cmd === 'skill' && (!K.skills.includes(id) || u.focus < cost)) return false;
    if (cmd === 'ult' && (!K.ult || u.focus < cost)) return false;
    if (m.resCost && u.chime < m.resCost) return false;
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
  if (K.ult) tryOne('ult', K.ult);
  // Brace: half damage until the next turn, when the blows before it could drop this hero
  const heroes = F.living('hero'), before = autoBefore(F, u, MOVES.brace ? F.delayOf(MOVES.brace) : 1);
  const inc = before.reduce((n, e) => n + autoHit(F, e, u), 0) / Math.max(1, heroes.length) * 1.4;
  out.push({ cmd: 'brace', v: inc >= u.hp * 0.7 ? inc * 0.6 + 60 : -1 });
  out.sort((a, b) => b.v - a.v || (a.target || 0) - (b.target || 0));
  return out;
}

// The choice to make: the worthiest that the fight accepts
function autoChoose(F) {
  for (const c of autoOptions(F)) { const o = { cmd: c.cmd, target: c.target }; if (c.move && c.cmd === 'skill') o.move = c.move; if (F.choose(o)) return c; }
  return F.choose({ cmd: 'attack', target: F.living('enemy')[0].id }) ? { cmd: 'attack' } : null;
}
