'use strict';
// THE FENCE LINE (plan 44, step 12; 2026-12-12): how Six-Shot is met on area 2 act 1's road, what he gives, and the score
// he keeps. The user: "i want this guy to be an event/road boss". His voice: a talker who enjoys himself and likes
// everyone he meets, the ones he shoots at too. The scene and the cup shooting: js/scene-fence.js. The rules of what he
// gives: js/engine.js (spareRound, bankShot, steadyDraw, coinFlip, sixth, bigShot).
//
// Three ways through it:
//   TAKE HIS BET       the fight (js/foes/sixshot*.js). A loss ends the event, not the run (RoadEv.afterLoss).
//   SHOOT THE CUPS     the archer, five cups, her own hold and let go. 20 gold down; 4 cups win 40, all 5 win 70.
//   KEEP WALKING       he shoots a bottle out of the pouch as they go by.
// He remembers: Bank.story.gunman = { how: 'won' | 'lost' | 'cups' | 'cupsLost' | 'walked', won, lost }. won and lost are
// the party's; each is a notch in the tall fence post, theirs on the left side, his on the right (gunNotches).

// ---------------------------------------------------------------- his boons (only beating him offers them), his coin
Object.assign(BOONS, {
  spareRound: { party: true, tier: 2, set: true, own: 'SIX-SHOT', name: 'Spare Round', text: 'Once each fight, the first fighter to run out of Focus gets 4 Focus back.', mod: { spareRound: 4 } },
  bankShot:   { party: true, tier: 2, set: true, own: 'SIX-SHOT', name: 'Bank Shot', text: 'When a skill that hits one enemy defeats it, the damage left over hits another enemy.', mod: { bankShot: 1 } },
  steadyDraw: { party: true, tier: 2, set: true, own: 'SIX-SHOT', name: 'Steady Draw', text: "Each fighter's first attack in a fight is always a critical hit.", mod: { steadyDraw: 1 } },
  kSixCoin:   { party: true, keep: true, set: true, tier: 2, name: 'His Coin', text: 'Once each fight, when a fighter would fall, the coin flips. Heads, they stay up with 1 HP.', mod: { coinFlip: 1 } },
});
const GUNMAN_BOONS = ['spareRound', 'bankShot', 'steadyDraw'];
if (typeof BOON_ICONS !== 'undefined') {
  const I = {
    // one round left, standing up
    spareRound: ['......rrr......', '.....rrrrr.....', '.....rrrrr.....', '....rrrrrrr....', '....rrrrrrr....', '....ggggggg....', '....ggggggg....', '....ggggggg....', '....ggggggg....', '....ggggggg....', '....ggggggg....', '....GGGGGGG....', '...ggggggggg...', '...ggggggggg...', '...............'],
    // a shot coming off something hard and down into the next one
    bankShot: ['sssssssssssssss', 'sSSSSSSSSSSSSSs', '......yyy......', '.....ywwwy.....', '.....fwwwf.....', '....ff.y.ff....', '....f.....f....', '...ff.....ff...', '...f.......f...', '..ff.......ff..', '..f.......ffff.', '.ff......fffffF', '.f........ffff.', 'ff.........ff..', '...............'],
    // a target with one hole in the middle
    steadyDraw: ['.....rrrrr.....', '...rrrrrrrrr...', '..rrwwwwwwwrr..', '.rrwwwwwwwwwrr.', '.rwwwrrrrrwwwr.', 'rrwwrrrrrrrwwrr', 'rrwwrrwwwrrwwrr', 'rrwwrrwkwrrwwrr', 'rrwwrrwwwrrwwrr', 'rrwwrrrrrrrwwrr', '.rwwwrrrrrwwwr.', '.rrwwwwwwwwwrr.', '..rrwwwwwwwrr..', '...rrrrrrrrr...', '.....rrrrr.....'],
    // his coin, a feathered hat on its face
    kSixCoin: ['.....ggggg.....', '...ggGGGGGgg...', '..gGggggggyGg..', '.gGgggggrrgyGg.', '.gGgggGrrggggg.', 'gGgggGGGgggggGg', 'gGggGGGGGggggGg', 'gGgggggggggggGg', 'gGGGGGGGGGGGGGg', 'gGggGGGGGgggGGg', '.gGggggggggggg.', '.gGggggggggGGg.', '..gGggggggGGg..', '...ggGGGGGgg...', '.....ggggg.....'],
  };
  for (const id in I) { BOON_ICONS[id] = I[id].map(r => r.padEnd(15, '.').slice(0, 15)); if (typeof boonIconCache !== 'undefined') delete boonIconCache[id]; }
}

