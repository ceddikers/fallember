'use strict';
// A CLEAR NIGHT (plan 48, step 5; 2026-12-13): how the Shrouded Man is met on the Storm Ridge, what he gives, and the stars he
// keeps count with. He hardly speaks: one word at a time, and only if he has to. The scene and the sword that comes as they walk by:
// js/scene-clearnight.js. The place: js/fields-ridgenight.js. The rules of what he gives: js/engine.js (wish, starFall, lastPiece,
// starMend, fivePiece, pieceMul).
//
// He is only there once the dragon has been beaten, and the first time after that is certain. Three ways through it:
//   GO THROUGH HIM   the fight (js/foes/shroud*.js). A loss ends the event, not the run (RoadEv.afterLoss).
//   WALK PAST HIM    he strikes once. Blocked: a star to keep (the Road Star), or 30% health if they have one. Not: 10% off everyone.
//   TURN BACK        nothing.
// He remembers: Bank.story.nightman = { how: 'won' | 'lost' | 'held' | 'cut' | 'back', won, lost, sky: 'wl...' }. sky has a letter for
// every fight, oldest first: a star over the road for each of them (rnightWing).

// ---------------------------------------------------------------- his boons (only beating him offers them), the star
Object.assign(BOONS, {
  nmWish:  { party: true, tier: 2, set: true, own: 'THE SHROUDED MAN', name: 'Make a Wish', text: 'Once each fight, when everyone on the field is below half HP, they all heal 25% of their max HP.', mod: { wish: 0.25 } },
  nmFall:  { party: true, tier: 2, set: true, own: 'THE SHROUDED MAN', name: 'Falling Star', text: 'When you break an enemy, a star falls on it and deals heavy damage.', mod: { starFall: 3 } },
  nmLast:  { party: true, tier: 2, set: true, own: 'THE SHROUDED MAN', name: 'Last Piece', text: "A skill that uses up the last of a fighter's Focus deals 30% more damage.", mod: { lastPiece: 0.3 } },
  kRoadStar: { party: true, keep: true, set: true, tier: 2, name: 'Road Star', text: 'Anyone below half HP when a fight starts heals 15% of their max HP.', mod: { starMend: 0.15 } },
});
const NIGHT_BOONS = ['nmWish', 'nmFall', 'nmLast'];
if (typeof BOON_ICONS !== 'undefined') {
  const I = {
    // a star over three small ones
    nmWish: ['.......w.......', '.......w.......', '......wyw......', '......yyy......', '..wwyyyyyyyww..', '....yyyyyyy....', '.....yyyyy.....', '.....yygyy.....', '....yyg.gyy....', '....gg...gg....', '...............', '..r....r....r..', '.rpr..rpr..rpr.', '..r....r....r..', '...............'],
    // a star on its way down, and where it lands
    nmFall: ['r..............', '.rr............', '..prr..........', '...ppr.........', '....yppr.......', '.....yyp.w.....', '......yyww.....', '.....wwwwwww...', '.......www.....', '......ww.ww....', '......w...w....', '...............', '..s.sssssss.s..', '.SS.sSSSSSs.SS.', '...SSSS.SSSS...'],
    // pieces of a sword, one behind the other, the last one lit
    nmLast: ['...............', '...............', 'SS.dss.pww.....', 'dSS.dss.pww....', '.dSS.dss.pww...', '..dSS.dss.pww..', '...dSS.dss.pww.', '....dSS.dss.pww', '...dSS.dss.pww.', '..dSS.dss.pww..', '.dSS.dss.pww...', 'dSS.dss.pww....', 'SS.dss.pww.....', '...............', '...............'],
    // the star he dropped, lying on the road
    kRoadStar: ['...............', '.......p.......', '.......r.......', '......rwr......', '......www......', '.prrwwwwwwwrrp.', '...rwwwwwwwr...', '.....wwwww.....', '....rww.wwr....', '....rw...wr....', '...p.......p...', '.OOooOOOooOOO..', 'OOooOOOOOOooOOO', '..OOOOOOOOOOO..', '...............'],
  };
  for (const id in I) { BOON_ICONS[id] = I[id].map(r => r.padEnd(15, '.').slice(0, 15)); if (typeof boonIconCache !== 'undefined') delete boonIconCache[id]; }
}

