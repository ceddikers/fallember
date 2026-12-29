'use strict';
// (2026-12-23) Follow-ups on the screen: an ally steps in by themselves as someone's move ends (FOLLOW, js/engine.js). The user:
// "cut in could have a cool animation of simon heading over to hit the broken enemy, granting a free perfect mark", and "i'd
// love if tess cover fire could protect allies but also do follow up hits whenever an ally hits with a cool, no qte, animation".
//   - Cut In: Simon crouches, springs up in a turn, hangs over the broken enemy with the point down, drops through it, stays a
//     beat with the blade in it as the golden Mark locks on, then kicks off. If more than one broke he springs off it straight
//     onto the next, and goes home after the last. If a Mark fills the set, his mask comes off as he lands.
//   - Cover Fire, Open Shot: Tess draws while the ally is still coming home, and the arrow goes as they arrive. Three shots in
//     turn: out of a spin, from the top of a hop, down on one knee. From the bench she leaps in from the edge of the stage
//     behind the party, looses at the top of it, and drops back out.
// (plan 73, 2026-12-23) and the follow-up boons (js/boons-follow.js):
//   - Fan the Flames: Ash runs in low and swings up through it; five tongues of fire open along the swing, like a fan.
//   - Second Blade: Simon is gone, and standing past it with his back to it; a breath later one long thin cut opens in it.
//   - Loose Magic: one of Sophie's Echoes leaves a copy of itself that flies at it in a bow.
//   - Answering Light: the small light an ally carries flies up and comes back down on it as a beam.
// Then what shows the whole party has something (the user: "make sure theres some sort of vfx/animation to show when the full
// party has the effect"): Ash's fire at everyone's feet (Keep Warm), a leaf of Tess's going round each of them (she is
// watching), a small gold light over whoever Celestia sang to. And the freeze on a follow-up that wins the fight.
// The engine has already counted everything when the event comes: this only plays it. Loaded after boost.js.
if (typeof document !== 'undefined') (function followFx() {
  const VIO = PFX.duelist, GOLD = GOLD_TONES, LEAF = PFX.archer, CI = FOLLOW.cutIn, LO = 0.3, FLY = FOLLOW.coverFire.hit;
  const FIRE = ['#2a0810', '#a02412', '#ee6a1e', '#ffbe50', '#fff2c0'], SUN = SG_GOLD, LIT = { fire: [255, 150, 70], vio: [180, 130, 255], leaf: [150, 230, 110], gold: [255, 214, 130] };
  const DP = DUEL_POSES, AP = ARCH_POSES, HP = HEAL_POSES, MP = MAGE_POSES, pose = (o, from) => castPose(Object.assign({}, from, { adv: 0, bk: 0, air: 0 }, o));
  const still = (p, o) => Object.assign({}, p, { adv: 0, bk: 0, dz: 0, air: 0 }, o);

  // ---------------------------------------------------------------- Simon's poses
  DP.fuCr = pose({ ff: 8, fb: -7, drop: 8, lean: 5, tip: 8, rEx: -6, rEy: -15, rHx: -10, rHy: -11, wa: 168, lEx: 5, lEy: -17, lHx: 9, lHy: -15, wb: -30 });
  DP.fuLp = pose({ ff: 6, ffy: 8, fb: -12, fby: 1, drop: -1, lean: 5, tip: -6, rEx: -7, rEy: -20, rHx: -12, rHy: -17, wa: 158, lEx: 6, lEy: -23, lHx: 11, lHy: -28, wb: -60 });
  DP.fuTk = pose({}, DP.axA); DP.fuTkB = pose({ fl: 1 }, DP.axA);
  DP.fuHi = pose({ ff: 5, ffy: 7, fb: -8, fby: 9, drop: 1, lean: -3, tip: -8, rEx: 0, rEy: -28, rHx: 1, rHy: -35, wa: -112, lEx: 4, lEy: -27, lHx: 4, lHy: -34, wb: -60 });
  // (air: the drawing lays a blade flat along the floor, so he is drawn off it here and set back down in reactAt below)
  DP.fuDv = pose({ air: 40, ff: 3, ffy: 4, fb: -5, fby: 10, drop: 3, lean: 5, tip: 14, rEx: 6, rEy: -19, rHx: 6, rHy: -13, wa: 90, lEx: 2, lEy: -18, lHx: 4, lHy: -16, wb: 200 });
  DP.fuDvF = pose({ air: 40, ff: 7, ffy: 0, fb: -7, fby: 2, drop: 8, lean: 6, tip: 16, rEx: 7, rEy: -15, rHx: 6, rHy: -9, lEx: 3, lEy: -14, lHx: 5, lHy: -12 }, DP.fuDv);
  DP.fuBk = pose({ ff: 2, ffy: 7, fb: -6, fby: 4, drop: 1, lean: -5, tip: -12, rEx: 5, rEy: -22, rHx: 10, rHy: -26, wa: -60, lEx: -7, lEy: -22, lHx: -13, lHy: -24, wb: 170 });
  DP.fuLd = pose({ ff: 8, fb: -7, drop: 7, lean: 3, tip: 8, rEx: -4, rEy: -16, rHx: -9, rHy: -14, wa: 150, lEx: 6, lEy: -18, lHx: 12, lHy: -21, wb: -20 });

  // (Second Blade) past it, low, both blades swept through and out behind him; then up out of it, the sword let hang
  DP.fuBh = pose({ ff: 12, fb: -10, drop: 10, lean: 7, tip: 12, rEx: 7, rEy: -16, rHx: 14, rHy: -13, wa: 8, lEx: -6, lEy: -15, lHx: -11, lHy: -12, wb: 172 });
  DP.fuBs = pose({ ff: 11, fb: -8, drop: 8, lean: 5, tip: 8, rEx: 7, rEy: -17, rHx: 14, rHy: -16, wa: -6, lEx: -6, lEy: -16, lHx: -10, lHy: -12, wb: 166 });
  DP.fuBl = pose({ air: 40, ff: 5, fb: -5, drop: 2, lean: 0, tip: 10, rEx: 5, rEy: -18, rHx: 9, rHy: -13, wa: 62, lEx: -4, lEy: -18, lHx: -7, lHy: -12, wb: 118 });

  // ---- Cut In, on n enemies: up, over, down through the first; on to the next every CI.link seconds; home from the last
  const UP = 0.13, TOP = 0.36, DROP = 0.43, OFF = 0.72, HOME = 1.0, HI = 34;          // off the floor, at the top, the drop, the kick off, home
  const HOPS = { off: 0.13, top: 0.36, drop: 0.43 };          // between two: seconds from the strike to the kick off, the top, the drop
  const legOf = (q, n) => { const i = clamp(Math.floor((q - CI.hit) / CI.link), 0, n - 1); return { i, s: q - CI.hit - i * CI.link, last: i === n - 1 }; };
  const cutIn = (n, masked) => {
    const len = (n - 1) * CI.link, life = (masked ? 2.0 : 1.32) + len, K = [[0, 'idle'], [0.07, 'fuCr'], [UP, 'fuCr'], [0.18, 'fuLp'], [0.23, 'fuTk'], [0.27, 'fuTkB'], [0.31, 'fuTk'], [TOP, 'fuHi'], [DROP, 'fuHi'], [0.475, 'fuDv'], [CI.hit, 'fuDvF']];
    for (let i = 0; i < n - 1; i++) for (const [t, p] of [[HOPS.off - 0.02, 'fuDvF'], [0.17, 'fuBk'], [0.21, 'fuTk'], [0.25, 'fuTkB'], [0.29, 'fuTk'], [HOPS.top, 'fuHi'], [HOPS.drop, 'fuHi'], [CI.link - 0.025, 'fuDv'], [CI.link, 'fuDvF']]) K.push([CI.hit + i * CI.link + t, p]);
    for (const [t, p] of [[OFF - 0.03, 'fuDvF'], [0.77, 'fuBk'], [0.83, 'fuTk'], [0.88, 'fuTkB'], [0.93, 'fuBk'], [HOME, 'fuLd'], [1.08, 'fuLd']].concat(masked ? [[1.12, 'mkFace'], [CI.mask, 'mkFace'], [CI.mask + 0.1, 'mkPull'], [CI.mask + 0.28, 'mkSwing'], [1.76, 'mkHold'], [2.0, 'idle']] : [[1.32, 'idle']])) K.push([t + len, p]);
    // how far along he is: { x, z, y } of where he is over
    const at = (u, r) => {
      const q = u * life, P = r.P, L = legOf(q, n), A = P[L.i], g = k => smooth(clamp(k, 0, 1));
      if (q < CI.hit) { const f = q < UP ? 0 : q < TOP ? easeOut((q - UP) / (TOP - UP)) : 1, hi = P[0].up + HI; return { x: P[0].dist * f, z: P[0].z * f, y: q < UP ? 0 : q < TOP ? hi * f : q < DROP ? hi + 3 * Math.sin(Math.PI * (q - TOP) / (DROP - TOP)) : lerp(hi, P[0].up, Math.pow((q - DROP) / (CI.hit - DROP), 2)) }; }
      if (!L.last) {
        const B = P[L.i + 1], hi = B.up + HI, s = L.s; if (s < HOPS.off) return { x: A.dist, z: A.z, y: A.up };
        const f = clamp((s - HOPS.off) / (HOPS.top - HOPS.off), 0, 1); return { x: lerp(A.dist, B.dist, g(f)), z: lerp(A.z, B.z, g(f)), y: s < HOPS.top ? lerp(A.up, hi, easeOut(f)) + 10 * Math.sin(Math.PI * f) : s < HOPS.drop ? hi + 3 * Math.sin(Math.PI * (s - HOPS.top) / (HOPS.drop - HOPS.top)) : lerp(hi, B.up, Math.pow((s - HOPS.drop) / (CI.link - HOPS.drop), 2)) };
      }
      const e = L.s + CI.hit, k = clamp((e - OFF) / (HOME - OFF), 0, 1); return { x: A.dist * (1 - g(k)), z: A.z * (1 - g(k)), y: e < OFF ? A.up : A.up * (1 - k) + 30 * Math.sin(Math.PI * k) };
    };
    return { life, keys: K, dx: (u, r) => at(u, r).x, dz: (u, r) => at(u, r).z, dy: (u, r) => -at(u, r).y };
  };
  const MAXN = 5; for (let n = 1; n <= MAXN; n++) { ART.duelist.react['fuCut' + n] = cutIn(n, false); ART.duelist.react['fuCutM' + n] = cutIn(n, true); }
  // is he in the air at q seconds in (his violet copies show then)
  const leaping = (q, n) => { if (q < CI.hit) return (q > UP && q < TOP + 0.05) || q > DROP; const L = legOf(q, n), s = L.s; return L.last ? s < 0.04 || (s > OFF - CI.hit && s < HOME - CI.hit) : s < 0.04 || (s > HOPS.off && s < HOPS.top + 0.05) || s > HOPS.drop; };
  // ---- Second Blade: gone at GO, there; gone again at BACK, home
  const GO = 0.1, BACK = 0.6, SB = FOLLOW.secondBlade;
  ART.duelist.react.fuBlade = { life: 0.9, keys: [[0, 'idle'], [0.06, 'fuCr'], [GO - 0.001, 'fuCr'], [GO, 'fuBh'], [0.2, 'fuBs'], [SB.hit - 0.05, 'fuBs'], [SB.hit, 'fuBl'], [0.54, 'fuBl'], [BACK - 0.001, 'fuCr'], [BACK, 'fuLd'], [0.68, 'fuLd'], [0.9, 'idle']],
    dx: (u, r) => { const q = u * 0.9; return q < GO || q >= BACK ? 0 : r.dist - r.dir * 16 * (1 - easeOut(clamp((q - GO) / 0.12, 0, 1))); }, dz: (u, r) => { const q = u * 0.9; return q < GO || q >= BACK ? 0 : r.z; } };

  // ---------------------------------------------------------------- Tess's three shots, each let go LO seconds in
  AP.fuNk = pose({}, AP.nock); AP.fuTn = pose({ fl: 1, drop: 1, ff: 3, fb: -3 }, AP.nock); AP.fuTnB = pose({ ff: 3, fb: -3, drop: 0 }, AP.draw);
  AP.fuHp = pose({ drop: 7, lean: 3, tip: 6 }, AP.nock);
  AP.fuHd = pose({ ff: 5, ffy: 7, fb: -7, fby: 9 }, AP.wingDraw); AP.fuHf = pose({ ff: 4, ffy: 8, fb: -8, fby: 10 }, AP.wingFull); AP.fuHl = pose({ ff: 5, ffy: 6, fb: -9, fby: 9 }, AP.wingLoose);
  AP.fuKd = pose({ drop: 11, ff: 9, fb: -8, lean: 1 }, AP.knDraw); AP.fuKf = pose({ drop: 12, ff: 9, fb: -9, lean: -1 }, AP.knFull); AP.fuKl = pose({ drop: 12, ff: 9, fb: -9, lean: 1 }, AP.knLoose); AP.fuKF = pose({ drop: 11, ff: 9, fb: -8, lean: 0 }, AP.knLooseF);
  const hop = (u, r) => { const q = u * 0.88; return q < 0.07 || q > 0.5 ? 0 : -24 * Math.sin(Math.PI * Math.pow((q - 0.07) / 0.43, 0.85)); };
  Object.assign(ART.archer.react, {
    fuShA: { life: 0.88, keys: [[0, 'idle'], [0.05, 'fuNk'], [0.1, 'fuTn'], [0.15, 'fuTn'], [0.2, 'fuTnB'], [0.27, 'full'], [LO, 'loose'], [0.4, 'looseF'], [0.62, 'settle'], [0.88, 'idle']] },
    fuShB: { life: 0.88, keys: [[0, 'idle'], [0.07, 'fuHp'], [0.15, 'fuHd'], [0.27, 'fuHf'], [LO, 'fuHl'], [0.44, 'wingLooseF'], [0.6, 'settle'], [0.88, 'idle']], dy: hop },
    fuShC: { life: 0.94, keys: [[0, 'idle'], [0.06, 'fuNk'], [0.14, 'fuKd'], [0.27, 'fuKf'], [LO, 'fuKl'], [0.46, 'fuKF'], [0.66, 'settle'], [0.94, 'idle']] },
  });

  // from the bench: a leap in from the edge of the stage, the shot at the top, and down out of it again
  const GI = 0.62, gUp = q => (q < 0 ? 0 : q < LO ? easeOut(q / LO) : q < LO + 0.1 ? 1 : Math.max(-0.4, 1 - Math.pow((q - LO - 0.1) / (GI - 0.1), 2)));
  AP.fuGj = pose({ ff: 6, ffy: 6, fb: -9, fby: 3, drop: 0, lean: 5, tip: 6 }, AP.nock); AP.fuGe = pose({ ff: 4, ffy: 5, fb: -7, fby: 8, lean: -5, tip: -6 }, AP.wingLooseF || AP.fuHl);
  ART.archer.react.fuBench = { life: LO + GI, keys: [[0, 'fuGj'], [0.09, 'fuGj'], [0.16, 'fuHd'], [0.26, 'fuHf'], [LO, 'fuHl'], [0.42, 'wingLooseF'], [0.56, 'fuGe'], [LO + GI, 'fuGe']],
    dx: (u, r) => { const q = u * (LO + GI); return r.dist - r.dir * (q < LO ? r.out * (1 - easeOut(q / LO)) : r.out * Math.pow(clamp((q - LO - 0.06) / (GI - 0.06), 0, 1), 1.5)); }, dy: u => -46 * gUp(u * (LO + GI)), dz: (u, r) => r.z };

  // ---------------------------------------------------------------- Ash: in low, the swing up through it, sunk on it, a hop home
  const GP = GCH.poses, ash = (...m) => gcFlat(ashPose(...m), { adv: 0, air: 0, bk: 0, dz: 0 }), FF = FOLLOW.fanFlames, IN = 0.21, OUT = 0.62, BK = 0.86;
  GP.fuAd = still(GP.dash, { air: 2 }); GP.fuAg = still(GP.cwLow); GP.fuAc = ash([8, 11, 5], [16, -6, 0, 3], [34, 6, 82], [-0.06, 0.3], -0.52, [-5, -16, 84]);
  GP.fuAf = ash([8, 14, -2], [15, -5, 0, 5], [20, 11, 108], [0.25, 1.55], 0.42, [-4, -14, 66]); GP.fuAh = still(GP.hop, { air: 0 }); GP.fuAs = still(GP.settle);
  { const s = Object.assign({}, GP.fuAf); s.sth -= 4; s.crouch = clamp(s.crouch + 7, 0, 26); s.bPitch -= 0.35; s.hRu -= 8; GP.fuAk = s; }
  ART.heroGC.react = Object.assign(ART.heroGC.react || {}, { fuFan: { life: 1.02, keys: [[0, 'home'], [0.07, 'fuAd'], [0.16, 'fuAd'], [IN - 0.01, 'fuAg'], [0.235, 'fuAg'], [FF.hit - 0.02, 'fuAc'], [0.4, 'fuAf'], [0.52, 'fuAk'], [OUT - 0.02, 'fuAk'], [OUT + 0.06, 'fuAh'], [BK, 'fuAh'], [0.92, 'fuAs'], [1.02, 'home']],
    dx: (u, r) => { const q = u * 1.02; return r.dist * (q < 0.05 ? 0 : q < IN ? easeOut((q - 0.05) / (IN - 0.05)) : q < OUT ? 1 : 1 - smooth(clamp((q - OUT) / (BK - OUT), 0, 1))); },
    dz: (u, r) => { const q = u * 1.02; return r.z * (q < 0.05 ? 0 : q < IN ? smooth((q - 0.05) / (IN - 0.05)) : q < OUT ? 1 : 1 - smooth(clamp((q - OUT) / (BK - OUT), 0, 1))); },
    dy: u => { const q = u * 1.02; return q > OUT && q < BK ? -15 * Math.sin(Math.PI * (q - OUT) / (BK - OUT)) : 0; } } });
  // ---- Sophie: her hand back, then thrown out after it. Celestia: the lantern up, held, and down
  for (const [n, f] of [['fuMd', 'relDraw'], ['fuMr', 'release'], ['fuMf', 'releaseF']]) MP[n] = still(MP[f]);
  for (const [n, f] of [['fuHu', 'raiseUp'], ['fuHr', 'raise'], ['fuHh', 'raiseF']]) HP[n] = still(HP[f]);
  const rest = P => (P.settle ? 'settle' : P.home ? 'home' : 'idle');
  ART.mage.react.fuEcho = { life: 0.86, keys: [[0, 'idle'], [0.09, 'fuMd'], [0.15, 'fuMd'], [0.22, 'fuMr'], [0.42, 'fuMf'], [0.64, rest(MP)], [0.86, 'idle']] };
  ART.healer.react.fuLight = { life: 1.0, keys: [[0, 'idle'], [0.12, 'fuHu'], [0.24, 'fuHr'], [0.54, 'fuHh'], [0.76, rest(HP)], [1.0, 'idle']] };

  // ---------------------------------------------------------------- the effects of their own
  // a tongue of fire from (x, y) along a, L long and W half wide, its body bending as it burns (ph) and turning up at the end
  const flame = (q, x, y, a, L, W, T, fade, seed, ph, up = 0.5) => {
    let X = x, Y = y; const n = Math.max(2, Math.round(L));
    for (let s = 0; s < n; s++) {
      const k = s / n, b = a + (-Math.PI / 2 - a) * up * k * k + Math.sin(k * 5 - ph + seed) * 0.34 * k, w = W * Math.pow(Math.sin(Math.PI * Math.min(1, 0.16 + k * 0.84)), 0.8) * (1 - 0.25 * k), nx = -Math.sin(b), ny = Math.cos(b), m = Math.ceil(w * 1.3);
      X += Math.cos(b); Y += Math.sin(b);
      for (let j = -m; j <= m; j++) { const f = m ? Math.abs(j) / m : 0, PX = Math.round(X + nx * j / 1.3), PY = Math.round(Y + ny * j / 1.3); if (!bxKeep(PX, PY, fade, seed)) continue; fxPx(q, PX, PY, f < 0.16 && k < 0.42 ? T[4] : f < 0.44 && k < 0.72 ? T[3] : f < 0.8 && k < 0.93 ? T[2] : T[1]); }
    }
  };
  // (Keep Warm) the heat coming off someone. Not a tall pointed flame round them and no glow: the user turned both down before.
  // Two parts. Their own outline burns: the shape of their body pushed up behind them, every column by its own flickering
  // amount, in three tones of fire, so it follows whatever they do. And wisps peel off their back, arms and shoulders, twist as
  // they climb and burn out from the tail up, each in its own time and never the same one twice.
  const HEAT_T = ['#6a1a14', '#d8501a', '#ffb040'];
  // the body's shape in the three tones, kept until the sprite changes
  const heatShape = st => {
    if (st.heatC && st.heatK === st.drawn) return st.heatC; const w = st.w, h = st.h, c = st.heatC = st.heatC || document.createElement('canvas'); st.heatK = st.drawn;
    if (c.width < w * 3 + 6 || c.height < h) { c.width = w * 3 + 30; c.height = h + 8; } const g = c.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, c.width, c.height);
    for (let i = 0; i < 3; i++) for (const d of i < 2 ? [-1, 1, 0] : [0]) g.drawImage(st.c, w, 0, w, h, (w + 2) * i + 1 + d, 0, w, h);          // (the two darker ones a pixel wider each side)
    g.globalCompositeOperation = 'source-in'; g.fillStyle = HEAT_T[0]; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-atop'; for (let i = 1; i < 3; i++) { g.fillStyle = HEAT_T[i]; g.fillRect((w + 2) * i, 0, w + 2, h); }
    return c;
  };
  const heatNoise = (x, t, s) => { const i = Math.floor(x), j = Math.floor(t), f = x - i, g = t - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); return lerp(lerp(hash2(i, j, s), hash2(i + 1, j, s), a), lerp(hash2(i, j + 1, s), hash2(i + 1, j + 1, s), a), b); };
  const heatEdge = (q, st, x, y, t, id, on, big, flip) => {
    if ((st.sc || 1) !== 1) return; const c = heatShape(st), w = st.w, h = st.h, X = x + (flip ? -st.ox - w : st.ox) - 1, Y = y + st.oy, A = (big ? 10 : 8.5) * on;
    const up = [], W = w + 2;
    for (let i = 0; i < W; i++) { const n = 0.62 * heatNoise(i * 0.42 + t * 1.1, t * 5.5, id * 9 + 1) + 0.38 * heatNoise(i * 0.95, t * 8, id * 9 + 2); up.push(A * Math.pow(clamp((n - 0.2) / 0.62, 0, 1), 1.5)); }
    for (let p = 0; p < 3; p++) for (let i = 0; i < W; i++) {
      const d = Math.round(p === 0 ? up[i] + 1.4 : p === 1 ? up[i] * 0.72 + 0.6 : up[i] * 0.4); if (p === 2 && d < 1) continue;
      q.drawImage(c, W * p + (flip ? W - 1 - i : i), 0, 1, h, X + i, Y - d, 1, h);
    }
  };
  // x, y: their feet. tall: their height. back: the wisps behind them (most of it), or the few low ones in front. on: 0 to 1 as it
  // comes up. big: more of it, for Ash himself
  const heatOff = (q, x, y, t, id, tall, back, on, big) => {
    const N = back ? (big ? 11 : 8) : (big ? 5 : 4), T = FIRE, L = []; t = Math.floor(t * 24) / 24;
    for (let i = 0; i < N; i++) {
      const sd = id * 31 + i * 7 + (back ? 0 : 400), per = 0.85 + 0.65 * hash2(i, sd, 1), c = t / per + hash2(i, sd, 2), n = Math.floor(c), u = c - n, r = k => hash2(n * 13 + k, sd, 5);
      const side = (i + n) % 2 ? 1 : -1, low = back ? i < 3 : i < N - 1, h = low ? 0 : back ? 0.25 + 0.65 * r(1) : 0.1 + 0.2 * r(1);          // (h: how far up the body it starts; low: off the ground at their feet)
      const x0 = x + side * (low ? 3 + 11 * r(2) : back ? (h > 0.75 ? 2 + 5 * r(2) : 6 + 4 * r(2)) : 4 + 6 * r(2)), y0 = low ? y + (back ? -2 - 2 * r(9) : 1 + 2 * r(9)) : y - tall * h, H = (low ? 7 + 8 * r(3) : back ? 14 + 12 * r(3) : 8 + 6 * r(3)) * (big ? 1.2 : 1) * (0.4 + 0.6 * on);
      const head = Math.min(1, u * 1.5), tail = clamp((u - 0.3) / 0.7, 0, 1) ** 1.3; if (head - tail < 0.06) continue;
      L.push({ x0, y0, H, head, tail, W: (low ? 1.4 + 0.9 * r(4) : back ? 1.3 + 1.1 * r(4) : 1.1 + 0.7 * r(4)) * (0.5 + 0.5 * on), ph: r(6) * TAU, sw: 1.6 + 1.8 * r(7), out: side * (1 + 2.5 * r(8)), u });
    }
    // every dark edge, then every body, then every heart, so they burn as one fire
    for (let p = 0; p < 3; p++) for (const w of L) {
      const a = Math.round(w.tail * w.H), b = Math.round(w.head * w.H), D = b - a || 1;
      for (let s = a; s <= b; s++) {
        const k = s / w.H, m = (s - a) / D, wd = w.W * Math.sin(Math.PI * Math.pow(0.1 + 0.9 * m, 0.75)) * (1 - 0.35 * w.u);
        const X = w.x0 + Math.sin(k * 4.4 - w.u * 5 + w.ph) * w.sw * k + w.out * k * k - 3 * k * k, half = p === 0 ? wd + 1 : p === 1 ? wd : wd - 1.1; if (half < 0.3) continue;
        const l = Math.round(X - half), g = Math.max(1, Math.round(X + half) - l);
        q.fillStyle = p === 0 ? T[m > 0.8 || w.u > 0.7 ? 1 : 0] : p === 1 ? T[m > 0.72 || w.u > 0.62 ? 1 : 2] : T[w.u < 0.3 && m < 0.5 ? 4 : 3]; q.fillRect(l, Math.round(w.y0 - s), g, 1);
      }
    }
    // and sparks let go of it, one pixel each
    if (back) for (let i = 0; i < (big ? 7 : 5); i++) {
      const sd = id * 17 + i, per = 1.1 + 0.7 * hash2(i, sd, 11), c = t / per + hash2(i, sd, 12), n = Math.floor(c), u = c - n, r = k => hash2(n * 7 + k, sd, 15); if (u > 0.85 * on) continue;
      fxPx(q, Math.round(x + (r(1) - 0.5) * 24 + Math.sin(u * 7 + r(2) * 6) * 2.5 - 5 * u), Math.round(y - tall * (0.2 + 0.6 * r(3)) - 30 * u), u < 0.35 ? T[4] : u < 0.6 ? T[3] : T[2]);
    }
  };
  // all of it for one of them, their feet at (HEAT_X, HEAT_Y) of a small picture: it burns at 20 steps a second and is kept in between
  const HEAT_W = 240, HEAT_H = 190, HEAT_X = 120, HEAT_Y = 150, heatPics = new Map();
  const heatPic = (st, t, id, tall, on, big, flip) => {
    const n = Math.floor(t * 20), key = [n, st.drawn, flip ? 1 : 0, Math.round(on * 20)].join(); let H = heatPics.get(id); if (!H) { H = { c: document.createElement('canvas'), key: '' }; H.c.width = HEAT_W; H.c.height = HEAT_H; heatPics.set(id, H); }
    if (H.key === key && H.st === st) return H.c; H.key = key; H.st = st; const g = H.c.getContext('2d'); g.clearRect(0, 0, HEAT_W, HEAT_H); g.imageSmoothingEnabled = false;
    heatEdge(g, st, HEAT_X, HEAT_Y, n / 20, id, on, big, flip); heatOff(g, HEAT_X, HEAT_Y, n / 20, id, tall, true, on, big); return H.c;
  };
  Object.assign(FX_KINDS, {
    // the drop: a blade of light from where he hung down to where the point went in, its top end chasing after it
    fuFall(q, e, u, dt) {
      const k = clamp(dt / 0.07, 0, 1), y1 = lerp(e.y0, e.y1, k * k), y0 = lerp(e.y0, e.y1, clamp((u - 0.3) / 0.6, 0, 1)), H = y1 - y0; if (H < 3) return;
      bxStroke(q, [[e.x, y0, 0.4], [e.x, y0 + H * 0.55, e.w * (1 - u * 0.7)], [e.x, y1, 0.8]], e.T, bxFade(u, 0.5), e.seed || 3);
    },
    // the golden Mark: a big diamond closes in on its place over the enemy, and locks with a flash
    fuStamp(q, e, u, dt) {
      const X = Math.round(e.x), Y = Math.round(e.y), T = e.T, k = clamp(dt / 0.15, 0, 1), on = dt >= 0.15, r = on ? 5 : Math.round(lerp(26, 5, k * k));
      const edge = (r, c) => { for (let i = 0; i <= r; i++) for (const [a, b] of [[r - i, i], [r - i, -i], [i - r, i], [i - r, -i]]) fxPx(q, X + a, Y + b, c); };
      if (!on) { edge(r, T[4]); edge(r + 1, T[3]); edge(r + 4, T[2]); return; }
      const f = (dt - 0.15) / (e.life - 0.15); if (f > 0.7 && Math.floor(dt * 30) % 2) return;
      for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) if (Math.abs(i) + Math.abs(j) <= 5) fxPx(q, X + i, Y + j, f < 0.2 ? '#ffffff' : Math.abs(i) + Math.abs(j) > 3 ? T[2] : i + j < 0 ? T[4] : T[3]);
      if (f < 0.5) { const L = Math.round(13 * (1 - f)); for (let s = 6; s <= L; s++) for (const [a, b] of [[s, 0], [-s, 0], [0, s], [0, -s]]) fxPx(q, X + a, Y + b, s > L - 3 ? T[2] : T[4]); }
      edge(6 + Math.round(16 * easeOut(clamp(f / 0.6, 0, 1))), f < 0.35 ? T[3] : T[2]);
    },
    // where her arrow goes in: leaves thrown on along its way
    fuLeaf(q, e, u, dt) {
      const fade = bxFade(u, 0.55), a0 = Math.atan2(e.dy, e.dx);
      for (let i = 0; i < 7; i++) {
        const a = a0 + (i - 3) * 0.24 + (hash2(i, e.seed, 1) - 0.5) * 0.2, L = e.R * (0.55 + 0.6 * hash2(i, e.seed, 2)) * bxPop(dt, 0.07), go = 26 * easeOut(clamp(dt / 0.4, 0, 1)) * (0.5 + hash2(i, e.seed, 3));
        bxShard(q, e.x + Math.cos(a) * go * 0.5, e.y + Math.sin(a) * go * 0.5, a, L, 2.6, LEAF, fade, e.seed + i);
      }
    },
    // Ash's swing: the edge of it in light, and the five tongues opened along it, the low ones first. fl: swung back the other way
    fuFan(q, e, u, dt) {
      const d = e.dir, A0 = 0.75, A1 = -1.5, ph = dt * 13, k = clamp(dt / 0.08, 0, 1), gone = clamp((dt - 0.03) / 0.13, 0, 1), an = s => { const a = lerp(A0, A1, e.fl ? 1 - s : s); return d > 0 ? a : Math.PI - a; };
      if (gone < 1) { const P = []; for (let i = 0; i <= 14; i++) { const s = lerp(gone, k, i / 14), a = an(s); P.push([e.x + Math.cos(a) * e.R * 0.62, e.y + Math.sin(a) * e.R * 0.62, 0.4 + 3.6 * Math.sin(Math.PI * i / 14) * (1 - gone * 0.6)]); } bxStroke(q, P, FIRE, 0, 3); }
      for (let i = 0; i < 5; i++) {
        const s = (i + 0.5) / 5, on = dt - s * 0.07; if (on <= 0) continue;
        const a = an(s), g = bxPop(on, 0.09), burn = clamp((on - 0.16) / (e.life - 0.3), 0, 1), r0 = 8 + e.R * 0.55 * burn, L = e.R * (i === 2 ? 1.05 : i % 4 ? 0.95 : 0.82) * g * (1 - burn * 0.55), big = 7.5 * (1 - burn * 0.65);
        flame(q, e.x + Math.cos(a) * r0, e.y + Math.sin(a) * r0 - burn * 12, a, L, big, FIRE, bxFade(burn, 0.35), (e.seed & 63) + i * 3, ph, 0.35 + burn * 0.4);
      }
    },
    // Simon's cut: a hair of light, there all at once; then it opens like an eye, dark inside, and closes
    fuCut(q, e, u, dt) {
      const L = e.L * easeOut(clamp(dt / 0.045, 0, 1)), o = dt < 0.06 ? 0 : dt < 0.14 ? easeOut((dt - 0.06) / 0.08) : 1 - clamp((dt - 0.2) / (e.life - 0.2), 0, 1), ca = Math.cos(e.a), sa = Math.sin(e.a), T = VIO;
      for (let s = -L; s <= L; s += 0.7) {
        const k = 1 - Math.abs(s) / (L || 1), w = 6.5 * o * Math.pow(Math.max(0, k), 0.75), m = Math.ceil(w * 1.3); if (u > 0.8 && hash2(Math.round(s), 5, 9) < (u - 0.8) * 5) continue;
        for (let j = -m; j <= m; j++) { const f = m ? Math.abs(j) / m : 0; fxPx(q, Math.round(e.x + ca * s - sa * j / 1.3), Math.round(e.y + sa * s + ca * j / 1.3), m < 2 ? (k > 0.25 ? '#ffffff' : T[3]) : f > 0.8 ? T[4] : f > 0.5 ? T[3] : f > 0.28 ? T[1] : T[0]); }
      }
    },
    // where he vanished: slats of him blown the way he went
    fuGone(q, e, u, dt) {
      for (let i = 0; i < 9; i++) { const y = e.y - 4 - i * 4.6, a = hash2(i, e.seed, 2), go = (14 + 34 * a) * easeOut(u), L = Math.round((13 + 9 * a) * (1 - u)); for (let j = 0; j < L; j++) for (let h = 0; h < 2; h++) fxPx(q, Math.round(e.x - 6 + (go + j) * e.dir), Math.round(y) + h, j > L * 0.66 ? VIO[4] : j > L * 0.3 ? VIO[3] : VIO[2]); }
    },
    // Tess's mark on it: four corners shut on it as the arrow comes
    fuAim(q, e, u, dt) {
      const k = clamp(dt / e.shut, 0, 1), r = Math.round(lerp(30, 9, k * k)), on = dt >= e.shut, X = Math.round(e.x), Y = Math.round(e.y), L = on ? 4 : 6; if (on && Math.floor((dt - e.shut) * 30) % 2) return;
      for (const a of [-1, 1]) for (const b of [-1, 1]) for (let i = 0; i < L; i++) for (const w of [0, 1]) { fxPx(q, X + a * (r - i), Y + b * (r - w), on ? '#ffffff' : w ? LEAF[2] : LEAF[4]); fxPx(q, X + a * (r - w), Y + b * (r - i), on ? '#ffffff' : w ? LEAF[2] : LEAF[4]); }
    },
    // the Echo let loose: out in a bow, a ribbon of its colour behind it, then broken open on it
    fuLoose(q, e, u, dt) {
      const T = mfxTones(e.el), h = easeIn(clamp(dt / e.fly, 0, 1)), f = Math.floor(dt * 24), D = Math.hypot(e.x1 - e.x0, e.y1 - e.y0) || 1, nx = -(e.y1 - e.y0) / D, ny = (e.x1 - e.x0) / D, pt = k => { const o = -Math.sin(Math.PI * k) * e.bow; return [lerp(e.x0, e.x1, k) + nx * o, lerp(e.y0, e.y1, k) + ny * o]; };
      const tl = clamp((dt - 0.07) / e.fly, 0, 1), a0 = tl * tl; if (a0 < h - 0.01) { const P = []; for (let i = 0; i <= 12; i++) { const k = lerp(a0, h, i / 12), [x, y] = pt(k); P.push([x, y, 0.3 + 3.4 * Math.pow(i / 12, 1.5)]); } bxStroke(q, P, T, 0, e.seed); }
      if (h < 1) { const [x, y] = pt(h), [x2, y2] = pt(Math.min(1, h + 0.04)); mfxBit(q, e.el || 'wisp', x, y, Math.atan2(y2 - y, x2 - x), 2, e.seed & 7, f); return; }
      const s = dt - e.fly, g = easeOut(clamp(s / 0.25, 0, 1)), a = Math.atan2(e.y1 - pt(0.94)[1], e.x1 - pt(0.94)[0]);
      if (s < 0.09) pfSpark(q, e.x1, e.y1, Math.round(20 * (1 - s / 0.12)) + 4, Math.round(15 * (1 - s / 0.12)) + 4, T);
      for (let i = 0; i < 8; i++) { const b = a + (i / 8 - 0.5) * TAU * 0.92 + hash2(i, e.seed, 1) * 0.4, r = (10 + 26 * (0.5 + 0.5 * Math.cos(b - a))) * g; if (u > 0.78 && (i + f) % 2) continue; mfxBit(q, e.el || 'wisp', e.x1 + Math.cos(b) * r, e.y1 + Math.sin(b) * r * 0.85 + s * s * 90, b + s * 5, 1.5 * (1 - clamp(s / 0.6, 0, 1) * 0.6), i, f); }
    },
    // Celestia's beam: it comes down a head of light first, stands wide, and thins to a thread; petals of it go out along the floor
    fuRay(q, e, u, dt) {
      const top = e.y1 - 150, fall = clamp(dt / 0.09, 0, 1), y1 = Math.round(lerp(top, e.y1, fall * fall)), s = dt - 0.09, W = s < 0 ? 3 : 9 * (s < 0.07 ? easeOut(s / 0.07) : Math.pow(1 - clamp((s - 0.07) / (e.life - 0.2), 0, 1), 1.6)), fl = Math.floor(dt * 24);
      for (let y = Math.round(top); y <= y1; y++) {
        const k = (y - top) / Math.max(1, e.y1 - top), w = Math.max(0, W * (0.55 + 0.45 * k) + Math.sin(y * 0.25 - fl) * 0.8), m = Math.round(w); if (m < 1 && s > 0.1 && hash2(y >> 2, fl, 3) < 0.4) continue; if (k < 0.3 && hash2(y, 1, 7) > k / 0.3) continue;
        for (let j = -m; j <= m; j++) { const f = m ? Math.abs(j) / m : 0; fxPx(q, Math.round(e.x) + j, y, f > 0.8 ? SUN[2] : f > 0.5 ? SUN[3] : SUN[4]); }
      }
      if (s > 0) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.3, g = easeOut(clamp(s / 0.22, 0, 1)), r = 34 * g; bxShard(q, e.x + Math.cos(a) * r * 0.45, e.y1 + Math.sin(a) * r * 0.16, Math.atan2(Math.sin(a) * 0.36, Math.cos(a)), r * 0.62 * (1 - clamp((s - 0.12) / 0.4, 0, 1) * 0.7), 2.6, SUN, bxFade(u, 0.5), 5 + i); }
    },
    // the light going up from whoever carried it: a small star with a thread after it
    fuUp(q, e, u, dt) {
      const k = easeIn(u), pt = s => [lerp(e.x0, e.x1, s * s), lerp(e.y0, e.y1, s)], [x, y] = pt(k), P = []; for (let i = 0; i <= 8; i++) { const [a, b] = pt(Math.max(0, k - 0.35 * (1 - i / 8))); P.push([a, b, 0.2 + 1.7 * i / 8]); }
      bxStroke(q, P, SUN, 0, 4); pfSpark(q, x, y, 6, 6, SUN);
    },
    // leaves of Tess's on a gust: along, up and over, each turning as it goes
    fuBlow(q, e, u, dt) {
      for (let i = 0; i < e.n; i++) {
        const h = k => hash2(i, e.seed, k), s = clamp((dt - h(1) * 0.22) / (e.life - 0.25), 0, 1); if (s <= 0 || s >= 1) continue;
        const x = e.x + e.dir * e.w * (s * (0.75 + 0.35 * h(2))), y = e.y + (h(3) - 0.5) * e.h - Math.sin(s * Math.PI * (1.2 + h(4))) * 15, a = s * (5 + 6 * h(5)) + h(6) * 6, L = (4 + 4 * h(7)) * Math.min(1, s * 6, (1 - s) * 4);
        if (L > 1) pfLeaf(q, x, y, a, L, Math.max(1, L * 0.28), h(8) < 0.4 ? [LEAF[1], LEAF[2], LEAF[3]] : [LEAF[2], LEAF[3], LEAF[4]]);
      }
    },
    // (Set It Off, js/boonpop.js) tongues of fire thrown up all round it, the ones behind first
    setTongues(q, e, u, dt) {
      const L = []; for (let i = 0; i < e.n; i++) L.push((i + 0.5) / e.n * TAU); L.sort((a, b) => Math.sin(a) - Math.sin(b));
      L.forEach((a, i) => { const h = hash2(i, e.seed, 4), on = dt - h * 0.06; if (on <= 0) return; const g = bxPop(on, 0.1), k = clamp((on - 0.14) / (e.life - 0.2), 0, 1), x = e.x + Math.cos(a) * e.R * (0.6 + 0.4 * g), y = e.y + Math.sin(a) * e.R * 0.3 - k * 10; flame(q, x, y, -Math.PI / 2 + Math.cos(a) * 0.45, e.h * (0.65 + 0.5 * h) * g * (1 - k * 0.5), 6.5 * (1 - k * 0.6), FIRE, bxFade(k, 0.35), i * 5 + e.seed, dt * 12 + i, 0.3); });
    },
    // Keep Warm taking hold: a low wave of fire goes out over the floor from Ash
    fuWave(q, e, u, dt) {
      const r = lerp(8, e.R, easeOut(u)), n = Math.round(r * 0.8), ph = dt * 12; for (let i = 0; i < n; i++) { const a = i / n * TAU + e.seed, h = (7 + 8 * hash2(i, 2, 7)) * (1 - u * 0.7); flame(q, e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * 0.32, -Math.PI / 2, h, 2.6 * (1 - u * 0.5), FIRE, bxFade(u, 0.55), i, ph + i, 0); }
    },
  });

  // Only a campaign fight can introduce the first follow-up. Practice bouts,
  // the Yard and renders without a HUD leave it for the player's next fight.
  const firstEligible = F => typeof Bank !== 'undefined' && !Bank.story.seenFirstFollow &&
    App.F === F && App.screen === 'fight' && App.fight === 'run' && App.runKind && App.runKind !== 'lesson' &&
    !App.noHud && !F.drill && typeof Run !== 'undefined' && Run.s && !Run.s.arena;
  function rememberFirst() {
    Bank.story.seenFirstFollow = true;
    Bank.save();
    // Continue replays a fight with the bank from before it began. Preserve
    // the first-hit flag there too, without saving any mid-fight resources.
    if (!Store.canWrite || typeof RunSave === 'undefined') return;
    const d = RunSave.read();
    if (!d || !d.bank.story) return;
    d.bank.story.seenFirstFollow = true;
    try { localStorage.setItem(RunSave.key(), JSON.stringify(d)); } catch (_) { /* Storage unavailable. */ }
  }
  const FollowFx = {
    q: [], n: 0, st: [{}, {}, {}], guest: null, frz: null, hot: 0, cool: 0, watch: 0,
    first: null,
    reset() { this.q = []; this.guest = null; this.frz = this.first = null; this.hot = 0; this.cool = 0; this.watch = 0; },
    firstUI(t) {
      const z = this.first;
      // A finishing blow already gets a full-width portrait and title.
      if (!z || z.wall == null || z.finale || this.frz && t >= this.frz.at) return;
      const age = App.wall - z.wall;
      if (age < 0 || age >= 1.4) return;
      const motion = uiMotion(), show = motion ? easeOut(Math.min(1, age / 0.12)) : 1;
      const g = UI.g, x = 7 - Math.round(15 * (1 - show)), y = 79;
      const name = z.name.toUpperCase(), label = z.bench ? 'BENCH FOLLOW-UP' : 'FOLLOW-UP';
      const title = { font: 'M', color: HY.cream, track: 1 }, sub = { color: FU_COL, track: 1 };
      const w = 59 + Math.max(uiTextW(name, title), uiTextW(label, sub));
      g.save();
      g.globalAlpha *= motion ? Math.min(0.5 + show * 0.5, (1.4 - age) / 0.2) : 1;
      uiCut(x - 4, y - 2, w + 4, 37, { fade: 4, lean: 9, edge: ['#dffbff', FU_COL, '#427196'] });
      uiPortrait(z.kind, 'determined', x, y, 32);
      uiText(name, x + 39, y + 15, title);
      uiText(label, x + 39, y + 28, sub);
      g.restore();
    },
    // an extra hit counted already but not landed yet: its health bar waits for the strike (js/main.js foeHpShown)
    due(v, T, n) { v.dues = (v.dues || []).filter(d => d.T > (View.F ? View.F.t : 0)).concat({ T, n }); },
    wait: (V, T) => Math.max(0, T - V.F.t),
    // it lands: the flinch, the number (a critical hit's own), and the stop on it if it wins the fight
    land(V, e, at, dir, kind = 'clean', amp = 6) {
      const tv = V.of(e.unit); if (!tv) return;
      const number = SigFx.struck(V, { unit: e.unit, dmg: e.dmg, killed: e.killed }, at, e.from, e.crit ? 'crit' : kind === 'good' ? 'followS' : 'follow', dir);
      // Tess can help without being swapped in. Keep the source on the hit itself.
      if (number && e.bench) number.spec.tag = e.crit ? 'BENCH CRIT' : 'BENCH FOLLOW-UP';
      tv.hit = { t0: at, amp: e.crit ? amp + 2 : amp, dir, hold: 0.03, fl: 1 };
      if (e.crit) { const c = SigFx.body(V, e.unit); Sfx.play('crit', this.wait(V, at)); Fx.star({ x: c.x, y: c.y, t0: at, size: 9 }); V.punch = { t0: at, amp: 0.05, x: c.x, y: c.y }; }
      if (e.finale) this.freeze(V, e, at);
    },
    glow(V, x, y, r, col, a, t0, life) { V.lights.push({ x, y, r, col, a, t0, life }); },

    // ---- Cut In
    cutIn(V, e, t0) {
      const s = V.of(e.from), tv = V.of(e.unit); if (!s || !tv) return;
      const i = e.link || 0, dir = V.dirOf(e.from), body = SigFx.body(V, e.unit), up = Math.max(8, tv.y - body.y + 5), X = body.x - dir * 6;
      // Double Up adds a second cut where the first one landed. Keep Simon
      // on his original route, including any mask change on the way home.
      if (e.again) {
        const at = t0 + CI.hit;
        Fx.kind('dCross', { hitBehind: e.unit, x: body.x, y: body.y, r: 21, a: -38, T: VIO, dir, hold: 0.3, n: 10, seed: 7, t0: at, life: 0.34 });
        this.land(V, e, at, dir, 'clean', 7);
        Sfx.play('hitClean', this.wait(V, at));
        return;
      }
      if (!i) {
        // the whole row at once: where he goes over each of them
        const P = (e.path || [e.unit]).slice(0, MAXN).map(u => { const v = V.of(u) || tv, b = SigFx.body(V, u); return { dist: b.x - dir * 6 - s.x, up: Math.max(8, v.y - b.y + 5), z: s.y - (v.y + 2) }; });
        s.react = { kind: 'fuCut' + P.length, t0, P, n: P.length };
        Fx.dust({ x: s.x, y: s.y, dir: -dir, n: 6, t0: t0 + UP }); Fx.ring({ x: s.x, y: s.y, t0: t0 + UP, r0: 4, r1: 24, life: 0.28, ry: 0.28, tones: [VIO[4], VIO[3], VIO[2]] });
        Sfx.play('skate', this.wait(V, t0 + 0.05));
        const end = t0 + (P.length - 1) * CI.link; Fx.dust({ x: s.x, y: s.y, dir: -dir, n: 5, t0: end + HOME }); Sfx.play('step', this.wait(V, end + HOME));
      }
      const at = t0 + CI.hit, end = t0 + (e.end || 0) - (e.at || 0), d = T => this.wait(V, T), sd = Math.round(t0 * 61) & 1023, top = tv.y + Math.min(0, tv.lift || 0) - (tv.art.tall || 50) - 6, last = !e.path || i === e.path.length - 1;
      if (e.unmask && s.react && s.react.n) s.react.kind = 'fuCutM' + s.react.n;
      tv.tagOff = [at - 0.3, at + 0.22]; Sfx.play('whoosh', d(i ? at - CI.link + HOPS.off : t0 + UP));
      if (i) Fx.ring({ x: X, y: tv.y - up, t0: at - CI.link + HOPS.off, r0: 3, r1: 18, life: 0.22, ry: 0.4, tones: [VIO[4], VIO[3], VIO[2]] });
      // the top: a glint runs down the blade
      const hy = tv.y + 2 - up - HI, tp = at - (CI.hit - TOP);
      Fx.kind('dGlint', { x0: X, y0: hy - 40, x1: X + dir * 2, y1: hy - 18, s: 8, T: VIO, t0: tp - 0.02, life: 0.2 });
      this.glow(V, X, hy - 24, 34, [190, 150, 255], 0.35, tp - 0.03, 0.16); Sfx.play('ting', d(tp));
      // down through it
      Fx.kind('fuFall', { x: X + dir * 5, y0: hy - 30, y1: body.y + 6, w: 3.4, T: VIO, seed: sd, t0: at - (CI.hit - DROP) + 0.01, life: 0.2 });
      Sfx.play('windC', d(at - (CI.hit - DROP)));
      const G = e.gold ? GOLD : VIO, C = [G[4], G[3], G[2]];
      Fx.kind('bxMirror', { hitBehind: e.unit, x: body.x, y: body.y, R: 44, pop: 0.1, gold: !!e.gold, T: VIO, seed: sd, t0: at, life: 0.6 });
      Fx.kind('dCross', { hitBehind: e.unit, x: X + dir * 5, y: body.y - 2, r: 18, a: 38, T: G, dir, hold: 0.35, n: 10, seed: 5, t0: at, life: 0.36 });
      Fx.ring({ x: body.x, y: tv.y, t0: at, r0: 6, r1: 52, life: 0.4, ry: 0.28, tones: C });
      Fx.sparks({ x: X + dir * 5, y: body.y, dx: 0, dy: -1, n: 16, speed: 200, t0: at, tones: ['#ffffff', G[3], G[2]] });
      Fx.dust({ x: tv.x, y: tv.y, dir: 1, n: 5, t0: at }); Fx.dust({ x: tv.x, y: tv.y, dir: -1, n: 5, t0: at });
      this.glow(V, body.x, body.y, 54, e.gold ? LIT.gold : LIT.vio, 0.4, at, 0.24);
      V.punch = { t0: at, amp: 0.07, x: body.x, y: body.y }; V.shake = { t0: at, amp: 4.5, dir: 0, down: true, len: 0.3 };
      this.land(V, e, at, dir, 'clean', 7); Sfx.play('hitClean', d(at)); Sfx.play('crack', d(at + 0.01));
      if (e.gold) {
        Fx.kind('fuStamp', { x: tv.x, y: top - 16, T: GOLD, t0: at + 0.1, life: 0.5 });
        V.num(e.unit, null, 0, 'PERFECT', 'word', at + 0.25); Sfx.play('bellHit', d(at + 0.25), 3 + i);
      }
      // the kick off the last of them, and home
      if (last) { Fx.ring({ x: X, y: tv.y - up, t0: at + OFF - CI.hit, r0: 3, r1: 18, life: 0.22, ry: 0.4, tones: [VIO[4], VIO[3], VIO[2]] }); Sfx.play('whoosh', d(at + OFF - CI.hit)); }
      if (e.unmask) this.maskOff(V, s, dir, end + CI.mask, d(end + CI.mask));
    },
    // (as at the end of his own move, js/partyfx.js)
    maskOff(V, s, dir, tb, wait) {
      const at = { x: s.u.x - dir * 8, y: s.u.y - 52 };
      Fx.kind('dGlint', { x0: at.x, y0: at.y, x1: at.x, y1: at.y, s: 7, T: VIO, t0: tb, life: 0.4 });
      Fx.ring({ x: at.x, y: at.y, t0: tb, r0: 3, r1: 24, life: 0.26, ry: 0.9, tones: [VIO[4], VIO[3], VIO[2]] });
      Fx.sparks({ x: at.x, y: at.y, dx: -dir, dy: -0.8, n: 8, speed: 120, t0: tb, tones: ['#ffffff', VIO[3], VIO[2]] });
      V.lights.push({ x: at.x, y: at.y, r: 30, col: [230, 200, 255], a: 0.35, t0: tb, life: 0.2 });
      V.num(s.u, null, 0, 'CRIT DMG +' + BARE_CDMG + '%', 'word', tb + 0.2); Sfx.play('bellHit', wait);
    },


    // ---- Cover Fire and Open Shot. Tess draws so that she lets go at rel (one of her three shots; kind: which)
    draw(V, w, rel, kind) {
      if (fuBenched(V.F, w)) return this.leapIn(V, w, rel);
      const v = V.of(w); if (!v) return null;
      kind = kind || 'fuSh' + 'ABC'[this.n++ % 3];
      v.react = { kind, t0: rel - LO, rel }; Sfx.play('draw', this.wait(V, rel - LO)); return v.react;
    },
    // from the bench: a body for her on the stage, only as long as the leap takes
    leapIn(V, w, rel) {
      let v = this.guest; if (!v || v.u !== w || !V.vis.includes(v)) { v = this.guest = V.mkVis(w); v.guest = true; V.vis.push(v); }
      const H = V.F.living('hero'), dir = V.dirOf(w), back = H.reduce((b, q) => ((q.x - b.x) * dir < 0 ? q : b), H[0] || w), X = back.x - dir * 34, Y = Math.min(...H.map(q => q.y)) + 20;
      v.react = { kind: 'fuBench', t0: rel - LO, rel, dir, dist: X - w.x, z: w.y - Y, X, Y, out: (dir > 0 ? X : AW - X) + 56 };
      const t0 = Math.max(V.F.t, rel - LO); Sfx.play('whoosh', this.wait(V, t0)); Sfx.play('draw', this.wait(V, t0 + 0.05));
      Fx.kind('fuBlow', { x: X - dir * 100, y: Y - 34, w: 150, h: 40, n: 9, dir, t0, life: 0.8, seed: 41 });
      return v.react;
    },
    arrow(V, w, tg, rel, wait, crit) {
      const v = V.of(w), c = SigFx.body(V, tg); if (!v) return c;
      const dir = V.dirOf(w), rr = v.react && v.react.rel != null ? v.react : null, R = rr && V.reactOf(v, rr.kind), kn = R && rr.kind === 'fuShC', bench = rr && rr.kind === 'fuBench';
      const x0 = (bench ? rr.X : v.x) + dir * 10, y0 = bench ? rr.Y - 46 - 21 : v.y - (kn ? 15 : 21) + (R && R.dy ? R.dy(LO / R.life, rr) : 0);
      Fx.kind('pArrow', { x0, y0, x1: c.x, y1: c.y, fly: FLY, T: LEAF, big: true, seed: Math.round(rel * 47) & 1023, t0: rel, life: FLY + 0.01 });
      Fx.ring({ x: x0, y: y0, t0: rel, r0: 3, r1: 15, life: 0.2, ry: 1, tones: [LEAF[4], LEAF[3], LEAF[2]] });
      this.glow(V, x0, y0, 26, LIT.leaf, 0.3, rel, 0.14); Sfx.play('twang', wait);
      const L = Math.hypot(c.x - x0, c.y - y0) || 1;
      Fx.kind('fuLeaf', { x: c.x, y: c.y, dx: (c.x - x0) / L, dy: (c.y - y0) / L, R: crit ? 32 : 22, seed: Math.round(rel * 43) & 1023, t0: rel + FLY, life: 0.5 });
      Fx.ring({ x: c.x, y: c.y, t0: rel + FLY, r0: 3, r1: crit ? 34 : 24, life: 0.28, ry: 0.9, tones: [LEAF[4], LEAF[3], LEAF[2]] });
      this.glow(V, c.x, c.y, 38, LIT.leaf, 0.32, rel + FLY, 0.2);
      return c;
    },
    coverFire(V, e, t0) {
      const v = V.of(e.from), tv = V.of(e.unit); if (!tv) return;
      if (!e.again && !(v && v.react && v.react.rel != null && Math.abs(v.react.rel - t0) < 0.12)) this.draw(V, e.from, t0);
      const c = this.arrow(V, e.from, e.unit, t0, this.wait(V, t0), e.crit);
      if (e.id === 'openShot') Fx.kind('fuAim', { x: c.x, y: c.y, shut: 0.2, t0: t0 + FLY - 0.2, life: 0.32 });
      this.land(V, e, t0 + FLY, V.dirOf(e.from), 'good', 4); Sfx.play('hitGood', this.wait(V, t0 + FLY));
    },
    openShot(V, e, t0) { this.coverFire(V, e, t0); },

    // ---- Fan the Flames
    fanFlames(V, e, t0) {
      const s = V.of(e.from), tv = V.of(e.unit); if (!s || !tv) return;
      const dir = V.dirOf(e.from), c = SigFx.body(V, e.unit), at = t0 + FF.hit, d = T => this.wait(V, T), sd = Math.round(t0 * 53) & 1023, w = clamp((tv.art.hitX || 6) + 30, 32, 52);
      if (!e.again) {
        s.react = { kind: 'fuFan', t0, dist: tv.x - dir * w - s.u.x, z: s.u.y - (tv.y + 1) };
        Fx.dust({ x: s.x, y: s.y, dir: -dir, n: 5, t0: t0 + 0.05 }); Sfx.play('dash', d(t0 + 0.04));
        for (let i = 0; i < 4; i++) Fx.kind('motes', { x: lerp(s.x, tv.x - dir * w, (i + 1) / 5), y: s.u.y - 4, w: 8, n: 3, tones: FIRE, t0: t0 + 0.06 + i * 0.035, life: 0.5 });
        Fx.dust({ x: tv.x - dir * w, y: tv.y, dir, n: 4, t0: t0 + IN }); Fx.dust({ x: s.x, y: s.y, dir: -dir, n: 4, t0: t0 + BK }); Sfx.play('step', d(t0 + BK));
      }
      Sfx.play('windB', d(at - 0.08)); Sfx.play('ignite', d(at - 0.02)); Sfx.play('hitClean', d(at));
      Fx.kind('fuFan', { x: c.x - dir * 12, y: c.y + 8, R: 54, dir, fl: e.again, seed: sd, t0: at - 0.03, life: 0.78 });
      Fx.sparks({ x: c.x, y: c.y, dx: dir * 0.6, dy: -1, n: 14, speed: 180, t0: at, tones: [FIRE[4], FIRE[3], FIRE[2]] });
      Fx.kind('motes', { x: c.x, y: c.y + 8, w: 30, n: 12, tones: FIRE, t0: at + 0.1, life: 0.9 });
      this.glow(V, c.x, c.y, 60, LIT.fire, 0.45, at, 0.34); V.shake = { t0: at, amp: 3.2, dir, len: 0.22 };
      this.land(V, e, at, dir, 'clean', 6);
    },
    // ---- Second Blade
    secondBlade(V, e, t0) {
      const s = V.of(e.from), tv = V.of(e.unit); if (!s || !tv) return;
      const dir = V.dirOf(e.from), c = SigFx.body(V, e.unit), at = t0 + SB.hit, d = T => this.wait(V, T), X = tv.x + dir * clamp((tv.art.hitX || 6) + 34, 36, 58), hx = s.u.x, hy = s.u.y;
      if (!e.again) {
        s.react = { kind: 'fuBlade', t0, dir, dist: X - hx, z: hy - (tv.y + 3) };
        Fx.kind('fuGone', { x: hx, y: hy, dir, seed: 3, t0: t0 + GO - 0.01, life: 0.22 }); Fx.kind('fuGone', { x: X, y: tv.y + 3, dir: -dir, seed: 7, t0: t0 + BACK - 0.01, life: 0.22 });
        Fx.dust({ x: X, y: tv.y + 3, dir, n: 6, t0: t0 + GO + 0.02 }); Fx.dust({ x: hx, y: hy, dir: -dir, n: 3, t0: t0 + BACK });
        Sfx.play('skate', d(t0 + GO)); Sfx.play('whoosh', d(t0 + BACK)); Sfx.play('ting', d(at - 0.05));
        Fx.kind('dGlint', { x0: X + dir * 14, y0: tv.y - 16, x1: X + dir * 30, y1: tv.y - 18, s: 7, T: VIO, t0: at - 0.12, life: 0.16 });
      }
      const a = (e.again ? 0.42 : -0.3) * dir; Sfx.play('windC', d(at - 0.02)); Sfx.play('hitClean', d(at + 0.02));
      Fx.kind('fuCut', { x: c.x, y: c.y, a, L: 58, t0: at - 0.02, life: 0.46 });
      Fx.sparks({ x: c.x, y: c.y, dx: Math.cos(a), dy: Math.sin(a), n: 8, speed: 220, t0: at, tones: ['#ffffff', VIO[3], VIO[2]] }); Fx.sparks({ x: c.x, y: c.y, dx: -Math.cos(a), dy: -Math.sin(a), n: 8, speed: 220, t0: at, tones: ['#ffffff', VIO[3], VIO[2]] });
      this.glow(V, c.x, c.y, 46, LIT.vio, 0.36, at, 0.2); this.land(V, e, at, dir, 'clean', 5);
    },
    // ---- Loose Magic
    looseMagic(V, e, t0) {
      const s = V.of(e.from), tv = V.of(e.unit); if (!s || !tv) return;
      const c = SigFx.body(V, e.unit), at = t0 + FOLLOW.looseMagic.hit, fly = 0.22, el = e.el || 'wisp', T = mfxTones(el), O = typeof EchoFx !== 'undefined' && (EchoFx.orbs(V, e.from, s, V.F.t) || []).find(o => o.el === el), from = O || { x: s.x + 8, y: s.y - 30 }, d = q => this.wait(V, q), G = MFX_LIT[el] || MFX_LIT.wisp;
      if (!e.again) s.react = { kind: 'fuEcho', t0 };
      Fx.ring({ x: from.x, y: from.y, t0: at - fly - 0.06, r0: 12, r1: 3, life: 0.12, ry: 1, tones: [T[4], T[3], T[2]] });
      Fx.kind('fuLoose', { x0: from.x, y0: from.y, x1: c.x, y1: c.y, bow: e.again ? -34 : 46, el, fly, seed: Math.round(t0 * 37) & 1023, t0: at - fly, life: fly + 0.6 });
      this.glow(V, from.x, from.y, 26, G, 0.3, at - fly, 0.14); this.glow(V, c.x, c.y, 50, G, 0.38, at, 0.24);
      Fx.ring({ x: c.x, y: c.y, t0: at, r0: 4, r1: 32, life: 0.32, ry: 0.9, tones: [T[4], T[3], T[2]] });
      Sfx.play('flare', d(at - fly)); Sfx.play(el === 'frost' ? 'frost' : 'hitGood', d(at)); this.land(V, e, at, V.dirOf(e.from), 'good', 5);
    },
    // ---- Answering Light
    answerLight(V, e, t0) {
      const s = V.of(e.from), tv = V.of(e.unit); if (!s || !tv) return;
      const c = SigFx.body(V, e.unit), at = t0 + FOLLOW.answerLight.hit, a = V.F.lastAct, by = a && a.actor.side === 'hero' ? V.of(a.actor) : s, d = q => this.wait(V, q), dir = V.dirOf(e.from);
      if (!e.again) { s.react = { kind: 'fuLight', t0 }; if (by) Fx.kind('fuUp', { x0: by.u.x, y0: by.u.y - (by.art.tall || 46) - 8, x1: tv.x, y1: Math.max(-20, tv.y - 150), t0: t0 + 0.02, life: at - 0.09 - t0 }); Sfx.play('bellHit', d(t0 + 0.05), 4); }
      const x = tv.x + (e.again ? dir * 9 : 0);
      Fx.kind('fuRay', { x, y1: tv.y + 1, t0: at - 0.09, life: 0.62 }); Fx.ring({ x, y: tv.y, t0: at, r0: 6, r1: 48, life: 0.42, ry: 0.28, tones: [SUN[4], SUN[3], SUN[2]] });
      Fx.kind('motes', { x, y: tv.y - 6, w: 26, n: 14, tones: SUN, t0: at + 0.05, life: 0.9 });
      this.glow(V, x, c.y, 70, LIT.gold, 0.5, at - 0.02, 0.36); Sfx.play('bellHit', d(at), 7); Sfx.play('hitGood', d(at)); this.land(V, e, at, dir, 'good', 5);
    },

    // everything an event sets off is timed from t0; the ones further down the row wait here for their turn
    on(V, e) {
      const t0 = e.t + (e.at || 0), tv = V.of(e.unit);
      if (tv && e.dmg) {
        const at = t0 + FOLLOW[e.id].hit;
        this.due(tv, at, e.dmg);
        // The engine queues the whole sequence in advance. Only the earliest
        // landing earns this, regardless of the order the events arrived in.
        if (firstEligible(V.F) && (!this.first || at < this.first.at)) {
          this.first = { at, wall: null, kind: e.from.kind, name: e.from.name, bench: !!e.bench, finale: !!e.finale };
        }
      }
      if (e.id === 'cutIn') return this.cutIn(V, e, t0);          // (all of a row at once: he goes from one to the next)
      const shot = e.id === 'openShot' || e.id === 'coverFire';
      if (e.at > 0) { if (shot && !e.again && !(this.rel != null && Math.abs(this.rel - t0) < 0.12)) this.q.push({ t0: t0 - LO, go: () => this.draw(V, e.from, t0) }); this.q.push({ t0, shot: shot ? e.from.id : null, go: () => this[e.id](V, e, t0) }); } else this[e.id](V, e, t0);
    },
    tick(V, t) {
      const F = V.F; if (!F) return;
      if (this.first && this.first.wall == null && t >= this.first.at) {
        if (firstEligible(F) && !document.hidden) {
          this.first.wall = App.wall;
          Sfx.play('firstFollow');
          rememberFirst();
        } else this.first = null;
      }
      const now = this.q.filter(p => t >= p.t0); if (now.length) { this.q = this.q.filter(p => t < p.t0); for (const p of now) p.go(); }
      if (this.guest && (!this.guest.react || t > this.guest.react.t0 + LO + GI)) { V.vis = V.vis.filter(v => v !== this.guest); this.guest = null; }
      this.party(V, t);
      const a = F.act; if (!a) return;
      if (a.actor.side === 'hero') {
        // an ally's move is done and on its way home: she is drawing already
        if (a.done && !a.fuAsked) { a.fuAsked = true; const s = fuShotAt(F, a), rel = s ? a.endT + s.at : null; this.rel = rel; if (s) { if (rel - LO > t) this.q.push({ t0: rel - LO, go: () => { if (!F.over || this.q.some(p => p.shot === s.w.id)) this.draw(V, s.w, rel); } }); else this.draw(V, s.w, rel); } }
      } else if (a.upLow && a.upLow.length && !a.done && !a.fuCover) {
        const b = a.blows.find(q => !q.def.beat), w = b && upCoverBy(F, a, b.tgt || a.target);
        if (w && b.L != null && t >= b.L - LO - FLY) {
          a.fuCover = true; const rel = Math.max(t, b.L - FLY); this.draw(V, w, rel, 'fuShC'); this.arrow(V, w, a.actor, rel, rel - t); Sfx.play('hitGood', rel - t + FLY);
        }
      }
    },

    // ---- what the whole party has on it
    // Ash has full Heat with Keep Warm: his fire is at everyone's feet for as long as it lasts
    // how far up Keep Warm's fire is (0 to 1): it comes up over half a second, and burns down as fast once the Heat is spent
    heat(t) { return this.hot ? smooth(clamp((t - this.hot - 0.15) / 0.5, 0, 1)) : this.cool && t < this.cool + 0.5 ? 1 - smooth((t - this.cool) / 0.5) : 0; },
    // the fire on one of them, drawn right before their body so it never trails behind (sprDraw, below)
    heatOn: null, body(g, st, x, y, o) { const H = this.heatOn, v = H && H.get(st); if (!v || !st.w || o.roll || (o.alpha != null && o.alpha < 0.6)) return; const on = this.heat(H.t), big = !!v.u.heatMax; g.save(); g.imageSmoothingEnabled = false; g.globalAlpha = on > 0.4 ? 1 : on > 0.2 ? 0.75 : 0.5; g.drawImage(heatPic(st, H.t, v.u.id, v.art.tall || 46, on, big, !!o.flip), Math.round(x) - HEAT_X, Math.round(y) - HEAT_Y); g.restore(); },
    warm: F => F.units.some(q => q.side === 'hero' && !q.down && q.heatMax && q.heat >= q.heatMax && q.mods && q.mods.upKeep),
    party(V, t) {
      const F = V.F, here = !(F.intro && t < F.intro.end) && !(V.arriving && V.arriving()), on = this.warm(F) && !F.over && (this.hot > 0 || here);          // (with Banked Fire he can start full: not before everyone is in)
      if (on && !this.hot) {
        this.hot = t; const h = F.units.find(q => q.side === 'hero' && q.heatMax && q.mods.upKeep), T = FIRE; if (!h) return;
        Fx.kind('fuWave', { x: h.x, y: h.y, R: 96, seed: 1, t0: t + 0.1, life: 0.55 }); this.glow(V, h.x, h.y - 20, 80, LIT.fire, 0.45, t + 0.1, 0.4); Sfx.play('ignite', 0.1); Sfx.play('flare', 0.15);
        for (const q of F.living('hero')) {
          const at = t + 0.12 + Math.hypot(q.x - h.x, q.y - h.y) * 0.0045;
          Fx.kind('motes', { x: q.x, y: q.y - 4, w: 16, n: 12, tones: T, t0: at, life: 0.8 }); Fx.ring({ x: q.x, y: q.y, t0: at, r0: 4, r1: 22, life: 0.34, ry: 0.3, tones: [T[4], T[3], T[2]] });
          V.num(q, null, 0, 'DAMAGE +' + Math.round(upParty(F, 'upKeep') * 100) + '%', 'word', at + 0.08);
        }
      }
      if (!on && this.hot) { this.cool = this.heat(t) > 0.5 ? t : 0; this.hot = 0; }
      if (this.hot && t >= (this.hotT || 0)) { this.hotT = t + 0.16; for (const q of F.living('hero')) { const v = V.of(q); if (!v) continue; this.glow(V, v.x, v.y - 10, 26, LIT.fire, 0.13, t, 0.22); if (hash2(Math.round(t * 6), q.id, 3) < 0.4) Fx.kind('motes', { x: v.x, y: v.y - 2, w: 12, n: 1, tones: FIRE, t0: t, life: 0.9 }); } } else if (!this.hot) this.hotT = 0;
      // Tess has her eye on them: a gust of leaves over the party as it starts
      const w = !F.over && fuTess(F), seen = fuAble(w) && !(F.intro && t < F.intro.end) && !(V.arriving && V.arriving()); if (seen && !this.watch) { this.watch = t; for (const q of F.living('hero')) if (q !== w) { Fx.kind('fuBlow', { x: q.x - 60, y: q.y - 26, w: 110, h: 34, n: 8, dir: 1, t0: t + 0.08 * (q.id % 3), life: 1.0, seed: 51 + q.id }); } }
      if (!seen) this.watch = 0;
    },
    // under them (back) and over them
    drawParty(V, q, t, back) {
      const F = V.F; if (!F) return;
      for (const u of F.units) {
        if (u.side !== 'hero' || u.down || u.off) continue; const v = V.of(u); if (!v || !v.p) continue; const x = v.x, y = v.y, up = Math.min(0, v.lift || 0);
        // (Keep Warm) the heat coming off each of them, and low fire round their feet while they stand on the ground
        // (Keep Warm) the heat coming off each of them, and low fire round their feet while they stand on the ground
        // (Keep Warm) the low fire round their feet, in front; the rest of it is drawn with their body (heatOn)
        const heat = back ? 0 : this.heat(t); if (heat) heatOff(q, x, y + up, t, u.id, v.art.tall || 46, false, heat, !!u.heatMax);
        if (this.watch && u !== fuTess(F)) {          // (a leaf of hers, round and round)
          const a = t * 1.25 + u.id * 2.1, s = Math.sin(a); if ((s < 0) === back) { const X = x + Math.cos(a) * 19, Y = y + s * 6 - 8 + up + Math.sin(t * 2 + u.id) * 2; pfLeaf(q, X, Y, a + Math.PI / 2 + Math.sin(t * 3) * 0.4, 7, 2, [LEAF[1], LEAF[2], LEAF[4]]); }
        }
        if (u.fuLit && !back) {          // (Celestia's light, over whoever she sang to)
          const X = Math.round(x + 1), Y = Math.round(y + up - (v.art.tall || 46) - 7 + Math.sin(t * 3 + u.id) * 1.5), k = 0.5 + 0.5 * Math.sin(t * 4.5), r = Math.round(3 + 2 * k); pfSpark(q, X, Y, r + 1, r + 1, SUN);
          for (let i = 0; i < 3; i++) { const b = t * 2 + i * TAU / 3; fxPx(q, Math.round(X + Math.cos(b) * 7), Math.round(Y + Math.sin(b) * 3), SUN[3]); }
        }
      }
    },

    // ---- the freeze: the follow-up that wins the fight stops the world on whoever did it
    freeze(V, e, at) { const c = SigFx.body(V, e.unit); this.frz = { e, at: at + 0.012, len: uiMotion() ? 0.55 : 0.2, real: null, x: c.x, y: c.y, kind: e.from.kind, T: { hero: FIRE, duelist: VIO, archer: LEAF, healer: SUN, mage: mfxTones(e.el) }[e.from.kind] || SUN }; V.shake = { t0: at + 0.05, amp: 7, dir: V.dirOf(e.from), len: 0.4 }; Fx.ring({ x: c.x, y: c.y, t0: at + 0.012, r0: 8, r1: 120, life: 0.5, ry: 0.6, tones: ['#ffffff', this.frz.T[3], this.frz.T[2]] }); Sfx.play('crack', this.wait(V, at)); Sfx.play('counter', this.wait(V, at)); },
    // how long the stop has been going (real seconds); null: it isn't
    held(t) { const z = this.frz; if (!z || t < z.at) return null; if (z.real == null) z.real = App.wall; const k = App.wall - z.real; return k < z.len ? k : null; },
    freezeBack(g, t) {
      const z = this.frz, k = this.held(t); if (k == null) return; const T = z.T;
      g.save(); g.globalAlpha = 0.93; g.fillStyle = '#07040a'; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2); g.globalAlpha = 1;
      if (!uiMotion()) { g.restore(); return; }
      if (k < 0.05) { g.fillStyle = '#ffffff'; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2); g.restore(); return; }          // (one white frame, then the dark)
      // streaks in at the point struck, redrawn twelve times a second
      const f = Math.floor(k * 14); for (let i = 0; i < 46; i++) { const a = i / 46 * TAU + hash2(i, f, 1) * 0.12, r0 = 46 + 60 * hash2(i, f, 2), r1 = r0 + 70 + 190 * hash2(i, f, 3), w = hash2(i, f, 4) < 0.3 ? 2 : 1; g.fillStyle = i % 4 ? T[1] : T[2]; for (let r = r0; r < r1; r += 1.2) g.fillRect(Math.round(z.x + Math.cos(a) * r), Math.round(z.y + Math.sin(a) * r * 0.8), w, w); }
      g.restore();
    },
    freezeUI(t) {
      const z = this.frz;
      if (!z || z.real == null || typeof PairScene === 'undefined' || !PairScene.drawCutin) return;
      const k = App.wall - z.real, motion = uiMotion();
      if (k > z.len + 0.12) return;
      PairScene.drawCutin(motion ? k : 0.16, [0, z.kind, z.len + 0.12, { y: 26, side: -1 }], { t0: 0 });
      if (!motion || k > 0.08 && k < z.len + 0.04) {
        const s = 'FOLLOW-UP!', w = lettersOf(s, FONT_E, 1).w * 2;
        popWord(UI.g, s, Math.round((AW - w) / 2), 79, 2, motion ? (k - 0.06) * 1.6 : 0.5, CREAM, null, { outline: INK });
      }
    },

    // the trail he leaves in the air: violet copies of where he just was
    trail(V, g, t) {
      const v = V.vis.find(q => q.react && /^fuCutM?\d/.test(q.react.kind)); if (!v) return;
      const q = t - v.react.t0; if (!leaping(q, v.react.n)) return;
      for (let k = 3; k >= 1; k--) {
        const tt = t - k * 0.028, s = this.st[k - 1]; if (tt < v.react.t0 + UP) continue;
        const R = V.reactAt(v, tt), key = Object.values(R.p).map(n => Math.round(n * 2)).join();
        if (s.key !== key) { s.key = key; v.art.draw(R.p, s, { tint: { color: v.art.ghostTint || '#5a2ab8', a: 0.7 } }); }
        sprDraw(g, s, v.u.x + R.dx, v.u.y - R.dz + R.dy, { flip: (R.p.fl || 0) > 0.5, alpha: 0.5 - k * 0.12 });
      }
    },
  };
  window.FollowFx = FollowFx;

  // the number says FOLLOW-UP: CLEAN and GOOD are for a button pressed in time, and there is no button here
  const spec = Nums.spec; Nums.spec = function (kind, by) { const r = spec.call(this, kind === 'follow' ? 'clean' : kind === 'followS' ? 'good' : kind, by); return kind === 'follow' || kind === 'followS' ? Object.assign({}, r, { tag: 'FOLLOW-UP', tagTone: 'gold' }) : r; };

  const safe = f => { try { return f(); } catch (err) { console.error(err); return undefined; } };
  const rat = View.reactAt, on = View.on, up = View.update, draw = View.draw, reset = View.reset, dfx = View.drawFx, slow = View.drawSlowBack, rate = View.rate, pui = PartyFx.drawUI;
  View.reactAt = function (v, t) { const r = rat.call(this, v, t); if (r && r.p && r.p.air && v.react && /^fu(Cut|Blade)/.test(v.react.kind)) r.dy += r.p.air; return r; };
  View.on = function (e) { if (e.type === 'follow') { safe(() => FollowFx.on(this, e)); return; } if (e.type === 'fuLit') { safe(() => { const u = e.unit; Fx.kind('motes', { x: u.x, y: u.y - 20, w: 14, n: 8, tones: SUN, t0: e.t + 0.1, life: 0.8 }); }); return; } return on.call(this, e); };
  View.update = function (t) { const r = up.call(this, t); safe(() => FollowFx.tick(this, t)); return r; };
  const spr0 = sprDraw; sprDraw = function (g, st, x, y, o = {}) { if (FollowFx.heatOn) safe(() => FollowFx.body(g, st, x, y, o)); return spr0(g, st, x, y, o); };
  View.draw = function (g, t) {
    FollowFx.heatOn = null; if (FollowFx.heat(t) && this.F) { const H = FollowFx.heatOn = new Map(); H.t = t; for (const v of this.vis) if (v.u.side === 'hero' && !v.u.down && !v.u.off) H.set(v.st, v); }
    safe(() => FollowFx.trail(this, g, t)); safe(() => Lens.chunky(q => FollowFx.drawParty(this, q, t, true))); return draw.call(this, g, t); };
  View.drawFx = function (q, t) { const r = dfx.call(this, q, t); safe(() => FollowFx.drawParty(this, q, t, false)); return r; };
  View.drawSlowBack = function (g, t) { const r = slow.call(this, g, t); safe(() => FollowFx.freezeBack(g, t)); return r; };
  View.rate = function (t) { return FollowFx.held(t) != null ? 0 : rate.call(this, t); };
  View.reset = function (F) { FollowFx.reset(); return reset.call(this, F); };
  PartyFx.drawUI = function (t) { const r = pui.call(this, t); safe(() => FollowFx.firstUI(t)); safe(() => FollowFx.freezeUI(t)); return r; };
})();