// ---------------------------------------------------------------- The Sixer, for the archer: a bow built round his second pistol
if (typeof NEW_WEAPONS !== 'undefined') {
  GEAR.sixer = NEW_WEAPONS.sixer = { name: 'The Sixer', slot: 'weapon', who: 'archer', rar: 4, relic: true, own: 'SIX-SHOT', stat: { str: 28, crit: 6 },
    fx: { sixth: 6, bigShot: 0.6 }, text: 'Every 6th arrow she lands is a Big one. It always crits and deals 60% more damage.',
    fx5: { sixth: 6, bigShot: 1 }, text5: 'Every 6th arrow she lands is a Big one. It always crits and deals double damage.', embers: 200 };
  ITEMS.relic_sixer = { name: 'Relic: The Sixer', rar: 4, kind: 'relic', gear: 'sixer' };
}
// Its shape. Three were drawn for the user to pick from (tools/fence.html?bows=1); the game has sixer.
//   sixer   A  short iron limbs, brass at the tips, and the pistol's whole cylinder set in the grip
//   sixerB  B  a long iron barrel for a stave, brass bands, brass hammers for tips
//   sixerC  C  walnut like the pistol's grip, bent far back, the cylinder low under her hand
if (typeof WEAPON_LOOKS !== 'undefined') {
  const IRON = ['#1a1826', '#46465a', '#80829a', '#ccd0e2'], BRASS = ['#5a3a0c', '#a8741c', '#e0ac40', '#ffe69c'], NUT = ['#1c0e0a', '#4a2616', '#7a4628', '#b4784a'], WINE = ['#3a0c18', '#7a1e2c', '#b84244', '#f08a78'];
  WEAPON_LOOKS.sixer = { wood: IRON, tips: BRASS, grip: NUT, len: 12.5, bend: 3.4, flex: 1.8, six: 'grip', ribbon: WINE };
  WEAPON_LOOKS.sixerB = { wood: IRON, tips: BRASS, grip: NUT, len: 14.5, bend: 1.4, flex: 0.4, six: 'barrel', ribbon: WINE };
  WEAPON_LOOKS.sixerC = { wood: NUT, tips: BRASS, grip: IRON, len: 13, bend: 4.2, flex: 3, six: 'low', ribbon: WINE };
}
if (typeof lookBow === 'function') {
  const lb1 = lookBow;
  lookBow = function (G, B, R, p) {
    lb1(G, B, R, p);
    const L = Looks.of('archer'); if (!L || !L.six) return;
    const I = Looks.ramp(L.six === 'low' ? L.grip : L.wood), T = Looks.ramp(L.tips), W = Looks.ramp(L.ribbon), u = B.u, n = B.n, g = G.handL;
    const at = (f, s, o = g) => ({ x: o.x + u.x * f + n.x * s, y: o.y + u.y * f + n.y * s }), mid = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });
    if (L.six === 'barrel') {
      // one straight barrel up past her hand, its open end in brass; bands; a hammer at each nock
      prPart(); prCap(at(-0.6, -9), at(-0.6, 7), 1.5, 1.5, I); prLine(at(-1.4, -8), at(-1.4, 6), I.h, true);
      for (const s of [-9.4, -4.6, 5]) { prPart(); prCap(at(-2, s), at(0.8, s), 1, 1, T); prDot(at(0.8, s), T.h); }
      for (const [tip, sd] of [[B.tipA, -1], [B.tipB, 1]]) { prPart(); prCap(tip, at(-2.8, sd * 0.6, tip), 0.9, 0.6, T); prDot(at(-2.8, sd * 0.6, tip), T.h); }
    } else {
      for (const [m, tip] of [[B.midA, B.tipA], [B.midB, B.tipB]]) { prPart(); prCap(mid(m, tip, 0.82), tip, 1.1, 0.8, T); prDot(tip, T.h); const c = mid(g, m, 0.9); prPart(); prDot(c, T.l); prDot(at(1, 0, c), T.h); }
    }
    // the cylinder: a fat brass drum with its chambers' mouths round its face. The next round glows red when it is a Big one
    const six = typeof gunSixth === 'function' ? gunSixth() : 0, c = at(L.six === 'low' ? 0.4 : 1.2, L.six === 'low' ? 5 : L.six === 'barrel' ? 1.6 : 0), r = L.six === 'barrel' ? 2.6 : 3.2;
    prPart(); prEll(c, r, r, T, 0.6);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.5, q = { x: c.x + Math.cos(a) * r * 0.62, y: c.y + Math.sin(a) * r * 0.62 }; prDot(q, i < six ? (six >= 5 ? '#ff5a3a' : '#fff4c8') : T.d); }
    prDot(c, six >= 5 ? '#ffd0a0' : I.m);
    // a strip of his coat's lining, tied under it
    const k = at(-1.6, L.six === 'low' ? 7.6 : 3.6); prPart(); prCap(k, { x: k.x - 1.2, y: k.y + 3.6 }, 0.8, 0.4, W); prDot({ x: k.x - 1.2, y: k.y + 3.4 }, W.h);
  };
}
// how many of her six are landed, for the drum on her bow (0 outside a fight)
function gunSixth() { const F = typeof App !== 'undefined' && App.screen === 'fight' && App.F, u = F && F.units.find(q => q.kind === 'archer' && q.side === 'hero'); return u && u.mods && u.mods.sixth ? Math.min(5, (u.cnt || {}).sixth || 0) : 0; }

