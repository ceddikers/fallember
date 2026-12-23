'use strict';
// HEAVE (plan 71 section 3.3, area 4 act 3's rule; 2026-12-24). Data and engine only (tools/check.js loads it in Node); drawn in js/foes/heave.js.
// Every name starts with hv.
//
// The ropes along the pier run out to something very big that pulls on them. Once a round they go tight and everything on the planks slides.
//  - The rope creaks first, always the same creak. Then, sooner or later (never the same wait twice running), the planks tilt.
//  - One press for the whole party as they tilt. Clean: everyone holds on, and it wakes them up: +1 Focus each. In time: nothing is lost.
//    Missed: the whole party slides, and everybody's next turn is pushed back HV_LOSE of a turn.
//  - An enemy a heavy hit has landed on since the last one has lost its grip (u.hvLoose). It slides too: its next turn is pushed back HV_FOE
//    and it takes a knock. So hit hard just before it comes.
//  - A kit can say hvNo (it holds on whatever happens, or it flies).
// hvNow(F): something pulls right now (the next gap between turns). On in fights with someone of the pier (HV_KINDS), or with def.heave.

const HV_KINDS = new Set(['emptyboat', 'seals', 'oilman', 'linewalker', 'ticketman', 'signalman', 'stevedore', 'swimmer', 'harbourmaster', 'giant']);
const HV_LOSE = 0.35, HV_FOE = 0.5, HV_KNOCK = 0.03, HV_HEAVY = 1.15, HV_WAITS = [0, 0.55, 0.25, 0.85, 0.4, 1.1];
Object.assign(MOVES, {
  hvHold: {
    name: 'Heave', who: 'hero', ranged: true, ally: true, noCut: true, delay: 0, self: true, heave: true,
    hint: 'The planks tilt: press as they do. One press for the whole party',
    lead: [[0.2, 'hvBrace', 0.24, 'out']],
    blows: [{ at: 1.35, input: 'act', wt: 0, beat: true, keys: [[-0.1, 'hvBrace', 0.1], [0, 'hvLow', 0.1, 'in'], [0.34, 'hvLow', 0.2], [0.6, 'hvBrace', 0.24, 'out']] }],
    tail: [[0.9, 'idle', 0.3]], end: 1.05,
  },
});
const hvOn = F => !!(F && F.hv && F.hv.on);
function hvNow(F) { if (!hvOn(F)) return false; F.hv.due = true; return true; }
const hvRound = F => Math.max(2, F.units.filter(u => !u.down && !u.passive && !u.off).length);
{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0.apply(this, arguments), on = !!def.heave || F.units.some(u => HV_KINDS.has(u.kind));
    F.hv = { on, left: 0, n: 0, due: !!def.hvFirst, wait: -1, rng: makeRng((Math.imul((F.seed || 1) + 307, 2654435761)) >>> 0) }; F.hv.left = hvRound(F); return F;
  };
  const nt0 = fightNextTurn;
  fightNextTurn = function (F) {
    const H = F.hv; if (!H || !H.on || F.over) return nt0(F);
    if (H.due && !F.script) {
      const L = F.living('hero').filter(h => !h.off && !(typeof fxHelpless === 'function' && fxHelpless(h))), u = L[0]; H.due = false; H.left = hvRound(F);
      if (u) {
        H.n++; fightStart(F, u, 'hvHold', u); const a = F.act; a.free = true; a.hasted = true; a.heave = true;
        let w; do w = Math.floor(H.rng() * HV_WAITS.length); while (w === H.wait); H.wait = w; for (const b of a.blows) { b.L += HV_WAITS[w]; } a.lastL += HV_WAITS[w];
        H.act = a; fightEmit(F, 'hvGo', { act: a, at: a.blows[0].L }); return;
      }
    }
    if (--H.left < 0) H.due = true;
    return nt0(F);
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const t = a.target, hp0 = t ? t.hp : 0, r = fr0(F, a, b); if (!hvOn(F)) return r;
    if (a.heave) {
      const g = b.grade === 'clean' ? 'clean' : b.grade === 'good' ? 'good' : 'miss', slid = [], held = F.living('hero').filter(h => !h.off);
      if (g === 'clean') for (const h of held) fightGain(h, 1);
      if (g === 'miss') for (const h of held) slid.push(fightPush(F, h, HV_LOSE));
      const loose = F.living('enemy').filter(e => e.hvLoose && !KITS[e.kind].hvNo && !e.off);
      for (const e of loose) { e.hvLoose = false; slid.push(fightPush(F, e, HV_FOE)); const n = Math.min(e.hp - 1, Math.round(e.hpMax * HV_KNOCK * (KITS[e.kind].boss ? 0.4 : 1))); if (n > 0) { e.hp -= n; } fightEmit(F, 'hvSlid', { unit: e, dmg: Math.max(0, n) }); }
      fightEmit(F, 'hvDone', { grade: g, held, loose, slid }); for (const u of F.units) { const K = KITS[u.kind]; if (!u.down && K.hvAfter) K.hvAfter(F, u, g); } return r;
    }
    if (a.actor.side === 'hero' && t && t.side === 'enemy' && !t.down && t.hp < hp0 && (b.def.wt || 0) >= HV_HEAVY && b.grade !== 'miss' && b.grade !== 'wrong' && !t.hvLoose && !KITS[t.kind].hvNo) { t.hvLoose = true; fightEmit(F, 'hvLoose', { unit: t }); }
    return r;
  };
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'hvLoose', name: 'Lost Its Grip', icon: 'hvLoose', short: 'The next heave makes it slide: its turn comes later and it takes a knock.', full: 'A heavy hit has shaken this enemy loose. When the pier heaves next it slides along the planks: its next turn is pushed back by half a turn (a quarter for a boss) and it loses 3% of its HP.' },
  { id: 'heave', name: 'Heave', icon: 'hvLoose', short: 'Once a round the pier tilts. One press for the whole party: clean gives everyone 1 Focus, a miss makes everyone\'s turn come later.', full: 'Something at the end of the pier pulls on the ropes once a round. The rope creaks, then the planks tilt: press as they do. Clean: everyone holds on and gains 1 Focus. In time: nothing is lost. Missed: the whole party slides and everyone\'s next turn is pushed back.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
{ const s0 = clbStatuses; clbStatuses = function (F, u, add) { s0(F, u, add); if (hvOn(F) && !u.down && u.hvLoose) add('hvLoose'); }; }
// to try the rule on its own: tools/film.html?fight=a4Heave
if (typeof FIGHTS !== 'undefined') FIGHTS.a4Heave = { name: 'Heave', heave: true, hvFirst: true, field: 'woundin', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'quiet', x: 452, y: FIGHT_Y }] };