// ---------------------------------------------------------------- the Five-Piece Sword, for the hero: what he held out to them
if (typeof NEW_WEAPONS !== 'undefined') {
  GEAR.fivePiece = NEW_WEAPONS.fivePiece = { name: 'Five-Piece Sword', slot: 'weapon', rar: 4, relic: true, own: 'THE SHROUDED MAN', stat: { str: 30, crit: 5 },
    fx: { fivePiece: 5, pieceMul: 0.12 }, text: "Each ally's turn opens 1 piece of the sword, up to 5. The next attack deals 12% more damage per open piece, then closes them all.",
    fx5: { fivePiece: 5, pieceMul: 0.18 }, text5: "Each ally's turn opens 1 piece of the sword, up to 5. The next attack deals 18% more damage per open piece, then closes them all.", embers: 200 };
  ITEMS.relic_fivePiece = { name: 'Relic: Five-Piece Sword', rar: 4, kind: 'relic', gear: 'fivePiece' };
}
// Its shape: five chevrons of dark steel nested in a line, his starlight in the gaps. They stand apart as they open.
if (typeof WEAPON_LOOKS !== 'undefined') WEAPON_LOOKS.fivePiece = { blade: { half: [[0, 0.7, 1], [0.5, 0.7, 1], [0.92, 0.6, 1], [1, 0.2, 1]], core: [0.05, 0.95] }, steel: ['#551d44', '#a43e66', '#f58aa0', '#fff3de'], guard: ['#0b0d18', '#1d2338', '#3a4464', '#8f9cc0'], grip: '#1a1620', soul: ['#551d44', '#f58aa0', '#ffd6bc'], x: ['nmFive'] };
if (typeof lookSwordX === 'function') {
  const sx = lookSwordX, ST = ['#12162a', '#2c3556', '#5a6a94', '#dce6ff'];
  lookSwordX = function (H, T, P) {
    sx(H, T, P); const X = P.lookX; if (!X || !X.includes('nmFive')) return;
    const dx = T.x - H.x, dy = T.y - H.y, L = Math.hypot(dx, dy) || 1; if (L <= 9) return;
    const ux = dx / L, uy = dy / L, at = (d, w = 0) => ({ x: H.x + ux * d - uy * w, y: H.y + uy * d + ux * w }), S = P.nmSt = P.nmSt || Looks.ramp(ST), open = nightOpen(), g0 = 1.5, len = L - g0 + open * 0.9, n = len / 5, A = [];
    for (let i = 0, o = 0; i < 5; i++) { const up = i >= 5 - open; if (up) o += 0.5; A.push({ a: g0 + i * n + o, l: n - (up ? 2 : 1.0), w: 2 - 0.16 * i, up, last: i === 4 }); }
    for (const k of A) { prPart(); prPoly([at(k.a + 0.9), at(k.a, -k.w), at(k.a + k.l - 0.4, -k.w), at(k.a + k.l + (k.last ? 2.4 : 0.9)), at(k.a + k.l - 0.4, k.w), at(k.a, k.w)], S, 0.45); prLine(at(k.a + 0.4, -k.w), at(k.a + k.l - 0.4, -k.w), S.h, true); }
    for (const k of A) { if (k.up) { prPart(); prLine(at(k.a - 1, -k.w), at(k.a - 1, k.w), PK('#f58aa0')); prLine(at(k.a - 0.2, -k.w + 0.4), at(k.a - 0.2, k.w - 0.4), PK('#fff3de')); } else { prPart(); prLine(at(k.a - 0.3, -k.w + 1), at(k.a - 0.3, k.w - 1), PK('#d8708c')); } }          // (his starlight, in the gaps)
  };
}
// how many pieces of the hero's sword stand open (0 outside a fight)
function nightOpen() { const F = typeof App !== 'undefined' && App.screen === 'fight' && App.F, u = F && F.units.find(q => q.kind === 'hero' && q.side === 'hero'); return u && u.mods && u.mods.fivePiece ? clamp((u.cnt || {}).fivePiece || 0, 0, 5) : 0; }

// ---------------------------------------------------------------- what he remembers
const nightPast = () => (typeof Bank !== 'undefined' && Bank.story && Bank.story.nightman) || null;
const cnScore = () => { const P = nightPast() || {}; return { won: P.won || 0, lost: P.lost || 0 }; };
function nightKeep(how) { const P = nightPast() || {}, w = how === 'won' ? 1 : 0, l = how === 'lost' ? 1 : 0; Bank.story.nightman = { how, won: (P.won || 0) + w, lost: (P.lost || 0) + l, sky: ((P.sky || '') + (w ? 'w' : l ? 'l' : '')).slice(-15) }; twoMark('him', how); }