// ---------------------------------------------------------------- the score, cut in the tall post
const gunPast = () => (typeof Bank !== 'undefined' && Bank.story && Bank.story.gunman) || null;
const gunScore = () => { const P = gunPast(); return { won: (P && P.won) || 0, lost: (P && P.lost) || 0 }; };
function gunKeep(how) { const P = gunPast() || {}; Bank.story.gunman = { how, won: (P.won || 0) + (how === 'won' ? 1 : 0), lost: (P.lost || 0) + (how === 'lost' ? 1 : 0) }; }
// the notches on the post whose foot is at (x, y): the party's on the left side, his on the right. Pale where the knife went in
function gunNotches(q, x, y, S = gunScore()) {
  x += 62;          // (the next post along: his back covers the one he sits against)
  for (const [n, s] of [[S.won, -1], [S.lost, 1]]) for (let i = 0; i < Math.min(n, 9); i++) { const j = y - 36 + i * 3, a = s < 0 ? x - 1 : x + 3; q.fillStyle = i < n - 1 ? '#d8a870' : '#f6d8a4'; q.fillRect(a, j, 3, 1); q.fillStyle = '#0c0608'; q.fillRect(a, j + 1, 3, 1); }
}
if (typeof sixFence === 'function') {
  const fence0 = sixFence;
  sixFence = function (q, v, t) { fence0(q, v, t); gunNotches(q, Math.round(v.u.x - View.dirOf(v.u) * SIX_POST), Math.round(v.u.y + SIX_FY)); };
}

