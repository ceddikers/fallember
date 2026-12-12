'use strict';
// BURNING PLACES (plan 25 section 1, act 3 of area 2, "the brood"; plan 27 step 9; 2026-12-10)
// The Ember Hills' rule. The brood's fire stays where it lands:
//  - A burning place lies under one of the party (burnPlace(F, u, by)). As each of that fighter's turns starts, it
//    gives them Burn. It burns for three of their turns if left.
//  - A swap stamps it out: the one coming in lands on it and puts it out (so it's kept on the fighter standing there:
//    any swap off that spot ends it).
//  - Water puts it out: any water move of the party's puts out every burning place on the stage.
//  - They go for the brightest: a brood monster's single blows always go at a Kindled fighter if there is one.
// Data and engine only down to the view part (tools/check.js loads this in Node).

const PLACE_TURNS = 3;                          // how many of its fighter's turns a place burns
const BROOD = ['whelp', 'drake', 'brazier', 'blackSun'];          // the brood: the act's monsters and those who feed them

// a burning place under one of the party (a fighter already on one: it burns three turns again)
function burnPlace(F, u, by) {
  if (!u || u.down || u.side !== 'hero') return;
  const first = !F.placeSeen;
  u.place = { n: PLACE_TURNS, by: by ? by.id : null };
  F.placeSeen = true;
  fightEmit(F, 'place', { unit: u, on: true, first });
}
function placeOut(F, u, how) {
  if (!u || !u.place) return;
  u.place = null;
  fightEmit(F, 'place', { unit: u, out: how });
}

(function () {
  // as the fighter's turn starts there: Burn (before the statuses tick, so it burns this turn)
  const turnStart = fxTurnStart;
  fxTurnStart = function (F, u) {
    if (u.place && u.side === 'hero' && !u.down) {
      fightAfflict(F, u, 'burn', { by: F.units[u.place.by] });
      fightEmit(F, 'place', { unit: u, flare: true });
      if (--u.place.n <= 0) placeOut(F, u, 'burnt');
    }
    return turnStart(F, u);
  };
  // a blow with place: true leaves one under the one it struck (on the floor: a block doesn't stop it, a dodge does)
  const resolve = fightResolve;
  fightResolve = function (F, a, b) {
    const r = resolve(F, a, b);
    if (b && b.def && b.def.place && a.actor.side === 'enemy' && !a.actor.down) { const u = b.tgt || a.target; if (u && !u.down && !(b.key === 'dodge' && (b.grade === 'clean' || b.grade === 'good'))) burnPlace(F, u, a.actor); }
    return r;
  };
  // a swap stamps it out
  const swap = fightSwap;
  fightSwap = function (F, out, inn) {
    const had = out && out.place;
    const ok = swap(F, out, inn);
    if (ok && had) { out.place = null; fightEmit(F, 'place', { unit: inn, out: 'stamp' }); }
    return ok;
  };
  // water puts out every one (as the party's water move ends)
  const endAction = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act, m = a && a.move;
    if (a && a.actor.side === 'hero' && m && (m.el === 'water' || (m.blows || []).some(b => b.el === 'water')))
      for (const h of F.units.concat(F.bench || [])) if (h.place) placeOut(F, h, 'water');
    return endAction(F);
  };
  // they go for the brightest: a brood monster's blow at one of the party goes at the Kindled one
  const start = fightStart;
  fightStart = function (F, actor, moveId, target) {
    const m = MOVES[moveId];
    if (actor && actor.side === 'enemy' && BROOD.includes(actor.kind) && m && !m.all && !m.ally && target && target.side === 'hero' && !target.kindled) {
      const lit = F.living('hero').filter(h => h.kindled && !h.off);
      if (lit.length) target = lit.reduce((b, h) => (h.kindled > b.kindled ? h : b));
    }
    return start(F, actor, moveId, target);
  };
  // its icon on the fighter (main.js unitStatuses asks rbStatuses)
  if (typeof rbStatuses === 'function') {
    const st = rbStatuses;
    rbStatuses = function (F, u, add) { st(F, u, add); if (u.place && !u.down) add('burningPlace'); };
  }
})();

