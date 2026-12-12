'use strict';
// THE STORM KITE: THE GLIDE LINE (plan 30, docs/plan/30-enemy-audit.md 5.2, "Storm Kite: the glide line"). Its rule,
// its mind and the engine hooks (data and engine only: tools/check.js loads this file in Node). How it looks is
// js/foes/kite2-fx.js.
//
//  - It knows its next move a turn ahead. When that move is Wind Glide or Gale (its moves along a row), it draws the
//    path it will take as a faint line of static on the floor, through the party, from the end of its turn: a beat
//    ahead, for everyone's turns before its own.
//      Wind Glide: a line from it, through one of the party and on past them (it dives along it).
//      Gale: a line through two of them (the gusts roll along it).
//  - Whoever stands on the line when it comes is hit. Nobody else is.
//  - A swap takes the one on the line out of it: the one coming in stands beside the line, not on it. If nobody is on
//    it, the Kite flies (or blows) its line through empty air.

const KG_NEAR = 14;            // how near the line a fighter must stand to be on it (stage pixels)
const KG_ASIDE = 24;           // where the one swapped in stands: this far to the side of the line
const KG_PAST = 70;            // how far the glide line runs on past the one it goes through
const KG_ROW = ['ktGlide', 'ktGale'];

// a point's distance from the line segment P0-P1, and how far along it (0..1)
function kgDist(L, x, y) {
  const dx = L.x1 - L.x0, dy = L.y1 - L.y0, l2 = dx * dx + dy * dy || 1, k = ((x - L.x0) * dx + (y - L.y0) * dy) / l2;
  const c = clamp(k, 0, 1), px = L.x0 + dx * c, py = L.y0 + dy * c;
  return { d: Math.hypot(x - px, y - py), k };
}
const kgOnLine = (L, u) => !!L && !u.down && !u.off && kgDist(L, u.x, u.y).d < KG_NEAR;
// those on the line now
const kgOnNow = (F, L) => F.units.filter(h => h.side === 'hero' && kgOnLine(L, h));

// the line for a move: Glide from it through one of them (another of the party, more often than him: he can't be
// swapped out); Gale through two. Only a line that misses everyone else will do. Chosen with its own dice.
function kgLineFor(F, u, id) {
  const hs = F.living('hero').filter(h => !h.off);
  if (!hs.length) return null;
  const cands = [];
  if (id === 'ktGlide') {
    for (const h of hs) {
      const dx = h.x - u.x, dy = h.y - u.y, l = Math.hypot(dx, dy) || 1;
      const L = { x0: u.x - 6 * dx / l, y0: u.y - 6 * dy / l, x1: h.x + KG_PAST * dx / l, y1: h.y + KG_PAST * dy / l, px: h.x, py: h.y };
      if (kgOnNow(F, L).length === 1) cands.push({ L, w: h.kind === 'hero' && hs.length > 1 ? 1 : 2.4 });
    }
  } else {
    for (let i = 0; i < hs.length; i++) for (let j = i + 1; j < hs.length; j++) {
      const a = hs[i], b = hs[j], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
      const L = { x0: a.x - 40 * dx / l, y0: a.y - 40 * dy / l, x1: b.x + 40 * dx / l, y1: b.y + 40 * dy / l, px: a.x, py: a.y };
      if (kgOnNow(F, L).length === 2) cands.push({ L, w: a.kind === 'hero' || b.kind === 'hero' ? 1 : 1.6 });
    }
    // only one standing (or no pair lines up): through one, like the glide
    if (!cands.length) return kgLineFor(F, u, 'ktGlide');
  }
  if (!cands.length) return null;
  let r = F.rng() * cands.reduce((n, c) => n + c.w, 0);
  for (const c of cands) if ((r -= c.w) <= 0) return c.L;
  return cands[cands.length - 1].L;
}

// a line is read a beat ahead: at least one of the party has a turn before the Kite flies it
function kgWait(F, u) {
  if (!u.mem.kg) return;
  const first = Math.min(...F.living('hero').filter(h => !h.off).map(h => h.next));
  if (isFinite(first) && first < 1e8 && u.next <= first) u.next = first + 0.01;
}
const kgAi0 = KITS.kite.ai;
// its next move, chosen a turn ahead: a row move draws its line now
function kgPlan(F, u) {
  const K = KITS.kite, ai = K.ai === kgAi ? kgAi0 : K.ai, m = u.mem;
  const id = ai(F, u);
  m.kgNext = id; m.kg = null;
  if (KG_ROW.includes(id)) {
    const L = kgLineFor(F, u, id);
    if (L) { m.kg = Object.assign(L, { move: id, t: F.t, n: (m.kgN = (m.kgN || 0) + 1) }); fightEmit(F, 'kgLine', { unit: u, line: m.kg }); }
  }
}
function kgAi(F, u) {
  const m = u.mem;
  if (m.kgNext) { const id = m.kgNext; m.kgNext = null; return id; }
  return kgAi0(F, u);
}
KITS.kite.ai = kgAi;