// ---------------------------------------------------------------- the event
const NIGHT_CHANCE = 0.5;          // (how many runs have him once he has been met: his own dice, so the map stays as it was)
const nightFar = s => { const n = s.map && s.at && s.map.nodes[s.at]; return !!n && n.row >= 4; };          // (built for three levels over the act's usual)
function nightSpoils(s) {
  const got = { heartstone: 1 }, sword = !Run.have().fivePiece;
  if (sword) got.relic_fivePiece = 1; else got.heartstone = 2;
  s.nightSword = sword; Run.stow(got, 0); nightKeep('won');
  const R = RunUI.reward;
  if (R) {
    R.title = 'THE SHROUDED MAN DEFEATED'; R.drops = (R.drops || []).concat(itemList(got));
    const left = NIGHT_BOONS.filter(id => !Run.owns(id)); if (left.length) R.boons = left;
  }
}
const nightHim = 'THE SHROUDED MAN';
ROAD_SCENES.clearnight = () => ClearNight;
ROAD_EVENTS.nightman = {
  title: 'A CLEAR NIGHT', act: 5, acts: [5, 6], scene: 'clearnight',          // (plan 50: in the Ember Hills as well, so both of them can be met in one run)
  when: s => RE.all5(s) && !!(Bank.story && Bank.story.cleared2) && nightFar(s) && twoDice(s, 'him', !nightPast() || makeRng((s.seed * 7129 + 61) >>> 0)() < NIGHT_CHANCE),
  talk: [],
  choices: [
    { label: 'Go through him', go: 'fight',
      fight: { name: 'The Shrouded Man', kinds: ['shroud'], kind: 'elite', get field() { return Run.s && Run.s.act === 6 ? 'hillsnight' : 'ridgenight'; }, calm: true },
      won: { fx: nightSpoils,
        get after() {
          const s = Run.s, L = [];
          if (s && s.nightSword) L.push(
            { say: 'He gets up. He takes the light out of his sword, piece by piece, until there is only a little left. Then he holds it out to {hero}.' },
            { name: nightHim, text: 'Keep it.' },
            { who: 'hero', mood: 'surprised', text: "What'll you fight with?" },
            { say: "He doesn't answer. It starts to rain again, and when they've wiped their eyes there's nobody on the road." });
          else L.push(
            { say: 'He gets up, and leaves two stones on the road in front of them. They are still warm.' },
            { name: nightHim, text: 'Again.' },
            { who: 'hero', mood: 'tired', text: 'Any time.' },
            { say: "It starts to rain. There's nobody on the road." });
          L.push({ who: 'mage', mood: 'happy', friends: { hero: 'look' }, cueWord: "gold", text: "Look up there! That gold star wasn't there before." },
            { who: 'archer', mood: 'neutral', text: `${cnScore().won > 1 ? cnScore().won + ' gold ones now' : 'I saw it too'}.` });
          return L;
        },
        gain: s => (s.nightSword ? 'Five-Piece Sword  ·  +1 Heartstone' : '+2 Heartstones') + '  ·  one of his three boons' },
      lost: {
        get after() {
          nightKeep('lost'); const S = cnScore();
          return [
            { say: 'He stands over them and shuts his sword, one piece at a time. He never uses it.' },
            { name: nightHim, text: 'Another night.' },
            { who: 'healer', mood: 'hurt', text: "Stay down a minute. I've got enough bandages if we share. Who needs me first?" },
            { say: "The rain comes back. There's nobody on the road." },
            { who: 'archer', mood: 'hurt', text: S.lost > 1 ? `That's ${S.lost} red stars.` : "There's a red star now." },
            { who: 'duelist', mood: 'determined', text: "Then we'll get him a gold one. Give me a week. I know where we went wrong now." },
          ];
        }, gain: 'Nothing gained. Everyone is left badly hurt' } },
    { label: 'Walk past him', go: 'walk', after: [],
      fx: s => { const ok = !!s.nightOk; s.nightStar = ok && !Run.owns('kRoadStar'); if (!ok) RE.all(s, -0.1); else if (s.nightStar) RE.keep(s, 'kRoadStar'); else RE.all(s, 0.3); nightKeep(ok ? 'held' : 'cut'); },
      gain: s => (!s.nightOk ? 'Everyone -10% HP' : s.nightStar ? 'Keepsake: Road Star' : 'Everyone heals 30% of their max HP') },
    { label: 'Turn back', go: 'back', fx: () => nightKeep('back'), after: [], gain: 'Nothing gained, nothing lost' },
  ],
};
if (typeof DEST_EXTRA !== 'undefined') { DEST_EXTRA[5] = DEST_EXTRA[5] || []; if (!DEST_EXTRA[5].includes('shroud')) DEST_EXTRA[5].push('shroud'); }