// ---------------------------------------------------------------- the event
const GUNMAN_CHANCE = 0.5;          // (how many runs have him at all: his own dice, so the map stays as it was)
const CUP = { bet: 20, need: 4, win: 40, all: 70 };
const gunFar = s => { const n = s.map && s.at && s.map.nodes[s.at]; return !!n && n.row >= 3; };          // (built for a level over the act's usual, so never near its start)
function gunSpoils(s) {
  const got = { heartstone: 1 }, bow = !Run.have().sixer;
  if (bow) got.relic_sixer = 1; else got.heartstone = 2;
  s.gunBow = bow;
  Run.stow(got, 0); RE.keep(s, 'kSixCoin'); gunKeep('won');
  const R = RunUI.reward;
  if (R) {
    R.title = 'SIX-SHOT DEFEATED'; R.drops = (R.drops || []).concat(itemList(got));
    const left = GUNMAN_BOONS.filter(id => !Run.owns(id)); if (left.length) R.boons = left;
  }
}
// the bottle he shoots: one at random of what is in the pouch (its own dice); none, and it was only water
function gunBottle(s) {
  const P = Bank.pouch || {}, L = POUCH_ORDER.filter(id => P[id] > 0); s.gunShot = null;
  if (!L.length) return;
  const id = L[Math.floor(makeRng((s.seed * 1709 + s.n * 23) >>> 0)() * L.length)]; P[id]--; s.gunShot = id;
}
const gunHim = 'SIX-SHOT';
ROAD_SCENES.fence = () => Fence;
ROAD_EVENTS.gunman = {
  title: 'THE FENCE LINE', act: 4, scene: 'fence',
  when: s => RE.all5(s) && gunFar(s) && makeRng((s.seed * 6263 + 47) >>> 0)() < GUNMAN_CHANCE,
  talk: [],
  choices: [
    { label: 'Take his bet', go: 'fight',
      fight: { name: 'Six-Shot', kinds: ['sixshot'], kind: 'elite' },
      won: { fx: gunSpoils,
        get after() {
          const s = Run.s, S = gunScore(), L = [
            S.won > 1 ? { name: gunHim, text: "And I'm sitting down again! That's a proper win, that is. I thought I had you this time." }
              : { name: gunHim, text: "Well, I'm sitting down! That's a proper win, that is. I haven't lost one of those since I was twelve." },
            { who: 'hero', mood: 'tired', text: 'Are you okay?' },
            { name: gunHim, text: "I'm fine, it's the hat that's got a hole in it. Somebody help me up, I have to cut your notch." },
            { say: S.won > 1 ? `He cuts another notch on the left side of the post. That makes ${S.won} for you.` : 'He cuts a notch in the fence post, on the left side. The right side is for him.' },
          ];
          if (s && s.gunBow) L.push(
            { name: gunHim, text: "You with the bow! I had a second pistol, only it never shot straight, so I made something else out of it. Try that." },
            { who: 'archer', mood: 'surprised', text: 'You put a gun in a bow?' },
            { name: gunHim, text: "Every sixth one kicks, so hold on to it. And take my coin, all of you. If you're about to fall and it comes up heads, you stay standing." });
          else L.push(
            { name: gunHim, text: "I'm out of bows, so it's stones this time. And my coin, go on, I keep getting it back anyway." },
            { who: 'archer', mood: 'happy', text: 'See you on the fence.' });
          return L;
        },
        gain: s => 'His Coin  ·  ' + (s.gunBow ? 'The Sixer  ·  +1 Heartstone' : '+2 Heartstones') },
      lost: {
        get after() {
          gunKeep('lost'); const S = gunScore();
          return [
            { name: gunHim, text: "And down you go! No, stay there a minute, you'll only fall over again." },
            { who: 'mage', mood: 'hurt', text: 'Is he going to rob us?' },
            { name: gunHim, text: "Rob you? I've had a lovely time! There's water in that bucket, and it's only a bit warm." },
            { say: S.lost > 1 ? `He cuts another notch on his side of the post. That makes ${S.lost}.` : 'He takes out a knife and cuts a notch in the right side of the fence post.' },
            { who: 'hero', mood: 'tired', text: 'What did he just carve?' },
            { who: 'archer', mood: 'hurt', text: "The score. He's winning." },
          ];
        }, gain: 'Nothing gained. Everyone is left badly hurt' } },
    { label: 'Shoot the cups instead', go: 'cups',
      fx: s => { const n = s.gunCups || 0; gunKeep(n >= CUP.need ? 'cups' : 'cupsLost'); RE.gold(s, n >= 5 ? CUP.all : n >= CUP.need ? CUP.win : -CUP.bet); }, after: [],
      gain: s => `${s.gunCups || 0} of 5 cups  ·  ` + ((s.gunCups || 0) >= 5 ? `+${CUP.all} gold` : (s.gunCups || 0) >= CUP.need ? `+${CUP.win} gold` : `-${CUP.bet} gold`) },
    { label: 'Keep walking', go: 'walk', fx: s => gunKeep('walked'), after: [],
      gain: s => (s.gunShot ? 'Lost 1 ' + POUCH[s.gunShot].name : 'Nothing lost. It was only water') },
  ],
};
if (typeof DEST_EXTRA !== 'undefined') { DEST_EXTRA[4] = DEST_EXTRA[4] || []; if (!DEST_EXTRA[4].includes('sixshot')) DEST_EXTRA[4].push('sixshot'); }