// the glide through empty air: Wind Glide's flight with nothing in it (its blow's poses moved into its lead)
{
  const G = MOVES.ktGlide, b = G.blows[0];
  MOVES.kgGlideEmpty = { name: 'Wind Glide', who: 'kite', reach: G.reach, delay: G.delay, kgEmpty: true,
    lead: G.lead.concat(b.keys.map(k => [b.at + k[0], k[1], k[2], k[3]]), G.tail.map(k => [b.at + k[0], k[1], k[2], k[3]])),
    blows: [], tail: [], end: b.at + G.end, kgPass: b.at + 0.12 };
  const A = MOVES.ktGale;
  MOVES.kgGaleEmpty = { name: 'Gale', who: 'kite', ranged: true, delay: A.delay, kgEmpty: true,
    lead: A.lead.concat(...A.blows.map(q => q.keys.map(k => [q.at + k[0], k[1], k[2], k[3]])), A.tail.map(k => [A.blows[2].at + k[0], k[1], k[2], k[3]])),
    blows: [], tail: [], end: A.blows[2].at + A.end, kgPass: A.blows[2].at + 0.12 };
}
{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0(def, o);
    for (const u of F.units) if (u.kind === 'kite' && def.kgHp) { u.hpMax = Math.round(u.hpMax * def.kgHp); u.hp = u.hpMax; }          // (test fights: tougher, to film more of it)
    for (const u of F.units) if (u.kind === 'kite') {
      if (!def.kgFirst) { kgPlan(F, u); kgWait(F, u); continue; }
      const L = kgLineFor(F, u, def.kgFirst);
      u.mem.kgNext = def.kgFirst; u.mem.kg = L ? Object.assign(L, { move: def.kgFirst, t: 0, n: (u.mem.kgN = 1) }) : null;
    }
    for (const u of F.units) if (u.kind === 'kite') kgWait(F, u);
    return F;
  };
}
{
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    let on = null, kg = null;
    if (actor.kind === 'kite' && !F.script) {
      kg = actor.mem.kg;
      if (kg && kg.move !== moveId) { actor.mem.kg = kg = null; }          // (a learned move took its turn instead: no line)
      if (kg) {
        on = kgOnNow(F, kg);
        if (!on.length) {
          // nobody on it: it flies its line through empty air (aimed at the place it was drawn through, for the look)
          const near = F.living('hero').filter(h => !h.off).sort((p, q) => Math.hypot(p.x - kg.px, p.y - kg.py) - Math.hypot(q.x - kg.px, q.y - kg.py))[0];
          if (near) target = near;
          moveId = moveId === 'ktGlide' ? 'kgGlideEmpty' : 'kgGaleEmpty';
        } else target = on[0];
      }
    }
    if (actor.kind === 'kite') actor.mem.kgOn = on && on.length && moveId === 'ktGale' ? on : null;
    const r = fs0(F, actor, moveId, target);
    const a = F.act;
    if (a && a.actor === actor && kg) {
      a.kg = kg;
    }
    return r;
  };
}
{
  const fe0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act;
    fe0(F);
    if (!a || F.over) return;
    if (a.actor.kind === 'kite') for (const h of F.units.concat(F.bench || [])) h.kgIn = false;
    if (a.actor.kind === 'kite') { a.actor.mem.kg = null; if (!a.actor.down) { kgPlan(F, a.actor); kgWait(F, a.actor); } }
  };
}
// the swap: the one coming in stands beside the line, not on it (and the one going out leaves from their own place)
{
  const sw0 = fightSwap;
  fightSwap = function (F, out, inn) {
    if (out.kgHome) { out.x = out.kgHome.x; out.y = out.kgHome.y; }
    const lines = F.units.filter(k => k.kind === 'kite' && !k.down && k.mem.kg).map(k => k.mem.kg), onIt = lines.find(L => kgOnLine(L, out));
    const ok = sw0(F, out, inn);
    if (ok) {
      inn.kgHome = out.kgHome || null; out.kgHome = null;
      inn.kgIn = true;          // (the auto-battle won't swap them straight back out before a Kite has moved)
      if (onIt) {
        const home = { x: inn.x, y: inn.y }, dx = onIt.x1 - onIt.x0, dy = onIt.y1 - onIt.y0, l = Math.hypot(dx, dy) || 1;
        // the side away from the others
        let best = null;
        for (const s of [1, -1]) {
          const x = home.x + s * -dy / l * KG_ASIDE, y = home.y + s * dx / l * KG_ASIDE;
          const room = Math.min(...F.units.filter(q => q !== inn && !q.down).map(q => Math.hypot(q.x - x, q.y - y))) - (lines.some(M => kgDist(M, x, y).d < KG_NEAR) ? 1000 : 0);          // (and off every other line, when it can be)
          if (!best || room > best.room) best = { x, y, room };
        }
        inn.kgHome = inn.kgHome || home;
        inn.x = Math.round(best.x); inn.y = Math.round(best.y);
        fightEmit(F, 'kgAside', { unit: inn, line: onIt });
      }
    }
    return ok;
  };
}
// Gale: its gusts only at those on the line, in turn (laid in as the move starts, before anyone hears of it)
MOVES.ktGale.plan = (F, a) => {
  const on = a.actor.mem && a.actor.mem.kgOn;
  if (!on) return;
  a.actor.mem.kgOn = null;
  if (a.want && on.includes(a.want) && on[0] !== a.want) on.unshift(on.splice(on.indexOf(a.want), 1)[0]);          // (2026-12-10) the one it chose first
  a.blows.forEach((b, i) => { b.tgt = on[i % on.length]; });
  a.target = a.blows[0].tgt;
};
KITS.kite.glideLine = true;
KITS.kite.moves.push('kgGlideEmpty', 'kgGaleEmpty');
// test fights: the party of three with a bench; the Kite's first move is the glide (its line through one of them), or Gale
FIGHTS.kgLine = { name: 'The Glide Line', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }, { kind: 'mage', x: 186, y: FIGHT_Y - 30 }, { kind: 'duelist', x: 186, y: FIGHT_Y + 30 }],
  bench: [{ kind: 'archer' }, { kind: 'healer' }], enemies: [{ kind: 'kite', x: 452, y: FIGHT_Y - 4 }], kgFirst: 'ktGlide', kgHp: 4 };