// ---------------------------------------------------------------- what they look like in a fight
if (typeof BoonPop !== 'undefined') {
  const e0 = BoonPop.event;
  BoonPop.event = function (V, e) {
    if (e.type !== 'boonHit' || !['wish', 'starFall', 'pieces'].includes(e.kind)) return e0.call(this, V, e);
    const u = e.unit, t = e.t, d = q => Math.max(0, t + q - V.F.t), c = SigFx.body(V, u);
    if (e.kind === 'pieces') {          // the pieces of his sword snap shut, one after another, as he goes in
      for (let i = 0; i < e.n; i++) { Fx.kind('nmSnap', { u, i, n: e.n, t0: t + i * 0.035, life: 0.3 }); Sfx.play('shrClack', d(i * 0.035), { i: Math.min(4, i + 5 - e.n) }); }
      V.num(u, null, 0, e.n + (e.n === 1 ? ' PIECE' : ' PIECES'), 'word', t + 0.05);
    } else if (e.kind === 'wish') {          // a star crosses the sky over them, and what falls off it comes down on each
      { const L = V.F.living('hero'), x = L.reduce((n, h) => n + h.x, 0) / L.length, y = Math.min(...L.map(h => h.y)); Fx.kind('nmWishStar', { x, y: y - 78, t0: t, life: 1.5 }); }          // (low enough to stay in the picture, wherever the camera is) Sfx.play('shrTwinkle', d(0.05));
      for (const h of V.F.living('hero')) { Fx.kind('motes', { x: h.x, y: h.y - 4, w: 13, n: 16, tones: ['#551d44', '#a43e66', '#f58aa0', '#ffd6bc', '#fff3de'], t0: t + 0.45, life: 1 }); V.lights.push({ x: h.x, y: h.y - 30, r: 46, col: [255, 214, 188], a: 0.4, t0: t + 0.45, life: 0.8 }); }
      Sfx.play('shrDawn', d(0.4));
    } else {          // out of the top of the screen, and through it
      const L = 0.34; Fx.kind('nmDrop', { x: c.x, y: u.y, t0: t + 0.1, fly: L, life: L + 0.75 }); Sfx.play('shrComing', d(0.1));
      V.lights.push({ x: c.x, y: u.y - 20, r: 130, col: [255, 214, 188], a: 0.8, t0: t + 0.1 + L, life: 0.3 }); V.shake = { t0: t + 0.1 + L, amp: 6, dir: 1, len: 0.34 };
      SigFx.struck(V, { unit: u, dmg: e.dmg, killed: u.down }, t + 0.1 + L, e.from, 'good', 1); Sfx.play('shrPillarS', d(0.1 + L), { i: 2 });
    }
  };
  FX_KINDS.nmSnap = function (q, e, u) { const s = View.of(e.u); if (!s) return; const x = s.x + 8 + e.i * 4, y = s.y - 36 - e.i * 3, r = 7 * (1 - u); shrStar(q, x, y, r, e.t0, 1); };
  FX_KINDS.nmWishStar = function (q, e, u, dt) {
    const k = clamp(dt / 0.7, 0, 1), x = e.x + lerp(-190, 150, k), y = e.y - 34 + 34 * k * k, n = 70 * Math.sin(Math.PI * Math.min(1, k + 0.1)) * (1 - u * 0.6); for (let i = 0; i < n; i++) shrPx(q, x - i * 1.9, y - i * 0.27 * (0.4 + k), SHX[Math.min(5, 1 + Math.floor(i / 16))], 1, i < 14 ? 2 : 1);
    if (k < 1) shrStar(q, x, y, 12, dt, 0); else for (let i = 0; i < 26; i++) { const a = hash2(i, 1, 2611) * TAU, r = 60 * (dt - 0.7) * hash2(i, 2, 2611) + 4; if (dt - 0.7 < 0.3 + 0.5 * hash2(i, 3, 2611)) shrPx(q, e.x + 150 + Math.cos(a) * r, e.y + Math.sin(a) * r * 0.6 + 40 * (dt - 0.7) ** 2, SHX[2 + (i % 3)]); }
  };
  FX_KINDS.nmDrop = function (q, e, u, dt) {
    if (dt < e.fly) { const k = dt / e.fly, y = lerp(-70, e.y - 8, k * k); for (let i = 0; i < 90; i++) { const w = i < 20 ? 3 : i < 46 ? 2 : 1; q.fillStyle = SHX[Math.min(6, Math.floor(i / 15))]; q.fillRect(Math.round(e.x + i * 0.24 - w / 2), Math.round(y - i), w, 1); } shrStar(q, e.x, y, 12, dt, 0); return; }
    const s = dt - e.fly, v = s / 0.75, a = 1 - v;          // the column it leaves, going thin and breaking; the ground thrown open under it; splinters of light
    for (let y = 0; y < 250; y++) { const w = Math.round((9 - y * 0.018) * a * a); if (w < 1 || hash2(y >> 2, 1, 2613) < v * 1.3 - 0.15) continue; const Y = e.y - y; q.fillStyle = SHX[3]; q.fillRect(Math.round(e.x - w), Y, w * 2, 1); q.fillStyle = SHX[1]; q.fillRect(Math.round(e.x - w * 0.5), Y, Math.max(1, w), 1); }
    for (const [R, c] of [[62, 1], [44, 3]]) { const r = R * easeOut(clamp(v * 1.5, 0, 1)); if (v < 0.66) for (let i = 0; i < 90; i++) { const b = i / 90 * TAU; if (hash2(i, R, 2615) > v * 1.2) shrPx(q, e.x + Math.cos(b) * r, e.y + Math.sin(b) * r * 0.3, SHX[Math.min(6, c + Math.floor(v * 5))]); } }
    for (let i = 0; i < 30; i++) { const b = -Math.PI * (0.1 + 0.8 * hash2(i, 2, 2617)), r = (30 + 70 * hash2(i, 3, 2617)) * easeOut(v), x = e.x + Math.cos(b) * r, y = Math.min(e.y, e.y - 4 + Math.sin(b) * r + 70 * v * v); for (let m = 0; m < 5 * a; m++) shrPx(q, x - Math.cos(b) * m, y - Math.sin(b) * m, SHX[Math.min(5, 1 + m + Math.floor(v * 3))]); }
    if (s < 0.2) shrStar(q, e.x, e.y - 14, 46 * (1 - s / 0.2), dt, 0);
  };
}