// ---------------------------------------------------------------- what they look like in a fight
if (typeof BoonPop !== 'undefined') {
  const e0 = BoonPop.event;
  BoonPop.event = function (V, e) {
    if (e.type !== 'boonHit' || !['spare', 'flip', 'big', 'bank'].includes(e.kind)) return e0.call(this, V, e);
    const u = e.unit, c = SigFx.body(V, u), t = e.t, d = q => Math.max(0, t + q - V.F.t);
    if (e.kind === 'spare') {
      // a round flipped up out of a belt, and caught in the hand: a ring of brass as it lands
      Fx.kind('gmRound', { x: c.x, y: c.y, t0: t, life: 0.62 }); Fx.ring({ x: c.x, y: c.y - 2, t0: t + 0.5, r0: 3, r1: 20, life: 0.35, tones: ['#ffffff', '#ffe69c', '#e0ac40'] });
      V.num(u, null, 0, '+' + (V.F.mods.spareRound || 4) + ' FOCUS', 'word', t + 0.5); Sfx.play('sixFlick', d(0)); Sfx.play('sixClick', d(0.5));
    } else if (e.kind === 'flip') {
      // the coin, up over whoever is going down, turning; it stops on its face. Heads: a gold ring and they are still up
      Fx.kind('gmFlip', { x: u.x, y: u.y - 102, heads: e.heads, t0: t, life: 1.5 }); Sfx.play('sixFlick', d(0)); Sfx.play(e.heads ? 'sixPing' : 'sixHat', d(0.62));
      V.num(u, null, 0, e.heads ? 'HIS COIN: HEADS' : 'HIS COIN: TAILS', 'word', t + 0.66);
      if (e.heads) Fx.ring({ x: c.x, y: c.y, t0: t + 0.62, r0: 5, r1: 30, life: 0.45, tones: ['#ffffff', '#ffe69c', '#e0ac40'] });
    } else if (e.kind === 'big') {
      // her sixth arrow: the same heavy hit his red round has, coming from her side
      const a = SigFx.body(V, e.from), dx = c.x - a.x, dy = c.y - a.y;
      Fx.kind('sixHit', { x: c.x, y: c.y, dx, dy, w: 1.9, t0: t, life: 0.4 }); Fx.kind('sixRoll', { x: c.x - Math.sign(dx) * 4, y: c.y, ang: Math.atan2(dy, dx), w: 0.8, t0: t, life: 1 });
      V.lights.push({ x: c.x, y: c.y, r: 64, col: [255, 170, 90], a: 0.5, t0: t, life: 0.22 }); V.shake = { t0: t, amp: 4, dir: Math.sign(dx) || 1, len: 0.26 }; Sfx.play('sixShotBig', d(0));
    } else {
      // Bank Shot: what was left of the blow rings off the fallen one and into the next
      const a = SigFx.body(V, e.from), top = { x: (a.x + c.x) / 2 + 4, y: Math.min(a.y, c.y) - 46 }, g = (x0, y0, x1, y1, at) => Fx.kind('sixTrace', { x0, y0, x1, y1, w: 1.3, fly: 0.05, t0: at, life: 0.4 });
      g(a.x, a.y, top.x, top.y, t + 0.12); Fx.kind('gmSpark', { x: top.x, y: top.y, t0: t + 0.17, life: 0.3 }); g(top.x, top.y, c.x, c.y, t + 0.24);
      Fx.kind('sixHit', { x: c.x, y: c.y, dx: c.x - top.x, dy: c.y - top.y, w: 1.3, t0: t + 0.28, life: 0.34 }); V.lights.push({ x: c.x, y: c.y, r: 44, col: [255, 220, 150], a: 0.35, t0: t + 0.28, life: 0.14 });
      SigFx.struck(V, { unit: u, dmg: e.dmg, killed: u.down }, t + 0.28, e.from, 'good', Math.sign(c.x - a.x) || 1); Sfx.play('sixWhine', d(0.12)); Sfx.play('sixPing', d(0.17));
    }
  };
  // a live round on its way up and back down into a hand, turning end over end
  FX_KINDS.gmRound = function (q, e, u, dt) {
    const k = clamp(dt / 0.5, 0, 1), x = e.x, y = e.y - 30 * 4 * k * (1 - k), a = dt * 17, c = Math.cos(a), s = Math.sin(a); if (dt > 0.5) return;
    for (let i = -4; i <= 4; i++) for (let j = -1; j <= 1; j++) if (i < 4 || !j) sixPx(q, x + c * i - s * j, y + s * i + c * j, i > 1 ? (j < 0 ? '#ff8a6a' : '#c8402a') : i < -2 ? '#7a5010' : j < 0 ? '#ffe69c' : '#dca83c');
    q.globalAlpha = 1;
  };
  // the coin that decides it: up, slower and slower, and flat to us at the end, showing which side came up
  FX_KINDS.gmFlip = function (q, e, u, dt) {
    const k = clamp(dt / 0.62, 0, 1), y = e.y + 34 * (1 - k) * (1 - k), al = u > 0.8 ? (1 - u) / 0.2 : 1; q.globalAlpha = al;
    if (k < 1) { const phi = Math.PI / 2 + (1 - k) * (1 - k) * 26; sixCoinTurn(q, e.x, y, phi, 6); if (k < 0.5) for (let i = 1; i < 10; i++) sixPx(q, e.x, y + 8 + i * 2, i < 4 ? '#ffe69c' : '#dca83c', 0.7 - i * 0.07); q.globalAlpha = 1; return; }
    const H = e.heads, b = dt - 0.62, r = 7;
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j); if (d > r + 0.3) continue; sixPx(q, e.x + i, e.y + j, d > r - 1 ? (i + j > 0 ? '#7a5010' : '#ffe69c') : H ? (i + j < -4 ? '#fff6d0' : '#e8b848') : i + j < -4 ? '#b8a48a' : '#7e6a58', al); }
    // heads: his hat on it. Tails: a plain bar
    for (const [i, j, w] of H ? [[-4, 1, 9], [-2, -1, 5], [-2, -2, 5], [-1, -3, 4], [2, -4, 2]] : [[-3, -1, 7], [-3, 1, 7]]) sixPx(q, e.x + i, e.y + j, H ? '#5a2c10' : '#3a2c28', al, w, 1);
    if (H && b < 0.3) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let m = r + 2; m < r + 12 * (1 - b / 0.3) + 2; m++) sixPx(q, e.x + i * m, e.y + j * m, m < r + 5 ? '#ffffff' : '#ffe69c', al);
    q.globalAlpha = 1;
  };
  FX_KINDS.gmSpark = function (q, e, u) { const n = Math.round(9 * (1 - u)); for (let i = -n; i <= n; i++) { const a = 1 - Math.abs(i) / (n + 1) * 0.5; sixPx(q, e.x + i, e.y, '#ffffff', a); sixPx(q, e.x, e.y + i, '#ffffff', a); } sixRing(q, e.x, e.y, 4 + 12 * u, u < 0.4 ? '#ffffff' : '#ffce6a', 1 - u); q.globalAlpha = 1; };
}