FIGHTS.kgGale = Object.assign({}, FIGHTS.kgLine, { name: 'The Glide Line (Gale)', kgFirst: 'ktGale' });

// ---------------------------------------------------------------- the party's auto-battle (js/auto.js asks kgThreat)
// one of the party on its line, with a fit one on the bench: swap them out of it
function kgThreat(F, h) {
  return !h.kgIn && F.units.some(k => k.kind === 'kite' && !k.down && k.mem.kg && kgOnLine(k.mem.kg, h));
}

// ---------------------------------------------------------------- its status icons (main.js unitStatuses asks kgStatuses)
function kgStatuses(F, u, add) {
  if (u.side === 'enemy') { if (u.kind === 'kite' && !u.down && u.mem.kg) add(u.mem.kg.move === 'ktGale' ? 'galeLine' : 'glideLine'); return; }
  if (F.units.some(k => k.kind === 'kite' && !k.down && k.mem.kg && kgOnLine(k.mem.kg, u))) add('onLine');
}
if (typeof GLOSSARY !== 'undefined') {
  const es = [
    { id: 'glideLine', name: 'Glide Line', icon: 'glideLine', short: 'Its next move is Wind Glide, along the line of static on the floor. Whoever stands on it is hit.',
      full: 'A Storm Kite draws the path of its next Wind Glide on the floor, a line of static through the party. When its turn comes it flies that line and hits whoever stands on it. Swap them out: the one coming in stands beside the line.' },
    { id: 'galeLine', name: 'Gale Line', icon: 'glideLine', short: 'Its next move is Gale, along the line of static on the floor. Whoever stands on it is hit.',
      full: 'A Storm Kite draws the path of its next Gale on the floor, a line of static through two of the party. The gusts hit whoever stands on it. Swap them out: the one coming in stands beside the line.' },
    { id: 'onLine', name: 'On the Line', icon: 'onLine', short: 'You stand on a Storm Kite\'s line: its next move hits you. Swap out to dodge it.',
      full: 'This fighter stands on the line of static a Storm Kite has drawn for its next move. A swap takes them out of it: the one coming in stands beside the line.' },
  ];
  for (const e of es) { GLOSSARY.push(e); if (typeof GLOSS !== 'undefined') GLOSS[e.id] = e; }
}
function kgIcons() {
  if (typeof STATUS_ART === 'undefined' || STATUS_ART.glideLine) return;
  STATUS_ART.glideLine = { pal: { a: '#eef6ff', b: '#9ad0ff', c: '#4a86d0', d: '#1c3460' }, rows: ['......a', '....ab.', '..c.b..', '.c.b...', 'c.b....', '.b..c..', 'b......'] };
  STATUS_ART.onLine = { pal: { a: '#eef6ff', b: '#9ad0ff', c: '#4a86d0', d: '#1c3460' }, rows: ['...a...', '..aba..', '...b...', 'c.cbc.c', '...b...', '..b.b..', 'cc.c.cc'] };
}
kgIcons();
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', kgIcons);