// ---------------------------------------------------------------- auto-battle: what they are worth to it
{
  const sa = typeof sigAuto === 'function' ? sigAuto : null;
  if (sa) sigAuto = function (F, u, id, m, t) {
    let v = sa(F, u, id, m, t); if (!m || !m.blows || !t || t.side !== 'enemy' || m.ally) return v;
    const sum = m.blows.reduce((n, b) => n + (b.str || b.mag ? fightDamage(u, t, b, m, 1, F.K) : 0), 0); if (!sum) return v; const M = modsOf(F, u);
    // Last Piece: the skill that empties them
    if (F.mods.lastPiece && m.cost && !m.ult && F.costOf) { const c = F.costOf(m, u); if (c > 0 && u.focus <= c) v += sum * F.mods.lastPiece; }
    // the Five-Piece Sword: open pieces are for a heavy blow, not a light one
    if (M.pieceMul) v += sum * M.pieceMul * ((u.cnt || {}).fivePiece || 0) * 0.9;
    // Falling Star: whatever breaks it has the star on top
    if (F.mods.starFall && t.stagMax && !t.broken) { const w = m.blows.reduce((n, b) => n + (b.wt || 0), 0) * (M.stagMul || 1) * STAG_TAKE; if (t.stag + w * 0.85 >= t.stagMax) v += F.mods.starFall * Math.max(u.st.str, u.st.mag) * DMG_K * 0.8; }
    return v;
  };
}