// ---------------------------------------------------------------- auto-battle: what they are worth to it
{
  const sa = typeof sigAuto === 'function' ? sigAuto : null;
  if (sa) sigAuto = function (F, u, id, m, t) {
    let v = sa(F, u, id, m, t);
    if (!m || !m.blows || !t || t.side !== 'enemy') return v;
    const hurt = m.ally ? 0 : m.blows.reduce((n, b) => n + (b.str || 0) + (b.mag || 0), 0); if (!hurt) return v;
    const all = k => m.blows.reduce((n, b) => n + (b.str || b.mag ? fightDamage(u, t, b, m, 1, F.K) : 0), 0) * k;
    // Steady Draw: the first attack crits, so it should be a heavy one
    if (F.mods.steadyDraw && !u.acted) v += all(0.45);
    // Spare Round: the first time somebody runs dry is free, so spend
    if (F.mods.spareRound && !F.spared && m.cost && !m.ult && F.costOf && u.focus - F.costOf(m, u) < 1) v += 10 * F.mods.spareRound;
    // Bank Shot: a skill too big for the one in front is not wasted while another stands
    if (F.mods.bankShot && m.cost && !m.ult && !m.all && F.living('enemy').length > 1) v += Math.max(0, all(0.9) - t.hp) * 0.8;
    // The Sixer: a move of several arrows reaches the Big one sooner
    const S = modsOf(F, u); if (S.sixth && ((u.cnt || {}).sixth || 0) + m.blows.filter(b => b.str || b.mag).length >= S.sixth) v += fightDamage(u, t, { str: hurt / m.blows.length }, m, 1, F.K) * (S.bigShot + 0.5);
    return v;
  };
}