function bpPx(q, x, y, c, a = 1) { if (a <= 0) return; q.globalAlpha = Math.min(1, a); q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); q.globalAlpha = 1; }
// ---------------------------------------------------------------- the view: the fire on the floor under them
if (typeof document !== 'undefined') {
  const PL = {
    // a place lit (t0), flaring as a turn starts there (flare), going out (outT, how)
    on(V, e) {
      const v = V.of(e.unit); if (!v) return;
      const t = V.T != null ? V.T : performance.now() / 1000;
      if (e.on) {
        v.pl0 = e.t != null ? e.t : t; v.plOut = null;
        Sfx.play('flCatch');
      }
      if (e.flare) { v.plFlare = e.t; Sfx.play('flCatch'); }
      if (e.out) { v.plOut = e.t; v.plHow = e.out; Sfx.play(e.out === 'water' ? 'sbHiss' : 'whoosh'); }
    },
    // the scorched ground and its embers (floor layer)
    floor(V, q, t) {
      for (const v of V.vis) {
        if (!v || v.u.side !== 'hero') continue;
        const u = v.u, lit = u.place && !u.down, fade = v.plOut != null ? 1 - clamp((t - v.plOut) / 1.2, 0, 1) : lit ? 1 : 0;
        if (fade <= 0) continue;
        const g0 = v.pl0 != null ? v.pl0 : t - 1, k = smooth(clamp((t - g0) / 0.35, 0, 1)), half = 20 * k;
        for (let i = 0; i < 60; i++) {
          const a = i / 60 * TAU, r = half + 2 + hash2(i, u.id, 18) * 3, x = v.x + Math.cos(a) * r, y = v.y + 1 + Math.sin(a) * r * 0.22;
          if (hash2(i, u.id, 19) < 0.8) bpPx(q, x, y, i % 3 ? '#3a0c08' : '#6a1a0c', fade);
        }
        for (let i = 0; i < 40; i++) {
          const x = v.x + (hash2(i, 1, u.id + 60) - 0.5) * 2 * half, y = v.y + (hash2(i, 2, u.id + 60) - 0.5) * 7;
          const hot = lit ? (Math.floor(t * 7 + i) % 5 ? '#e0481c' : '#ffd070') : '#5a1806';
          bpPx(q, x, y, hot, 0.9 * fade);
        }
      }
    },
    // the flames round their feet: one body of fire (skBlaze), low, leaping as a turn starts there; going out as
    // steam (water) or a burst of sparks under the boots (a swap)
    fx(V, q, t) {
      for (const v of V.vis) {
        if (!v || v.u.side !== 'hero' || !v.p) continue;
        const u = v.u;
        if (u.place && !u.down) {
          const g0 = v.pl0 != null ? v.pl0 : t - 1, k = smooth(clamp((t - g0) / 0.35, 0, 1)), up = v.plFlare != null ? Math.max(0, 1 - (t - v.plFlare) / 0.7) : 0;
          if (k > 0) {
            const n = u.place.n, half = 18 * k, W = Math.round(half * 2 + 16), H = 44 + Math.round(up * 30), x0 = Math.round(v.x - W / 2), y0 = Math.round(v.y - H + 3);
            skBlaze(q, x0, y0, W, H, (x, y) => {
              // the heat is fed only along the floor, an ellipse round their feet; the flames rise off it on their own
              const r = Math.hypot((x - v.x) / half, (y - v.y) / 3); if (r >= 1) return 0;
              return (0.8 + 0.08 * n + up * 0.5) * (1 - r * 0.5) * (0.6 + 0.4 * hash2(x >> 2, Math.floor(t * 5), 13));
            }, { t, len: 18 + 6 * n + up * 20, seed: u.id * 7 + 3 });
          }
          // sparks going up off it
          // (v0.89.1, plan 43, sheet C13) embers: streaks that cool as they climb and end as a flake of ash
          for (let i = 0; i < 5; i++) {
            const ph = (t * 0.8 + hash2(i, u.id, 21)) % 1, x = v.x + (hash2(i, u.id, 22) - 0.5) * 30 + Math.sin(t * 3 + i) * 2, y = v.y - 6 - ph * 40;
            if (typeof faEmber !== 'function') bpPx(q, x, y, ph < 0.5 ? '#ffd070' : '#b83208', 1 - ph);
            else if (ph < 0.78) faEmber(q, x, y, Math.cos(t * 3 + i) * 6, -32, 1 - ph, ph < 0.08 ? ph / 0.08 : 1);
            else faFlake(q, x, y, t, i + u.id * 5, false, FA_ASH.warm, (1 - ph) / 0.22);
          }
        }
        if (v.plOut != null && t - v.plOut < 1.2) {
          const s = t - v.plOut;
          if (v.plHow === 'water') {
            // steam: soft white puffs rising and spreading
            for (let i = 0; i < 26; i++) { const ph = clamp(s / 1.2 + hash2(i, 1, u.id) * 0.2, 0, 1), x = v.x + (hash2(i, 2, u.id) - 0.5) * (30 + ph * 26), y = v.y - 2 - ph * (30 + hash2(i, 3, u.id) * 20); bpPx(q, x, y, i % 3 ? '#e8eef4' : '#b8c4d0', (1 - ph) * 0.7); }
          } else if (v.plHow === 'stamp') {
            // stamped out: sparks thrown flat out from under the boots, then nothing
            for (let i = 0; i < 24; i++) { const a = (hash2(i, 4, u.id) - 0.5) * 0.7 + (i % 2 ? 0 : Math.PI), sp = 40 + hash2(i, 5, u.id) * 50, x = v.x + Math.cos(a) * sp * s, y = v.y - 1 - Math.abs(Math.sin(a)) * sp * s * 0.4 + 30 * s * s; if (s < 0.6) bpPx(q, x, y, s < 0.2 ? '#ffd070' : '#e0481c', 1 - s / 0.6); }
          }
        }
      }
    },
  };
  const on = View.on, drawFx = View.drawFx, floor = View.drawAimFloor;
  View.on = function (e) { if (e.type === 'place') { try { PL.on(this, e); } catch (err) { console.error(err); } return; } return on.call(this, e); };
  View.drawFx = function (q, t) { const r = drawFx.call(this, q, t); try { PL.fx(this, q, t); } catch (err) { console.error(err); } return r; };
  View.drawAimFloor = function (q, t) { try { PL.floor(this, q, t); } catch (err) { console.error(err); } return floor.call(this, q, t); };
}

// ---------------------------------------------------------------- its icon, glossary line and lesson
if (typeof GLOSSARY !== 'undefined' && typeof GLOSS !== 'undefined' && !GLOSS.burningPlace) {
  const e = { id: 'burningPlace', name: 'Burning place', icon: 'burningPlace', unit: 'turn', short: 'Gets Burn at the start of each of their turns. Swap or use water to put it out.',
    full: "The brood's fire stays on the ground where it lands. A fighter standing in it gets Burn at the start of each of their turns, for three turns. Swap someone in to stamp it out, or use any water move: that puts out every burning place." };
  const i = GLOSSARY.findIndex(q => q.id === 'burn'); if (GLOSS.burn) e.tab = GLOSS.burn.tab;
  GLOSSARY.splice(i < 0 ? GLOSSARY.length : i + 1, 0, e); GLOSS[e.id] = e;
}
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => { if (typeof STATUS_ART !== 'undefined') STATUS_ART.burningPlace = { pal: { a: '#fff4cc', b: '#ffc050', c: '#e0481c', d: '#6a3a2a' }, rows: ['.a...a.', '.ba.ab.', 'abbabba', 'bcbbbcb', 'ccbcbcc', 'ddddddd', 'd.d.d.d'] }; });

// the lessons: the healer at the first burning place; the mage when the brood first turn on a Kindled fighter
if (typeof COACH !== 'undefined') {
  COACH.burningPlace = { who: 'healer', face: 'worried', title: 'BURNING PLACE', pages: [
    'The ground is on fire there. Swap someone in to stamp it out, or use water.',
    'Leave it, and it burns them at the start of every turn.',
  ] };
  COACH.brightest = { who: 'mage', face: 'worried', title: 'THE BRIGHTEST', pages: [
    'They all turned to look at you. Brood monsters go for whoever is Kindled.',
  ] };
  if (typeof COACH_SHOWN !== 'undefined') COACH_SHOWN.add('burningPlace');
}
if (typeof Coach !== 'undefined') {
  const upd = Coach.update;
  Coach.update = function (F) {
    const r = upd.call(this, F);
    if (this.on || !F || F.over || App.auto || !App.runKind || App.runKind === 'lesson' || F.phase !== 'menu' || Menu.mode !== 'main' || !F.turn || F.turn.side !== 'hero') return r;
    const has = k => F.units.concat(F.bench || []).some(q => q.kind === k);
    if (F.units.some(q => q.place && !q.down) && has('healer') && this.tryF(F, 'burningPlace')) return r;
    if (F.units.some(q => q.side === 'hero' && q.kindled && !q.down) && F.units.some(q => q.side === 'enemy' && !q.down && BROOD.includes(q.kind)) && has('mage')) this.tryF(F, 'brightest');
    return r;
  };
}
