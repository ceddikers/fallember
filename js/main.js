'use strict';
// The game page: the real-time clock that drives the engine, input, the HUD and the options window.

const App = {
  canvas: null, ctx: null, F: null, seed: 1,
  last: 0, acc: 0, wall: 0, hold: false, uiT: 0, live: false,   // uiT: the interface's clock (UIA), never paused      // hold: the checking tools freeze the clock with this
  sync: { real: 0, fight: 0, rate: 1 },   // a moment when the fight clock's exact time was known, and how fast it ran
  overAt: 0, fight: 'tuskers',
  screen: 'fight',     // 'fight', 'run' (the screens between a run's fights, run.js) or 'town' (town.js)
  backTo: 'run',       // where a practice fight goes back to when it is over: 'run' (the map) or 'town' (the Yard)
  fieldPick: null,     // (v0.39.0) a field picked in Options for practice fights; null: the usual one
  runKind: null,       // the kind of node a run's fight came from ('fight', 'elite', 'boss'); null: a practice fight
};
const FIGHT_ORDER = ['golem', 'tuskers', 'pack', 'shell'];          // (v0.25.0: 4 is the shell beast; the party is whoever is with him)

// A practice fight (the 1 2 3 keys): outside the run, and back to the run's map when it is over.
// (2026-12-13) how much later the telegraph of a row of keys sets out (engine.js readRoom), by the player's setting
function readTime() { return Settings.prep === 'off' ? 0 : Settings.prep === 'short' ? 0.4 : 0.75; }
function newFight() {
  if (App.fight === 'drill') return YardDrill.retry();
  App.runKind = null;
  const def = FIGHTS[App.fight];          // (a spar with one of the roster: that one stands with him)
  const P = def.with ? [def.with] : partyOf().slice(0, PARTY_MAX), bench = def.with ? [] : ROSTER.filter(k => rosterOpen(k) && !P.includes(k));          // (v0.50.0: everyone joined goes; two on the stage)          // (v0.38.0) the rest wait on the bench
  // (v0.62.0) a practice fight starts with every ultimate ready, so they can be tried
  const d = withParty(def, P.map(kind => ({ kind })), bench.map(kind => ({ kind }))), full = h => Object.assign({}, h, { od: OD_MAX });
  beginFight(Object.assign({}, d, { heroes: d.heroes.map(full), bench: (d.bench || []).map(full) }), App.seed, {});
  App.F.pouch = pouchFill(App.F.mods);
}
// A fight of the run: its hero carries the run's health; the run's boons change it.
function startRunFight(def, seed, mods, kind) {
  if (kind === 'elite' || kind === 'boss') def = { ...def, encounterTier: kind };
  FIGHTS.run = def; App.fight = 'run'; App.runKind = kind;
  beginFight(def, seed, mods);
}
function beginFight(def, seed, mods) {
  const faded = typeof Cutscene !== 'undefined' && Cutscene.leaving?.faded;
  const snap = faded ? null : introSnap();
  uiClearTargets();
  cancelMapDrag();
  if (typeof fieldFor === 'function') Stage.use(!App.runKind && App.fieldPick ? App.fieldPick : fieldFor(def, App.runKind));          // (v0.36.0) where it happens (v0.39.0: practice can pick one)
  if (def.bench && def.bench.length && App.runKind !== 'lesson') def = { ...def, swapHit: true };
  App.F = makeFight(def, { seed, windows: Settings.windows, hold: Math.max(0, Settings.offset) / 1000, mods, readT: readTime() });
  App.F.firstTry = (kind, id) => !App.auto && App.runKind !== 'lesson' && !(Bank.story.tried && Bank.story.tried[kind + ':' + id]);          // (v0.59.1) a move's first try is forgiving
  App.acc = 0; App.overAt = 0; App.screen = 'fight'; App.lvGiven = false; LevelShow.on = false;
  View.reset(App.F); Fx.clear(); Menu.reset();
  if (typeof hdPrepare === 'function' && App.F.units.some(u => u.kind === 'handR')) {
    try { hdPrepare(); } catch (err) { console.warn('Hand effects preparation skipped', err); }
  }
  introStart(App.F, snap, faded);
}

// (v0.34.0) Into a fight. All on the fight clock, so Options pauses it like the rest of the fight.
// Motion: Reduced: only a short fade from black.
// (2026-12-13, the user: "i think that pattern of zoom into screen breaking is weird, can we change it?") No zoom and no
// sword cuts now. The old screen stays still and burns away like paper: the fire catches at the stop that was chosen and
// eats outward, and the fight is already there behind it, on one motion from start to end. The camera, a little close on
// the foes, eases out as it opens. The interface slides in last, and only then does the first turn come.
// burn: when the fire catches; gone: when the last corner is eaten; open: the first foe comes on
const INTRO = { burn: 0.06, gone: 1.2, open: 0.75, hud: 1.6, end: 2.05 };
function introSnap() {
  const c = App.canvas;
  if (!c || !App.live || !uiMotion() || !c.width) return null;
  try { const s = document.createElement('canvas'); s.width = c.width; s.height = c.height; s.getContext('2d').drawImage(c, 0, 0); return s; } catch (e) { return null; }
}
function introStart(F, snap, faded = false) {
  App.fresh = 0; App.fieldHeld = false;
  if (!App.live) return;          // (the checking tools start their fights straight away)
  if (!uiMotion()) { F.intro = { reduced: true, end: 0.4 }; F.gapT = 0.4; return; }
  const boss = F.units.find(u => u.side === 'enemy' && (KITS[u.kind].boss || (ARRIVE[u.kind] && ARRIVE[u.kind].star)));          // (plan 30: or a star entrance, the Rival's)
  if (boss) { bossIntroStart(F, snap, boss, faded); return; }
  F.intro = Object.assign({ snap, from: App.burnFrom || [0.5, 0.5] }, INTRO);
  F.gapT = Math.max(INTRO.end, arriveStart(F, INTRO.open + 0.1)) + 0.15;
  App.fresh = 2;
  if (snap) F.intro.cues = [[INTRO.burn, 'ignite'], [INTRO.burn + 0.05, 'introBurn']];
}
// Keep each sound on the fight clock through pauses and fast-forward.
function introTick(I, t) {
  if (!I) return;
  while (I.cues?.length && t >= I.cues[0][0]) Sfx.play(I.cues.shift()[1]);
  if (I.snap && t >= (I.boss ? I.fall : I.gone + 0.25)) I.snap = I.soft = I.B = null;
}

// (v0.35.0) A boss gets its own way in, after FFX (a boss fight comes on with a slow blur, not the shatter) and
// Expedition 33 (the world turns dreamlike before the fight). The user: "i want the boss fight to have a special
// transition".
//   0.0-1.1  the build: the screen it came from pushes in, blurs and darkens from the edges, on two heartbeats;
//   1.1      (v0.40.0) the screen twists into a spinning blur that burns out to white, like FFX;
//   1.6      the light opens close on the boss, which rears and roars (its own roar poses, if it has them);
//   3.1-4.5  the camera pulls back to the whole field; its name banner comes in, then the interface, then
//            the first turn.
const BOSS_INTRO = { slash: 1.1, fall: 2.1, open: 1.6, sweep: 2.1, pull: 3.1, hud: 4.2, end: 4.5 };          // (v0.40.0: slash is now when the swirl starts)
// how each boss roars on the way in: poses from its own art ([time, pose, ease-in, ease]) and its sound
const BOSS_ROAR = {
  shellbeast: { keys: [[1.95, 'Uroar1', 0.35], [2.55, 'Uroar', 0.45, 'out'], [3.4, 'UroarF', 0.5], [4.2, null, 0.5]], sfx: 'sbRoar', at: 2.6 },
};
function bossIntroStart(F, snap, boss, faded = false) {
  const I = F.intro = Object.assign({ snap, boss: true, foe: boss }, BOSS_INTRO);
  // An animated scene already went to black. Open directly onto the boss
  // instead of spending the heartbeat and vortex on an empty picture.
  if (faded) {
    I.lead = I.open - 0.14;
    for (const k of ['open', 'fall', 'sweep', 'pull', 'hud', 'end']) I[k] -= I.lead;
  }
  // (plan 30) a boss with its own entrance: it plays as the light opens, and the pull back waits for it
  const BA = ARRIVE[boss.kind];
  if (BA) { const late = Math.max(0, I.open + 0.05 + BA.len + 0.25 - I.pull); I.pull += late; I.hud += late; I.end += late; }
  const last = arriveStart(F, I.open + 0.05, boss);
  F.gapT = Math.max(I.end, last) + 0.65;
  const R = BA ? null : BOSS_ROAR[boss.kind];
  App.fresh = 2;
  I.cues = snap ? [[0.05, 'thud'], [0.55, 'thud'], [I.slash, 'whoosh'], [I.slash + 0.25, 'whoosh'], [I.open - 0.03, 'ultBoom']] : [];
  if (!BA) {
    const at = R ? R.at - (I.lead || 0) : I.open + 0.4;
    I.cues.push([at, R ? R.sfx : 'thud']);
    View.shake = { t0: at + 0.1, amp: 2, len: 0.6 };
  }
}
// (plan 30) When each foe comes on: the first at t0 (the boss, if there is one, first of all), the rest 0.24 s apart.
// A foe with no entrance of its own is simply there. A foe that drops in later (the Hunter) keeps its own way in.
// Returns when the last one is in place.
function arriveStart(F, t0, first) {
  F.arrive = {};
  let end = t0, i = 0;
  const foes = F.units.filter(u => u.side === 'enemy' && ARRIVE[u.kind] && !KITS[u.kind].dropsIn && !u.off);
  if (first) foes.sort((a, b) => (b === first) - (a === first));
  for (const u of foes) { const s = t0 + 0.24 * i++; F.arrive[u.id] = s; end = Math.max(end, s + ARRIVE[u.kind].len); }
  return end;
}
// The boss's pose on the way in, or null (View.poseOf asks).
function bossIntroPose(F, v, t) {
  const I = F && F.intro, R = I && I.boss && v.u === I.foe && !ARRIVE[v.u.kind] && BOSS_ROAR[v.u.kind];
  if (!R || t >= I.end) return null;
  const A = v.art, K = R.keys.map(k => ({ t: k[0], pose: k[1] || A.rest, in: k[2], ease: k[3] }));
  return Object.assign({}, poseAt(K, A.poses, A.rest, t + (I.lead || 0)));
}
// The camera on the way in to a boss: close on it as the dark opens, drifting in as it roars, then all the way out.
function bossIntroCam(F, t) {
  const I = F.intro, b = I.foe, k = smooth(clamp((t - I.pull) / (I.end - I.pull), 0, 1)), drift = clamp((t - I.open) / (I.pull - I.open), 0, 1);
  const C = (ARRIVE[b.kind] && ARRIVE[b.kind].cam) || {}, hx = b.x + (C.dx == null ? -34 : C.dx), hy = b.y + (C.dy == null ? -64 : C.dy);          // (plan 31) a big boss's own framing
  return { z: lerp(lerp(1.6, 1.75, drift) * (C.z || 1), 1, k), x: lerp(hx, AW / 2, k), y: lerp(hy, AH / 2, k) };
}
// The build and the great slash, on the real canvas.
function bossIntroDraw(g, F, t) {
  // (v0.40.0) No slash any more. The user: "i think boss transition doesnt need the slash but an entirely different
  // transition like the ffx blur". FFX twists the world into a spinning blur that burns out to white, and the battle
  // comes out of the light. Here:
  //   0.0-1.1  the build: two heartbeats, the screen pushing in, the dark closing from the edges (as before);
  //   1.1-1.6  the swirl: the old screen spins and stretches into a vortex of blurred copies round the middle,
  //            faster and brighter, until it burns out to a white flash;
  //   1.6-2.1  the boss's field comes out of the flash, the last of the vortex flung outward and fading.
  const I = F.intro;
  if (!I.snap || t >= I.fall) return;
  const W = g.canvas.width, H = g.canvas.height, u = H / 720;
  // a soft copy of the old screen (a quarter size, scaled back up, so it blurs for free)
  if (!I.soft) { const c = document.createElement('canvas'); c.width = Math.max(1, W >> 2); c.height = Math.max(1, H >> 2); const q = c.getContext('2d'); q.imageSmoothingEnabled = true; q.drawImage(I.snap, 0, 0, c.width, c.height); I.soft = c; }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true;
  const b = clamp(t / I.slash, 0, 1), beat = q => Math.exp(-Math.max(0, t - q) * 9) * (t >= q ? 1 : 0);
  const pulse = beat(0.05) + beat(0.55) * 1.3, z0 = 1 + 0.06 * b * b + 0.012 * pulse;
  const sw = clamp((t - I.slash) / (I.open - I.slash), 0, 1), out = clamp((t - I.open) / (I.fall - I.open), 0, 1);
  const spin = Math.pow(sw, 2.2) * 1.5 + out * 0.9, grow = Math.pow(sw, 2) * 0.5 + out * out * 1.6;
  const copy = (img, a, ang, sc) => {
    g.save(); g.globalAlpha = a; g.translate(W / 2, H / 2); g.rotate(ang); g.scale(z0 * sc, z0 * sc); g.translate(-W / 2, -H / 2);
    g.drawImage(img, 0, 0, W, H); g.restore();
  };
  if (out <= 0) {
    // the base: sharp at first, going soft as the swirl takes it
    copy(I.snap, 1, 0, 1);
    const soft = clamp(b * b * 0.5 + sw * 1.2, 0, 1);
    if (soft > 0) copy(I.soft, soft, 0, 1);
  }
  // the vortex: copies turned and stretched further round the middle, each a little fainter; they light up as it goes
  if (sw > 0) {
    const N = 14, fade = Math.pow(1 - out, 2.5);
    for (let i = 1; i <= N; i++) {
      const k = i / N;
      copy(I.soft, (0.55 * (1 - k) + 0.12) * fade * Math.min(1, sw * 3), spin * k * (i % 2 ? 1 : 0.85), 1 + grow * k);
    }
    g.globalCompositeOperation = 'lighter';
    for (let i = 1; i <= 5; i++) copy(I.soft, 0.18 * Math.pow(sw, 1.5) * Math.pow(1 - out, 3) * (1 - i / 6), -spin * 0.6 * i / 5, 1 + grow * (0.3 + i * 0.15));
    g.globalCompositeOperation = 'source-over';
  }
  // the dark from the edges during the build, easing off as the light comes
  const dk = Math.min(1, 0.35 + 0.6 * b + 0.15 * pulse) * (1 - sw);
  if (dk > 0.01) {
    const r = g.createRadialGradient(W / 2, H / 2, H * lerp(0.9, 0.18, b), W / 2, H / 2, H * lerp(1.3, 0.75, b));
    r.addColorStop(0, 'rgba(11,8,9,0)'); r.addColorStop(1, 'rgba(11,8,9,' + dk.toFixed(3) + ')');
    g.fillStyle = r; g.fillRect(0, 0, W, H);
  }
  // the burn to white at the vortex's heart, then the flash fading off the boss's field
  const white = out > 0 ? Math.pow(1 - out, 3) * 0.95 : Math.pow(sw, 3) * 0.95;
  if (white > 0.01) {
    const r = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, H * (0.3 + sw * 0.9 + out));
    r.addColorStop(0, 'rgba(255,250,236,' + white.toFixed(3) + ')'); r.addColorStop(0.6, 'rgba(255,224,190,' + (white * 0.85).toFixed(3) + ')'); r.addColorStop(1, 'rgba(230,200,190,' + (white * 0.6).toFixed(3) + ')');
    g.fillStyle = r; g.fillRect(0, 0, W, H);
  }
  void u;
  g.restore();
}
// How far the interface is put away by the opening: 1 until it slides in, then 0.
function introHide(F, t) {
  const I = F && F.intro;
  if (!I) return 0;
  if (I.reduced) return t < 0.3 ? 1 : 0;
  return 1 - easeOut((t - I.hud) / (I.end - I.hud));
}
// The camera's sweep: a zoom and the point it is on, or null once it is out.
function introCam(F, t) {
  const I = F && F.intro;
  if (!I || I.reduced || t >= I.end) return null;
  if (I.boss && ARRIVE[I.foe.kind] && ARRIVE[I.foe.kind].own) return null;          // (plan 50) an entrance with a camera of its own
  if (I.boss) return bossIntroCam(F, t);
  const k = smooth(clamp((t - 0.2) / (I.end - 0.2), 0, 1)), foes = F.units.filter(u => u.side === 'enemy');
  const fx = foes.length ? foes.reduce((s, u) => s + u.x, 0) / foes.length : AW / 2;
  const x0 = lerp(AW / 2, fx, 0.6), y0 = FIGHT_Y - 40;
  return { z: lerp(1.16, 1, k), x: lerp(x0, AW / 2, k), y: lerp(y0, AH / 2, k) };
}
// The dark over the stage, lifting as the fire opens on it (on the interface layer).
function introDrawUI(F, t) {
  const I = F && F.intro;
  if (!I || t >= (I.reduced ? I.end : 0.9)) return;
  if (I.boss) {
    if (I.lead && t < I.fall) uiBox(0, 0, AW, AH, 'rgba(5,4,10,' + (1 - smooth(t / I.fall)).toFixed(3) + ')');
    return;
  }
  if (I.reduced) { uiBox(0, 0, AW, AH, 'rgba(11,8,9,' + (1 - smooth(t / I.end)).toFixed(3) + ')'); return; }
  uiBox(0, 0, AW, AH, 'rgba(11,8,9,' + ((I.snap ? 0.6 : 1) * (1 - smooth(clamp((t - 0.2) / 0.7, 0, 1)))).toFixed(3) + ')');
}
// The ember colour of a burning edge as it cools: heat 1 (just lit) to 0 (cold).
function emberAt(heat) {
  const S = [[0, [40, 14, 10]], [0.3, [120, 30, 16]], [0.55, [200, 64, 28]], [0.8, [255, 122, 42]], [1, [255, 210, 130]]];
  for (let i = 1; i < S.length; i++) if (heat <= S[i][0]) { const k = (heat - S[i - 1][0]) / (S[i][0] - S[i - 1][0]); return 'rgb(' + S[i - 1][1].map((v, c) => Math.round(v + (S[i][1][c] - v) * k)).join() + ')'; }
  return 'rgb(255,210,130)';
}
// The old screen burning away, over everything, on the page's own canvas. Worked out a game pixel at a time:
//   reach   how late the fire gets to each pixel: its distance from where it caught, made ragged (kept for the whole burn);
//   R       how far the fire has eaten. reach < R: gone, the fight shows. Past it: the burning rim, then char, then the
//           paper browning ahead of the fire, then the old screen as it was.
//   tongues the rim is one sheet of fire: above it, as high as the rising noise lets it, it licks up over what is there.
const BURN_N = 128, BURN_COL = [0xffc8f0ff, 0xff68c8ff, 0xff2c80ff, 0xff1a3ece, 0xeb121a70];          // (the fire's colours, hottest first, as ABGR)
function burnNoise() {          // a tile of soft noise, 0 to 1
  if (burnNoise.T) return burnNoise.T;
  const T = new Float32Array(BURN_N * BURN_N);
  for (const [c, a] of [[8, 0.5], [16, 0.3], [32, 0.2]]) for (let y = 0; y < BURN_N; y++) for (let x = 0; x < BURN_N; x++) {
    const u = x * c / BURN_N, v = y * c / BURN_N, i = Math.floor(u), j = Math.floor(v), p = smooth(u - i), q = smooth(v - j), h = (a2, b2) => hash2(a2 % c, b2 % c, 170 + c);
    T[y * BURN_N + x] += a * lerp(lerp(h(i, j), h(i + 1, j), p), lerp(h(i, j + 1), h(i + 1, j + 1), p), q);
  }
  burnNoise.L = T.map(v => Math.pow(v, 1.6));          // (how high the tongues get)
  return (burnNoise.T = T);
}
function burnStart(I, W, H) {
  const u = Math.max(1, view.s * APX), w = Math.ceil(W / u), h = Math.ceil(H / u), N = burnNoise(), M = BURN_N - 1, cx = I.from[0] * W / u, cy = I.from[1] * H / u;
  const reach = new Float32Array(w * h); let far = 0;
  // (gentle enough that the fire never jumps ahead of itself: one unbroken edge, no loose flecks)
  for (let y = 0; y < h; y++) {
    const dy = (y - cy) * 1.15, q = (y & 3) / 4, r0 = ((y >> 2) & M) * BURN_N, r1 = (((y >> 2) + 1) & M) * BURN_N, rf = (y & M) * BURN_N;
    for (let x = 0; x < w; x++) {
      const d = Math.sqrt((x - cx) * (x - cx) + dy * dy), a = (x >> 2) & M, a1 = (a + 1) & M, p = (x & 3) / 4;
      const top = N[r0 + a] + (N[r0 + a1] - N[r0 + a]) * p, bot = N[r1 + a] + (N[r1 + a1] - N[r1 + a]) * p, n = top + (bot - top) * q - 0.5, f = N[rf + (x & M)] - 0.5;
      const r = d + (n * 84 + f * 5) * Math.min(1, d / 90 + 0.08);
      reach[y * w + x] = r; if (r > far) far = r;
    }
  }
  const c = () => { const q = document.createElement('canvas'); q.width = w; q.height = h; return q; }, hole = c(), fire = c(), hi = new ImageData(w, h), fi = new ImageData(w, h);
  return { u, w, h, reach, far, hole, fire, hg: hole.getContext('2d'), fg: fire.getContext('2d'), hi, fi, hp: new Uint32Array(hi.data.buffer), fp: new Uint32Array(fi.data.buffer), paper: null };
}
function introBurnDraw(g, F, t) {
  const I = F && F.intro;
  if (I && I.boss) { bossIntroDraw(g, F, t); return; }
  if (!I || I.reduced || !I.snap || t >= I.gone + 0.25) return;
  const W = g.canvas.width, H = g.canvas.height;
  if (!I.B || I.B.W !== W || I.B.H !== H) { I.B = burnStart(I, W, H); I.B.W = W; I.B.H = H; }
  const B = I.B, { w, h, reach } = B, N = burnNoise.L, M = BURN_N - 1, k = clamp((t - I.burn) / (I.gone - I.burn), 0, 1);
  const R = -6 + (B.far + 10) * Math.pow(k, 1.75), A = B.hp, P = B.fp, rise = Math.round(t * 85), big = 0.35 + 0.65 * smooth(k * 3), brown = 225 * smooth(t / 0.3), charA = Math.min(245, brown * 1.1);
  const C = BURN_COL, char = (charA << 24 | 0x0b0d1a) >>> 0;
  for (let y = 0, i = 0; y < h; y++) {
    const row = (((y + rise) >> 1) & M) * BURN_N;
    for (let x = 0; x < w; x++, i++) {
      const d = reach[i] - R;
      A[i] = d < 0 ? 0xff000000 : 0;
      if (d > 70 || d < -60) { P[i] = 0; continue; }
      // the fire: the rim itself, and the tongues above it (is the rim within reach below this pixel?)
      let heat = 1.15 - (d + 1 < 0 ? -d - 1 : d + 1) / 5; if (heat < 0) heat = 0;
      if (heat < 0.87) {
        const L = ((3 + 34 * N[row + ((x * 2) & M)]) * big + 0.5) | 0;
        if (y + L < h) {
          const e = reach[i + L * w] - R, ae = e < 0 ? -e : e;
          if ((e < 0) !== (d < 0)) { const q = ae / ((d < 0 ? -d : d) + ae) * 0.95; if (q > heat) heat = q; }
          else if (ae < 3 && heat < 0.2) heat = 0.2;
        }
      }
      if (heat > 0.1) P[i] = heat > 0.86 ? C[0] : heat > 0.66 ? C[1] : heat > 0.42 ? C[2] : heat > 0.22 ? C[3] : C[4];
      else if (d < 0) P[i] = 0;
      else if (d < 12) P[i] = char;                                                                       // char
      else { const b = 1 - (d - 12) / 58; P[i] = ((brown * b * b) << 24 | 0x0a122e) >>> 0; }              // the paper browning ahead of the fire
    }
  }
  B.hg.putImageData(B.hi, 0, 0); B.fg.putImageData(B.fi, 0, 0);
  if (!B.paper) { B.paper = document.createElement('canvas'); B.paper.width = W; B.paper.height = H; }
  const p = B.paper.getContext('2d'); p.globalCompositeOperation = 'source-over'; p.imageSmoothingEnabled = false;
  p.drawImage(I.snap, 0, 0); p.globalCompositeOperation = 'destination-out'; p.drawImage(B.hole, 0, 0, w * B.u, h * B.u);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false;
  g.drawImage(B.paper, 0, 0);
  g.drawImage(B.fire, 0, 0, w * B.u, h * B.u);
  // its light on both sides of the rim, soft (the fire again, small and blurred)
  if (!B.glow) { B.glow = document.createElement('canvas'); B.glow.width = w >> 4; B.glow.height = h >> 4; }
  const q = B.glow.getContext('2d'); q.globalCompositeOperation = 'copy'; q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(B.fire, 0, 0, B.glow.width, B.glow.height);
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.imageSmoothingEnabled = true; g.drawImage(B.glow, 0, 0, w * B.u, h * B.u);
  g.restore();
}

// (v0.32.0) fullscreen, from Options or F
function toggleFullscreen() {
  try {
    if (document.fullscreenElement) { unlockEsc(); document.exitFullscreen(); }
    else { const p = document.documentElement.requestFullscreen(); if (p && p.then) p.then(lockEsc, () => {}); else lockEsc(); }
  } catch (e) {}
}
// (v0.56.0) in fullscreen, Escape belongs to the game: a quick tap opens menus; holding Escape (about 2 s) still leaves
// fullscreen, as do F and the Options entry. Keyboard Lock works in Chrome and Edge; other browsers keep their usual Escape.
function lockEsc() { try { if (navigator.keyboard && navigator.keyboard.lock) navigator.keyboard.lock(['Escape']).catch(() => {}); } catch (e) {} }
function unlockEsc() { try { if (navigator.keyboard && navigator.keyboard.unlock) navigator.keyboard.unlock(); } catch (e) {} }
document.addEventListener('fullscreenchange', () => { if (document.fullscreenElement) lockEsc(); else unlockEsc(); });
// (v0.32.0) the game goes quiet while the page is hidden, and comes back with it, if the player asked for that
// (2026-12-13: Settings.bgQuiet, off unless chosen; it was bgMute, on by default, so old saves start at the new default)
function bgMute() { const ac = Sfx.ac; if (!ac) return; if (document.hidden && Settings.bgQuiet) ac.suspend(); else if (ac.state === 'suspended') ac.resume(); }
function resize() {
  const c = App.canvas, dpr = window.devicePixelRatio || 1;
  c.width = Math.max(1, Math.round(window.innerWidth * dpr)); c.height = Math.max(1, Math.round(window.innerHeight * dpr));
  view.s = Math.min(c.width / VW, c.height / VH);
  view.ox = Math.round((c.width - VW * view.s) / 2); view.oy = Math.round((c.height - VH * view.s) / 2);
  setCursor(c);
}

// The fight clock's time at a real timestamp (a key event's own), less the player's timing offset.
function fightTimeOf(ts) {
  if (!(Math.abs(ts - performance.now()) < 2000)) ts = performance.now();      // a browser with odd event clocks
  // (in a counter's slow motion the fight clock runs slower than real time, and a press is placed by it)
  // (v0.56.1) the offset is real time (the player's screen and keyboard), so it goes onto the fight clock at its rate:
  // at a slower battle speed it used to take off more than the player set (+40 ms counted as 55 ms at Slow)
  const rate = App.sync.rate || 1;
  return App.sync.fight + (ts - App.sync.real) / 1000 * rate - Settings.offset / 1000 * rate;
}

// (v0.39.1) The bars round the picture, when the window is not 16:9, are cleared every frame. Nothing did before, so
// the opening's cuts and fire (drawn over the whole window) left stale embers there: "what is the weird orange stuff".
function clearBars() {
  const c = App.canvas, g = App.ctx, w = Math.round(VW * view.s), h = Math.round(VH * view.s);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#05040a';
  if (view.oy > 0) { g.fillRect(0, 0, c.width, view.oy); g.fillRect(0, view.oy + h, c.width, c.height - view.oy - h); }
  if (view.ox > 0) { g.fillRect(0, 0, view.ox, c.height); g.fillRect(view.ox + w, 0, c.width - view.ox - w, c.height); }
  g.restore();
}
// (v0.56.0) Holding Space (the act key, or the pad's A) runs the fight FF_RATE times as fast while nothing in it can be
// pressed: between turns, a fighter walking home after their last blow, the intro, and the victory once it is over.
// It drops back to the battle speed the moment an attack begins, so a held key never costs a block or a press.
const FF_RATE = 3;
// (v0.56.0) Talk that plays itself: with Auto text on, a line typed out moves on after a reading pause; holding Space
// (past a tap) skips along a line every FF_TALK seconds. For cutscenes and the campfire's lines (its scripted first
// night already runs on its own clock; held, it skips the same way).
const FF_TALK = 0.18;
function talkTick() {
  const cut = App.screen === 'cutscene' && Cutscene.P, camp = App.screen === 'run' && RunUI.mode === 'rest' && typeof CampTalk !== 'undefined' && CampTalk.on;
  if (!cut && !camp || gameWindowOpen() || Coach.on || screenInputCovered()) return;
  if (camp && CampTalk.beats?.advance) { CampTalk.gestureTick(); return; }
  // Auto text and a held advance button must leave bond answers to the player.
  if (camp && CampTalk.kind === 'talk' && CampTalk.lines[CampTalk.i]?.ask) return;
  const press = () => { App.talkAt = App.wall; if (cut) Cutscene.key('Space'); else CampTalk.key('Space'); };
  if (App.actHeld && App.wall - (App.actDownAt || 0) > 0.4) { if (App.wall - (App.talkAt || 0) > FF_TALK) press(); return; }
  if (!Settings.autoText) return;
  const L = cut ? Cutscene.line() : CampTalk.kind === 'talk' ? CampTalk.lines[CampTalk.i] : null;
  if (!L) return;
  const lt0 = cut ? Cutscene.lt0 : CampTalk.lt0, cps = cut ? Cutscene.CPS : CampTalk.CPS, done = cut && Cutscene.revealed ? Cutscene.revealAt : lt0 + L.text.length / cps;
  if (App.wall > done + 1.1 + L.text.length * 0.03 && App.wall - (App.talkAt || 0) > 0.5) press();
}
function fastForward(F) {
  if (!(App.actHeld || App.fieldHeld) || !F || F.drill || F.phase === 'menu' || Menu.mode || LevelShow.on || gameWindowOpen() || Coach.on || Tutorial.on()) return false;
  return !pressesDue(F);
}
function advanceFightClock(F, dt) {
  let boosted = fastForward(F);
  App.acc += dt * View.rate(F.t + App.acc) * (boosted ? FF_RATE : 1);
  while (App.acc >= STEP) {
    F.step(); App.acc -= STEP;
    // A long frame can span the end of a gap and the start of a timed block.
    if (boosted && !fastForward(F)) { App.acc /= FF_RATE; boosted = false; }
  }
}
// an attack is under way that still has a press (or a block) to come
// an enemy's health as its bar shows it: a follow-up's damage is counted as it sets off, and shown as it lands (js/followfx.js)
function foeHpShown(v, t) { let n = v.u.hp; for (const d of v.dues || []) if (t < d.T) n += d.n; return Math.min(n, v.hpLag); }
// (Cut In) a name over an enemy's head steps aside while Simon is up there; a boss's bar at the top of the screen stays
function tagAside(v, t) { const o = v.tagOff; return !!o && t >= o[0] && t < o[1] && !(KITS[v.u.kind].boss || KITS[v.u.kind].topBar || v.u.aso); }
function pressesDue(F) { const a = F.act; return !(F.over || !a || a.done || (a.blows && a.blows.length && a.blows.every(b => b.grade))); }
function frame(now) {
  requestAnimationFrame(frame);
  try { frameBody(now); } finally { uikitFrameEnd(); }
  if (typeof FieldWork !== 'undefined') FieldWork.frame();          // (2026-12-13) the fields, painted off to the side
}
function frameBody(now) {
  let dt = (now - App.last) / 1000;
  App.last = now;
  App.uiT += clamp(dt, 0, 0.1); App.live = true;
  // (v0.85.0) a window (Options, the glossary, a yes/no) that just closed fades off what is under it, unless the close
  // also changed the screen (that change brings its own transition)
  const popNow = !!(Options.open || Glossary.open || Confirm.open || (typeof Coach !== 'undefined' && Coach.on));
  if (App.popWas && !popNow && !UIA.setSnap && !(UIA.wipeSnap || (UIA.wipeT !== undefined && UIA.now() - UIA.wipeT < 0.8))) uiSettleStart(POP);
  App.popWas = popNow;
  Music.update();          // (v0.22.0)
  if (typeof GlossNote !== 'undefined' && App.screen !== 'title') GlossNote.scan(App.uiT);          // (v0.86.0) entries newly met
  // A hidden tab, an open window or a stall pauses the fight: a press is never judged against a clock
  // that jumped. Short slow frames are caught up in full, so the clock keeps real time.
  // (2026-12-10) and a window that lost focus (a screenshot tool over it, another window clicked)
  // (2026-12-13, the user: "can make it so music and the game doesnt freeze when tabbed out") only a fight with a press
  // coming waits now, the rest goes on (Away, js/away.js)
  if ((typeof Away === 'undefined' ? document.hidden || App.blurred : Away.holds()) || Options.open || Glossary.open || Confirm.open || (typeof Naming !== 'undefined' && Naming.open && App.screen === 'fight') || App.hold || dt > 0.25 || dt < 0) dt = 0;
  clearBars();
  UI.keyHits = [];          // (v0.56.0) the key buttons are found again as this frame draws them
  uikitFrameStart();          // (plan 40) and the new interface's pointing areas
  talkTick();          // (v0.56.0)
  if (App.screen !== 'fight') {
    App.wall += dt; if (typeof Away === 'undefined' || !Away.blind()) renderRun();
    if (App.screen === 'run' && RunUI.travel && App.wall - RunUI.travel.t0 >= RunUI.travel.end) RunUI.arrive();          // (v0.84.0) the walk to a stop ends here too, drawn or not
    return;          // (2026-12-13: the fields painted ahead here stopped every cutscene for half a second, over and over: js/fieldwork.js now)
  }
  if (App.fresh > 0 && dt > 0) { dt = Math.min(dt, 1 / 60); App.fresh--; }
  const F = App.F;
  // the fight clock runs at the view's rate: real time, except in a counter's slow motion
  App.wall += dt;
  advanceFightClock(F, dt);
  App.sync.real = now; App.sync.fight = F.t + App.acc; App.sync.rate = View.rate(App.sync.fight) * (fastForward(F) ? FF_RATE : 1);
  const t = F.t + App.acc;
  introTick(F.intro, t);
  if (F.drill) return YardDrill.update(F, t);
  if (F.over && !App.overAt) {
    App.overAt = App.wall;
    F.overClock = { start: F.t };
    // (v0.62.0) what they did toward new ways to fill the ultimate; a way learned just now is said over their head
    for (const [kind, mode] of odLearn(F)) { const u = F.units.find(q => q.side === 'hero' && q.kind === kind); if (u && View.num) View.num(u, null, 0, 'NEW ULTIMATE CHARGE: ' + OD_MODES[mode].name.toUpperCase(), 'word', F.t + 0.6); }
    Bank.learn(F);
  }
  Tutorial.update(F);          // (v0.20.0: the master's lessons read the fight's events first)
  Coach.update(F);          // (v0.59.0) a new member's lesson, in their first fight
  Menu.update();
  View.update(t);
  if (F.over && !F.nobFake && F.overClock?.wait == null) overWait(F);
  if (typeof Away === 'undefined' || !Away.blind()) render(t);
  // End the celebration through the same handler as Space. Only the banner
  // advances itself. A level, a learned move or a reward still owns its input.
  if (dt > 0 && App.screen === 'fight' && App.F === F && VictoryXP.auto(F) &&
      !App.lvGiven && !LevelShow.on && !gameWindowOpen() && !Coach.on && !App.hold &&
      App.wall - App.overAt > overWait(F) + (App.runKind === 'fight' ? 1.85 : 2.35)) {
    gamePress('act', now);
  }
}

// The same window owns drawing and input, including over a title, scene or act arrival.
// Help stays open beneath its Glossary so closing the book restores the selected row.
function gameWindowOpen() {
  return Options.open || Glossary.open || Confirm.open || (typeof Naming !== 'undefined' && Naming.open);
}
function cancelMapDrag() {
  if (!App.mapDrag) return;
  if (App.mapDrag.axis) App.canvas.style.cursor = App.mapDrag.cursor;
  App.mapDrag = null;
}
// The battle clock stops while a window is open. Composite it above even a
// completely opaque, paused map burn or boss intro, without replaying the cover.
function finishScene(ctx, F = null, t = 0) {
  uiWipeDraw();
  if (F) introDrawUI(F, t);
  uiEnd(ctx);
  if (F) introBurnDraw(ctx, F, t);
  if (!gameWindowOpen()) return;
  uiBegin();
  uiClearTargets();
  cancelMapDrag();
  if (typeof G2 !== 'undefined') G2.drag = null;
  if (Glossary.open) Glossary.draw();
  else if (Options.open) Options.draw();
  if (Confirm.open) Confirm.draw();
  if (typeof Naming !== 'undefined' && Naming.open) Naming.draw();
  uiBlit(ctx);
}

// Between a run's fights: the stage, dimmed, under the run's screens.
function renderRun() {
  Cam.ox = Cam.oy = 0; Cam.zoom = 1;          // (a fight leaves its camera behind)
  if (App.screen === 'town') Street.render();          // in town the street is the scene, under its screens too
  else if (App.screen === 'title' || App.screen === 'cutscene') {
    const scene = App.screen === 'cutscene' && Cutscene.anim;
    if (scene) {
      // Scenes blit their own text. Apply the transition once, after the
      // shared controls and before any open window.
      UIA.inScene = true;
      try { scene.draw(App.ctx); } finally { UIA.inScene = false; }
    }
    uiBegin();
    if (App.screen === 'title') Title.draw(App.wall);
    else if (!scene) Cutscene.draw(App.wall);
    finishScene(App.ctx); return;
  }
  else if (App.screen === 'run' && RunUI.mode === 'event' && typeof RoadEv !== 'undefined' && RoadEv.phase === 'scene') RoadEv.scene().draw(App.ctx);          // (v0.65.0) Sable's crossroads, played as a scene
  else if (App.screen === 'run' && RunUI.mode === 'rest') { if (typeof CampTalk !== 'undefined' && CampTalk.on && CampTalk.kind === 'scene') CampTalk.drawScene(App.ctx); else Camp.draw(App.ctx, App.wall); }      // (v0.24.1) the campfire (js/camp.js); (v0.45.0) its scenes (js/camptalk.js)
  else {
    if (App.screen === 'run') Stage.use(typeof actField === 'function' && Run.s ? actField(Run.s, 'fight') : 'cliff');          // (v0.36.0) the run's screens sit over the road
    const g = Lens.begin();
    Stage.draw(g);
    Light.build(App.wall, []);
    Light.apply(g);
    Lens.end(App.ctx, { tilt: 0.85 });
  }
  uiBegin();
  if (App.screen === 'town') Town.draw(App.wall); else RunUI.draw(App.wall);
  if (typeof Coach !== 'undefined') { Coach.runUpdate(); Coach.draw(App.wall); }
  if (typeof GlossNote !== 'undefined' && !Glossary.open) GlossNote.draw(App.wall);          // (v0.86.0) "Burn added to the Glossary"          // (v0.86.0, plan 34) lessons on the run's screens and in town
  finishScene(App.ctx);
}

function render(t) {
  const g = Lens.begin();
  Stage.draw(g);
  Light.build(App.wall, View.glows(t).map(l => Object.assign({}, l, { a: l.a * 0.6 })));
  Light.apply(g);
  HeroFx.drawBack(g, t);
  View.drawSlowBack(g, t);
  Lens.chunky(q => { Fx.drawFloor(q, t); View.drawAimFloor(q, t); });
  View.draw(g, t);
  Lens.chunky(q => { Fx.draw(q, t); View.drawFx(q, t); });
  Light.glow(g, View.glows(t));
  Stage.drawFront(g);
  HeroFx.drawFlash(g, t);
  View.drawImpact(g, t);          // (v0.62.0) the counter's impact frame
  // (plan 16, Thing on the Roof) an enemy that hangs high (art.camTall) lives at the top of the screen: less depth blur
  const tallK = View.vis && View.vis.some(v => v.u.side === 'enemy' && v.art && v.art.camTall) ? 0.4 : 1, clearK = View.vis ? View.vis.reduce((m, v) => (v.art && v.art.blurK ? Math.min(m, v.art.blurK(v, t)) : m), 1) : 1;          // (plan 46: art.blurK(v, t), 1 to 0: less of it only while something is up there)
  Lens.end(App.ctx, { tilt: 0.85 * Math.min(tallK, clearK, View.sharpK(t)) * (1 - 0.7 * HeroFx.cut(t)) });
  uiBegin();
  Tips.begin();
  if (!App.noHud) drawHud(t);
  if (!App.noHud && !(typeof Coach !== 'undefined' && Coach.on)) Tutorial.draw(t);          // (v0.83.0) not under a coach's tip: one master's slab at a time
  if (!App.noHud && typeof Coach !== 'undefined' && !Coach.on) Coach.draw(t);
  if (!App.noHud && typeof GlossNote !== 'undefined' && !Glossary.open) GlossNote.draw(App.wall);          // (v0.59.0; the film page has no coach)
  if (!App.noHud) { MageFx.drawUI(t); PartyFx.drawUI(t); }
  HeroFx.drawUI(t);
  // Keep the active lesson above combat effects, including the Tusker's thought bubble.
  if (!App.noHud && typeof Coach !== 'undefined' && Coach.on) Coach.draw(t);
  if (!App.noHud && !Options.open && !Glossary.open && !Confirm.open && !(typeof Coach !== 'undefined' && Coach.on) && !LevelShow.on && !App.F.over && !App.F.act) Tips.draw();
  // (2026-12-13) another window is in front and an attack wants a press: the fight waits, and says so
  if (!App.noHud && typeof Away !== 'undefined' && Away.holds()) uiText('Paused. Click here to continue.', AW / 2, 190, { font: 'M', n: 1, color: HY.cream, edge: 'line', align: 'center' });
  finishScene(App.ctx, App.F, t);
}

// ---------------------------------------------------------------- HUD

const GRADE_COL = { clean: '#ffe08c', good: HY.cream, miss: '#9a98ae', wrong: '#9a98ae', taken: '#ff8a6e', counter: '#ffb060', crit: '#ffffff', haste: '#fff2cc', slow: '#b8a8cc' };

function uiRing(x, y, r, color) {
  const g = UI.g; g.fillStyle = color;
  const n = Math.max(8, Math.ceil(r * 7));
  for (let i = 0; i < n; i++) { const a = i / n * TAU; g.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), 1, 1); }
}

// Plate: a small steel plate with the amount it takes off each physical blow. on: false while its
// owner is broken (the plate is knocked loose: dark, cracked, and 0).
// (2026-12-10, a playtest: "the background makes things like the key-press timing hard in some areas, can't see")
// a timing ring that reads on any floor: two pixels of its colour between dark edges
function uiRingBold(x, y, r, color) {
  const g = UI.g; g.save(); g.globalAlpha *= 0.8;
  uiRing(x, y, Math.max(1, r - 1), '#0a0607'); uiRing(x, y, r + 2, '#0a0607');
  g.restore();
  uiRing(x, y, r, color); uiRing(x, y, r + 1, color);
}
// the rows j0 to j1 of a slanted card, those that are alike in one go (2026-12-30)
function leanRows(x, y, j0, j1, s, lean, w, color) {
  const g = UI.g; x = Math.round(x); y = Math.round(y); g.fillStyle = color; for (let j = j0, a = j0, xo = Math.round(lean * (1 - j0 / s)); j <= j1; j++) { const n = j < j1 ? Math.round(lean * (1 - (j + 1) / s)) : NaN; if (n !== xo) { g.fillRect(x + xo, y + a, w, j + 1 - a); a = j + 1; xo = n; } }
}
function plateMark(x, y, n, on) {
  const hi = on ? '#eef2fa' : '#6a6470', mid = on ? '#aab4c8' : '#4a4450', lo = on ? '#6a7488' : '#34303a';
  uiBox(x - 1, y - 1, 7, 5, '#0a0607'); uiBox(x, y + 4, 5, 1, '#0a0607'); uiBox(x + 1, y + 5, 3, 1, '#0a0607'); uiBox(x + 2, y + 6, 1, 1, '#0a0607');
  uiBox(x, y, 5, 3, mid); uiBox(x, y, 5, 1, hi); uiBox(x, y + 1, 1, 2, hi); uiBox(x + 4, y + 1, 1, 2, lo);
  uiBox(x + 1, y + 3, 3, 1, mid); uiBox(x + 3, y + 3, 1, 1, lo); uiBox(x + 2, y + 4, 1, 1, lo);
  if (!on) { uiBox(x + 2, y, 1, 2, '#0a0607'); uiBox(x + 3, y + 2, 1, 2, '#0a0607'); }
  uiText(String(on ? n : 0), x + 8, y + 6, { color: on ? '#dfe6f4' : '#7a7480', edge: 'line' });
}

// A timed press owns the whole field except for the visible drill controls.
function fightTakesPress(F) { return F.act && !Menu.mode && !F.drill && !F.over && !LevelShow.on; }

function drawHud(t) {
  const F = App.F, G = UI.g;
  // While a counter or an ultimate has the camera the whole interface gets out of the way (v0.8.5 put
  // away only half of it): what is at the top slides up, what is at the bottom slides down, and the
  // names and health over the enemies go.
  // (v0.61.0) the user: "when a fight is won, the bottom left menu goes away like character status, action bar, etc. like clear
  // the screen basically": a won fight puts it all away (VICTORY and the level-ups have the screen to themselves)
  const afterHit = F.fuWon && F.overClock ? t - F.overClock.start - F.fuWon : App.wall - App.overAt;
  const endK = F.over === 'won' && App.overAt ? clamp((afterHit - 0.3) / 0.35, 0, 1) : 0;
  const cam = View.camNow || View.camera(t), cutK = Math.max(HeroFx.cut(t), View.slowK(t), typeof finHide === 'function' ? finHide(F, t) : 0, introHide(F, t), endK, View.sceneHide ? View.sceneHide(F, t) : 0), hide = uiMotion() ? cutK : cutK > 0 ? 1 : 0;
  const offTop = -Math.round(hide * 54), offBot = Math.round(hide * 76);
  G.save(); G.translate(0, offBot);
  const timing = Settings.practice && !F.over && !LevelShow.on;
  // During a timed action a click is a press. Clear the dormant buttons until
  // they accept clicks again, keeping health and the optional readout in place.
  const pressing = fightTakesPress(F);
  if (!timing && !pressing) uiText(VERSION, AW - 7, AH - 7, { color: HY.body, edge: 'line', align: 'right' });
  const keysEnd = pressing ? 0 : uiKeys(F.drill ? [['ESC', 'options'], ['R', 'retry'], ['T', 'attacks'], ['P', 'timings']]
    : App.runKind === 'lesson' ? [['ESC', 'options'], ['P', 'timings'], ['M', 'sound']]
      : [['ESC', 'options'], ['G', typeof Coach !== 'undefined' && Coach.tipLive() ? 'more info' : 'glossary'], ['P', 'timings'], ['M', 'sound']], 8, AH - 5, 'left');
  if (timing) drawTimings(F, keysEnd + 10);
  G.restore();
  G.save(); G.translate(0, offTop);
  {          // (v0.86.0, plan 34) the fight's name is dropped when it would run under the turn strip's TURNS label
    const pre = App.runKind === 'lesson' ? 'THE YARD' : App.runKind ? actLabel(Run.s) : 'PRACTICE', full = pre + ' · ' + FIGHTS[App.fight].name.toUpperCase();
    const room = Math.round(AW / 2 - (26 + 7 * 24 + 4) / 2) - 6 - uiTextW('TURNS') - 14, o = { color: '#fff3d6', edge: 'line', track: 1 };
    uiText(8 + uiTextW(full, o) <= room ? full : pre, 8, 14, o);
  }
  // (2026-12-15, the user: "boons should show in a fight") the run's boons under the fight's name, the newest last; pointing
  // at one says what it does (as on the map)
  if (typeof BoonPop !== 'undefined') { const more = -Math.round(hide * 24); G.translate(0, more); BoonPop.row(offTop + more); G.translate(0, -more); }          // (two rows: they have further to go)
  if (typeof CleanRow !== 'undefined') { G.translate(0, -offTop); CleanRow.draw(hide); G.translate(0, offTop); }
  if (F.drill) YardDrill.draw(F); else drawStrip(t);
  G.restore();
  // (v0.25.0) a boss is announced: its name as the fight opens, and the name of its great move when it begins
  // (a kit's boss flag; a move's banner: true). A dark band across the stage, the words struck in and held,
  // then gone; in steps, like everything else.
  {
    const boss = F.units.find(u => u.side === 'enemy' && KITS[u.kind].boss), a = F.act;
    let text = null, k = 0, sub = null, hot = false;
    const bt = F.t - (F.intro ? F.intro.end - 0.2 : 0);          // (v0.34.0) after the opening
    if (boss && !F.drill && !Menu.mode && !a && bt >= 0 && bt < 2.6) {
      const run = App.runKind && App.runKind !== 'lesson' && Run.s;
      const act = run && typeof ACTS !== 'undefined' && ACTS[run.act];
      text = (KITS[boss.kind].title || boss.name).toUpperCase(); k = bt / 2.6;
      sub = typeof HRS !== 'undefined' && HRS[boss.kind] ? HRS_WORD[HRS[boss.kind].h] :
        run && run.label ? run.label : act && act.name ? 'AREA ' + (act.area || 1) + ' · ' + act.name.toUpperCase() : null;
    }
    else if (a && a.move.banner && a.actor.side !== 'enemy' && F.t - (a.up0 ?? a.t0) < 2.4 && F.t - (a.up0 ?? a.t0) > 0.5) {
      text = a.move.name.toUpperCase(); k = (F.t - (a.up0 ?? a.t0) - 0.5) / 1.9; hot = true;
      if (a.actor.side === 'enemy' && Settings.foeTells !== false && typeof foeTell === 'function') sub = foeTell(a);          // (2026-12-10) its line of words
    }
    if (text && !F.over) {
      const inK = Math.min(1, Math.floor(k / 0.12 * 4) / 4), outK = k > 0.85 ? Math.ceil((1 - k) / 0.15 * 4) / 4 : 1, al = Math.min(inK, outK), y0 = 132;
      G.save(); G.globalAlpha = 0.62 * al; uiBox(0, y0 - 22, AW, sub ? 50 : 40, '#0a0607'); G.globalAlpha = al;
      uiBox(0, y0 - 23, AW, 1, hot ? '#3ee0b8' : HY.hot[2]); uiBox(0, y0 + (sub ? 28 : 18), AW, 1, hot ? '#1f8a72' : HY.hot[3]);
      uiText(text, AW / 2 + Math.round((1 - inK) * 24), y0 + 6, { font: 'M', n: 2, color: hot ? '#b8ffe8' : '#fff3d6', edge: 'line', align: 'center', track: 4, cut: true });
      if (sub) uiText(sub, AW / 2, y0 + 22, { color: hot ? '#d8f4ea' : HY.dim, edge: 'line', align: 'center', track: hot ? 0 : 1 });
      G.restore();
    }
  }
  // (plan 42) the three great foes' ultimates open with the user's strip across their eyes, cut open like the party's
  {
    const a = F.act, pic = a && a.actor.side === 'enemy' && FOE_ULT_STRIP[a.move.name];
    if (pic && PicArt.has(pic) && !F.over) uiFoeStrip(pic, F.t - (a.up0 ?? a.t0) - 0.1, 2.2);
  }
  // (v0.33.0) the enemy's move, named as it winds up (FF's "enemy uses X"), so the player knows what is coming and
  // can learn each one. A small plate under the turn strip, held for the wind-up, then gone. Great moves keep
  // their own banner.
  // (2026-12-10, js/foetells.js) under the name, a line of plain words for what it's doing and what to watch for
  // (Clair Obscur's "Attacks slowly"): held a little longer, long enough to read.
  {
    const a = F.act, q = a ? F.t - (a.up0 ?? a.t0) : 9;
    // (2026-12-10) a fighter who shouts his moves (the rival: move.call) already says the name, so the plate keeps only the
    // line; when he lies (duel 2: a.rv2call.lie), the line is the move he called, so the plate lies with him
    // A single header for the enemy action, below any gauges or lesson.
    const les = typeof Tutorial !== 'undefined' && Tutorial.on(); let MX = 264;
    const lie = a && a.rv2call && a.rv2call.lie, called = a && typeof a.move.call === 'string';
    const tell = a && a.actor.side === 'enemy' && Settings.foeTells !== false && typeof foeTell === 'function' ? foeTell(a, lie || a.id) : null, hold = tell ? 2.3 : 1.5;
    if (a && a.actor.side === 'enemy' && !a.move.noName && a.move.name && (tell || !called) && q < hold && !F.over && cutK <= 0) {
      const boss = KITS[a.actor.kind].boss || KITS[a.actor.kind].topBar || a.actor.aso /* (2026-12-23: the Two as One: their bars cut its name off) */, low = KITS[a.actor.kind].arCard === 'low' /* (the Arena: what you have to watch is up there, so the card is down on the left) */, y = low ? 292 - offTop : (boss || F.rv3 || les ? 105 : 56) + offTop, al = Math.min(1, Math.floor(q / 0.12 * 3) / 3, q > hold - 0.2 ? Math.ceil((hold - q) / 0.2 * 3) / 3 : 1);
      const txt = called && tell ? '' : a.move.name.toUpperCase(), lines = tell ? uiWrapLines(tell, 248) : [];
      const w = Math.max(txt ? uiTextW(txt, { track: 1 }) : 0, ...lines.map(l => uiTextW(l))) + 18, h = (txt ? 13 : 2) + lines.length * 11, ly = txt ? y + 11 : y;
      if (low || a.move.cardX) MX = Math.round(w / 2) + (a.move.cardX || 20);
      MX = clamp(MX, 16 + w / 2, PLATE.x - 30 - w / 2);
      G.save(); G.globalAlpha = al;
      if (typeof UI2 !== 'undefined') { const sx = Math.round(MX - w / 2) - 10; slab(G, sx + 4, y - 7, w + 20, h + 2, 8, HY.hot[4]); slab(G, sx, y - 11, w + 20, h + 2, 8, 'rgba(18,13,14,0.94)'); uiBox(sx + 8, y - 11, w + 10, 1, '#e8503a'); }          // (plan 40) a struck slab, red-hot under it
      else { uiBox(Math.round(MX - w / 2), y - 9, w, h, 'rgba(10,6,7,0.78)');
      uiBox(Math.round(MX - w / 2), y - 10, w, 1, '#e8503a'); }
      FOE_CARD.x = MX - w / 2 - 10; FOE_CARD.w = w + 24; FOE_CARD.y = y - 11; FOE_CARD.h = h + 6; FOE_CARD.t = plateClock();          // (2026-12-23: the names over the enemies keep clear of it)
      if (txt) uiText(txt, MX, y, { color: '#ffd8c8', edge: 'line', align: 'center', track: 1 });
      lines.forEach((l, i) => uiText(l, MX, ly + i * 11, { color: '#f4e6cc', edge: 'line', align: 'center' }));
      G.restore();
    }
  }
  if (hide < 1) drawAimMarks(t);          // (v0.62.0) who an enemy goes for, in every fight
  // the camera moves: what is drawn over a fighter goes where the camera shows it
  if (typeof TAG_ROW !== 'undefined') TAG_ROW.length = 0;
  Menu.nameHits.length = 0;
  for (const v of View.vis) {
    const u = v.u; let g0 = null;
    if (u.side === 'enemy') {
      if (v.alpha <= 0 || cutK > 0 || !v.tag || (v.qsGone && t >= v.qsGone) || (v.art.noTag && v.art.noTag(v, t)) || tagAside(v, t)) continue;          // (qsGone: the Quickscale has run off the stage)
      // name and health over each enemy's head: they follow it when it walks or flies over (v0.8.5 left
      // them at home), and stay on the screen
      const tg = View.toUI(v.tag.x, v.tag.y), top0 = v.art.tagFoot || u.tagFoot ? View.toUI(v.x, u.y + 11).y : Math.max(58, tg.y);
      const aimed = Menu.aims(u), bossBar = KITS[u.kind].boss || u.aso || KITS[u.kind].topBar;
      const [cx, top] = !bossBar && typeof placeFoeTag === 'function' ? placeFoeTag(F, v, tg.x, top0, aimed) : [clamp(tg.x, 36, AW - 36), top0], x = cx - 28;
      if (KITS[u.kind].boss || u.aso || KITS[u.kind].topBar) {          // (plan 56: topBar, an optional boss who rides about too much for a tag over her head)
        // (v0.25.0) a boss: its name, health, stagger and plates in one long bar under the turn strip, where
        // they can be read at a glance (it slides away with the strip when a cutscene takes the camera)
        const { bx, by, BW, hb } = bossBarAt(u, offTop), blink = Math.floor(t * 8) % 2;
        Menu.nameHits.push([u, bx - 7, by - 14, BW + 20, 28 + (hb && (Settings.foeHp || u.broken) ? 12 : 0)]);
        if (typeof UI2 !== 'undefined') { slab(UI.g, bx - 14, by - 14, BW + 28, 28 + (hb && (Settings.foeHp || u.broken) ? 12 : 0), 8, 'rgba(14,10,11,0.88)'); uiBox(bx - 6, by - 14, BW + 18, 1, aimed ? HY.hot[0] : HY.hot[3]); }          // (plan 40) a leaning coal slab, hot along its top
        else uiBox(bx - 3, by - 2, BW + 6, 13, 'rgba(10,6,7,0.72)');
        const hp = Settings.foeHp ? Math.ceil(v.hpLag) + (hb > 2 && u.broken ? '' : ' / ' + u.hpMax) : '';
        const name = u.name.toUpperCase(), track = uiTextW(name, { track: 1 }) <= BW ? 1 : 0;
        uiText(name, bx, by - 4, { color: aimed ? '#ffe08c' : HY.cream, edge: 'line', track });
        if (hp) uiText(hp, bx + BW, by + (hb ? 20 : -4), { color: '#e8d8c4', edge: 'line', align: 'right' });
        if (u.aso && typeof asoBars === 'function') asoBars(bx, by, BW, u, v, t); else uiBar(bx, by, BW, 5, foeHpShown(v, t) / u.hpMax, HY.scarf, v.hpLag / u.hpMax);          // (plan 50) two lives, two bars
        if (!u.aso) uiBox(bx + Math.round(BW / 2), by - 1, 1, 7, '#0a0607');          // the half mark: where it changes
        if (!u.aso && typeof fuNotch === 'function') fuNotch(F, u, bx, by, BW, 5);
        if (u.stagMax) { uiBar(bx, by + 7, Math.round(BW * 0.6), 2, u.broken ? 1 : u.stag / u.stagMax, u.broken ? (blink ? '#fff6dc' : '#ffc860') : HY.hot[2]); Tips.add(bx - 2, by + 5, Math.round(BW * 0.6) + 4, 6, u.broken ? 'BROKEN' : 'STAGGER ' + Math.floor(100 * u.stag / u.stagMax) + '%', u.broken ? 'Takes more damage and cannot dodge.' : 'A full bar breaks the enemy. Clean presses, clean blocks and counters fill it.', 'stagger'); }
        if (KITS[u.kind].bar2) KITS[u.kind].bar2(bx, by, BW, u, v, t);          // (plan 64) a boss's own gauge in the stagger's place (the Master's Guard)
        if (u.broken) uiText('BROKEN', hb ? bx : bx + BW - (hp ? uiTextW(hp) + 10 : 0), by + (hb ? 20 : -4), { color: blink ? '#ffe08c' : '#ffb060', edge: 'line', align: hb ? 'left' : 'right' });
        // (v0.30.1) the Marks on it and its status icons, under the stagger gauge
        if (!u.down) {
          const ry = by + (hb && (hp || u.broken) ? 28 : 17);
          for (let i = 0; i < u.marks; i++) gaugeDiamond(bx + 2 + i * 7, ry, i < (u.gold || 0) ? GOLD_TONES : PFX.duelist, Math.floor(t * 6 + i) % 9 === 0);
          if (u.marks > 0) Tips.add(bx - 1, ry - 3, u.marks * 7 + 1, 7, marksTitle(u), marksNote(F, u), 'marks');
          statusRow(F, u, bx + (u.marks > 0 ? u.marks * 7 + 3 : 0) - 1, ry, 0, Math.min(96, BW - (u.marks || 0) * 7));
        }
        // its plates, right of the stagger gauge: a steel plate each, a stump with the sea green showing once
        // broken, all lit sea green while they stand open; and what they take off a blow now
        if (u.platesMax) {
          const px0 = bx + BW - 12 - u.platesMax * 13;
          for (let i = 0; i < u.platesMax; i++) {
            const px = px0 + i * 13, py = by + 7, whole = i < u.plates;
            uiBox(px - 1, py - 1, 12, 6, '#0a0607');
            if (u.open) { uiBox(px, py, 10, 4, blink ? '#3ee0b8' : '#1f8a72'); uiBox(px, py, 10, 1, '#b8ffe8'); }
            else if (whole) { uiBox(px, py, 10, 4, u.broken ? '#4a4450' : '#aab4c8'); uiBox(px, py, 10, 1, u.broken ? '#6a6470' : '#eef2fa'); uiBox(px + 9, py + 1, 1, 3, u.broken ? '#34303a' : '#6a7488'); uiBox(px + 4, py + 1, 1, 3, u.broken ? '#34303a' : '#8a94a8'); }
            else { uiBox(px, py + 3, 10, 1, '#34303a'); uiBox(px + 2, py + 2, 3, 1, '#1f8a72'); uiBox(px + 7, py + 2, 1, 1, '#0f4a3e'); uiBox(px + 3, py + 1, 1, 1, '#3ee0b8'); }
          }
          uiText(String(fightPlate(u)), bx + BW, by + 13, { color: fightPlate(u) ? '#dfe6f4' : '#3ee0b8', edge: 'line', align: 'right' });
        }
      } else {
        g0 = UI.g; g0.save(); g0.globalAlpha *= tagAct(F, u, v, t);          // (2026-12-23) while it attacks its own name lay over its head, its weapon, or the very finger you are told to watch
        if (typeof UI2 !== 'undefined') {
          const pw = Math.max(74, uiTextW(u.name.toUpperCase()) + 18), px = cx - Math.round(pw / 2) - 2, h = 19 + (u.stagMax ? 4 : 0);
          Menu.nameHits.push([u, px, top - 13, pw + 5, h]);
          slab(UI.g, px, top - 13, pw, h, 5, aimed ? 'rgba(40,22,18,0.92)' : 'rgba(14,10,11,0.82)'); uiBox(px + 5, top - 13, pw - 6, 1, aimed ? HY.hot[0] : HY.hot[3]);
        }
        uiText(typeof UI2 !== 'undefined' ? u.name.toUpperCase() : u.name, cx, top - 5, { color: aimed ? '#ffe08c' : HY.cream, edge: 'line', align: 'center' });
        uiBar(x, top, 56, 3, foeHpShown(v, t) / u.hpMax, KITS[u.kind].barCol || HY.scarf, v.hpLag / u.hpMax);          // (plan 56: barCol, a bar that isn't health)
        if (typeof fuNotch === 'function') fuNotch(F, u, x, top, 56, 3);
        if (Settings.foeHp && !u.down) uiText(String(Math.ceil(v.hpLag)), x + 59, top + 4, { color: '#e8d8c4', edge: 'line' });
        // the stagger gauge under it, amber; full and flashing while broken
        if (u.stagMax) {
          const blink = Math.floor(t * 8) % 2;
          uiBar(x, top + 7, 44, 2, u.broken ? 1 : u.stag / u.stagMax, u.broken ? (blink ? '#fff6dc' : '#ffc860') : HY.hot[2]);
          Tips.add(x - 2, top + 5, 47, 6, u.broken ? 'BROKEN' : 'STAGGER ' + Math.floor(100 * u.stag / u.stagMax) + '%', u.broken ? 'Takes more damage and cannot dodge.' : 'A full bar breaks the enemy. Clean presses, clean blocks and counters fill it.', 'stagger');
          if (u.broken) uiText('BROKEN', cx, top - 15, { color: blink ? '#ffe08c' : '#ffb060', edge: 'line', align: 'center', track: 1 });
        }
        // Plate (v0.8.3): a small plate and its number beside the gauge; dark and at 0 while broken
        if (u.st.plate) { plateMark(x + 47, top + 6, u.st.plate, !u.broken); Tips.add(x + 45, top + 4, 16, 9, 'Plate', GLOSS.plate.short, 'plate'); }
        // (v0.25.0) shell plates: one pip each under the gauges: steel while whole, a dark stump with the sea
        // green showing once broken; all of them lit sea green while they stand open
        if (u.platesMax) for (let i = 0; i < u.platesMax; i++) {
          const px = x + i * 9, py = top + 12, whole = i < u.plates;
          uiBox(px - 1, py - 1, 9, 5, '#0a0607');
          if (u.open) { uiBox(px, py, 7, 3, Math.floor(t * 6) % 2 ? '#3ee0b8' : '#1f8a72'); uiBox(px, py, 7, 1, '#b8ffe8'); }
          else if (whole) { uiBox(px, py, 7, 3, u.broken ? '#4a4450' : '#aab4c8'); uiBox(px, py, 7, 1, u.broken ? '#6a6470' : '#eef2fa'); uiBox(px + 6, py + 1, 1, 2, u.broken ? '#34303a' : '#6a7488'); }
          else { uiBox(px, py + 2, 7, 1, '#34303a'); uiBox(px + 2, py + 1, 2, 1, '#1f8a72'); uiBox(px + 5, py + 1, 1, 1, '#0f4a3e'); }
        }
      }
      // (v0.26.0) the duelist's Marks on it: a violet diamond each, under its gauges
      if (u.marks > 0 && !u.down && !bossBar) for (let i = 0; i < u.marks; i++) gaugeDiamond(x + 2 + i * 7, top + 14 + (u.platesMax ? 7 : 0), i < (u.gold || 0) ? GOLD_TONES : PFX.duelist, Math.floor(t * 6 + i) % 9 === 0);
      // (v0.30.1) its buffs and debuffs as icons after the Marks (Rend's Bleed, evasion, Exposed, Slow...): hover for what each does
      if (!u.down && !bossBar) {          // (plan 50: the two as one is so tall these would lie over the party's panel; they're under its bars)
        const ry = top + 14 + (u.platesMax ? 7 : 0);
        if (u.marks > 0) Tips.add(x - 1, ry - 3, u.marks * 7 + 1, 7, marksTitle(u), marksNote(F, u), 'marks');
        statusRow(F, u, x + (u.marks > 0 ? u.marks * 7 + 3 : 0) - 1, ry, 0, 72);
      }
      if (g0) g0.restore();
      if (u.cyl && !u.down && typeof sixCylDraw === 'function') sixCylDraw(F, u, v, cx + 58, top + 2, t);          // (plan 44, Six-Shot) the six rounds in his pistol
      if (aimed) {
        // the target cursor: a gold arrow bobbing over it
        const bob = Math.floor(t * 4) % 2, ax = cx, ay = top - (u.broken ? 32 : 22) + bob;
        for (let i = 0; i < 5; i++) uiBox(ax - 4 + i, ay + i, 9 - i * 2, 1, i < 2 ? '#fff6dc' : '#f2c860');
        uiBox(ax - 5, ay - 1, 11, 1, '#5a4020');
      }
    } else if (hide < 1 && ((typeof UI2 !== 'undefined' && UI2) || F.units.filter(q => q.side === 'hero').length > 1)) {
      if (u === F.units.find(q => q.side === 'hero')) drawParty(t, offBot);
    } else if (hide < 1) {
      // the hero's health and Focus, in a slab at the bottom left; it rises in as the fight
      // opens, after the slash
      const g = UI.g, up = Math.round((1 - uiEase(UIA.since('fight', F) - 0.3, 0.15)) * 50) + offBot;
      g.save(); g.translate(0, up);
      const hh = u.heatMax ? 12 : 0;                  // (a row for his Heat, v0.16.1)
      uiSlab(0, AH - 58 - hh, 172, 42 + hh, { lean: 14 });
      uiText('HP', 12, AH - 43 - hh, { color: HY.dim });
      const hpNow = shownHp(u, v, t); uiText(hpNow + ' / ' + u.hpMax, 142, AH - 43 - hh, { color: u.hp / u.hpMax < 0.3 ? '#ff8a6e' : HY.cream, edge: 'line', align: 'right' });
      uiBar(12, AH - 38 - hh, 134, 4, hpNow / u.hpMax, HY.hp, (hpNow < u.hp ? hpNow : v.hpLag) / u.hpMax);
      lowHpPulse(u, 12, AH - 38 - hh, 134, 4, t);
      uiText('FOCUS', 12, AH - 22 - hh, { color: HY.dim });
      const cost = Menu.previewCost(), blink = Math.floor(t * 5) % 2;
      for (let i = 0; i < FOCUS_MAX; i++) {
        const have = i < u.focus, spend = have && i >= u.focus - cost;
        focusPip(50 + i * 10, AH - 29 - hh, have ? (spend ? (blink ? '#fff6dc' : '#ff9a4a') : '#ffd27a') : null);
        focusPop(u, i, 50 + i * 10, AH - 29 - hh);
      }
      if (hh) { uiText('HEAT', 12, AH - 22, { color: HY.dim }); heatPips(u, 50, AH - 29, 10, t); }
      if (hh) Tips.add(10, AH - 31 + up, 100, 12, 'Heat ' + Math.floor((u.heat || 0) / 2) + '/' + u.heatMax / 2, GLOSS.heat.short, 'heat', burnChance(u) ? Math.round(burnChance(u) * 100) + '% Burn chance per hit' : '');          // (v0.31.2)
      if (u.brace) uiText('BRACED', 150, AH - 22, { color: '#ffd27a', edge: 'line', align: 'right' });
      // Haste or Slow, with the actions left, on a tab over the slab
      // (v0.30.2) buffs and debuffs as icons in a small slab over the panel (hover for each)
      if (unitStatuses(F, u).length) {
        const hy = u.heatMax ? 12 : 0, W = 8 + Math.min(96, unitStatuses(F, u).reduce((n, S) => n + (S.n ? 15 : 10), 0));
        uiSlab(100, AH - 72 - hy, Math.max(30, W + 10), 13, { lean: 6 });
        statusRow(F, u, 108, AH - 66 - hy, up);
      }
      g.restore();
    }
  }
  // COUNTER!: a riposte after a whole string of perfect blocks. The word comes in across the top as the
  // slow motion starts, flashes on the hit and is gone before the interface comes back (v0.8.5 left it up
  // over the turn strip until after the menu had opened).
  const bn = View.banner, bnUp = bn && t >= bn.t0 && t < bn.hit + 0.2;
  if (bnUp) {
    const q = t - bn.t0, qh = t - bn.hit, hot = qh >= 0 && qh < 0.05;
    if (!(qh > 0.1 && Math.floor(qh * 30) % 2)) uiText(bn.text, AW / 2 + Math.round((1 - uiEase(q, 0.05)) * 200), 44 - (hot ? 2 : 0), { font: 'M', n: 3, color: hot ? '#ffffff' : '#ffc062', edge: 'line', align: 'center', track: 3, cut: true });
  }
  // damage numbers and words, each in the lettering of whoever caused it (js/nums.js)
  Nums.draw(t, { hidden: cutK > 0, minY: bnUp ? 54 : HeroFx.cut(t) > 0.3 ? 34 : hide > 0.5 ? 14 : 36 });
  // (v0.52.0) Kindle's line, under the word KINDLED, in their colour
  const ks = View.kinSay;
  // (plan 18, stranger) what an enemy says out loud: over it, in its colour, for a while (View.sayLines)
  if (typeof inkBenchDraw === 'function') inkBenchDraw(View, t);          // (plan 44) the Seal's blow to the bench
  for (const s of View.sayLines || []) if (t >= s.t0 && t < s.t0 + s.life && View.of(s.u)) { const uy = s.plain && s.u.side === 'hero' ? View.of(s.u).y : s.u.y /* (2026-12-23: a fighter out at an enemy had the note across them: it was written where they stand at home) */, p = View.toUI(View.of(s.u).x, uy - (ART[artOf(s.u.kind)].sayTall || ART[artOf(s.u.kind)].tall || 60) - 8), sy = s.under || (p.y > 100 && p.y < 172 && !s.free /* (area 5: a scene's own camera, with no name of a move in the middle of it) */) || (s.plain && p.y <= 100 && p.x < 170 && View.of(s.u).y - s.u.y > -20) ? (s.plain || s.under ? Math.min(AH - 46, View.toUI(View.of(s.u).x, uy + 12).y) : 174) : p.y < (hide > 0.5 ? 12 : 46) ? (hide > 0.5 ? 20 : 60) /* (area 5: a close camera puts the top of a tall one over the edge, and the line with it) */ : p.y;          /* (2026-12-12: her Echo's line goes under her feet; at 174 it ran across her face) */ const q = s.plain ? s.text : '"' + s.text + '"', hw = Math.ceil(uiTextW(q) / 2) + 6, foot = View.toUI(View.of(s.u).x, uy + 12).y, side = s.plain && s.u.side === 'hero' && foot > AH - 46; if (side) { p.x += p.x - hw * 2 - 22 > (Menu.mode && !F.over ? 196 : 0) ? -hw - 22 : hw + 22; } /* (2026-12-23: the front fighter's feet are at the foot of the picture, and over their head it ran across the one behind: beside them) */ const up = View.sayLines.slice(0, View.sayLines.indexOf(s)).filter(o => o.u === s.u && t >= o.t0 && t < o.t0 + o.life).length; /* (2026-12-13: two at once stand one over the other, they were printed on the same spot) */
    // Keep enemy speech beside the action once the speaker reaches the party.
    // Stick to that spot for the rest of the line so it never flickers between positions.
    let x = Math.max(Menu.mode && !F.over && sy > 140 ? 196 + hw : hw, Math.min(AW - hw, p.x));
    let y = offCard(x, hw, Math.min(AH - 40, (side ? foot - 14 : sy) - up * 11 + (typeof BoonPop !== 'undefined' ? BoonPop.clear(x, sy - up * 11, hw, t) : 0)));
    if (!s.plain && !s.free && s.u.side === 'enemy') {
      if (!s.caption) s.caption = F.units.some(u => {
        const v = View.of(u);
        if (!v || u.down || u.off) return false;
        const feet = View.toUI(v.x, v.y), head = View.toUI(v.x, v.y - (ART[artOf(u.kind)].tall || 60));
        return Math.abs(feet.x - x) < hw + 30 && y > head.y - 20 && y < feet.y + 12;
      });
      if (s.caption) {
        x = Math.min(AW - hw - 8, 465); y = AH - 55 - up * 13;
        uiBox(x - hw, y - 10, 2 * hw, 13, 'rgba(14,10,11,0.85)');
      }
    }
    uiText(q, x, y, { color: s.color || HY.cream, edge: 'line', align: 'center' });
  }
  if (ks && t >= ks.t0 && t < ks.t0 + 2.2) { const p = View.toUI(View.of(ks.u).x, ks.u.y - (KIN_WORD[ks.u.kind] && KIN_WORD[ks.u.kind].cut ? 37 : 40)), T = KINDLE[ks.u.kind].tones; uiText('"' + ks.text + '"', p.x, p.y, { color: T[1], edge: 'line', align: 'center' }); }
  lowHpEdge(t);
  if (Menu.mode && !F.over) Menu.draw(t);
  // Keep boon descriptions out of the way during a strike.
  const boon = App.fightTip && (App.fightBoonHits || []).find(q => q.id === App.fightTip);
  if (boon && Menu.mode && !hide && !Coach.on && !LevelShow.on) r2BoonTip(boon.id, 10, 86);
  Menu.drawFlash();
  // (v0.33.0) Auto-battle is on
  if (App.auto && !F.over) { uiText('Tab: stop', AW - 10, 16, { color: HY.faint, align: 'right' }); uiText('AUTO', AW - 58, 16, { font: 'M', n: 1, color: Math.floor(App.wall * 2) % 2 ? '#ffe08c' : '#ffc062', edge: 'line', align: 'right' }); }
  // the prompt, or how the fight ended
  if (typeof Spoils !== 'undefined') Spoils.draw();          // (polish) what the fallen drop, on the ground and then to the party
  LevelShow.update(); LevelShow.draw();          // (v0.41.0) a level being shown, over the stage
  // (v0.85.0) as a level-up starts, the banner and its lines fade and lift away while the camera moves in, not gone at once
  const bnGo = LevelShow.on ? (LevelShow.i ? 0 : 1 - clamp((App.wall - LevelShow.t0) / 0.35, 0, 1)) : App.lvGiven ? 0 : 1;
  if (F.over && !F.nobFake && App.wall > App.overAt + overWait(F) && bnGo > 0) {          // (plan 51: his false win draws its own, js/foes/nobody-rise.js)
    const won = F.over === 'won';
    UI.g.save(); UI.g.globalAlpha *= smooth(bnGo); UI.g.translate(0, -Math.round((1 - bnGo) * 10));
    // (plan 30, Quickscale) a fight that ended with its flight
    if (typeof UI2 !== 'undefined') {          // (plan 40) the word struck big on a leaning coal band, a hot line under it
      const word = F.ospWord ? F.ospWord : F.qsAwayEnd ? 'IT GOT AWAY' : won ? 'VICTORY' : 'DEFEATED', age = App.wall - App.overAt - overWait(F), T = bigText(word, 4, CREAM, { outline: INK });
      slab(UI.g, -30, 92, AW + 60, 46, 16, 'rgba(10,6,7,0.88)'); UI.g.fillStyle = won ? HY.hot[1] : '#8a3a32'; UI.g.fillRect(0, 138, Math.round(AW * clamp(age / 0.3, 0, 1)), 1);
      popWord(UI.g, word, AW / 2 - T.tw / 2, 99, 4, age, won ? CREAM : '#9a98ae', null, { outline: INK });
      if (won && typeof WinPlaque !== 'undefined') WinPlaque.draw(F, age);          // (2026-12-23: js/winplaque.js) who was beaten
      if (!won && typeof HowClose !== 'undefined') HowClose.draw(F, age);          // (2026-12-23: js/howclose.js) how much it had left
      if (won && typeof GoodLoot !== 'undefined') GoodLoot.draw(F, age, 143);          // (2026-12-23: js/goodloot.js) what they did that makes the drops better
      if (won && VictoryXP.live(F)) VictoryXP.draw(F, age);
    } else
    uiText(F.qsAwayEnd ? 'IT GOT AWAY' : won ? 'VICTORY' : 'DEFEATED', AW / 2, 120, { font: 'M', n: 3, color: F.qsAwayEnd ? '#c8d4e4' : won ? '#ffc062' : '#e8503a', edge: 'line', align: 'center', track: 3, cut: true });
    uiKeys([['SPACE', VictoryXP.auto(F) ? 'skip ahead' : App.runKind === 'lesson' ? 'done' : App.runKind ? (won || (Run.s && (Run.s.duel || Run.s.arena || (Run.s.roadAfter && Run.s.roadAfter.lost))) ? 'continue' : 'results') : App.backTo === 'town' ? 'back to the Yard' : 'back to the map']].concat(!App.runKind && !F.qsAwayEnd ? [['R', won ? 'fight again' : 'try again']] : [], !won && typeof HowClose !== 'undefined' && HowClose.offer() ? [['R', 'easier timing']] : []), AW / 2, typeof UI2 === 'undefined' ? 144 : won && F.loreNew && F.loreNew.length ? 294 : won && typeof GoodLoot !== 'undefined' && GoodLoot.get(F).length ? 171 : 156);
    if (!won && typeof HowClose !== 'undefined' && HowClose.tookLine()) uiText(HowClose.tookLine(), AW / 2, 174, { color: HY.gold, edge: 'line', align: 'center' });
    // (v0.44.0) lore the archer learned in this fight: its name in her green, and what she makes of it
    if (won && F.loreNew && F.loreNew.length) LoreShow.draw(F);          // (2026-12-23: js/loreshow.js)
    UI.g.restore();
  }
  const a = F.act, enemyTurn = a && a.actor.side === 'enemy', kind = a && !enemyTurn ? a.move.kind || (a.blows.length ? 'press' : '') : '';
  const party = F.units.filter(q => q.side === 'hero').length > 1;
  // (v0.83.0) an open list's description is on the card over the menu; only aiming and Analyze keep it down here
  let line = F.over ? '' : Menu.mode ? (Menu.mode === 'target' || Menu.mode === 'analyze' ? Menu.prompt() : '')
    : !a && View.kinSay && View.kinSay.u.kindled && t >= View.kinSay.t0 && t < View.kinSay.t0 + 2.2 ? `Kindled for ${KINDLE_TURNS} turns: ${KINDLE_DOES[View.kinSay.u.kind] || 'stronger'}`          // (2026-12-23) only a quote said it, never what it does
    : a && !enemyTurn && typeof a.move.prompt === 'function' ? a.move.prompt(a, F)          // (plan 17, Ricochet) a move's own words for its presses
    : kind === 'hold' || kind === 'press' && !a.move.pair && a.blows[0].input === 'hold' ? (KITS[a.actor.kind].steady ? 'Hold Space or the left button to draw · let go as the arrowhead flares' : 'Hold Space or the left button · let go as the blade flares')
    : a && a.call ? (F.t < a.answer0 - 0.3 ? 'Listen to the bell, then repeat the rhythm' : 'Repeat the rhythm: Space or the left button on each note')
    : a && typeof AE !== 'undefined' && AE.of(a) ? (AE.nextPress(a) ? 'Press Space as the ring closes' : '')
    : kind === 'toll' ? 'Press as each toll rings'
    : kind === 'ult' ? ''
    : a && a.move.item ? ''          // (v0.48.0) a thrown bottle: nothing to press
    : kind === 'cast' ? 'Press each key as the light lands on it'
    : a && a.move.qKeys ? 'Press ' + shownKey('Q') + ' each time the light lands'
    : a && a.str ? (!a.blows[0].grade && !a.done ? 'Press the keys in order before the bar runs out' : '')
    : a && a.move.sweep ? shownKey('Q') + (a.move.blows.some(q => q.zone) ? ' as the blade reaches each outline on the bar' : ' as the blade reaches its outline')
    : a && a.move.ally ? 'Press as the ring closes'          // (2026-12-23: nothing hits anybody)
    : kind && a.blows.length && a.blows.every(b => b.input === 'auto') ? ''          // (2026-12-29) nothing to press in it (somebody swapping in)
    : kind ? 'Press as each hit lands'
    : enemyTurn && !a.blows.length && !(a.move.blows || []).length && !a.move.item ? a.move.hint || ''          // (plan 46, the Cairn) a turn with no attack in it: what it does instead
    : enemyTurn && a.move.calm ? ''          // (plan 30, Quickscale) a turn with no blow in it
    : enemyTurn && a.blows.length && a.bi >= a.blows.length ? ''          // (2026-12-27) the last hit has landed: there's nothing left to block
    : enemyTurn && party ? `${(typeof FOE_WORD !== 'undefined' && FOE_WORD[a.actor.kind]) || 'It'} ${typeof FOE_WORD !== 'undefined' && FOE_WORD[a.actor.kind] === 'They' ? 'attack' : 'attacks'} ${a.blows[a.bi] && a.blows[a.bi].def.crash ? 'the whole party' : (a.target.kind === 'hero' ? KITS.hero.name : a.target.name) + (a.blows.some((b, i) => i > a.bi && (b.def.crash || b.tgt && b.tgt !== a.target)) ? ' next' : '')}  ·  Space: block  ·  Shift: dodge`
    : enemyTurn && a.move.hint ? a.move.hint          // (plan 46) a move whose perfect block does something else
    : enemyTurn && a.move.noCounter ? 'Space: block  ·  Shift: dodge'          // (2026-12-24) it promised a counter on moves that can't be countered
    : enemyTurn ? 'Space: block  ·  block every hit clean to counter  ·  Shift: dodge' : '';
  // The strip immediately above the footer belongs to the current input.
  if (line && enemyTurn && !Menu.mode && a.id === 'vgKeep') line += '  ·  CLEAN to stop Keeping';
  line = keyWords(line);
  if (line) {
    const lines = uiWrapLines(line, AW - 36);
    const base = AH - (pressing && !timing ? 10 : Menu.mode === 'target' ? 22 : 26) + offBot;
    if (pressing) {
      const w = Math.max(...lines.map(s => uiTextW(s))) + 24;
      uiSlab(Math.round((AW - w) / 2), base - 12 - (lines.length - 1) * 11, w, 16 + (lines.length - 1) * 11, { lean: 6 });
    }
    lines.forEach((s, i) => uiText(s, AW / 2, base - (lines.length - 1 - i) * 11, { color: '#fff3d6', edge: 'line', align: 'center' }));
  }

  // A ring that closes on the point of contact as the blow lands. (v0.56.0: always shown, the user: "the indicator
  // should always be there for timing as its asking a bit much of players without it"; P now only shows the readout.)
  // Only on the party's own attacks: an enemy's attack is learned from its wind-up, as the user asked.
  {
    // (v0.57.10) only where the cue is the blow itself. The user: "characters that dont use the timing wheel dont need it
    // to show like frost lance for mage": runes, the needle, the bow's flare, the bell and key squares are their own cue
    const a = F.act, film = a && typeof AE !== 'undefined' && AE.of(a), b = film ? AE.nextPress(a) : a && !a.done && a.actor.side === 'hero' ? a.blows[a.bi] : null;          // (film: Ash's last moves, whose rings are where each film puts them, js/plus/ash-end-kit.js)
    const ownCue = a && !film && (a.move.kind === 'cast' || a.move.kind === 'song' || a.move.kind === 'ult' || a.move.keyed || a.call || a.str || a.move.sweep || KITS[a.actor.kind].steady || (b && b.input && b.input.length === 1));
    if (b && !b.grade && a.target && b.input !== 'string' && !ownCue) {
      // (v0.86.1 kept it still on the screen; the key prompts stay still at View.cueSpot, but this ring marks the blow)
      // (2026-12-10, a playtest: "circle's bugged in tutorial, fixed on right side of screen instead of on the golem")
      // it was fixed on the screen, but the camera pans as the hero closes in (the golem moved ~190 px across the screen
      // in the ring's last 0.6 s), so a still ring missed it. The ring rides on the point of contact again.
      const left = b.L - t, c0 = film ? null : View.contactAt(a), c = a.ringAt = film ? AE.cueAt(a, b, t) : View.toUI(c0.x, c0.y);
      // (plan 40) the ring is four hot corners closing on an ember mark, at the ring's old size and rate (6 + left * 80)
      if (film) { if (c) AE.cueDraw(c, () => cueRing(c.x, c.y, left > 0 ? 6 + Math.min(left, 0.62) * 80 : null, b.input, cueNow(a, b, t), a)); }
      else cueRing(c.x, c.y, left > 0 && left < 0.6 ? 6 + left * 80 : null, b.input, cueNow(a, b, t), a);
    }
    // (v0.85.1) a press on the ring answers at once: a ring bursting out of it in the grade's colour (clean: wider, with
    // eight sparks), or a grey shake of the ring for a press out of time
    if (a && a.actor.side === 'hero' && a.target && !ownCue) for (const q of a.blows) {
      const his = typeof heroPress === 'function' && heroPress(a), snap = (his || a.actor.kind === 'duelist') && (q.grade === 'miss' || q.grade === 'wrong'), d = q.pressT != null ? t - q.pressT : snap && q.at != null ? t - q.at : 9; if (d < 0 || d > (his ? HERO_END : snap ? 0.36 : 0.22) || q.input === 'string') continue;          // (2026-12-13: his blade snaps when a press is missed, or never comes)
      const c0 = View.contactAt(a), c = film ? AE.cueWas(a, q) : View.toUI(c0.x, c0.y); if (his) { cueHeroHit(his, a, q, c.x, c.y, d); continue; }
      const k = d / 0.22, cl = q.grade === 'clean', ok = cl || q.grade === 'good', G = UI.g;
      G.save(); G.globalAlpha = 1 - k;
      cueRingHit(c.x, c.y, d, q.grade, a, q.i);          // (plan 40)
      G.restore();
    }
  }
}

// P shares the footer with the bindings. Keep room for custom keys and long fights.
function drawTimings(F, left) {
  const s = F.stats, rows = View.readout.slice(-3), x = Math.max(246, left), right = AW - 8, y = AH - 20;
  const totals = s.clean + ' clean  ' + s.good + ' good  ' + (s.miss + s.wrong) + ' miss';
  const end = right - uiTextW(totals) - 16, step = Math.floor((end - x - 8) / 3);
  uiSlab(x, y, right - x, 17, { lean: 5 });
  if (!rows.length) uiText('TIMING', x + 10, y + 12, { color: HY.hot[1], track: 1 });
  rows.forEach((r, i) => {
    const ms = Math.round(r.d * 1000);
    const delta = r.d == null ? 'no press' : ms === 0 ? 'on time' : Math.abs(ms) + 'ms ' + (ms < 0 ? 'early' : 'late');
    const grade = r.grade === 'wrong' ? 'miss' : r.grade;
    const label = (r.what === 'cut' ? String(r.i + 1) : r.what) + ' ';
    const full = delta + ' ' + grade;
    const word = uiTextW(full) <= step - 5 ? full : (ms > 0 ? '+' : '') + ms + 'ms ' + grade;
    uiText((uiTextW(label + word) <= step - 5 ? label : '') + word, x + 9 + step * i, y + 12, { color: GRADE_COL[r.grade] });
  });
  uiText(totals, right - 8, y + 12, { color: HY.cream, align: 'right' });
}

function bossBarAt(u, off = 0) {
  // Keep the turn portraits above, the boon icons to the left and party plates to the right.
  const hb = KITS[u.kind].halfBar, BW = hb ? (hb > 2 ? 68 : 116) : 240;
  const bx = (hb ? 138 : 154) + (hb === 2 ? 142 : hb > 2 ? (hb - 3) * 94 : 0);
  const ghosts = Menu.mode === 'target' && Menu.previewPush()?.length;
  return { hb, bx, BW, by: (ghosts ? 62 : 51) + off };
}

// The party's panel (v0.13.0), when more than one hero fights: a line for each (name, health, Haste or
// Slow, BRACED), the one whose turn it is lit, the one an enemy is going for marked in red, and under
// each their own Focus (v0.16.0: no longer shared). Over each hero's head: the gold arrow while a mend aims at them, a red one while an
// enemy's attack does.
const PARTY_ROW = 25;
function drawParty(t, offBot) {
  const F = App.F, hs = F.units.filter(q => q.side === 'hero'), n = hs.length, extra = PARTY_ROW * (n - 1), g = UI.g;
  const up = Math.round((1 - uiEase(UIA.since('fight', F) - 0.3, 0.15)) * 50) + offBot, a = F.act, AIM = View.aimOf(F), aimed = AIM && !(View.slowK(t) > 0) ? AIM.units : [];
  g.save(); g.translate(0, up);
  uiSlab(0, AH - 49 - extra, 186, 33 + extra, { lean: 14 });          // (v0.62.0: wider, for the ultimate's ring)
  const blink = Math.floor(t * 5) % 2, cost = Menu.previewCost();
  hs.forEach((u, i) => {
    const y = AH - 36 - PARTY_ROW * (n - 1 - i), v = View.of(u), mine = F.turn === u && F.phase === 'menu', name = (u.kind === 'hero' ? KITS.hero.name : u.name).toUpperCase();
    if (mine) { uiBox(5, y - 6, 3, 3, HY.hot[1]); uiBox(6, y - 5, 1, 1, '#fff6dc'); }
    if (aimed.includes(u)) uiBox(5, y - 7, 3, 5, blink ? '#ff5a4a' : '#c8283a');
    // (v0.32.0) under a quarter of their health, the name pulses red
    const low = !u.down && u.hp < u.hpMax * 0.25, pulse = low && Math.floor(t * 3) % 2 === 0;
    uiText(name, 12, y, { color: u.down ? HY.faint : pulse ? '#ff5a4a' : mine ? '#ffffff' : low ? '#ff9a8a' : HY.dim, track: 1 });
    // (v0.30.2) buffs and debuffs as icons after the name (hover for each); DOWN stays a word
    if (u.down) uiText(u.ofrBed ? 'ASLEEP' : 'DOWN', 58, y, { color: u.ofrBed ? '#9ab4e8' : '#e8503a' });          // (put to bed in the harbour town: js/foes/offers-moves.js)
    else statusRow(F, u, 56, y - 3, up, 44);          // (room up to their health numbers)
    uiText(u.hp + ' / ' + u.hpMax, 142, y, { color: u.down ? HY.faint : u.hp / u.hpMax < 0.3 ? '#ff8a6e' : HY.cream, edge: 'line', align: 'right' });
    uiBar(12, y + 4, 134, 3, u.hp / u.hpMax, HY.hp, v.hpLag / u.hpMax);
    lowHpPulse(u, 12, y + 4, 134, 3, t);
    // (v0.52.0, plan 15) the Kindle gauge: a thin line under their health in their colour, pulsing once full or kindled
    if (F.kindle && !u.down && KINDLE[u.kind]) {
      const T = KINDLE[u.kind].tones, k = clamp((u.kin || 0) / KINDLE_MAX, 0, 1), hot = u.kindled || k >= 1;
      uiBox(12, y + 7, 131, 2, '#2a2030'); if (k > 0) { const w = Math.round(131 * k); uiBox(12, y + 7, w, 2, T[2]); uiBox(12, y + 7, w, 1, hot && Math.floor(t * 6) % 2 ? T[0] : T[1]); }
      Tips.add(12, y + 6 + up, 134, 3, u.kindled ? 'Kindled: ' + u.kindled + ' turns left' : 'Kindle ' + Math.floor(k * 100) + '%', kindleSays(u.kind));
    }
    // their own Focus, under their health (what the highlighted choice would spend blinks, on their row)
    for (let k = 0; k < FOCUS_MAX; k++) {
      const have = k < u.focus, spend = mine && have && k >= u.focus - cost;
      focusPip(12 + k * 9, y + 9, have ? (spend ? (blink ? '#fff6dc' : '#ff9a4a') : '#ffd27a') : null);
      focusPop(u, k, 12 + k * 9, y + 9);
    }
    if (u.heatMax) heatPips(u, 98, y + 9, 9, t);                     // (his Heat, after a gap)
    if (F.odOn && KITS[u.kind].ult && !u.down) { odRing(u, 160, y + 2, t); Tips.add(153, y - 5 + up, 15, 15, 'ULTIMATE ' + (u.od >= OD_MAX ? 'READY' : Math.floor(u.od) + '%'), OD_MODES[u.odMode].name + ': ' + OD_MODES[u.odMode].short, 'ultimate'); }          // (v0.62.0) the ultimate's gauge
    if (u.echoMax) echoPips(u, 100, y + 12, 9, t);                   // (her Echoes, v0.17.0)
    // (v0.26.0) the archer's Steady and the healer's Resonance: a diamond each, lit as they build, all of them
    // flashing white when the gauge is full
    if (u.steadyMax) for (let k = 0; k < u.steadyMax; k++) gaugeDiamond(100 + k * 9, y + 12, k < u.steady ? PFX.archer : null, upSteadyFull(u) && Math.floor(t * 6) % 3 === 0);
    if (u.chimeMax) for (let k = 0; k < u.chimeMax; k++) gaugeDiamond(100 + k * 9, y + 12, k < u.chime ? PFX.healer : null, u.chime >= u.chimeMax && Math.floor(t * 6) % 3 === 0);
    // (v0.30.4) each gauge has a hover note, and G over it opens its page under Characters
    const gt = (n, max, id, left) => Tips.add(95, y + 7 + up, max * 9, 10, GLOSS[id].name + ' ' + n + '/' + max, GLOSS[id].short, id, left);
    if (u.heatMax) gt(Math.floor((u.heat || 0) / 2), u.heatMax / 2, 'heat', burnChance(u) ? Math.round(burnChance(u) * 100) + '% Burn chance per hit' : '');          // (v0.31.2)
    if (u.echoMax) gt((u.echoes || []).length, u.echoMax, 'echoes');
    if (u.steadyMax) gt(u.steady || 0, u.steadyMax, 'steady');
    if (u.chimeMax) gt(u.chime || 0, u.chimeMax, 'resonance');
    // (v0.30.2) the duelist's Marks beside his Focus: on the enemy carrying the most of them, violet, the golden ones gold
    if (u.markMax) {
      const mt = F.living('enemy').reduce((b, e) => (e.marks || 0) > (b ? b.marks || 0 : 0) ? e : b, null), mk = mt ? mt.marks : 0, gd = mt ? Math.min(mk, mt.gold || 0) : 0;
      for (let k = 0; k < u.markMax; k++) gaugeDiamond(100 + k * 9, y + 12, k < mk ? (k < gd ? GOLD_TONES : PFX.duelist) : null, mk >= u.markMax && Math.floor(t * 6) % 3 === 0);
      Tips.add(95, y + 8 + up, u.markMax * 9, 9, mt ? marksTitle(mt) : 'Marks', mt ? marksNote(F, mt) : 'No enemy has Marks.', 'marks');
    }
  });
  g.restore();
}

// (v0.62.0) Over their heads, in any fight (it used to be drawn with the party panel only, so a fight with the hero alone had
// none): who a mend is aimed at, and who an enemy goes for
function drawAimMarks(t) {
  const F = App.F, hs = F.units.filter(q => q.side === 'hero'), AIM = View.aimOf(F), aimed = AIM && !(View.slowK(F.t) > 0) ? AIM.units : [];
  for (const u of hs) {
    const v = View.of(u);
    if (!v.tag || u.down) continue;
    const tg = View.toUI(v.tag.x, v.tag.y), bob = Math.floor(t * 4) % 2, ax = tg.x, ay = Math.max(40, tg.y) - 8 + bob;
    // The command HUD frames friendly targets at their feet and on the party list.
    const heal = typeof MENU2 === 'undefined' && Menu.mode === 'target' && Menu.pick && Menu.pick.move.ally && Menu.aims(u);
    if (!heal && !aimed.includes(u)) continue;
    if (heal) {
      for (let i = 0; i < 5; i++) uiBox(ax - 4 + i, ay + i, 9 - i * 2, 1, i < 2 ? '#fff6dc' : '#f2c860');
      uiBox(ax - 5, ay - 1, 11, 1, '#5a4020');
      continue;
    }
    // (v0.62.0) an enemy's aim: a bold red arrow over each one it goes for, the next blow's bouncing and brightest
    // (2026-12-11) the ones after the next: a small dark arrow with their turn in the order (2, 3...), so who is hit
    // next, and who after, reads at a glance
    if (AIM.now !== u && !AIM.all) {
      const n = AIM.order ? AIM.order.indexOf(u) : -1, ay3 = Math.max(40, tg.y) - 4;
      for (let i = 0; i < 5; i++) uiBox(ax - 5 + i, ay3 - 3 + i, 11 - i * 2, 1, '#2a0608');
      for (let i = 0; i < 4; i++) uiBox(ax - 4 + i, ay3 - 3 + i, 9 - i * 2, 1, '#8a1a24');
      if (n > 0 && AIM.order.length > 1) uiText(String(n + 1), ax, ay3 - 6, { color: '#ffb0a0', edge: 'line', align: 'center' });
      continue;
    }
    const now = AIM.now === u || AIM.all, hop = now ? [0, -2, -3, -2][Math.floor(t * 8) % 4] : bob, ay2 = Math.max(40, tg.y) - 4 + hop, hot = Math.floor(t * 6) % 2;
    // a stem and a head, outlined dark: a down arrow you can't miss
    uiBox(ax - 4, ay2 - 10, 9, 7, '#2a0608'); uiBox(ax - 3, ay2 - 9, 7, 6, now ? (hot ? '#ff6a4a' : '#ffb0a0') : '#c8283a'); uiBox(ax - 3, ay2 - 9, 7, 1, now ? '#ffffff' : '#ff9a8a');
    for (let i = 0; i < 9; i++) uiBox(ax - 9 + i, ay2 - 3 + i, 19 - i * 2, 1, '#2a0608');
    for (let i = 0; i < 8; i++) uiBox(ax - 8 + i, ay2 - 3 + i, 17 - i * 2, 1, now ? (i < 2 ? '#ffffff' : i < 5 ? (hot ? '#ff6a4a' : '#ffb0a0') : '#e8402e') : (i < 2 ? '#ff9a8a' : '#c8283a'));
  }
  // (2026-12-23) no WHOLE PARTY sign over them: the line under the move's name says it (js/foetells.js)
}

// (v0.16.1) His Heat: deep red embers, the lit ones flickering; at full Heat they burn white at the tips.
// (v0.16.4) Each ember is two points of Heat: half of one is lit at its foot only.
// (v0.16.5) The more Heat, the fiercer they burn (the user: "as the heat builds, i want the animation of the
// heat tickers to get ever so slightly more ferociously flamey"): a tongue of flame licks up off each lit
// ember, taller and flickering faster as Heat builds, swaying from side to side past half; past
// three quarters a second, thinner tongue licks up beside it, and at full the embers glow round their feet.
function heatPips(u, x, y, step, t) {
  const h = HeroFx.heatOf(View, u), full = h >= u.heatMax, H = h / u.heatMax, rate = 5 + 11 * H;
  for (let k = 0; k < u.heatMax / 2; k++) {
    const lit = h >= 2 * k + 2, half = h === 2 * k + 1, ph = Math.floor(t * rate + k * 2.3), ex = x + k * step + 1;
    const fl = ph % 4 === 0, by = y + (lit && fl ? -1 : 0);
    if (lit && full) { const g = hash2(k, ph, 3) < 0.5 ? '#5a140a' : '#7a1e0c'; uiPx(ex - 1, y + 4, g); uiPx(ex + 4, y + 4, g); uiPx(ex - 1, y + 3, '#3a0c08'); uiPx(ex + 4, y + 3, '#3a0c08'); }
    uiEmber(ex, by, lit ? (full && fl ? '#ff9a4a' : '#d8301a') : null);
    if (half) for (const [i, j] of EMBER) if (j >= 3) uiPx(ex + i, y + j, j === 3 ? '#e8501e' : '#b0281a');
    if (!lit) continue;
    // the tongue: 1 pixel at the first ember of Heat, up to 4 at full, its tip leaning as it sways
    const tall = Math.max(1, Math.round((0.6 + 3.4 * H) * (0.55 + 0.45 * hash2(k, ph, 7)))), r = hash2(k, ph, 9);
    const sway = H > 0.5 ? (r < 0.3 ? -1 : r > 0.7 ? 1 : 0) : 0;
    for (let i = 1; i <= tall; i++) uiPx(ex + 2 + (i > tall / 2 ? sway : 0), by - i, i === tall ? '#ff6a2a' : i === tall - 1 ? '#ffb050' : '#ffe2a0');
    if (H > 0.75) {
      const t2 = Math.max(0, tall - 2 + (hash2(k, ph, 11) < 0.5 ? 0 : 1));
      for (let i = 1; i <= t2; i++) uiPx(ex + 1 - (i === t2 && sway < 0 ? 1 : 0), by + 1 - i, i === t2 ? '#e8401c' : '#ff9a4a');
    }
  }
}
// Her Echoes on her plate, oldest first; the empty slots dark (js/echofx.js)
function echoPips(u, x, y, step, t) { EchoFx.pips(u, x, y, step, t); }
// A small diamond of a gauge, in a ramp C (outline .. white), or dark when C is null; hot: flashing white.
// (v0.62.0) The ultimate's gauge: a ring by their health that fills clockwise from the top, and flashes once full.
function odRing(u, cx, cy, t) {
  const k = clamp((u.od || 0) / OD_MAX, 0, 1), full = k >= 1, R = 6, hot = full && Math.floor(t * 6) % 2 === 0;
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
    const d = Math.hypot(i, j); if (d > R + 0.3) continue;
    const edge = d > R - 1.2, a = (Math.atan2(i, -j) + TAU) % TAU, lit = full || (k > 0 && a <= k * TAU);
    uiPx(cx + i, cy + j, edge ? (full ? (hot ? '#ffffff' : '#ffd27a') : lit ? '#a8702a' : '#4a3a2c') : lit ? (full ? (hot ? '#fff4c8' : '#ffc062') : d < R * 0.5 ? '#ffd27a' : '#e0902a') : '#1a1016');
  }
}
function gaugeDiamond(cx, y, C, hot) {
  if (UI.g.globalAlpha === 1) {          // (2026-12-30: kept as a picture, as are the status icons below)
    UI.g.drawImage(uiArt('gem' + (!C ? '' : hot ? 'hot' : C.join()), 5, 5, R => { for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2) R(i + 2, j + 2, 1, 1, !C ? (Math.abs(i) + Math.abs(j) === 2 ? '#3a3040' : '#14101a') : hot ? '#ffffff' : i === 0 && j === 0 ? C[4] : Math.abs(i) + Math.abs(j) === 2 ? C[1] : j < 0 || i < 0 ? C[3] : C[2]); }), Math.round(cx) - 2, Math.round(y) - 2);
    return;
  }
  const D = [[0, -2], [-1, -1], [0, -1], [1, -1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [0, 2]];
  for (const [i, j] of D) uiPx(cx + i, y + j, !C ? (Math.abs(i) + Math.abs(j) === 2 ? '#3a3040' : '#14101a') : hot ? '#ffffff' : i === 0 && j === 0 ? C[4] : Math.abs(i) + Math.abs(j) === 2 ? C[1] : j < 0 || i < 0 ? C[3] : C[2]);
}
// (v0.28.0) Bleed: a drop of blood lit from the upper left, centred on (cx, y) like a diamond, and the turns left
function bleedMark(cx, y, n) {
  const R = [[0, -3, 0], [0, -2, 0], [-1, -1, 1], [-2, 0, 2], [-2, 1, 2], [-1, 2, 1]];
  for (const [x0, j, w] of R) for (let i = x0; i <= -x0; i++) {
    const edge = i === x0 || i === -x0 || j === 2 || j === -3;
    uiPx(cx + i, y + j, edge ? (i < 0 || j < 0 ? '#a01a26' : '#5a0e16') : i < 0 && j <= 0 ? '#ff8a7a' : '#d02a34');
  }
  uiText(String(n), cx + 4, y + 3, { color: '#ffb0a0', edge: 'line' });
}
// (v0.30.1) Status icons. The user: "having a lot of text on enemies wouldn't be good so for buffs and debuffs, lets
// use icons, there can be an analyze button that lets you view enemies specifically ... but hovering over icons is
// enough too". Each is a 7x7 picture lit from the upper left, outlined dark, centred on (cx, y) like the diamonds.
// (v0.48.0) a small bottle for the Item list: a dark outline, a cork, the glass in its colours with a glint (grey when
// it can't be used now). x, y: its top left; 7 wide, 11 tall.
function bottleIcon(x, y, T, dim) {
  const c = dim ? ['#8a8496', '#5a5468', '#3a3448'] : T, o = '#140e1c';
  uiBox(x + 2, y, 3, 3, o); uiBox(x + 3, y + 1, 1, 1, dim ? '#7a6a5a' : '#c89a6a');          // the cork
  uiBox(x + 2, y + 3, 3, 2, o); uiBox(x + 3, y + 3, 1, 2, c[1]);          // the neck
  uiBox(x, y + 5, 7, 6, o); uiBox(x + 1, y + 5, 5, 5, c[2]); uiBox(x + 1, y + 5, 5, 2, c[1]);          // the body, lighter at the top
  uiBox(x + 2, y + 6, 1, 2, c[0]);          // the glint
}
const LORE_EDGE = ['#e8ffd0', '#9ad85a', '#3a7a2a'];          // (v0.45.0) the archer's Lore menu edge
const STATUS_ART = {
  eva:     { pal: { a: '#ffffff', b: '#c8c0f0', c: '#7a70b0' }, rows: ['....aab', '...abbc', '..abbbc', '.abbbc.', '.abbc..', '.bcc...', 'c......'] },
  pinned:  { pal: { a: '#8a8498', b: '#5a5468', c: '#3a3448', x: '#c890ff' }, rows: ['x....ax', '.x..ab.', '..xab..', '..xx...', '.ab.x..', '.b...x.', 'x.....x'] },
  exposed: { pal: { a: '#e2ccff', b: '#a060ff', c: '#14101a', d: '#5a2a8a' }, rows: ['aaaaaab', 'abbcbbd', 'abcbbbd', 'abbcbbd', '.abcbd.', '..bbd..', '...d...'] },
  bossRes: { pal: { a: '#ffd86a', b: '#e8e0f0', c: '#8a7ab0', d: '#3a3050', e: '#ffffff' }, rows: ['.a.a.a.', '.aaaaa.', 'bcccccd', 'bceccdd', '.bcccd.', '..bcd..', '...d...'] },          // (v0.87.4) a crowned shield
  lockGuard: { pal: { a: '#e0e8ff', b: '#8a98c8', c: '#6a7ab8', d: '#2a3050', e: '#ffffff' }, rows: ['..aab..', '.a...b.', '.a...b.', 'acccccd', 'acceccd', 'acccccd', '.ddddd.'] },          // (v0.87.4) a padlock
  pushFull: { pal: { a: '#ffd08a', d: '#c87a3a', b: '#f0e8d8', c: '#6a5a48' }, rows: ['.....bc', '..a..bc', '..aa.bc', 'adddabc', '..dd.bc', '..d..bc', '.....bc'] },          // (v0.87.3) a turn driven back against a wall
  stoked:  { pal: { a: '#fff0b0', b: '#ffa030', c: '#d8480c', d: '#2c2c34' }, rows: ['...c...', '..cbc..', '.cbabc.', '.bacab.', 'dcbabcd', 'ddbbbdd', '.ddddd.'] },          // (plan 25) a coal burning in its bed
  slow:    { pal: { a: '#9ac8ff', b: '#e0f0ff', c: '#4a78c8' }, rows: ['aaaaaac', '.abbbc.', '..abc..', '...c...', '..abc..', '.abbbc.', 'aaaaaac'] },
  haste:   { pal: { a: '#fff4c8', b: '#ffc062', c: '#c87a24' }, rows: ['a..a...', 'bb.bb..', '.cb.cb.', '..cc.cc', '.cb.cb.', 'bb.bb..', 'a..a...'] },
  // (v0.30.2) the party's: Brace (a steel shield), a ward (a stone shell; ice blue for an ice ward), Bless (a gold
  // star), Keen (Expose's crit boost: a violet crosshair), Unmasked (his white half-mask, the violet line through it)
  brace:   { pal: { a: '#eef2fa', b: '#aab4c8', c: '#6a7488' }, rows: ['aaaaaab', 'abbbbbc', 'abbbbbc', 'abbbbbc', '.abbbc.', '..abc..', '...c...'] },
  ward:    { pal: { a: '#e8d8b8', b: '#b08a58', c: '#6a5030' }, rows: ['..aab..', '.abbbb.', 'abbabbc', 'abbbbbc', 'abbabbc', '.bbbbc.', '..bcc..'] },
  wardIce: { pal: { a: '#ffffff', b: '#8fd8ff', c: '#3a78b8' }, rows: ['..aab..', '.abbbb.', 'abbabbc', 'abbbbbc', 'abbabbc', '.bbbbc.', '..bcc..'] },
  veiled:  { pal: { a: '#f0f4f8', b: '#a8b8c4', c: '#5a6c7c', d: '#2a3640', e: '#d8f8c0' }, rows: ['..aab..', '.abbbc.', 'abebecc', '.bbbcc.', 'aabbccd', '.bbccd.', 'abcc.cd'] },          // (2026-12-23) two eyes in a bank of mist
  bless:   { pal: { a: '#fff6dc', b: '#ffc062', c: '#c87a24' }, rows: ['...a...', '...b...', '.abbbc.', 'abbabbc', '.bbbbc.', '...c...', '...c...'] },
  keen:    { pal: { a: '#ffffff', b: '#c8a8ff', c: '#7a50c8' }, rows: ['...a...', '.abbbc.', '.b...c.', 'ab.a.bc', '.b...c.', '.cbbbc.', '...c...'] },
  unmasked:{ pal: { a: '#ffffff', b: '#d8d0e8', c: '#8a80a0', v: '#a060ff' }, rows: ['.aaaab.', 'abvbbbc', 'avcbcbc', 'abvbbbc', '.bbvbc.', '..bbc..', '.......'] },
  // (v0.31.0) the genre's common statuses (FX in engine.js), one light from the upper left like the rest
  poison:  { pal: { a: '#e8ffc0', b: '#7ac83a', c: '#2e5a14', d: '#b8f070' }, rows: ['...a...', '..adc..', '.adbbc.', 'adbabbc', 'abbbbbc', '.bbbbc.', '..ccc..'] },
  burn:    { pal: { a: '#fff0b0', b: '#ff8a2e', c: '#a8301a', d: '#ffd860' }, rows: ['...a...', '..ab...', '..abb..', '.abbbc.', 'abbdbbc', 'abdddbc', '.cdddc.'] },
  encased: { pal: { a: '#ffffff', b: '#a8e4ff', c: '#3a78b8', d: '#ffd8a0' }, rows: ['.aaaab.', 'ab...bc', 'ab.d.bc', 'ab.d.bc', 'ab.d.bc', 'ab...bc', '.bcccc.'] },          // (plan 22) a coffin of ice, someone inside
  sleep:   { pal: { a: '#ffffff', b: '#c8c8f0', c: '#6a6ab0' }, rows: ['..aab..', '.abb...', 'abb....', 'abb....', 'abb...c', '.bbb.cc', '..bccc.'] },
  stun:    { pal: { a: '#ffffff', b: '#ffe070', c: '#c88a1a' }, rows: ['...aab.', '..abc..', '.abc...', 'abbbbbc', '...abc.', '..abc..', '.bc....'] },
  frozen:  { pal: { a: '#ffffff', b: '#8fd8ff', c: '#3a78b8' }, rows: ['.aaaab.', 'aabbbbc', 'abbbabc', 'abbabbc', 'ababbbc', 'abbbbcc', '.bcccc.'] },
  blind:   { pal: { a: '#ffffff', b: '#c8c0b0', c: '#3a2a20', x: '#ff5a3a' }, rows: ['x......', '.xaaab.', 'abxccbc', 'abcxcbc', 'abccxbc', '.bbbbx.', '......x'] },
  silence: { pal: { a: '#f4eeff', b: '#b0a8c8', c: '#6a6080', x: '#ff5a3a' }, rows: ['aaaaab.', 'abbbbbc', 'abxbxbc', 'abbxbbc', 'abxbxbc', '.bbbbc.', '.bc....'] },
  static:  { pal: { a: '#ffffff', b: '#a8c8ff', c: '#4a6aa8' }, rows: ['...ab..', '..abc..', '.abbbb.', '...abc.', '..abc..', '.abc...', '.c.....'] },
  // (plan 44, the Ink Master) a drip of wet ink; her seal's block
  ink:     { pal: { a: '#d4e0f8', b: '#7e94c4', c: '#2c3858', d: '#141a2c' }, rows: ['....bbb', '..bbccd', '.accdd.', '.acd...', '.cd.b..', '..d.cd.', '.b..d..'] },
  inkRed:  { pal: { a: '#ffd0b8', b: '#ff8058', c: '#d8341c', d: '#7a140c' }, rows: ['....bbb', '..bbccd', '.accdd.', '.acd...', '.cd.b..', '..d.cd.', '.b..d..'] },
  sxOpen:  { pal: { a: '#fff0c0', b: '#e0ac40', c: '#7a5010', d: '#14100c' }, rows: ['..abb..', '.adbdb.', 'abbbbbc', 'adbcbdc', 'bbbbbcc', '.bdbdc.', '..bcc..'] },          // (Six-Shot) an empty cylinder
  ikSeal:  { pal: { a: '#ff8058', b: '#e03c20', c: '#7a140c', d: '#f0e8d2' }, rows: ['aaaaaab', 'abbbbbc', 'abdddbc', 'abbdbbc', 'abdddbc', 'abbbbbc', 'bcccccc'] },
  paralyze:{ pal: { a: '#ffffff', b: '#f4e860', c: '#9a8a20' }, rows: ['..ab...', '.abbc..', 'abc.ab.', 'bc..abc', '....bc.', '...bc..', '..c....'] },
  confused:{ pal: { a: '#ffffff', b: '#ff9ad8', c: '#b04a90' }, rows: ['.aaab..', 'ab..bc.', '....bc.', '..abc..', '..bc...', '.......', '..bc...'] },
  weak:    { pal: { a: '#ffd0c0', b: '#ff6a4a', c: '#a8301a' }, rows: ['..abc..', '..abc..', '..abc..', 'aabbbcc', '.abbbc.', '..abc..', '...c...'] },
  vuln:    { pal: { a: '#eef2fa', b: '#aab4c8', c: '#6a7488', x: '#ff5a3a' }, rows: ['aaaaxab', 'abbbxbc', 'abbxbbc', 'abbxbbc', '.abbxc.', '..bxc..', '...c...'] },
  doom:    { pal: { a: '#f4ece0', b: '#c8bca8', c: '#7a6e60', x: '#5a1a6a' }, rows: ['.aaaab.', 'abbbbbc', 'axbbxbc', 'axbbxbc', 'abbcbbc', '.bbbbc.', '.b.b.c.'] },
  regen:   { pal: { a: '#e0ffd0', b: '#6ad86a', c: '#2a8a3a' }, rows: ['..aab..', '..abc..', 'aaabbbc', 'abbbbbc', 'bccbccc', '..bcc..', '..bcc..'] },
  protect: { pal: { r: '#ffe08c', s: '#c87a24', a: '#c8e0ff', b: '#4a78c8' }, rows: ['rrrrrrs', 'rabbbbs', 'rbbbbbs', 'rbbbbbs', '.rbbbs.', '..rbs..', '...s...'] },
  shell:   { pal: { r: '#e8e0ff', s: '#7a70b0', a: '#ffffff', b: '#a060e0', c: '#5a2a9a' }, rows: ['rrrrrrs', 'rbbabbs', 'rbabcbs', 'rbbcbbs', '.rbbbs.', '..rbs..', '...s...'] },
  // (v0.53.0, plan 16) the new monsters' tricks: a bank of mist, a wing out of reach, a burning shell
  inMist:  { pal: { a: '#ffffff', b: '#c8d4e0', c: '#7a8aa0' }, rows: ['.......', '..aab..', '.abbbc.', 'aabbbbc', '.bbccc.', 'abbbbcc', '.cccc..'] },
  aloft:   { pal: { a: '#ffffff', b: '#c8c0f0', c: '#7a70b0', d: '#ffc062' }, rows: ['...d...', '..ddd..', 'a..d..b', 'aa...bb', '.aabbc.', '..bcc..', '.......'] },
  // (plan 16, Frozen Bearer) ice on a blade (Frost), and a dark sword with a cold ember in it
  frost:   { pal: { a: '#ffffff', b: '#a8dcff', c: '#3a78b8', d: '#8a8498' }, rows: ['a.....b', '.a...b.', '..dab..', '..adb..', '.b.ad..', 'b...dd.', '.....dd'] },
  darkBlade:{ pal: { a: '#8a8aa0', b: '#2a2a3a', c: '#0a0a12', e: '#8fd8ff' }, rows: ['.....ab', '....abc', '...aec.', '..abc..', 'aabc...', '.ac....', 'a.a....'] },
  inTune: { pal: { a: '#ffffff', b: '#9ef0cc', c: '#3ab08a', d: '#e8b84a' }, rows: ['...d...', '..aba..', '.abbba.', '.bbbbb.', 'abbbbba', 'ccccccc', '...a...'] },
  sheltered: { pal: { a: '#ffffff', b: '#9ef0cc', c: '#3ab08a', d: '#155a46' }, rows: ['..aaa..', '.abbba.', 'abcccba', 'bc...cb', 'b.....b', 'b..d..b', 'b.ddd.b'] },
  frostCrown: { pal: { a: '#ffffff', b: '#a6d8fa', c: '#3a6ea4', d: '#1e3c64' }, rows: ['a..a..a', 'b..b..b', 'b.bab.b', '.bcbcb.', '..ccc..', '...c...', '..ddd..'] },
  nailed:  { pal: { a: '#f0f0f8', b: '#8a8a96', c: '#b04a22', d: '#4a3020' }, rows: ['a......', '.ab....', '..bb...', '...bb..', '....bd.', '....dcd', '.....dd'] },
  awLit:   { pal: { a: '#fff4c0', b: '#ffa030', c: '#c8401a', d: '#5a5058' }, rows: ['....a..', '...aba.', '..abcb.', '..bcb..', '.d.c...', 'd......', '.......'] },          // (plan 27) a burning glaive blade
  rbRod:   { pal: { a: '#ffffff', b: '#d88a4a', c: '#93491e', d: '#55260e' }, rows: ['...a...', '..aba..', '...b...', '...c...', '...c...', '..dcd..', '.ddddd.'] },          // (plan 25) a planted copper rod
  rbNear:  { pal: { a: '#ffffff', b: '#a8c8ff', c: '#4a6aa8', d: '#93491e' }, rows: ['d...ab.', 'd..abc.', 'd.abbbb', 'd...abc', 'd..abc.', 'd.abc..', 'd.c....'] },          // (plan 25) a rod beside you: a bolt next to it
  rbHot:   { pal: { a: '#ffffff', b: '#ffe2a0', c: '#ffa848', d: '#c85a16' }, rows: ['.....ab', '....abc', '...abc.', '..abc..', '.bcd...', 'bcd....', 'dd.....'] },          // (plan 25) the white-hot rod
  hotShell:{ pal: { a: '#fff0b0', b: '#ff8a2e', c: '#a8301a', d: '#3a2a20' }, rows: ['..a.b..', '.abab..', '..dddd.', '.dbcbdd', 'ddcbcdd', 'dddddd.', '.d...d.'] },
  // (v0.44.0) studied by the archer: an eye with her green in it
  studied: { pal: { a: '#ffffff', b: '#d8f8c0', c: '#4a8a2a', e: '#1a3a10' }, rows: ['.......', '..aab..', '.abeec.', 'abeaebc', '.beecc.', '..bcc..', '.......'] },
  secondWind: { pal: { a: '#fff6c8', b: '#ffd27a', c: '#a8784a', d: '#e8d8c0' }, rows: ['.abbba.', 'b.....b', '.abbba.', '...d...', '..ddd..', '.ddddd.', '..ccc..'] },          // (v0.61.0) a halo over a head
  revive:  { pal: { a: '#ffe0e8', b: '#ff6a8a', c: '#a82a4a' }, rows: ['.ab.ab.', 'abbabbc', 'abbbbbc', 'abbbbbc', '.bbbbc.', '..bbc..', '...c...'] },
  // (plan 18, stranger) a flame with a hand closed over it (Smother); a lamp hanging over a shield (his lamps' ward)
  // (plan 21, Sable) Gloom: a black sun with a white rim, a white flame cut off its top
  gloom:   { pal: { a: '#ffffff', b: '#8a8a9a', c: '#14121a', d: '#05040a' }, rows: ['..a.a..', '.aabaa.', 'abcdcba', 'acdddca', 'abcdcba', '.abcba.', '..aaa..'] },
  smother: { pal: { a: '#ffd860', b: '#c86a2a', c: '#5a2a1a', d: '#8a8498', e: '#d8d0c0' }, rows: ['.......', '..a....', '.aab...', 'ebbbce.', 'dddddd.', 'eddddd.', '.ddd...'] },
  lampWard:{ pal: { a: '#ffffff', b: '#ffe08c', c: '#c8902a', d: '#5a5a66' }, rows: ['...d...', '..aab..', '..bbc..', '..bbc..', '...c...', 'd.....d', '.ddddd.'] },
  // (plan 22, stranger) his hymn (a gold note, its verses beside it), and a kept ember (a small lantern with a gold spark in it)
  hymn:    { pal: { a: '#fff4cc', b: '#ffd98a', c: '#a8742a' }, rows: ['...abb.', '...a.cb', '...a..c', '...a...', '.aab...', 'abbbc..', '.bcc...'] },
  // (plan 54, the Stranger's second fight) a sword with a burning edge (Next); a sword fallen over, and an open hand (Open)
  cwLit:   { pal: { a: '#ffffff', b: '#ffc450', c: '#f07818', d: '#a8b4c4' }, rows: ['......a', '.....bc', '....bc.', '.d.bc..', '..dc...', '.d.d...', 'd......'] },
  cwAsked: { pal: { a: '#ffffff', b: '#fff4cc', c: '#ffc450', d: '#a87020' }, rows: ['..bcb..', '.c...c.', '.....c.', '...cc..', '...c...', '.......', '...d...'] },
  cwKept:  { pal: { a: '#fff4cc', b: '#ffc450', c: '#d88020', d: '#6a4410' }, rows: ['...d...', '..ddd..', '.dbabd.', '.dbabd.', '.dcbcd.', '..ddd..', '...d...'] },
  cwKeeps: { pal: { a: '#fff4cc', b: '#ffc450', c: '#d88020', d: '#6a4410' }, rows: ['...d...', '..ddd..', '.dbabd.', '.dbabd.', '.dcbcd.', '..ddd..', '...d...'] },
  cwOpen:  { pal: { a: '#ffe8d0', b: '#d8a880', c: '#8a5a40', d: '#a8b4c4' }, rows: ['.a.a.a.', '.a.a.a.', 'aababa.', 'abbbbbc', '.bbbbc.', '..bbc..', 'ddddddd'] },
  kept:    { pal: { a: '#fff4cc', b: '#d8b874', c: '#6a4a20', d: '#3e2c1c', e: '#ffffff' }, rows: ['..ddd..', '.abbbc.', 'ab.e.bc', 'ab.a.bc', 'abbbbbc', '.bbbbc.', '..ddd..'] },
  // (plan 70) left on a fighter by an upgrade: a target (Open Target), a lantern (Follow the Light), an Echo (Pass It On)
  upOpen: { pal: { a: '#ffffff', b: '#d8f8c0', c: '#7ac84a', x: '#ff5a3a' }, rows: ['..ccc..', '.c.b.c.', 'c..b..c', 'cbbxbbc', 'c..b..c', '.c.b.c.', '..ccc..'] },
  upLit: { pal: { a: '#ffffff', b: '#ffe9a8', c: '#f0a830', d: '#8a5a18' }, rows: ['...d...', '..ddd..', '.dbabd.', '.dbabd.', '.dcbcd.', '..ddd..', '.......'] },
  upPassed: { pal: { a: '#ffffff', b: '#8fd8ff', c: '#3a78b8' }, rows: ['...a...', '..abb..', '.abbbc.', 'abbbbbc', '.bbbbc.', '..bbc..', '...c...'] },
  // (plan 91) a fire that can't go down (Can't Put It Out), and a sun for her next attack (Sunrise)
  upLock: { pal: { a: '#ffffff', b: '#ffd860', c: '#f07818', d: '#a8b4c4' }, rows: ['...c...', '..cbc..', '.cbbbc.', '.cbabc.', '.cbabc.', 'ddddddd', '.ddddd.'] },
  upSun: { pal: { a: '#ffffff', b: '#ffe08a', c: '#f0a830' }, rows: ['...c...', '.c...c.', '..bbb..', 'cbbabbc', '.bbabb.', 'ccccccc', '.......'] },
};
const STATUS_PIC = new WeakMap();
function statusIcon(id, cx, y) {
  const A = STATUS_ART[id] || STATUS_ART.studied || Object.values(STATUS_ART)[0], R = A.rows;          // (2026-12-23: one with no picture never stops the frame)
  if (UI.g.globalAlpha === 1) {
    let c = STATUS_PIC.get(A); if (!c) { const g = UI.g; c = document.createElement('canvas'); c.width = c.height = 9; UI.g = c.getContext('2d'); try { statusDots(A, R, 4, 4); } finally { UI.g = g; } STATUS_PIC.set(A, c); }
    UI.g.drawImage(c, Math.round(cx) - 4, Math.round(y) - 4); return;
  }
  statusDots(A, R, cx, y);
}
function statusDots(A, R, cx, y) {
  const at = (i, j) => j >= 0 && j < 7 && i >= 0 && i < 7 && R[j][i] !== '.';
  for (let j = -1; j <= 7; j++) for (let i = -1; i <= 7; i++) if (!at(i, j) && (at(i - 1, j) || at(i + 1, j) || at(i, j - 1) || at(i, j + 1))) uiPx(cx - 3 + i, y - 3 + j, '#0a0607');
  for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) if (at(i, j)) uiPx(cx - 3 + i, y - 3 + j, A.pal[R[j][i]]);
}
// The crowned shield and Analyze share this list. Leave temporary 'guard'
// results to the padlock. Slow is checked separately in fightResolve.
const bossEffectNames = { confused: 'Confusion', frozen: 'Freeze', paralyze: 'Paralysis' };
function bossImmunityNote(u) {
  const ids = BOSS_IMMUNE.slice();
  for (const id of FX_ORDER) {
    if (FX[id]?.bad && !ids.includes(id) && fxBlocked(u, id) === 'immune') ids.push(id);
  }
  if (KITS[u.kind]?.immune?.includes('slow')) ids.push('slow');
  const names = ids.map(id => bossEffectNames[id] || GLOSS[id].name);
  const note = 'Immune to ' + names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] + '.';
  const recovery = KITS[u.kind]?.breakRecovery;
  if (recovery == null) return note;
  return note + ' Delays cap at ' + Math.round(100 * pushShare(u, 1, 0)) + '% of a turn. After losing a turn to Break, recovery takes ' + Math.round(100 * recovery) + '% of a turn.';
}
// What is on an enemy now, for its icons, their hover notes and the Analyze panel: { id, icon, name, n, desc }
// (icon: a STATUS_ART id, or 'bleed' for the drop; n: turns left, shown beside the icon)
function unitStatuses(F, u) {
  // (v0.30.3) which effects it has and their turns; what each is called and does comes from the glossary (GLOSS),
  // short for the hover notes and Analyze, in full on the glossary's page
  // (v0.31.0) per: what a tick does each turn (set when it was laid, so the note can say it: Bleeding, Poison, Burn, Regen)
  const L = [], add = (id, n0, per) => { const G = GLOSS[id], n = n0 && typeof n0 === 'object' ? n0.n : n0; glossMet(id);          // (2026-12-23: the Eel's loops, the Knight's storm, the Lancer's breaths and the Keeper's treasure come as { n }: they were written "[object Object]")
    L.push({ id, icon: G.icon, zero: n0 && typeof n0 === 'object' && n0.n === 0, n: n || 0, name: G.name, desc: G.short, unit: G.unit, per }); };
  if (u.side === 'enemy') {
    const base = u.st.eva || 0;
    if (u.studied) add('studied');          // (v0.44.0) the archer studied it
    // (v0.53.0, plan 16) the new monsters' tricks
    const K = KITS[u.kind] || {};
    if (fightStanceEva(u) > 0) add('inMist');
    if (K.aloft && !u.broken && !(u.grounded > 0)) add('aloft');          // (plan 16, Thing on the Roof: not while it is down on the floor)
    if (K.hotShell && !u.shellCool) add('hotShell');
    if (u.tune && KITS[u.kind] && KITS[u.kind].tuneRule) add('inTune');          // (plan 23, Bell Wardens)
    if (u.shelter) add('sheltered');
    if (u.crown && KITS[u.kind] && KITS[u.kind].crownRule) add('frostCrown', u.crown);          // (plan 23, White Stag)
    if (u.nails) add('nailed', u.nails);
    if (typeof awIsLit === 'function' && KITS[u.kind] && KITS[u.kind].art === 'ashwalker' && awIsLit(u)) add('awLit');          // (plan 27) the Ashwalker's blade is burning          // (v0.63.0, the Road Ogre) nails hammered into his club this fight
    if (u.dark) add('darkBlade');          // (plan 16, Frozen Bearer)
    if (u.lampWard && u.lampWard < 1) add('lampWard');          // (plan 18, stranger) warded by his lamps
    if (typeof vgStatuses === 'function') vgStatuses(F, u, add);
    if (typeof cwStatuses === 'function') cwStatuses(F, u, add);          // (plan 54) the Stranger open; a sword in his next move
    if (typeof rbStatuses === 'function') rbStatuses(F, u, add);          // (plan 25, Rod Bearer) a planted rod, beside a rod, the white-hot rod          // (plan 22, stranger) his hymn's verses, a kept ember's turns
    if (typeof sb2Statuses === 'function') sb2Statuses(F, u, add);          // (plan 31, the Shell Beast) the tide, and on its back
    if (typeof tkStatuses === 'function') tkStatuses(F, u, add);          // (plan 30, Tusker) its grudge, and its rage
    if (typeof rjStatuses === 'function') rjStatuses(F, u, add);          // (plan 30, Rockjaw) its back turned
    if (typeof swStatuses === 'function') swStatuses(F, u, add);          // (plan 30, Mire Stalker) still water
    if (typeof otStatuses === 'function') otStatuses(F, u, add);          // (plan 30, Mine Crawler) its ore tail
    if (typeof qsStatuses === 'function') qsStatuses(F, u, add);          // (plan 30, Quickscale) its turns before it runs
    // (v0.87.4) a boss: what it shrugs off, its own immunities named on the hover note; its guard after a Stun or Freeze
    if (fightBossy(u)) {
      add('bossRes');
      L[L.length - 1].desc = bossImmunityNote(u);
    }
    if (u.lockGuard > 0) add('lockGuard', u.lockGuard);
    if ((u.pushed || 0) > 0 && pushShare(u, 1) <= 1e-9) add('pushFull');          // (v0.87.3) pushed back all it can be before its turn
    if (u.exposed > 0) add('exposed', u.exposed);
    else if (base > 0 && fightEva(F, u) > 0) add('eva');
    else if (base > 0 && !u.broken) add('pinned');
  } else {
    if (u.stunGuard && !fxHas(u, 'stun')) add('stunGuard');
    if (u.brace) add('brace');
    if (u.ward && u.ward.n > 0) add(u.ward.ice ? 'wardIce' : 'ward');
    if (u.veiled) add('veiled');          // (2026-12-23) Tess in her mist
    if (u.bless > 0) add('bless', u.bless);
    if (u.xp) add('keen', u.xp.n);
    if (u.bare) add('unmasked', u.bareTurns);
    if (F.mods.lastStand && !u.stood) add('secondWind');          // (v0.61.0) Second Wind, while it is still ready
  }
  if (typeof upStatuses === 'function') upStatuses(F, u, add);          // (plan 70) what an upgrade has left on them
  if (typeof kgStatuses === 'function') kgStatuses(F, u, add);          // (plan 30, Storm Kite) its glide line, on it and on those under it
  if (typeof rmStatuses === 'function') rmStatuses(F, u, add);          // (plan 30, Thunder Ram) head to head, on it and on the one it faces
  if (typeof amStatuses === 'function') amStatuses(F, u, add);          // (plan 25, the Ash Mother) her copies are out
  if (typeof apStatuses === 'function') apStatuses(F, u, add);          // (plan 25, the Ash Painter) joined by his line
  if (typeof ceStatuses === 'function') ceStatuses(F, u, add);          // (plan 25, the Cloud Eel) how many loops are down
  if (typeof tnStatuses === 'function') tnStatuses(F, u, add);          // (plan 25, the Thunder Knight) how near the storm is
  if (typeof lcStatuses === 'function') lcStatuses(F, u, add);          // (plan 25, the Scaled Lancer) his breaths, and whose cloak is pinned
  if (typeof shrStatuses === 'function') shrStatuses(F, u, add);          // (plan 48, the Shrouded Man) how many pieces of his sword are open
  if (typeof qnStatuses === 'function') qnStatuses(F, u, add);          // (plan 49, the Night Lamp) who has its light
  if (typeof asoStatuses === 'function') asoStatuses(F, u, add);          // (plan 50, the two as one) which side of it is turned to you, or down
  if (typeof saiStatuses === 'function') saiStatuses(F, u, add);          // (plan 49, the Saint) who wears her halo, and how full it is
  if (typeof hkStatuses === 'function') hkStatuses(F, u, add);          // (plan 25, the Hoard Keeper) what has been caught, its swords, its shell
  if (typeof tmStatuses === 'function') tmStatuses(F, u, add);          // (plan 25, the Brood Tamer and her drake) the chain, whole or snapped; who she has hooked
  if (typeof hoStatuses === 'function') hoStatuses(F, u, add);          // (plan 46, the Hush Owl) watching, watched, or it has lost them
  if (typeof bzStatuses === 'function') bzStatuses(F, u, add);          // (plan 25, Brazier Bearer) Stoked
  if (typeof ntStatuses === 'function') ntStatuses(F, u, add);          // (plan 46, the Eel-Netter) tied together, and who holds the rope
  if (typeof syStatuses === 'function') syStatuses(F, u, add);          // (plan 46, the Sawyers) whose grip is going, who is winding up, who has the file
  if (typeof krStatuses === 'function') krStatuses(F, u, add);          // (plan 46, the Keg Runner) kegs left, powder on the floor, a crawler that ate one
  if (typeof flkStatuses === 'function') flkStatuses(F, u, add);          // (plan 46, the Swarm) a cloud, a shape or scattered; the dark; the ring round a moth
  if (typeof clbStatuses === 'function') clbStatuses(F, u, add);          // (plan 54) embers in a pan, ribs alight
  if (typeof wickStatuses === 'function') wickStatuses(F, u, add);          // (plan 46, the Lamplighter) the flames on his pole; a lit moth
  if (typeof toadStatuses === 'function') toadStatuses(F, u, add);          // (plan 46, the Coal Toad) what's in its mouth; hiccups
  if (typeof stiltStatuses === 'function') stiltStatuses(F, u, add);          // (plan 46, the Stilt Walker) how many stilts, and how whole this one is
  if (typeof hmailStatuses === 'function') hmailStatuses(F, u, add);          // (plan 46, the Hollow Mail) its smoke, and who has its armour on
  if (typeof strdStatuses === 'function') strdStatuses(F, u, add);          // (plan 46, the Strider) how frightened it is
  if (typeof mrpStatuses === 'function') mrpStatuses(F, u, add);          // (plan 67, the Moon Reaper) the wheat at a fighter's feet
  if (typeof giftStatuses === 'function') giftStatuses(F, u, add);          // (plan 56, the Outrider's boons) Spur, Running Start
  if (typeof sheafStatuses === 'function') sheafStatuses(F, u, add);          // (the Sheaf of Moonwheat) how many the next heal counts
  if (typeof thdStatuses === 'function') thdStatuses(F, u, add);          // (plan 66, the Giant in Chains) how many chains hold, how many are broken
  if (typeof cnrStatuses === 'function') cnrStatuses(F, u, add);          // (plan 46, the Cairn) how many stones high
  if (typeof dmanStatuses === 'function') dmanStatuses(F, u, add);          // (plan 46, the Doorman) how far open his door is
  if (typeof whStatuses === 'function') whStatuses(F, u, add);          // (plan 30, Ember Whelp) its hot throat, its hiccups
  if (u.bleed && u.bleed.n > 0) add('bleed', u.bleed.n, u.bleed.dmg);          // (v0.30.4: on either side)
  if (typeof ikStatuses === 'function') ikStatuses(F, u, add);          // (plan 44, the Ink Master) strokes of wet ink by a fighter; her seal's block out
  if (u.cyl && u.cyl.open && !u.broken) add('sxOpen');          // (plan 44, Six-Shot) reloading
  if (typeof cqStatuses === 'function') cqStatuses(F, u, add);          // (plan 45, the Collector) what he holds; who has his iron ball behind them
  if (u.static > 0) add('static', u.static);          // (plan 27 step 6) the Storm Ridge's Static: how many
  // (v0.31.0) the genre's statuses (FX), harmful first, in the glossary's order
  if (u.fx) for (const id of FX_ORDER) { const S = u.fx[id]; if (S) add(id, id === 'revive' || id === 'encased' ? 0 : S.n, S.dmg || (S.heal ? '+' + S.heal : undefined)); }
  if (u.slow > 0) add('slow', u.slow);
  if (u.haste > 0) add('haste', u.haste);
  // (v0.87.5, the user: "the uncurable ones have that tag") on the party, a harm no cure takes off is marked so, and says it
  if (u.side === 'hero') for (const S of L) if (FX[S.id] && FX[S.id].noCure) { S.noCure = true; S.desc += ' Cannot be cured.'; glossMet('noCure'); }
  return L;
}
// How many are left, in words: "3 turns left"
const leftOf = S => { const u = S.unit === 'action' ? 'turn' : S.unit; return [S.n && u ? `${S.n} ${u}${S.n > 1 ? 's' : ''} left` : '', S.per ? `${S.per} a turn` : ''].filter(Boolean).join(' · '); };
const FX_ORDER = ['doom', 'poison', 'burn', 'sleep', 'frozen', 'encased', 'stun', 'paralyze', 'confused', 'blind', 'silence', 'smother', 'gloom', 'weak', 'frost', 'vuln', 'regen', 'protect', 'shell', 'revive'];
// A row of status icons from (x, y), each with its turns; each one notes itself for hovering. Returns where it ended.
// (v0.31.0) maxW: the room it has. What doesn't fit becomes "+N", whose hover note names the rest (Analyze shows all).
// A row that would run off the right of the screen starts further left.
function statusRow(F, u, x, y, dy = 0, maxW = 96) {          // (dy: how far the panel it sits in is shifted, for the hover areas)
  const L = unitStatuses(F, u), wOf = S => (S.n || S.zero ? 13 : 8) + 2, all = L.reduce((n, S) => n + wOf(S), 0);
  let room = maxW, shown = L;
  if (all > maxW) { room = maxW - 14; shown = []; let w = 0; for (const S of L) { if (w + wOf(S) > room) break; shown.push(S); w += wOf(S); } }
  const rowW = shown.reduce((n, S) => n + wOf(S), 0) + (shown.length < L.length ? 14 : 0);
  x = Math.min(x, AW - 6 - rowW);
  for (const S of shown) {
    if (S.icon === 'bleed') bleedMark(x + 3, y, S.n); else { statusIcon(S.icon, x + 3, y); if (S.n || S.zero) uiText(String(S.n), x + 7, y + 3, { color: S.id === 'doom' ? '#ff9a9a' : '#e2ccff', edge: 'line' }); }
    if (S.noCure) { uiBox(x - 1, y - 5, 4, 1, '#0a0607'); uiBox(x - 1, y - 5, 1, 4, '#0a0607'); uiBox(x, y - 4, 3, 1, '#c8a040'); uiBox(x, y - 4, 1, 3, '#c8a040'); }          // (v0.87.5) a gold corner: can't be cured
    const w = wOf(S) - 2;
    Tips.add(x - 1, y - 4 + dy, w, 9, S.name, S.desc, S.id, leftOf(S));
    x += w + 2;
  }
  const rest = L.slice(shown.length);
  if (rest.length) {
    uiText('+' + rest.length, x, y + 3, { color: HY.cream, edge: 'line' });
    Tips.add(x - 1, y - 4 + dy, 12, 9, rest.length + ' more', rest.map(S => S.name + (S.n ? ' ' + S.n : '')).join(', ') + '. Analyze shows every effect.', null);
    x += 14;
  }
  return x;
}
// (v0.30.1) Hover notes: what is under the mouse, gathered as the interface draws each frame and shown on top.
const Tips = {
  list: [],
  begin() { this.list = []; },
  add(x, y, w, h, title, body, gid, left) { this.list.push({ x, y, w, h, title, body, gid, left }); },
  hovered: null,          // the glossary entry under the mouse (G opens the glossary at it)
  draw() {
    const m = App.mouse;
    this.hovered = null;
    if (!m || App.screen !== 'fight') return;
    const T = this.list.slice().reverse().find(q => m[0] >= q.x && m[0] < q.x + q.w && m[1] >= q.y && m[1] < q.y + q.h);
    if (!T) return;
    this.hovered = T.gid || null;
    if (!T.body && T.gid === 'speed') return;
    const L = uiWrapLines(T.body || '', 204);
    const W = Math.max(104, 16 + Math.max(uiTextW(T.title, { track: 1 }) + (T.left ? uiTextW(T.left) + 10 : 0), ...L.map(l => uiTextW(l))));
    const H = 20 + L.length * 11 + (T.gid ? 10 : 0);
    const [X, Y] = fightTipAt(T, W, H);
    if (typeof UI2 !== 'undefined') uiSlab(X - 4, Y, W + 8, H, { lean: 5 });          // (plan 40)
    else { uiBox(X - 1, Y - 1, W + 2, H + 2, '#0a0607'); uiBox(X, Y, W, H, 'rgba(24,18,19,0.94)'); uiBox(X, Y, W, 1, HY.hot[2]); }
    uiText(T.title, X + 8, Y + 12, { color: HY.gold, track: 1 });
    if (T.left) uiText(T.left, X + W - 8, Y + 12, { color: HY.dim, align: 'right' });
    L.forEach((l, i) => uiText(l, X + 8, Y + 23 + i * 11, { color: HY.cream }));
    if (T.gid) uiText('G: more', X + W - 8, Y + H - 4, { color: HY.faint, align: 'right' });
  },
};
// The duelist's Marks, for their hover note
const marksNote = (F, u) => GLOSS.marks.short;
const marksTitle = u => `Marks ${u.marks}` + (u.gold ? ` (${u.gold} golden)` : '');
// A Focus pip: one small ember, lit or cold.
// how much of an enemy's name and gauges shows (2026-12-23): faint from when its attack starts until its last blow has landed, then back, in time for a counter's damage
function tagAct(F, u, v, t) {
  const a = F.act, on = !!a && a.actor === u && u.side === 'enemy' && a.blows.length && t > (a.up0 ?? a.t0) + 0.12 && (t < a.blows[a.blows.length - 1].L + 0.12 || Math.abs(v.x - u.x) > 30 && !(v.flashT > a.blows[0].L)), S = v.tagK || (v.tagK = { k: 1, t });
  const dt = clamp(t - S.t, 0, 0.1); S.t = t; S.k += ((on ? 0.12 : 1) - S.k) * Math.min(1, dt * (on ? 9 : 12)); if (Math.abs(S.k - (on ? 0.12 : 1)) < 0.02) S.k = on ? 0.12 : 1; return S.k;
}
// (v0.85.1) a fighter under a quarter of their health: the bar's edge pulses red (a heartbeat: two beats, a rest)
function lowHpPulse(u, x, y, w, h, t) {
  if (u.down || u.hp / u.hpMax >= 0.25) return;
  const ph = (t * 1.1) % 1, k = ph < 0.12 ? 1 - ph / 0.12 : ph > 0.22 && ph < 0.34 ? 1 - (ph - 0.22) / 0.12 : 0, G = UI.g;
  if (k <= 0) return;
  G.save(); G.globalAlpha = 0.85 * k;
  uiBox(x - 1, y - 1, w + 2, 1, '#ff4a3a'); uiBox(x - 1, y + h, w + 2, 1, '#ff4a3a'); uiBox(x - 1, y - 1, 1, h + 2, '#ff4a3a'); uiBox(x + w, y - 1, 1, h + 2, '#ff4a3a');
  G.restore();
}
// (v0.85.1) and the screen's edges glow red with the same beat while anyone in the party is that low
function lowHpEdge(t) {
  const F = App.F; if (!F || F.over || !F.units.some(u => u.side === 'hero' && !u.down && u.hp / u.hpMax < 0.25)) return;
  const ph = (t * 1.1) % 1, k = 0.35 + 0.65 * (ph < 0.12 ? 1 - ph / 0.12 : ph > 0.22 && ph < 0.34 ? 1 - (ph - 0.22) / 0.12 : 0), G = UI.g;
  const gr = G.createRadialGradient(AW / 2, AH / 2, AH * 0.45, AW / 2, AH / 2, AW * 0.62);
  gr.addColorStop(0, 'rgba(200,30,40,0)'); gr.addColorStop(1, `rgba(200,30,40,${(0.22 * k).toFixed(3)})`);
  G.save(); G.fillStyle = gr; G.fillRect(0, 0, AW, AH); G.restore();
}
// (v0.85.1) a Focus pip just earned: it pops white, a small ring bursting off it, with a soft chime
const FocusSeen = {};
function focusPop(u, k, x, y) {
  let S = FocusSeen[u.id]; if (!S || S.F !== App.F) S = FocusSeen[u.id] = { F: App.F, n: u.focus, t: -9, from: u.focus };          // (a new fight starts afresh)
  const now = UIA.now();
  if (k === 0 && typeof FirstFeedback !== 'undefined' && FirstFeedback.active(App.F)) FirstFeedback.focus(App.F, u, S);
  if (k === 0) { if (u.focus > S.n && App.live) { S.from = S.n; S.t = now; Sfx.play('focusUp'); } else if (u.focus < S.n) S.from = u.focus; S.n = u.focus; }
  const d = now - S.t; if (k < S.from || k >= u.focus || d > 0.3) return;
  const G = UI.g, e = d / 0.3, r = Math.round(3 + e * 6);
  if (d < 0.08) uiEmber(x + 1, y, '#ffffff');
  G.save(); G.globalAlpha = 1 - e;
  uiBox(x + 1 - r, y - r + 2, r * 2 + 1, 1, '#ffe08c'); uiBox(x + 1 - r, y + r + 2, r * 2 + 1, 1, '#ffe08c'); uiBox(x + 1 - r, y - r + 2, 1, r * 2 + 1, '#ffe08c'); uiBox(x + 1 + r, y - r + 2, 1, r * 2 + 1, '#ffe08c');
  G.restore();
}
function focusPip(x, y, col) {
  uiEmber(x + 1, y, col && col !== '#ffd27a' ? col : col && '#ff8a3a');
}

// ---------------------------------------------------------------- portraits and the turn strip

// Each kind of fighter's portrait: its standing sprite, kept once, and the box around its face.
const Portraits = {
  cache: {},
  of(u) {
    const kind = KITS[u.kind].art;
    if (!this.cache[kind]) { const st = {}, A = ART[kind]; A.draw(Object.assign({}, A.poses[A.rest]), st, {}); this.cache[kind] = st; }
    return this.cache[kind];
  },
  draw(u, x, y, s) {
    // (2026-12-05) the party show the faces the user made for them (js/portraits.js), in the state they
    // are in: hurt, low, down, or ready for their ultimate. Enemies keep their own sprite's face.
    const face = 'face.' + u.kind + '.' + faceState(u) + '.' + s;
    if (u.side === 'hero' && PicArt.has(face) && uiPic(face, x, y)) return;
    // (v0.87.3) face.size: a big creature's face is cropped wider (that many sprite pixels on the big card) and drawn smaller
    const st = this.of(u), A = ART[KITS[u.kind].art], f = A.face || { x: 0, y: -30 }, c = f.size ? Math.round(f.size * s / 26) : s;
    const sx = clamp(Math.round(f.x - st.ox - c / 2), 0, Math.max(0, st.w - c)), sy = clamp(Math.round(f.y - st.oy - c / 2), 0, Math.max(0, st.h - c));
    const cw = Math.min(c, st.w), chh = Math.min(c, st.h);
    UI.g.drawImage(st.c, sx, sy, cw, chh, x, y, Math.round(cw * s / c), Math.round(chh * s / c));
  },
};

// The next eight turns along the top: the one acting now is larger. While a choice is highlighted in
// the menu, the strip shows where the hero's next turn would fall after it.
// A move's speed class, from its delay: how long until the fighter acts again (FFX's turn order).
const SPEED_CLASS = [[0.65, 'SWIFT'], [0.85, 'QUICK'], [1.05, 'NORMAL'], [1.45, 'HEAVY'], [9, 'CRUSHING']];
const speedClass = d => { const i = SPEED_CLASS.findIndex(c => (d || 1) <= c[0]); return { n: i + 1, name: SPEED_CLASS[i][1] }; };
// The speed cost on a menu row: five ticks, more of them lit the longer the move sets you back.
function uiSpeed(x, y, n) {
  const col = n <= 2 ? '#fff2cc' : n === 3 ? HY.gold : n === 4 ? HY.hot[2] : HY.hot[3];
  for (let i = 0; i < 5; i++) { uiBox(x + i * 3 - 1, y - 1, 3, 7, '#0a0607'); uiBox(x + i * 3, y + (i < n ? 0 : 3), 2, i < n ? 5 : 2, i < n ? col : '#3a2a2a'); }
}

// The strip's moving parts (v0.8.2, the user: "I want there to be an animation showing the change in
// portrait order vs just the arrow, and maybe it can flash to show the new turn spot? So it's obvious!").
// Every card has a name that lasts while the order changes: its fighter and which of that fighter's
// coming turns it is. When the order changes within a turn (another move is highlighted, or Haste
// arrives), each card slides from where it was to where it now belongs; the hero's next turn hops over
// the others, and lands with a flash. A new turn starts the strip afresh, with nothing sliding.
const Strip = { turn: '', to: {}, from: {}, t0: -9, nextI: -2, flashT: -9, D: 0.26 };

function drawStrip(t) {
  const F = App.F;
  if (F.over) return;
  const early = typeof FirstFeedback !== 'undefined' && FirstFeedback.active(F);
  // While a move is highlighted, the strip shows the order that move would give (the user: "if you click
  // them, you can see how your turn order will changed"): your next turn's card is lit and moves to its
  // new place, an arrow under the strip runs from where a normal move would put it, the enemy turns you
  // would give away blink, and a line says it in words.
  const pv = Menu.previewDelay(), me = F.turn, choosing = pv !== undefined && !!Menu.mode && me && me.side === 'hero';
  const list = F.forecast(8, pv, Menu.previewFree(), Menu.previewPush(), Menu.previewTempo()), S = 20, B = 26, gap = 4, W = B + 7 * (S + gap) + gap;
  const x0 = Math.round(AW / 2 - W / 2), xs = list.map((u, i) => x0 + (i ? B + gap + 4 + (i - 1) * (S + gap) : 0));
  let nextI = -1, baseI = -1;
  // (v0.87.3) own: the order from the move's speed alone, without the turns it pushes back, so the words can tell the two
  // apart (Rising Ember is Heavy: your own turn comes later, and the slam pushes the enemy's behind it)
  let ownI = -1, pushedN = 0, own = null;
  if (choosing) {
    const base = F.forecast(8, 1, Menu.previewFree()); own = F.forecast(8, pv, Menu.previewFree());
    nextI = list.findIndex((u, i) => i > 0 && u === me); baseI = base.findIndex((u, i) => i > 0 && u === me); ownI = own.findIndex((u, i) => i > 0 && u === me);
    // the enemy turns that came before your next turn and now come after it
    if (ownI > 0) pushedN = own.slice(1, ownI).filter(u => u.side !== 'hero').length - (nextI > 0 ? list.slice(1, nextI) : list.slice(1)).filter(u => u.side !== 'hero').length;
  }
  const far = choosing && nextI < 0, later = choosing && (ownI < 0 || (baseI >= 0 && ownI > baseI)), sooner = choosing && ownI >= 0 && (baseI < 0 || ownI < baseI);
  // it drops in from the top as the fight opens
  const y = 6 - Math.round((1 - uiEase(UIA.since('fight', F) - 0.36, 0.15)) * 40);
  const active = F.phase === 'menu' && Menu.mode && me?.side === 'hero' && list[0] === me;
  const accent = active && typeof THEMES !== 'undefined' && THEMES[me.kind]?.hot;
  uiText(accent ? 'NOW >' : 'TURNS', x0 - 6, y + 12, { color: accent ? accent[1] : HY.dim, edge: 'line', align: 'right' });

  // where each card belongs, by name, and where it is on the way there
  const now = UIA.now(), R = Strip, count = {}, keys = list.map(u => { count[u.id] = (count[u.id] || 0) + 1; return u.id + ':' + count[u.id]; });
  const to = {}; keys.forEach((k, i) => { to[k] = xs[i]; });
  const turn = F.seed + ':' + F.stats.turns + ':' + (me ? me.id : -1), animate = App.live && uiMotion();
  const at = k => (R.from[k] === undefined ? R.to[k] : lerp(R.from[k], R.to[k], uiEase(now - R.t0, R.D)));
  // (v0.85.1) a party member's turn begins: their card pops up and flashes, with two soft notes
  if (turn !== R.turn && R.turn && me && me.side === 'hero' && App.live) { R.popT = now; Sfx.play('turnUp'); }
  if (turn !== R.turn || !animate) { R.turn = turn; R.to = to; R.from = {}; R.t0 = -9; R.nextI = -2; }
  else if (keys.some(k => R.to[k] !== to[k]) || Object.keys(R.to).length !== keys.length) {
    // the order changed: every card sets off from where it is now (a card new to the strip comes in from the right)
    const from = {};
    for (const k of keys) from[k] = R.to[k] === undefined ? x0 + W + 26 : Math.round(at(k));
    R.from = from; R.to = to; R.t0 = now;
  }
  // the flash: when the spot of your next turn is first shown, and each time it changes
  const spot = choosing ? nextI : -2;
  if (spot !== R.nextI) { R.nextI = spot; if (choosing) R.flashT = now + (animate && R.t0 === now ? R.D * 0.75 : 0); }
  const moving = animate ? clamp((now - R.t0) / R.D, 0, 1) : 1, fq = App.live ? now - R.flashT : 9;

  // (v0.87.3, the FFX way: no arrows; the order itself shows it) the enemy you aim at has every one of its cards framed
  // red; a card this move pushes back is knocked along to its place, a streak behind it and a jolt as it lands; where it
  // stays if the press is missed, a ghost of it hangs under the strip
  const pm = choosing && Menu.mode === 'target' ? Menu.previewMove() : null, aimU = pm && !pm.ally && !pm.all && !pm.party && !pm.self ? F.units[Menu.targetId()] : null;
  const pushSet = new Set((choosing ? Menu.previewPush() || [] : []).map(q => q[0]));
  // Consecutive rows of the slanted border often start on the same pixel.
  const border = (x, y, s, lean, pad, color) => {
    let start = -pad, left = Math.round(lean * (1 + pad / s));
    for (let j = start + 1; j <= s + pad; j++) {
      const next = Math.round(lean * (1 - j / s));
      if (next !== left || j === s + pad) {
        uiBox(x + left - pad, y + start, s + pad * 2, j - start, color);
        start = j; left = next;
      }
    }
  };
  const card = (u, i) => {
    const s = i === 0 ? B : S, hero = u.side === 'hero', mine = i === nextI, lean = i === 0 ? 6 : 4, g = UI.g, k = keys[i];
    const travelled = R.from[k] !== undefined && R.from[k] !== R.to[k], knocked = travelled && pushSet.has(u) && R.to[k] > R.from[k];
    const landQ = now - R.t0 - R.D, jolt = knocked && landQ >= 0 && landQ < 0.2 ? Math.round(2.5 * Math.sin(landQ * 60) * (1 - landQ / 0.2)) : 0;
    const x = Math.round(at(k)) + jolt;
    // your next turn is raised, and hops over the others on its way
    const pq = i === 0 && hero && R.popT != null ? now - R.popT : 9;
    const yy = y + (i ? 3 : 0) - (mine ? 2 + (travelled ? Math.round(9 * Math.sin(Math.PI * moving)) : 0) : 0) - (pq < 0.26 ? Math.round(4 * Math.sin(Math.PI * pq / 0.26)) : 0);
    // knocked back: a streak from where it was, fading, while it slides
    if (knocked && moving < 1) for (let q = R.from[k]; q < x - 2; q += 2) { g.globalAlpha = 0.5 * (1 - moving) * (q - R.from[k]) / Math.max(1, x - R.from[k]); uiBox(q + lean, yy + 3, 2, s - 6, '#ff5a4a'); g.globalAlpha = 1; }
    // aimed at: a red rim round each of its cards
    if (aimU?.side === 'enemy' && u === aimU && i > 0) border(x, yy, s, lean, 2, landQ < 0 && knocked ? '#ff8a6e' : '#e8402e');
    // a slanted card, cut like everything else
    border(x, yy, s, lean, 1, '#0a0607');
    g.save(); g.beginPath(); g.moveTo(x + lean, yy); g.lineTo(x + lean + s, yy); g.lineTo(x + s, yy + s); g.lineTo(x, yy + s); g.closePath(); g.clip();
    uiBox(x, yy, s + lean, s, hero ? '#2a1418' : '#453642');          // (polish: a lighter ground under an enemy's face; dark ones could not be told apart)
    const skip = early && FirstFeedback.skipped(F, list, i);
    Tips.add(x, yy, s + lean, s, u.name, skip ? 'Broken. This turn is lost.' : early && mine ? 'Your next turn after ' + Menu.previewMove().name : i === 0 ? 'Current turn' : hero ? 'Party. ' + u.hp + ' / ' + u.hpMax + ' HP' : u.broken ? 'Enemy. Broken: takes more damage' : 'Enemy. HP ' + Math.ceil(100 * u.hp / u.hpMax) + '%');
    if (u.dlStrip) dlStripDraw(x + Math.round(lean / 2), yy, s); else Portraits.draw(u, x + Math.round(lean / 2), yy, s);          // (plan 56, the Dealer) the Showdown's own card
    // the flash on landing: the card goes white twice, then keeps a slow glow
    if (mine && fq >= 0 && fq < 0.34 && Math.floor(fq * 12) % 2 === 0) { g.globalAlpha = 0.8; uiBox(x, yy, s + lean, s, '#fff6dc'); g.globalAlpha = 1; }
    if (pq < 0.12) { g.globalAlpha = 0.7 * (1 - pq / 0.12); uiBox(x, yy, s + lean, s, '#ffffff'); g.globalAlpha = 1; }
    if (early && (skip || mine)) FirstFeedback.strip(x, yy, s, lean, skip, mine && accent && accent[1]);
    g.restore();
    // the enemy turns a slow move gives away (they now come before your next turn) blink
    const given = later && !hero && !skip && i > 0 && baseI > 0 && i >= baseI && (far || i < nextI) && Math.floor(t * 5) % 2 === 0;
    const glow = mine && Math.floor(t * 3) % 2 === 0;
    uiBox(x + lean, yy - 1, s, 1, i === 0 || mine ? HY.hot[0] : given ? '#ff5a4a' : hero ? HY.scarf : '#4a3a36');
    if (given) uiBox(x + lean, yy - 2, s, 1, '#c8283a');
    // (v0.25.0) a move it has begun and will finish on its next turn (reared up for Tidebreak): that turn's
    // card is marked, red and blinking, so the player sees how long there is to break it
    if (!hero && u.stance && i > 0 && list.findIndex((q, j) => j > 0 && q === u) === i) {
      const on = Math.floor(t * 4) % 2 === 0;
      uiBox(x + lean - 1, yy - 3, s + 2, 2, on ? '#ff5a4a' : '#c8283a'); uiBox(x - 1, yy + s, s + 2, 2, on ? '#ff5a4a' : '#c8283a');
      uiBox(x + lean + s - 5, yy + 2, 3, 7, '#0a0607'); uiBox(x + lean + s - 4, yy + 3, 1, 3, on ? '#ffffff' : '#ff8a6e'); uiBox(x + lean + s - 4, yy + 7, 1, 1, on ? '#ffffff' : '#ff8a6e');
    }
    if (i === 0 && accent) {
      uiBox(x + lean, yy - 2, s, 2, accent[1]);
      uiBox(x, yy + s, s, 2, accent[2]);
    } else if (i === 0 || mine) {
      uiBox(x + lean, yy - 2, s, 1, glow ? HY.hot[0] : HY.hot[2]);
      uiBox(x, yy + s, s, 1, mine ? (glow ? HY.hot[0] : HY.hot[1]) : HY.hot[3]);
    }
    if (mine && fq >= 0 && fq < 0.4) {
      // and a frame of light bursts outward from it
      const e = Math.round(1 + 7 * easeOut(fq / 0.4)), c = fq < 0.14 ? '#ffffff' : fq < 0.28 ? HY.hot[0] : HY.hot[2];
      uiBox(x - e, yy - e, s + lean + 2 * e, 1, c); uiBox(x - e, yy + s + e, s + lean + 2 * e, 1, c);
      uiBox(x - e, yy - e, 1, s + 2 * e, c); uiBox(x + s + lean + e - 1, yy - e, 1, s + 2 * e + 1, c);
    }
    const tag = u.name.match(/ ([A-Z])$/);
    if (tag) uiText(tag[1], x + s - 1, yy + s - 1, { color: '#fff3d6', edge: 'line', align: 'right' });
  };
  // (your next turn is drawn last, over the cards it passes)
  list.forEach((u, i) => { if (i !== nextI) card(u, i); });
  if (nextI > 0) card(list[nextI], nextI);
  if (typeof FuNext !== 'undefined') FuNext.draw(x0, y + 14);          // (js/followup-next.js) who will follow this attack
  if (!choosing) return;
  // the ghosts: each pushed enemy, small and faint, under the place it keeps if the press is missed
  const ay = y + 30, cx = i => xs[i] + (i ? S : B) / 2 + 2;
  for (const e of pushSet) {
    const i0 = own.findIndex((u, i) => i > 0 && u === e), i1 = list.findIndex((u, i) => i > 0 && u === e);
    if (i0 <= 0 || i0 === i1) continue;
    const gx = cx(i0) - 6, gy = y + 25, g = UI.g;
    uiBox(gx - 1, gy - 1, 14, 14, '#0a0607');
    g.save(); g.globalAlpha = 0.55; g.beginPath(); g.rect(gx, gy, 12, 12); g.clip(); uiBox(gx, gy, 12, 12, '#181213'); Portraits.draw(e, gx - 4, gy - 4, 20); g.restore();
    uiBox(gx - 1, gy - 1, 14, 1, '#8a3a32'); uiBox(gx - 1, gy + 12, 14, 1, '#8a3a32');
  }
  // (2026-12-10) not while the master's lesson box is up: it crowded the box and the target card (speed is taught later)
  if (typeof Tutorial !== 'undefined' && Tutorial.on && Tutorial.on()) return;
  const sc = speedClass(pv), gave = later ? list.filter((u, i) => u.side !== 'hero' && i > 0 && i >= baseI && (far || i < nextI) && !(early && FirstFeedback.skipped(F, list, i))).length : 0;
  // (v0.57.10) plain sentences (a tester: "it's just talking in code")
  const pushedW = pushedN > 0 ? (pushedN === 1 && pushSet.size === 1 ? `${[...pushSet][0].name}'s turn moves behind yours` : `${pushedN === 1 ? 'An enemy turn moves' : pushedN + ' enemy turns move'} behind yours`) : '';
  const words = pushedW || (later ? (gave ? `Enemies get ${gave} more turn${gave === 1 ? '' : 's'} before yours` : 'Your next turn comes later') : sooner ? 'Your next turn comes sooner' : sc.n < 3 ? 'Next turn unchanged. The turn after it comes sooner' : sc.n > 3 ? 'Next turn unchanged. The turn after it comes later' : 'Your next turn is unchanged');
  // (v0.83.0) on a small slab of its own, like every other line of the interface (it floated on the sky, outlined)
  // (v0.87.3, the user: "we dont need that HEAVY thing - its obvious from just seeing it") just the sentence, centred under the strip
  const bars = F.units.filter(u => u.side === 'enemy' && !u.down && (KITS[u.kind].boss || KITS[u.kind].topBar || u.aso));
  const sw = uiTextW(words) + 22, sx = Math.round(Math.min(AW / 2 - sw / 2, PLATE.x - 18 - sw));
  const wy = Math.max(ay + (pushSet.size ? 10 : 4), bars.length ? (pushSet.size ? 11 : 0) + (bars.some(u => KITS[u.kind].halfBar && (Settings.foeHp || u.broken)) ? 88 : 76) : 0);
  uiSlab(sx, wy, sw, 14, { lean: 6, hot: 'dull' });
  uiText(words, sx + Math.round(sw / 2), wy + 10, { color: HY.cream, align: 'center' });          // (2026-12-23: a long one ran in under the party's panel)
  if (pushSet.size) uiText('position on a miss', x0 + B + gap - 2, y + 35, { color: HY.dim, edge: 'line', align: 'right' });
}

// ---------------------------------------------------------------- the command menu

const Menu = {
  mode: null, row: 0, skillRow: 0, pick: null, tIndex: 0, lastTarget: null,
  X: 8, W: 132,
  // (v0.32.0) each character's last command and skill (FF and DQ remember them per character): mem[unit id]
  mem: {}, memFor: null,
  nameHits: [],
  reset() { this.nameHits.length = 0; this.mode = null; this.row = 0; this.skillRow = 0; this.pick = null; this.ahead = null; this.mem = this.mem || {}; this.memFor = null; },          // (v0.56.0: mem kept from fight to fight)
  hero() { return App.F.turn; },
  skills() { return KITS[this.hero().kind].skills || []; },
  lore() { return KITS[this.hero().kind].lore || []; },          // (v0.44.0) the archer's lore, its own row
  loreRow: 0,
  rows() {
    // (v0.45.0, the user: "make sure the archer has a special menu for learned moves") every lore there is: what she
    // carries can be used, the rest show as locked so she can see what's left to learn
    if (this.mode === 'lore') {
      const have = this.lore();
      // (v0.83.0) only the lore she has: no "? ? ?" rows (the user's rule from v0.57.6); the Skills row's "n / 11" still says how many are left
      return Object.keys(LORE).filter(k => have.includes(LORE[k].move)).map(k => ({ id: LORE[k].move, label: MOVES[LORE[k].move].name, move: MOVES[LORE[k].move], from: k }))
        .concat([{ id: 'back', label: 'Back' }]);
    }
    // (v0.48.0) the pouch: every kind of bottle, how many are left, then Back
    if (this.mode === 'items') { const P = fightPouch(App.F) || {}; return POUCH_ORDER.filter(id => !POUCH[id].rare || P[id] > 0).map(id => ({ id: 'item', item: id, label: POUCH[id].name, note: 'x' + (P[id] || 0), n: P[id] || 0 })).concat([{ id: 'back', label: 'Back' }]); }
    const K0 = KITS[this.hero().kind];
    if (this.mode === 'skills') return this.skills().map(id => ({ id, label: MOVES[id].name, move: MOVES[id] }))
      .concat(K0.lore ? [{ id: 'lore', label: 'Lore', note: String(K0.lore.length), lore: true }] : [])          // (v0.86.0, plan 34: the count known, not out of how many)          // (v0.61.0: her Lore, under Skills)
      .concat([{ id: 'back', label: 'Back' }]);
    // (v0.61.0) More: everything that isn't a fight move
    if (this.mode === 'more') return (App.F.bench && App.F.bench.length ? [{ id: 'swap', label: 'Swap' }] : []).concat(App.F.mods.whistle ? [{ id: 'whistle', label: 'Whistle', move: MOVES[whistleMove(this.hero())] }] : []).concat([{ id: 'brace', label: 'Brace', move: MOVES.brace }, { id: 'analyze', label: 'Analyze' }])          // (v0.86.0, plan 34) Swap only once someone is on the bench
      .concat(autoOpen() ? [{ id: 'auto', label: 'Auto' }] : []).concat([{ id: 'back', label: 'Back' }]);
    // (v0.38.0) the swap: first who comes in from the bench, then who leaves the stage
    const F = App.F, hpOf = u => (u.down ? (u.ofrBed ? 'ASLEEP' : 'DOWN') : u.hp + ' / ' + u.hpMax);
    if (this.mode === 'swap') return (F.bench || []).map(u => ({ id: 'in', u, label: u.name, note: hpOf(u) })).concat([{ id: 'back', label: 'Back' }]);
    if (this.mode === 'swapOut') return F.units.filter(u => u.side === 'hero' && u.kind !== 'hero').map(u => ({ id: 'out', u, label: u.name + (u === F.turn ? ' (now)' : ''), note: hpOf(u) })).concat([{ id: 'back', label: 'Back' }]);
    // (v0.61.0) the user: "turn it into allowing side by side options and make it Attack Skills / Items (whatever else) /
    // Ultimate". The commands are a grid: col and line place each cell; the ultimate spans both columns.
    const K = KITS[this.hero().kind];
    return [{ id: 'attack', label: 'Attack', move: MOVES[kitBasic(this.hero())], col: 0, line: 0 }, { id: 'skills', label: 'Skills', col: 1, line: 0 },
      { id: 'items', label: 'Items', note: 'x' + this.pouchLeft(), col: 0, line: 1 }, { id: 'more', label: 'More', col: 1, line: 1 }]
      .concat(K.ult ? [{ id: 'ult', label: MOVES[K.ult].name, move: MOVES[K.ult], ult: true, col: 0, line: 2, span: 2 }] : []);
  },
  subRow: 0, swapIn: null, itemRow: 0, moreRow: 0,
  pouchLeft() { const P = fightPouch(App.F) || {}; return POUCH_ORDER.reduce((n, id) => n + (P[id] || 0), 0); },
  // (v0.48.0) can this bottle be used now: one left, and someone it can go to
  itemOk(id) { const P = fightPouch(App.F) || {}; return (P[id] || 0) > 0 && App.F.units.some(u => this.itemHelps(id, u)); },
  // (2026-12-23) would it do anything for u: a Potion thrown to someone at full HP was spent, and the turn with it, though the card had said so
  itemHelps(id, u) {
    const I = POUCH[id]; if (u.side !== 'hero') return itemFoeOk(App.F, id, u);          // (Bad Medicine, js/item-boons.js)
    if (!pouchFits(id, u)) return false; if (I.raise) return true;
    const live = App.F.living('hero');
    return !!((I.heal && u.hp < u.hpMax) || (I.focus && u.focus < FOCUS_MAX) || (I.cleanse && (Object.keys(u.fx || {}).some(fxCurable) || u.slow || u.bleed)) || (I.unburn && live.some(h => h.place || (h.fx && h.fx.burn))) || (I.unstatic && u.static > 0));
  },
  // who needs it most, for where the aim starts
  itemFor(id, L) {
    const I = POUCH[id], want = u => (u.side !== 'hero' ? 5 : 0) + (u.side === 'hero' && this.itemHelps(id, u) ? 10 : 0) + (u.side !== 'hero' ? 0 : I.heal ? 1 - u.hp / u.hpMax : I.focus ? 1 - u.focus / FOCUS_MAX : I.unstatic ? (u.static || 0) / 10 : 0);
    return L.reduce((b, u, j) => (want(u) > want(L[b]) ? j : b), 0);
  },
  // what a bottle would do to u, for the aiming slab
  itemSays(id, u) {
    if (u.side !== 'hero') return ITEM_FOE[id].says;
    return itemWith(App.F, this.hero(), id, itemIsLast(App.F, id), I => this.itemWords(I, u));          // (as strong as it is in these hands)
  },
  itemWords(I, u) {
    if (I.raise) return 'revives with ' + Math.max(1, Math.round(u.hpMax * I.raise)) + ' HP';
    if (I.heal) { const n = Math.min(u.hpMax - u.hp, Math.ceil(u.hpMax * I.heal)); const fo = I.focus ? Math.min(FOCUS_MAX - u.focus, I.focus) : 0; return [n ? 'heals ' + n : '', fo > 0 ? '+' + fo + ' Focus' : ''].filter(Boolean).join(', ') || 'Already at full HP'; }
    if (I.focus) { const n = Math.min(FOCUS_MAX - u.focus, I.focus); return n ? '+' + n + ' Focus' : 'Focus already full'; }
    if (I.unburn) return App.F.living('hero').some(h => h.place || (h.fx && h.fx.burn)) ? 'ends Burn and fires for all allies' : 'nothing is burning';
    if (I.unstatic) return u.static ? '-' + u.static + ' Static, +' + Math.min(FOCUS_MAX - u.focus, u.static) + ' Focus' : 'no Static';
    return Object.keys(u.fx || {}).some(fxCurable) || u.slow || u.bleed ? 'cures all curable effects' : 'nothing to cure';
  },
  sel(mode = this.mode) { return mode === 'more' ? this.moreRow : mode === 'items' ? this.itemRow : mode === 'lore' ? this.loreRow : mode === 'skills' ? this.skillRow : mode === 'swap' || mode === 'swapOut' ? this.subRow : this.row; },
  cur() { const r = this.rows(); return r[this.sel()]; },
  // what the highlighted choice would cost, for the Focus pips and the turn strip
  previewMove() { if (!this.mode || this.mode === 'analyze') return null; if (this.mode === 'target') return this.pick.move; const c = this.cur(); return c && c.move; },
  previewCost() { const m = this.previewMove(), u = App.F.turn; return m && m.cost && u ? Math.min(App.F.costOf(m), u.focus) : 0; },
  // (v0.87.4, the user: "the bar to be completely still until the action is chosen and targeting starts ... even for
  // spells like haste") nothing is previewed in the menus; from picking who it goes to, the move's speed, push and tempo
  previewDelay() { const m = this.mode === 'target' && this.previewMove(); return m ? App.F.delayOf(m) : undefined; },
  previewFree() { const m = this.mode === 'target' && this.previewMove(), t = m && App.F.units[this.targetId()]; return !!m && (m.blows || []).some(b => b.haste || (b.quicken && (t === App.F.turn || modsOf(App.F, App.F.turn).upWind))); },
  // Haste or Slow the move gives with clean presses: Haste on the striker (haste), on the one aimed at (quicken), Slow on the enemy (slows)
  previewTempo() {
    const m = this.mode === 'target' && this.previewMove(), F = App.F, u = F.turn, t = m && F.units[this.targetId()]; if (!m || !m.blows || !u || !t) return undefined;
    const out = [], I = m.pouch && POUCH[m.pouch];
    if (I && I.raise && t.down) out.push([t, { raise: true }]);          // the pouch: Rising Ash, Clearwater
    if (I && I.cleanse && t.side === 'hero') out.push([t, { clear: true }]);
    for (const b of m.blows) {
      if (b.raise && !modsOf(F, u).upNoon) for (const h of F.units) if (h.side === 'hero' && h.down) out.push([h, { raise: true }]);
      if (b.cleanse) for (const h of b.healParty ? F.living('hero') : [t]) out.push([h, b.cleanse === 'last' ? { clearLast: true } : { clear: true }]);
      if (b.haste && b.haste.clean) out.push([u, { h: b.haste.clean + (modsOf(F, u).hasteMore || 0) }]);
      if (b.quicken && t.side === 'hero') for (const h of modsOf(F, u).upWind ? F.living('hero') : [t]) out.push([h, { h: (h === t ? 2 : modsOf(F, u).upWind) + (modsOf(F, h).hasteMore || 0) }]);          // (plan 70, Wind for All)
      if (b.slows && t.side === 'enemy' && !(KITS[t.kind].immune || []).includes('slow')) out.push([t, { s: fightBossy(t) ? Math.max(1, Math.ceil(b.slows / 2)) : b.slows }]);
    }
    return out.length ? out : undefined;
  },
  // (v0.87.3) the enemy turns the highlighted move would push back with clean presses: the aimed one, or all of them.
  // With the Echo it would take (the mage's), its twists count too, and the water Echo chills Frost Lance's target.
  // (v0.87.3, the user: "the turn order isn't changed until you actually hover/start selecting the enemy") in the move
  // list the strip shows only the move's speed; the push it gives shows once you pick who to hit, for whoever is aimed at
  previewPush() {
    const m = this.previewMove(), F = App.F, u = F.turn; if (!m || m.ally || !m.blows || !u || this.mode !== 'target') return undefined;
    const echo = m.uses && m.uses !== 'all' && upEchoFor(F, u, m.uses) ? m.uses : null;
    let one = 0, all = 0;
    for (const b0 of m.blows) {
      const b = echo && b0.twist && b0.twist[echo] ? Object.assign({}, b0, b0.twist[echo]) : b0;
      if (b.push) one += b.push.clean || 0; else if (b.study) one += modsOf(F, u).upStudy || 0;
      if (b.pushAll) all += b.pushAll;
      if (echo === 'water' && b.lance && b.input === 'auto') one += ECHO_FREEZE;
    }
    const t = F.units[this.targetId()], M = modsOf(F, u);
    const roots = M.sigPin && m === MOVES.pinShot ? SIG.roots : 0;          // (Spreading Roots) everybody but the one aimed at
    const tie = t && M.tieUp && (u.a5Tied?.[t.id] || 0) < M.tieUp && m.blows.some(b => !b.beat && (b.str || b.mag));
    if (!one && !all && !tie) return undefined;
    return F.living('enemy').map(e => [e, all + (e === t ? one : e.off ? 0 : roots), e === t && !!tie])
      .filter(r => r[1] > 0 || r[2]);
  },
  // what can be aimed at: the enemies, or the party for a move that aims at allies (a mend)
  foes() {
    const F = App.F, pick = this.mode === 'target' && this.pick, m = pick && pick.move;
    if (m?.self) return [this.hero()];
    const units = pick && pick.item
      ? F.units.filter(u => (u.side === 'hero' ? pouchFits(pick.item, u) : itemFoeOk(F, pick.item, u)))
      : F.living(m?.ally ? 'hero' : 'enemy').filter(h =>
        !(m?.resCost && F.turn && h.side === 'hero' && !m.party && F.turn.chime < F.resOf(m, F.turn, h)));
    return units.sort((a, b) => a.x - b.x || a.y - b.y);
  },
  // how far the menu stands above the party's panel
  // (v0.83.0) how far the menu sits above its usual place: so its foot clears the top of the party's slab by 6 (it
  // guessed 16 a fighter, while their slab grows 25 a row, and ran into it with three on the field)
  lift() {
    const hs = App.F.units.filter(q => q.side === 'hero');
    const top = hs.length > 1 ? AH - 49 - PARTY_ROW * (hs.length - 1) : AH - 58 - (hs[0] && hs[0].heatMax ? 12 : 0);
    return Math.max(0, (AH - 62) - (top - 6));
  },
  // the move highlighted (or being aimed) is a spell
  casting() { const m = this.previewMove(); return !!m && m.kind === 'cast'; },
  targetId() { const f = this.foes(); return f.length ? f[clamp(this.tIndex, 0, f.length - 1)].id : -1; },
  // The highlighted recipients can differ from the unit used to start a
  // move. Vigil, for example, is cast by a standing fighter on the fallen.
  targetScope() {
    const m = this.mode === 'target' && this.pick?.move;
    if (!m) return null;
    if (m.self) return 'self'; // Mist Veil also has the party flag.
    if (m.all) return 'all';
    if (m.party && m.blows?.some(b => b.raise)) return 'fallen';
    // (Room in the Boat: the first item goes to all of them)
    if (m.pouch && App.F.mods.itemAll && !App.F.itemAllUsed && App.F.units[this.targetId()]?.side === 'hero') return POUCH[m.pouch].raise ? 'fallen' : 'party';
    if (m.party || (m.pouch && POUCH[m.pouch].unburn) ||
        (m.ally && fightKin(this.hero())?.party && m.blows?.some(b => b.heal))) return 'party';
    return 'one';
  },
  aims(u) {
    if (this.mode === 'analyze') return !u.down && this.targetId() === u.id;
    switch (this.targetScope()) {
      case 'self': return u === this.hero();
      case 'fallen': return u.side === 'hero' && u.down && !modsOf(App.F, this.hero()).upNoon;
      case 'party': return App.F.living('hero').includes(u);
      case 'all': return App.F.living('enemy').includes(u);
      case 'one': return this.targetId() === u.id;
      default: return false;
    }
  },

  // opens when the hero's turn begins
  update() {
    const F = App.F;
    // (v0.33.0) Auto-battle: the AI makes each hero's choice after a beat (js/auto.js); the player still presses
    if (App.auto && F.phase === 'menu' && !F.over && F.turn && F.turn.side === 'hero') {
      if (this.mode) this.mode = null;
      if (App.autoAt == null || App.autoFor !== F.turn.id) { App.autoAt = F.t + 0.45; App.autoFor = F.turn.id; if (F.turn.kindled === KINDLE_TURNS && F.turn.kinT != null) App.autoAt = Math.max(App.autoAt, F.turn.kinT + 1.5); }          // (v0.52.1: Kindle's moment and its word first)
      if (F.t >= App.autoAt) { App.autoAt = null; App.autoFor = null; if (autoChoose(F)) Sfx.play('ui'); }
      return;
    }
    if (F.phase === 'menu' && !F.over) {
      if (!this.mode && F.turn.kindled === KINDLE_TURNS && F.turn.kinT != null && F.t < F.turn.kinT + 1.6) return;          // (v0.52.0) Kindle's moment first
      if (!this.mode) {
        this.mode = 'main'; Sfx.play('ui');
        // (v0.56.0) by who they are (kept from fight to fight), with their item and lore rows too
        const M = this.mem[F.turn.kind] || { row: 0, skillRow: 0 }; this.memFor = F.turn.id;
        this.row = Math.min(M.row, this.rows().length - 1); this.skillRow = Math.min(M.skillRow, this.skills().length); this.itemRow = M.itemRow || 0; this.loreRow = M.loreRow || 0;
      }
      if (this.ahead) { const Q = this.ahead.filter(q => App.wall - q.w < 1.2); this.ahead = null; for (const q of Q) if (this.mode && this.mode !== 'target') this.key(q.code); }
      if (this.memFor === F.turn.id) this.mem[F.turn.kind] = { row: this.row, skillRow: this.skillRow, itemRow: this.itemRow, loreRow: this.loreRow };
    }
    else if (this.mode) this.mode = null;
  },
  can(c) {
    if (c.locked) return false;          // (v0.45.0) lore not learned yet
    if (c.id === 'item') return this.itemOk(c.item);          // (v0.48.0)
    if (c.id === 'items') return this.pouchLeft() > 0;
    if (c.id === 'swap') return (App.F.bench || []).some(u => !u.down) && (!App.F.canSwap || App.F.canSwap());
    if (c.id === 'in') return !c.u.down;          // (v0.38.0) the fallen can't come in
    if (c.id === 'whistle') return whistleOk(App.F);          // (plan 56) Her Whistle, once a fight
    const u = App.F.turn, m = c.move; if (!m) return true;
    if (u && upNoMarks(u, m)) return false;                            // (v0.27.0) unmasked: no Marks
    if (u && c.id !== 'attack' && fxHas(u, 'silence') && fxSpell(m)) return false;          // (v0.31.0) Silence
    if (u && c.id !== 'attack' && fxHas(u, 'smother') && m.el === 'fire') return false;          // (plan 18, stranger) Smother
    if (m.resCost && (!u || (u.chime < App.F.resOf(m, u) && !App.F.living('hero').some(h => u.chime >= App.F.resOf(m, u, h))))) return false;               // (v0.27.0) her heals spend Resonance
    if (m.ult && u) return fightUltReady(App.F, u);          // (v0.62.0) its own gauge
    return !m.cost || App.F.costOf(m) <= (u ? u.focus : 0);
  },
  // (v0.32.0) Why a choice can't be used now, in plain words (null if it can)
  whyNot(c) {
    const u = App.F.turn, m = c && c.move;
    if (c && !this.can(c)) {          // (v0.48.0) the rows that aren't moves
      if (c.id === 'swap') {
        const F = App.F;
        if (!F.bench?.length) return 'No one is on the bench.';
        if (!F.bench.some(q => !q.down)) return 'Everyone on the bench is down.';
        return F.swapLock != null && F.stats.turns <= F.swapLock ? 'Already swapped this turn.' : 'Swapping is not possible right now.';
      }
      if (c.id === 'whistle') return 'Whistle: already used this fight';
      if (c.id === 'items') return this.pouchLeft() ? 'Items: no item has an effect right now' : 'Items: none left in this fight';
      if (c.id === 'item') return c.n ? (POUCH[c.item].raise ? 'No one has fallen' : 'No effect on anyone right now') : 'None left in this fight';
    }
    if (!m || !u || this.can(c)) return null;
    if (upNoMarks(u, m)) return 'Unmasked: no new Marks right now';
    if (c.id !== 'attack' && fxHas(u, 'silence') && fxSpell(m)) return 'Silenced: no spells or songs right now';
    if (c.id !== 'attack' && fxHas(u, 'smother') && m.el === 'fire') return 'Smothered: no fire skills right now';
    if (m.resCost && u.chime < App.F.resOf(m, u)) return `Needs ${App.F.resOf(m, u)} Resonance (current: ${u.chime}). Celestia's attack and songs build Resonance`;
    if (m.ult && App.F.odOn) return 'Not ready: the ring is at ' + Math.floor(u.od) + '%. ' + OD_MODES[u.odMode].name + ': ' + OD_MODES[u.odMode].short;          // (v0.62.0)
    const cost = App.F.costOf(m);
    if (cost > u.focus) return `Needs ${cost} Focus (current: ${u.focus}). Clean presses in Attack and clean blocks earn Focus`;
    return null;
  },
  // (v0.85.1) the row just chosen: a white flash over it, pushed a few pixels forward, its frame opening out, gone in 0.16 s
  drawFlash() {
    const f = this.flashR; if (!f) return;
    const d = UIA.now() - f.t; if (d > 0.16 || (this.denyT !== undefined && this.denyT >= f.t)) { if (d > 0.16) this.flashR = null; return; }
    const [x, y, w, h] = f.r, k = d / 0.16, push = Math.round(3 * Math.sin(Math.PI * Math.min(1, k * 1.6))), o = Math.round(1 + k * 4), G = UI.g;
    G.save(); G.globalAlpha = 0.55 * (1 - k); uiBox(x + push, y, w, h, '#ffffff'); G.globalAlpha = 1 - k;
    uiBox(x + push - o, y - o, w + o * 2, 1, '#ffe08c'); uiBox(x + push - o, y + h + o - 1, w + o * 2, 1, '#ffe08c');
    uiBox(x + push - o, y - o, 1, h + o * 2, '#ffe08c'); uiBox(x + push + w + o - 1, y - o, 1, h + o * 2, '#ffe08c'); G.restore();
  },
  confirm() {
    const F = App.F;
    // (v0.85.1) the user: make it all feel better: the row chosen flashes and pushes forward (not on a refused one: drawFlash)
    this.flashR = this.selRect && this.mode !== 'analyze' && this.mode !== 'target' ? { r: this.selRect.slice(), t: UIA.now() } : null;
    if (this.mode === 'analyze') { this.back(); return; }
    if (this.mode === 'target') {
      if (this.pick.item && !this.itemHelps(this.pick.item, F.units[this.targetId()])) { Sfx.play('deny'); this.denyT = UIA.now(); return; }
      const ok = F.choose(Object.assign({}, this.pick.choice, { target: this.targetId() }));
      Sfx.play(ok ? 'ui' : 'uiMove');
      if (ok) { if (!this.pick.move.ally) this.lastTarget = this.targetId(); this.mode = null; }
      return;
    }
    const c = this.cur();
    if (c.id === 'skills') { this.mode = 'skills'; Sfx.play('ui'); return; }
    if (c.id === 'more') { this.mode = 'more'; this.moreRow = Math.min(this.moreRow || 0, this.rows().length - 1); Sfx.play('ui'); return; }
    // (v0.48.0) the pouch, and a bottle from it: on to choosing who it's for (Rising Ash: the fallen)
    if (c.id === 'items') { if (!this.can(c)) { Sfx.play('deny'); this.denyT = UIA.now(); return; } this.mode = 'items'; this.itemRow = Math.min(this.itemRow || 0, Math.max(0, this.rows().length - 1)); Sfx.play('ui'); return; }
    if (c.id === 'item') {
      if (!this.can(c)) { Sfx.play('deny'); this.denyT = UIA.now(); return; }
      this.pick = { from: 'items', item: c.item, move: Object.assign({}, MOVES.useItem, { name: POUCH[c.item].name, pouch: c.item }), choice: { cmd: 'item', item: c.item } };
      this.mode = 'target'; Sfx.play('ui');
      const f = this.foes(); this.tIndex = f.length ? this.itemFor(c.item, f) : 0;
      return;
    }
    if (c.id === 'lore') { this.mode = 'lore'; this.loreRow = Math.min(this.loreRow || 0, Math.max(0, this.rows().length - 1)); Sfx.play('ui'); return; }
    // (v0.38.0) the swap
    if (c.id === 'swap') { if (!this.can(c)) { Sfx.play('deny'); this.denyT = UIA.now(); return; } this.mode = 'swap'; this.subRow = 0; Sfx.play('ui'); return; }
    if (c.id === 'in') {
      if (!this.can(c)) { Sfx.play('deny'); this.denyT = UIA.now(); return; }
      this.swapIn = c.u; const outs = F.units.filter(u => u.side === 'hero' && u.kind !== 'hero');
      if (outs.length === 1) { this.doSwap(outs[0]); return; }
      this.mode = 'swapOut'; this.subRow = Math.max(0, outs.indexOf(F.turn)); Sfx.play('ui'); return;
    }
    if (c.id === 'out') { this.doSwap(c.u); return; }
    if (c.id === 'back') { this.back(); return; }
    if (c.id === 'whistle') { if (this.can(c) && F.choose({ cmd: 'whistle' })) { Sfx.play('ui'); this.mode = null; } else { Sfx.play('deny'); this.denyT = UIA.now(); } return; }
    if (c.id === 'brace') { if (F.choose({ cmd: 'brace' })) { Sfx.play('ui'); this.mode = null; } return; }
    if (c.id === 'auto') { App.auto = true; App.autoAt = null; Sfx.play('ui'); this.mode = null; return; }          // (v0.33.0)
    if (c.id === 'analyze') {
      this.pick = { from: this.mode, move: null }; this.mode = 'analyze'; Sfx.play('ui');
      const f = this.foes(), i = f.findIndex(u => u.id === this.lastTarget); this.tIndex = i >= 0 ? i : 0;
      return;
    }
    if (!this.can(c)) { Sfx.play('deny'); this.denyT = UIA.now(); return; }
    // on to choosing a target: the last one aimed at if it still stands
    this.pick = { from: this.mode, move: c.move, choice: c.id === 'attack' ? { cmd: 'attack' } : c.id === 'ult' ? { cmd: 'ult' } : { cmd: this.mode === 'lore' ? 'lore' : 'skill', move: c.id } };
    this.mode = 'target'; Sfx.play('ui');
    // (a mend starts on whoever is lowest)
    const f = this.foes(), i = c.move.ally ? f.reduce((b, u, j) => (u.hp / u.hpMax < f[b].hp / f[b].hpMax ? j : b), 0) : f.findIndex(u => u.id === this.lastTarget);
    this.tIndex = i >= 0 ? i : 0;
  },
  doSwap(out) {
    const F = App.F, acting = F.turn === out;
    if (!F.swap(out, this.swapIn)) { Sfx.play('deny'); this.denyT = UIA.now(); return; }
    Sfx.play('ui'); this.swapIn = null;
    if (acting || F.act?.comeIn) this.mode = null; else { this.mode = 'main'; }
  },
  back() {
    if (this.mode === 'swapOut') {
      // The outgoing list can have more rows than the bench.
      this.mode = 'swap';
      this.subRow = Math.max(0, this.rows().findIndex(r => r.u === this.swapIn));
      this.swapIn = null;
      Sfx.play('uiBack'); return true;
    }
    if (this.mode === 'swap') { this.mode = 'more'; Sfx.play('uiBack'); return true; }
    if (this.mode === 'lore') { this.mode = 'skills'; Sfx.play('uiBack'); return true; }
    if (this.mode === 'target' || this.mode === 'analyze') this.mode = this.pick.from;
    else if (this.mode === 'skills' || this.mode === 'items' || this.mode === 'more') this.mode = 'main';
    else return false;
    Sfx.play('uiBack');
    return true;
  },
  move(d) {
    if (this.mode === 'target' || this.mode === 'analyze') {
      const n = this.foes().length;
      if (n < 2) return;
      this.tIndex = (this.tIndex + d + n) % n;
    }
    else if (this.mode === 'skills') this.skillRow = (this.skillRow + d + this.rows().length) % this.rows().length;
    else if (this.mode === 'lore') this.loreRow = (this.loreRow + d + this.rows().length) % this.rows().length;
    else if (this.mode === 'items') this.itemRow = (this.itemRow + d + this.rows().length) % this.rows().length;
    else if (this.mode === 'more') this.moreRow = (this.moreRow + d + this.rows().length) % this.rows().length;
    else if (this.mode === 'swap' || this.mode === 'swapOut') this.subRow = (this.subRow + d + this.rows().length) % this.rows().length;
    else this.row = (this.row + d + this.rows().length) % this.rows().length;
    Sfx.play('uiMove');
  },
  key(code) {
    if (ACT_KEYS.has(code)) this.confirm();
    else if (code === 'Escape') { Options.open = true; Sfx.play('ui'); }          // (2026-12-10) Escape is always Options
    else if (DODGE_KEYS.has(code) || code === 'Backspace') this.back();
    else if (this.mode === 'main' && (code === 'ArrowUp' || code === 'KeyW')) this.gridMove(0, -1);
    else if (this.mode === 'main' && (code === 'ArrowDown' || code === 'KeyS')) this.gridMove(0, 1);
    else if (this.mode === 'main' && (code === 'ArrowLeft' || code === 'KeyA')) this.gridMove(-1, 0);
    else if (this.mode === 'main' && (code === 'ArrowRight' || code === 'KeyD')) this.gridMove(1, 0);
    else if (code === 'ArrowUp' || code === 'KeyW' || code === 'ArrowLeft' || code === 'KeyA') this.move(-1);
    else if (code === 'ArrowDown' || code === 'KeyS' || code === 'ArrowRight' || code === 'KeyD') this.move(1);
    else return false;
    return true;
  },
  // (v0.61.0) a step across the command grid: to the cell that way (the ultimate's wide cell meets both columns; the
  // edges wrap round)
  gridMove(dx, dy) {
    const R = this.rows(), c = R[this.row] || R[0], lines = Math.max(...R.map(r => r.line)) + 1;
    let col = c.col, line = c.line;
    if (dy) line = (line + dy + lines) % lines; else if (!c.span) col = (col + dx + 2) % 2; else return;
    const at = R.findIndex(r => r.line === line && (r.span || r.col === col));
    if (at >= 0 && at !== this.row) { this.row = at; Sfx.play('uiMove'); }
  },
  // (v0.61.0) the grid's cells, in UI pixels: [x, y, w, h] for each row of the main menu
  GRID: { w: 74, h: 17, gap: 3, pad: 6 },
  cells() {
    const b = this.box(), G = this.GRID;
    return this.rows().map(r => [b.x + G.pad + r.col * (G.w + G.gap), b.y + G.pad + r.line * (G.h + G.gap), r.span ? G.w * 2 + G.gap : G.w, G.h]);
  },
  // where a command is on the screen (for the lessons' spotlight); null if not there
  cellOf(id) { if (this.mode !== 'main') return null; const i = this.rows().findIndex(r => r.id === id); return i < 0 ? null : this.cells()[i]; },
  box() {
    if (this.mode === 'main') { const R = this.rows(), G = this.GRID, L = Math.max(...R.map(r => r.line)) + 1, h = G.pad * 2 + L * G.h + (L - 1) * G.gap; return { x: this.X, y: AH - 62 - h - this.lift(), w: G.pad * 2 + G.w * 2 + G.gap, h, n: R.length, grid: true }; }
    const n = this.rows().length, W = this.mode === 'lore' ? 290 : this.mode === 'items' ? 172 : this.mode === 'skills' || this.rows().some(r => r.ult) ? 212 : this.mode === 'swap' || this.mode === 'swapOut' ? 172 : this.W; return { x: this.X, y: AH - 62 - (n * 14 + 14) - this.lift(), w: W, h: n * 14 + 12, n }; },
  // (v0.56.0) the mouse, the user: "can we make it so that you can use your cursor too? like to click the menu buttons"
  // The enemy (or ally, for a mend) nearest the cursor, where the camera shows it; -1 if none is close.
  foeAt(x, y) {
    const choices = this.foes(), fallen = this.targetScope() === 'fallen';
    // A label can sit far from its sprite. Only accept real members of the
    // current choice list, so decoys and ineligible allies stay unselectable here.
    for (const [u, l, top, w, h] of this.nameHits) {
      if (x >= l && x < l + w && y >= top && y < top + h) {
        if (fallen) return this.aims(u) ? 0 : -1;
        return choices.indexOf(u);
      }
    }
    let best = -1, bd = 1e9;
    const bodies = fallen ? App.F.units.filter(u => this.aims(u)) : choices;
    bodies.forEach((u, i) => { const s = View.toUI(u.x, u.y - (u.pickY || KITS[u.kind].pickY || 24)), d = Math.hypot(x - s.x, (y - s.y) * 0.8); if (d < bd) { bd = d; best = fallen ? 0 : i; } });
    return bd < 56 ? best : -1;
  },
  rowAt(x, y) { if (this.mode === 'main') return this.cells().findIndex(([cx, cy, cw, ch]) => x >= cx && x < cx + cw && y >= cy && y < cy + ch); const b = this.box(), i = Math.floor((y - b.y - 6) / 14); return x >= b.x && x <= b.x + b.w && i >= 0 && i < b.n ? i : -1; },
  setRow(i) { if (this.mode === 'more') this.moreRow = i; else if (this.mode === 'skills') this.skillRow = i; else if (this.mode === 'lore') this.loreRow = i; else if (this.mode === 'items') this.itemRow = i; else if (this.mode === 'swap' || this.mode === 'swapOut') this.subRow = i; else this.row = i; },
  curRow() { return this.mode === 'more' ? this.moreRow : this.mode === 'skills' ? this.skillRow : this.mode === 'lore' ? this.loreRow : this.mode === 'items' ? this.itemRow : this.mode === 'swap' || this.mode === 'swapOut' ? this.subRow : this.row; },
  // The chosen move sits in front of the battlefield. Keep the current aim
  // even when a fighter's name or selection radius reaches underneath it.
  onMoveButton(x, y) {
    if (this.mode !== 'target' || !this.pick?.button) return false;
    const [left, top, w, h] = this.pick.button;
    return x >= left && x < left + w && y >= top && y < top + h;
  },
  // the cursor moving: it lights the row (or aims at the enemy) under it, as the arrows would
  hover(x, y) {
    if (this.onMoveButton(x, y)) return;
    if (this.mode === 'target' || this.mode === 'analyze') { const i = this.foeAt(x, y); if (i >= 0 && i !== this.tIndex) { this.tIndex = i; Sfx.play('uiMove'); } return; }
    const i = this.rowAt(x, y);
    if (i >= 0 && i !== this.curRow()) { this.setRow(i); Sfx.play('uiMove'); }
  },
  // left click: a row picks it; an enemy is aimed at and gone for in one click (Analyze: a click closes it);
  // right click: back, as Esc
  click(x, y, button) {
    if (button === 2) { this.back(); return; }
    if (this.mode === 'analyze') { this.confirm(); return; }
    if (!button && this.onMoveButton(x, y)) { this.confirm(); return; }
    if (this.mode === 'target') { const i = this.foeAt(x, y); if (i >= 0) { this.tIndex = i; this.confirm(); } return; }
    const i = this.rowAt(x, y);
    if (i >= 0) { this.setRow(i); this.confirm(); }
  },
  prompt() {
    if (this.mode === 'analyze') return 'Arrows or mouse: look at another enemy  ·  Shift: back';
    if (this.mode === 'target' && this.targetScope() !== 'one') return 'Space or click: ' + (this.casting() ? 'cast' : 'go') + '  ·  Shift: back';
    if (this.mode === 'target') return this.casting() ? 'Arrows or mouse: choose a target  ·  Space or click: cast  ·  Shift: back'
      : 'Arrows or mouse: choose a target  ·  Space or click: go  ·  Shift: back';
    const c = this.cur();
    // (v0.45.0) the Lore menu: where each move came from, or how to learn the ones still locked
    const source = this.mode === 'lore' && c.from ? (c.from === 'sable' || LORE[c.from].bare ? '' : 'the ') + LORE[c.from].name.replace(/^The /, '') : '';
    if (this.mode === 'lore' && c.locked) { const met = Bank.seen[c.from] && Bank.seen[c.from].met; return met ? 'Study ' + source + ', watch the move, then win the fight.' : 'The enemy that teaches this move has not been met yet.'; }
    const why = this.whyNot(c);
    if (why) return why;
    if (this.mode === 'lore' && c.move) return 'From ' + source + '. ' + c.move.hint;
    if (this.mode === 'items') return c.id === 'back' ? 'Back to the commands' : POUCH[c.item].name + ': ' + POUCH[c.item].hint + ' No press needed. A quick move.';
    if (c.id === 'items') return (itemFreeBy(App.F, this.hero()) ? 'Items: this one does not end the turn' : 'Items: refilled every fight. Using one takes a turn') + '. No press needed';
    if (c.id === 'whistle') return c.move.hint;
    if (c.id === 'more') { const F = App.F, L = (F.bench && F.bench.length ? ['Swap'] : []).concat(F.mods.whistle ? ['Whistle'] : [], ['Brace', 'Analyze'], autoOpen() ? ['Auto'] : []); return 'More: ' + L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1]; }
    if (this.mode === 'more' && c.id === 'back') return 'Back to the commands';
    if (this.mode === 'swap') return c.id === 'back' ? 'Back to the commands' : c.u.down ? 'Down: this fighter cannot be swapped in' : 'Swap: ' + c.u.name + ' comes in from the bench';
    if (this.mode === 'swapOut') return c.id === 'back' ? 'Back' : c.u === App.F.turn ? 'Swap out this fighter. ' + this.swapIn.name + ' takes this turn' : 'Swap out this fighter. Costs no turn';
    if (c.id === 'swap') return 'Swap: bring in a fighter from the bench, once per turn. If the current fighter is swapped out, the new fighter takes the turn';
    if (this.mode === 'skills' && c.id === 'lore') return 'Lore: moves Tess learned from enemies. Study an enemy, see its special move, then win the fight';
    if (this.mode === 'skills' || this.mode === 'lore') return c.move ? c.move.hint : c.id === 'back' && this.mode === 'lore' ? 'Back to Skills' : 'Back to the commands';
    if (c.id === 'lore') return 'Lore: moves Tess learned from enemies. Study an enemy, see its special move, then win the fight';
    if (c.id === 'attack' && c.move.hint) return 'Attack: ' + c.move.hint;
    if (c.id === 'ult') return this.can(c) ? 'Ultimate: ' + c.move.hint : (App.F.odOn ? 'Ultimate: ' + this.whyNot(c) : `Ultimate: needs ${c.move.cost} Focus. Clean presses in Attack and clean blocks earn Focus`);
    if (c.id === 'analyze') return 'Analyze: shows an enemy\'s HP, stats and effects. Costs no turn';
    if (c.id === 'auto') return 'Auto: the party picks its own moves. Presses are still manual. Tab turns Auto off';
    return c.id === 'brace' ? 'Brace: take less damage until your next turn, and gain Focus' : c.id === 'skills' ? 'Skills cost Focus. Clean presses in Attack and clean blocks earn Focus'
      : 'Attack: hits one enemy 3 times, 4 if every press is clean. Clean presses earn Focus';
  },
  // What the chosen move would do to the aimed enemy with every press clean and no crits: the least and
  // the most (v0.8.3: every blow has a small spread), from the engine's own sum, so Plate is counted.
  predict(m, u) {
    if (m.pouch) return [0, 0];          // (v0.48.0) a bottle: said in words (itemSays)
    const F = App.F, me = this.hero(), M = modsOf(F, me), mul = (m.cost ? M.skillMul : 1) * DMG_MULT.clean * (u.broken ? M.breakMult : 1);
    // (a mend: what it restores; a spell's beats land nothing)
    // (a ward: how much each shell takes; Quicken gives no number)
    if (m.ally) { const b = m.blows[m.blows.length - 1], h = k => Math.min(b.ward ? 1e9 : u.hpMax - u.hp, Math.round((b.heal || b.ward || 0) * me.st.mag * DMG_K * (m.cost ? M.skillMul : 1) * k)); return [h(1 - SPREAD), h(1 + SPREAD)]; }
    const own = typeof upPredict === 'function' ? upPredict(F, me, u, m) : 1;          // (plan 70) their upgrades
    const sum = k => (m.blows || []).reduce((n, b) => n + (b.beat ? 0 : fightDamage(me, u, b, m, mul * k * own, F.K)), 0);
    return [sum(1 - SPREAD), sum(1 + SPREAD)];
  },
  // A move's card (v0.8.0, plan 04 section 2): what each blow scales on, its element and speed class,
  // and its side effect. Blows with the same scaling are counted together.
  card(m) {
    const of = blowScale;
    const groups = [];
    // (v0.14.2: a caster's presses all charge it; what follows lands by itself)
    const nb = (m.blows || []).filter(b => b.beat).length;
    if (m.string) groups.push({ s: 'a string of keys, then', n: 1 });          // (v0.28.0, Coup)
    else if (nb && !m.ult) groups.push({ s: nb + (m.kind === 'cast' ? ' keys' : ' presses') + ' to charge, then', n: 1 });
    for (const b of (m.blows || []).filter(b => !b.beat)) { const s = of(b), g = groups[groups.length - 1]; if (g && g.s === s) g.n++; else groups.push({ s, n: 1 }); }
    const scale = groups.map(g => g.s + (g.n > 1 ? ' x' + g.n : '')).join(', then ').replace('then, then', 'then');
    const tags = [(m.blows || []).length ? '' : 'NO ATTACK', m.self ? 'SELF' : m.party ? 'WHOLE PARTY' : m.ally ? 'ALLY' : '', m.all ? 'ALL ENEMIES' : '', m.el ? m.el.toUpperCase() : ''].filter(Boolean).join('  ·  ');
    // (2026-12-12) her Echoes get a line each under the note (magefx.js echoLines), lit when she holds the one it consumes
    const u = App.F && App.F.turn;
    let note = m === MOVES.brace ? `Take half damage until your next turn. Gain ${BRACE_FOCUS} Focus.${u && u.bare && u.mods?.upMask ? ' Put the mask back on and keep the Marks.' : ''}` : m.note || '';
    // In the full swap battle, partners can run in from the bench. A swap attack alone doesn't lift the restriction.
    if (m.pair && App.F && (App.F.five || App.F.comeIn && !App.F.swapOnly)) {
      note = note.replace(' Both must be in the front three.', App.F.five ? '' : ' The partner can join from the bench.');
    }
    return { scale, tags, up: u && typeof upLines === 'function' ? upLines(u.kind, m) : [], note, echo: echoLines(m, (u && u.echoes) || [], !!(u && u.mods && u.mods.upAny)) };
  },
  // (v0.83.0) the card also carries the chosen row's description (hint), which used to sit bottom-centre, far from
  // the menu being read; a row with no move (Items, More, Back) gets a card with its description alone
  drawCard(m, x, y, w, hint) {
    const c = m ? this.card(m) : null, ro = m && m.who === 'duelist' && !m.ult && typeof markRole === 'function' ? markRole(m) : '', sc = m && m.hint ? scaleStat(m) : '', head = !!(c && (c.tags || ro || sc)), o = { color: HY.cream }, on = { color: HY.gold };
    // (v0.28.1) the user: "I don't want it to say the damage formula": the card keeps its tags and what it does
    const A = hint ? uiWrapLines(hint, w - 26, o) : [], B = c && c.note ? uiWrapLines(c.note, w - 26, on) : [];
    const E = (c ? (c.up || []).concat(c.echo) : []).flatMap(e => { const L = uiWrapLines(e.s, w - 34 - (e.tag ? uiTextW(e.tag) + 10 : 0), o); return L.map((s, i) => ({ s, on: e.on, in: i ? 8 : 0, tag: i === L.length - 1 ? e.tag : '' })); });
    const n = (head ? 1 : 0) + A.length + B.length + E.length;
    if (!n) return;
    if (!m && A.length === 1) w = Math.min(w, uiTextW(A[0]) + 26);          // (2026-12-23: 'Simon comes in from the bench' had a panel as wide as a move's, over Sophie's head)
    const leading = n > 5 ? 9 : n === 5 ? 10 : 11, h = 8 + n * leading;
    uiSlab(x, y - h - 3, w, h, { lean: 8, hot: 'dull' }); this.cardAt = App.wall; this.cardTop = y - h - 3;
    let yy = y - h + 7;
    if (head) { if (c.tags) uiText(c.tags, x + 12, yy, { color: HY.hot[2], track: 1 });          // (2026-12-22, the user: "i dont think we need heavy speed etc.": no speed word; the turn bar shows it)
      // (2026-12-16) Simon's: what it does with Marks, in the colour of its diamond in the list
      if (ro) uiText((c.tags ? '·  ' : '') + markWord(m), x + 12 + (c.tags ? uiTextW(c.tags, { track: 1 }) + 8 : 0), yy, { color: MARK_ROLE_COL[ro], track: 1 });
      // (2026-12-22, the user: "add a 'scales with ___ stat'") the stat that makes it stronger
      if (sc) uiText('SCALES WITH ' + sc, x + w - 12, yy, { color: HY.dim, track: 1, align: 'right' });
      yy += leading; }
    for (const l of A) { uiTextTint(l, x + 12, yy, o); yy += leading; }
    for (const l of B) { uiTextTint(l, x + 12, yy, on); yy += leading; }          // (v0.59.0) Echo words in their element's colour
    for (const e of E) {
      uiTextTint(e.s, x + 12 + e.in, yy, e.on ? o : { color: HY.dim });
      if (e.tag) uiText(e.tag, x + 12 + e.in + uiTextW(e.s) + 10, yy, { color: HY.gold });
      yy += leading;
    }
  },
  // the card's width: the menu's, but never so narrow that a description runs to many lines
  cardW(b) { return Math.max(b.w, 212); },
  draw(t) {
    // (motion, from the JRPG study: the menu slashes in from the hero's side in about 0.12 s, its rows
    // following 2 frames apart; the chosen row pushes out with a small overshoot, and the sword trail
    // sweeps in under it; a refused choice buzzes and shakes)
    const w = UIA.now(), open = UIA.since('menu.mode', this.mode, w);
    if (this.mode === 'analyze') { const u = App.F.units.find(q => q.id === this.targetId()); if (u) this.drawAnalyze(u, t); return; }
    if (this.mode === 'target') {
      const m = this.pick.move, u = App.F.units.find(q => q.id === this.targetId()), dx = -Math.round((1 - uiEase(open, 0.12)) * 30);
      const ly = AH - 80 - this.lift();
      uiSlab(this.X + dx, ly, 160, 20);
      uiText(m.name, this.X + 8 + dx, ly + 14, { color: HY.cream });
      uiText(m.self ? (this.hero() && ['hero', 'duelist'].includes(this.hero().kind) ? 'Himself' : 'Herself') : m.party ? 'The whole party' : m.all ? 'All enemies' : m.ally ? 'Choose an ally' : 'Choose a target', this.X + 148 + dx, ly + 14, { color: HY.dim, align: 'right' });
      if (u) this.drawTarget(u, m, t);
      return;
    }
    const b = this.box(), rows = this.rows(), sel = this.sel();
    const ps = UIA.since('menu.sel', this.mode + ':' + sel, w), deny = uiDeny(w - (this.denyT === undefined ? -9 : this.denyT));
    const px = -Math.round((1 - uiEase(open, 0.12)) * (b.w * 0.4));
    if (b.grid) { this.drawGrid(t, b, rows, sel, open, ps, deny, px); return; }
    const loreM = this.mode === 'lore';
    uiPanel(b.x + px, b.y, b.w, b.h, null, loreM ? { edge: LORE_EDGE } : {});
    // (v0.45.0) her Lore menu: a green edge, and a tab beside it with the eye of her Study and what she has learned
    if (loreM && open > 0.1) {
      const tx = b.x + px + b.w + 6, n = this.lore().length, N = Object.keys(LORE).length;
      uiSlab(tx, b.y, 86, 34, { edge: LORE_EDGE, cut: 'right', lean: 8 });
      statusIcon('studied', tx + 10, b.y + 11);
      uiText('LORE', tx + 18, b.y + 14, { font: 'M', n: 1, color: '#b8f08a', track: 1 });
      uiText(n + ' learned', tx + 12, b.y + 27, { color: HY.dim });          // (v0.86.0, plan 34: not out of how many)
    }
    if (rows[sel] && open > 0.1) this.drawCard(rows[sel].move, b.x + px, b.y, this.cardW(b), keyWords(this.prompt()));
    rows.forEach((r, i) => {
      const q = open - 0.033 * (i + 1), k = uiEase(q, 0.1);
      if (k <= 0) return;
      const on = i === sel, ok = this.can(r), y = b.y + 6 + i * 14;
      const dx = -Math.round((1 - k) * 20) + (on ? -Math.round(4 * uiBack(ps, 0.09)) + deny : 0);
      if (on) { uiRow(b.x + 5 + dx, y, b.w - 10, 13, true, w, { sweep: uiEase(ps, 0.12) }); this.selRect = [b.x + 5 + dx, y, b.w - 10, 13]; }
      // the ultimate, once it can be used, shimmers gold
      const lit = r.ult && ok, shine = lit && Math.floor(t * 6) % 6 === 0;
      if (r.move) { const sc = speedClass(r.move.delay); uiSpeed(b.x + 13 + dx, y + 4, sc.n); Tips.add(b.x + 10 + dx, y + 1, 18, 12, 'SPEED: ' + sc.name, GLOSS.speed.short, 'speed'); }          // (v0.57.8: hover notes on the menu's marks)
      if (r.item) bottleIcon(b.x + 15 + dx, y + 1, POUCH[r.item].tones, !ok);          // (v0.48.0) the bottle, in its colours
      if (r.locked) statusIcon('studied', b.x + 17 + dx, y + 6);          // (v0.45.0) a locked lore: the eye, dark
      if (r.from && !r.locked) uiText(LORE[r.from].name.toUpperCase(), b.x + 104 + dx, y + 10, { color: on ? '#b8f08a' : '#5a8a3a' });          // the monster she took it from, between its name and its press
      uiText(r.label, b.x + (r.move || r.locked || r.item ? 32 : 14) + dx, y + 10, { color: !ok ? HY.faint : lit ? (shine ? '#ffffff' : '#ffd27a') : r.lore ? (on ? '#d8ffb8' : '#a8d888') : on ? '#ffffff' : HY.body });
      const rc = r.move ? App.F.costOf(r.move) : 0;
      if (rc) {
        const cx = b.x + b.w - 60 - (rc > 4 ? (rc - 4) * 9 : 0) + dx;
        for (let k = 0; k < rc; k++) focusPip(cx + k * 9, y + 3, ok ? (lit && Math.floor(t * 8 - k) % 8 === 0 ? '#fff6dc' : '#ffd27a') : '#5a5060');
        Tips.add(cx - 3, y + 1, rc * 9 + 2, 12, 'FOCUS: ' + rc, ok ? 'Focus cost of this move.' : 'Not enough Focus. Clean presses in Attack earn Focus.', 'focus');
        // the kind of press, or what is missing when it can't be afforded (in red: red means "can't")
        const tag = r.move.string ? 'KEYS' : r.move.sweep ? 'SWEEP' : r.move.kind.toUpperCase();
        uiText(ok ? tag : `NEED ${rc}`, cx - 6, y + 10, { color: ok ? '#c8a080' : '#e8503a', align: 'right' });
        const TG = ok && GLOSSARY.find(q => q.tag === tag);          // (v0.57.9) what the kind of press means, on hover
        if (TG) { const tw = uiTextW(tag); Tips.add(cx - 8 - tw, y + 1, tw + 4, 12, TG.name.toUpperCase(), TG.short, TG.id); }
      }
      // (v0.27.0) what it spends of her Resonance, as amber diamonds
      if (r.move && r.move.resCost) {
        const n = App.F.resOf(r.move), have = App.F.turn ? App.F.turn.chime : 0, cx = b.x + b.w - 14 - (n - 1) * 7 + dx;
        for (let k = 0; k < n; k++) gaugeDiamond(cx + k * 7, y + 6, k < have ? PFX.healer : null, false);
        if (have < n) uiText(`NEED ${n}`, cx - 6, y + 10, { color: '#e8503a', align: 'right' });
      }
      if (r.note) uiText(r.note, b.x + b.w - 12 + dx, y + 10, { color: !ok ? '#e8503a' : on ? HY.cream : HY.dim, align: 'right' });          // (v0.38.0) health, on the swap lists
      if (r.move && App.F.turn && upNoMarks(App.F.turn, r.move)) uiText('UNMASKED', b.x + b.w - 12 + dx, y + 10, { color: '#b890ff', align: 'right' });
    });
  },
  // (v0.61.0) the command grid: Attack and Skills, Items and More, the ultimate across the bottom. Each cell slides in
  // after the one before; the lit one is hot with the sword trail under it, as the rows were.
  drawGrid(t, b, rows, sel, open, ps, deny, px) {
    const w = UIA.now(), C = this.cells(), u = App.F.turn;
    uiPanel(b.x + px, b.y, b.w, b.h, null, {});
    if (rows[sel] && open > 0.1) this.drawCard(rows[sel].move, b.x + px, b.y, this.cardW(b), keyWords(this.prompt()));
    rows.forEach((r, i) => {
      const k = uiEase(open - 0.033 * (i + 1), 0.1); if (k <= 0) return;
      const [cx0, cy, cw, ch] = C[i], on = i === sel, ok = this.can(r);
      const cx = cx0 + px - Math.round((1 - k) * 16) + (on ? -Math.round(3 * uiBack(ps, 0.09)) + deny : 0);
      uiRow(cx, cy, cw, ch, on, w, { sweep: uiEase(ps, 0.12), dim: !ok });
      if (on) this.selRect = [cx, cy, cw, ch];          // (v0.85.1: where the choice flashes)
      const lit = r.ult && ok, shine = lit && Math.floor(t * 6) % 6 === 0;
      uiText(r.label, cx + 10, cy + 12, { color: !ok ? HY.faint : lit ? (shine ? '#ffffff' : '#ffd27a') : on ? '#ffffff' : HY.body });
      if (r.note) uiText(r.note, cx + cw - 6, cy + 12, { color: !ok ? '#e8503a' : on ? HY.cream : HY.dim, align: 'right' });
      if (r.ult) {
        // (v0.62.0) its gauge, not Focus: READY, or how full it is
        if (App.F.odOn && u) {
          uiText(ok ? 'READY' : Math.floor(u.od) + '%', cx + cw - 6, cy + 12, { color: ok ? (shine ? '#ffffff' : '#ffd27a') : HY.dim, align: 'right', track: ok ? 1 : 0 });
          Tips.add(cx + cw - 40, cy + 2, 36, 12, 'ULTIMATE ' + (ok ? 'READY' : Math.floor(u.od) + '%'), OD_MODES[u.odMode].name + ': ' + OD_MODES[u.odMode].short, 'ultimate');
        } else {
        const rc = App.F.costOf(r.move), x0 = cx + cw - 8 - (rc - 1) * 8;
        for (let q = 0; q < rc; q++) focusPip(x0 + q * 8, cy + 5, ok ? (lit && Math.floor(t * 8 - q) % 8 === 0 ? '#fff6dc' : '#ffd27a') : q < (u ? u.focus : 0) ? '#a88a5a' : '#5a5060');
        Tips.add(x0 - 3, cy + 2, rc * 8 + 2, 12, 'FOCUS: ' + rc, ok ? 'Focus cost of this move.' : 'Not enough Focus. Clean presses in Attack earn Focus.', 'focus');
        }
      }
      if (r.id === 'attack' && r.move) { const sc = speedClass(r.move.delay); uiSpeed(cx + cw - 14, cy + 5, sc.n); Tips.add(cx + cw - 18, cy + 2, 16, 12, 'SPEED: ' + sc.name, GLOSS.speed.short, 'speed'); }
    });
  },
  // (v0.30.1) Analyze: one enemy looked over, a tall slab at the top right: its health, stats, the elements found on
  // it so far, the Marks on it, and each buff and debuff with what it does (the icons over its head, spelled out)
  drawAnalyze(u, t) {
    // (at the top left, so it covers none of the enemies it describes)
    const F = App.F, w = UIA.now(), open = UIA.since('menu.aim', u.id, w), dx = -Math.round((1 - uiEase(open, 0.12)) * 60);
    const W = 212, X = dx - 4, R = W - 26 + dx, IW = W - 40, S = unitStatuses(F, u), o = { color: HY.cream };
    const early = typeof FirstFeedback !== 'undefined' && FirstFeedback.active(F);
    const eva = early ? Math.round(fightEva(F, u) * 10) / 10 : u.st.eva;
    const stat = [['STR', u.st.str], ['DEF', u.st.def], ['RES', u.st.res], ['SPD', u.spd]].concat(u.st.eva || eva ? [['EVA', eva + '%']] : []).concat(fightPlate(u) ? [['PLATE', fightPlate(u)]] : []);
    const els = ARCHIVE_ELS.map(([el, name]) => [name, early ? FirstFeedback.affinity(F, u, el) : Bank.affOf(u.kind, el, F)]), weak = els.filter(e => e[1] === 'weak').map(e => e[0]), res = els.filter(e => e[1] === 'resist').map(e => e[0]);
    const elLine = early && FirstFeedback.captive(F, u) ? 'Fire or magic melts the ice.' : u.studied && u.upWeakAll ? 'Weak: every element' : weak.length || res.length ? [weak.length ? 'Weak: ' + weak.join(', ') : '', res.length ? 'Resists: ' + res.join(', ') : ''].filter(Boolean).join('  ·  ') : 'Elements: spells reveal weaknesses';
    const rows = S.map(q => ({ q, L: uiWrapLines(q.desc, IW - 14, o) }));
    if (u.marks > 0) rows.unshift({ marks: true, L: uiWrapLines(marksNote(F, u), IW - 14, o) });
    const Y = 90, fits = rs => 76 + rs.reduce((n, r) => n + 13 + r.L.length * 10, 0) + (rs.length ? 4 : 12) <= AH - 42 - Y;
    // (v0.31.0) too many to explain them all: one line each, its time left on the right (hover or the glossary for more)
    const compact = !fits(rows.map(r => r.q && leftOf(r.q) ? { L: r.L.concat(['']) } : r));
    if (compact) for (const r of rows) r.L = [];
    else for (const r of rows) if (r.q && leftOf(r.q)) r.L[r.L.length - 1] += '  (' + leftOf(r.q) + ')';
    const H = 76 + rows.reduce((n, r) => n + (compact ? 12 : 13) + r.L.length * 10, 0) + (rows.length ? 4 : 12);
    uiCut(X, Y, W, H, { lean: 12, fade: 4, embers: 2 });
    uiText(u.name.toUpperCase(), X + 20, Y + 14, { color: HY.cream, track: 1 });
    const order = F.forecast(8), next = order.findIndex((q, i) => i > 0 && q === u);
    const when = next < 0 ? 'acts later' : next === 1 ? 'acts next' : `acts in ${next} turns`;
    uiText(early ? FirstFeedback.when(F, u, when) : when, R, Y + 14, { color: next === 1 && !(early && u.skip) ? '#e8503a' : HY.dim, align: 'right' });
    uiBar(X + 18, Y + 22, 110, 4, u.hp / u.hpMax, HY.scarf);
    uiText(`${u.hp} / ${u.hpMax}`, R, Y + 27, { color: HY.cream, align: 'right' });
    if (u.stagMax) { uiText(u.broken ? 'BROKEN' : 'STAGGER', X + 18, Y + 39, { color: u.broken ? HY.hot[1] : HY.dim }); uiBar(X + 64, Y + 34, 64, 2, u.broken ? 1 : u.stag / u.stagMax, HY.hot[2]); }
    let sx = X + 18;
    for (const [k, v] of stat) { uiText(k, sx, Y + 52, { color: HY.dim }); const kw = uiTextW(k) + 3; uiText(String(v), sx + kw, Y + 52, o); sx += kw + uiTextW(String(v)) + 8; }
    uiText(elLine, X + 18, Y + 64, { color: weak.length ? '#ff9a6a' : HY.dim });
    let y = Y + 80;
    if (!rows.length) uiText('No good or bad effects', X + 18, y, { color: HY.faint });
    for (const r of rows) {
      if (r.marks) { gaugeDiamond(X + 21, y - 3, (u.gold || 0) > 0 ? GOLD_TONES : PFX.duelist, false); uiText(marksTitle(u), X + 30, y, { color: '#c8a8ff', track: 1 }); }
      else { if (r.q.icon === 'bleed') bleedMark(X + 21, y - 3, r.q.n); else statusIcon(r.q.icon, X + 21, y - 3); uiText(r.q.name, X + (r.q.icon === 'bleed' || r.q.n ? 36 : 30), y, { color: HY.gold, track: 1 }); }
      if (compact && r.q && leftOf(r.q)) uiText(leftOf(r.q), R, y, { color: HY.dim, align: 'right' });
      r.L.forEach((l, i) => uiText(l, X + 30, y + 11 + i * 10, { color: HY.body }));
      y += (compact ? 12 : 13) + r.L.length * 10;
    }
  },
  // Target card above the chosen action. The health preview follows the
  // direction of the change. A ward doesn't spend the recipient's HP.
  drawTarget(u, m, t) {
    const F = App.F, w = UIA.now(), open = UIA.since('menu.aim', u.id, w), dx = Math.round((1 - uiEase(open, 0.12)) * 60);
    const early = u.side === 'enemy' && typeof FirstFeedback !== 'undefined' && FirstFeedback.active(F);
    const captive = early && FirstFeedback.captive(F, u);
    const X = 12 - dx, R = X + 196, Y = 114, [dmg, most] = this.predict(m, u), plate = u.st.plate || 0, elRow = m.el && u.side === 'enemy' && !captive ? 12 : 0;
    // At most two extra rows above the target badge at y=188.
    const rescue = early && FirstFeedback.rescue(F, u);
    const marks = early && !rescue && !captive && !(plate && elRow) && FirstFeedback.marks(F, u);
    uiCut(X, Y, 204, (plate ? 58 : 46) + elRow + (marks || rescue ? 12 : 0), { cut: 'left', lean: 12, fade: 4, embers: 2 });
    const name = (u.kind === 'hero' ? KITS.hero.name : u.name).toUpperCase();
    const order = F.forecast(8, Menu.previewDelay(), Menu.previewFree(), Menu.previewPush(), Menu.previewTempo()), next = order.findIndex((q, i) => i > 0 && q === u);
    const normal = u.down ? 'down' : next < 0 ? 'acts later' : next === 1 ? 'acts next' : `acts in ${next} turns`;
    const when = early ? FirstFeedback.when(F, u, normal) : normal;
    const room = 170 - uiTextW(when);
    uiText(name, X + 20, Y + 14, { color: HY.cream, track: uiTextW(name, { track: 1 }) <= room ? 1 : 0 });
    if (uiTextW(name) <= room) uiText(when, R, Y + 14, { color: captive || early && u.skip ? HY.gold : next === 1 ? '#e8503a' : HY.dim, align: 'right' });
    uiText(`${u.hp} / ${u.hpMax}`, R, Y + 27, { color: HY.cream, align: 'right' });
    const friend = u.side === 'hero', blows = m.blows || [], heals = blows.some(q => q.heal || q.healParty);
    uiBar(X + 18, Y + 22, 102, 4, u.hp / u.hpMax, friend ? HY.hp : HY.scarf);
    const item = m.pouch && POUCH[m.pouch];
    const gain = item ? itemWith(F, Menu.hero(), m.pouch, itemIsLast(F, m.pouch), I => I.raise ? Math.max(1, Math.round(u.hpMax * I.raise)) : I.heal ? Math.ceil(u.hpMax * I.heal) : 0) : heals ? dmg : 0;
    // The Bearer's ice takes fixed damage. Don't apply the normal random spread.
    const delta = friend ? gain : captive ? -Math.round((dmg + most) / 2) : -dmg;
    if (delta && (friend || Math.floor(t * 4) % 2 === 0)) {
      const at = hp => Math.round(96 * clamp(hp / u.hpMax, 0, 1)), a = at(u.hp), b = at(u.hp + delta);
      uiBox(X + 18 + Math.min(a, b), Y + 22, Math.abs(b - a), 4, friend ? '#85f5cc' : '#fff2cc');
    }
    if (captive) {
      const n = Math.ceil(u.hp / Math.ceil(u.hpMax / 4));
      const melts = fxSpell(m) || m.el === 'fire' || blows.some(b => b.el === 'fire');
      uiText(melts ? 'Melts the ice' : 'Fire or magic melts it', X + 16, Y + 41, { color: HY.cream });
      uiText(melts ? 'One hit' : n + (n === 1 ? ' strike left' : ' strikes left'), R, Y + 41, { color: HY.gold, align: 'right' });
      return;
    }
    if (early && u.broken) {
      uiText(FirstFeedback.broken(F), X + 16, Y + 41, { color: HY.gold });
    } else if (u.stagMax) {
      uiText(u.broken ? 'BROKEN' : 'STAGGER', X + 16, Y + 41, { color: u.broken ? HY.hot[1] : HY.dim });
      uiBar(X + 62, Y + 36, 35, 2, u.broken ? 1 : u.stag / u.stagMax, HY.hot[2]);
    }
    const fin = blows[blows.length - 1] || {};
    const range = dmg === most ? String(dmg) : dmg + '-' + most;
    const each = m.all || this.targetScope() === 'party' || blows.some(q => q.healParty || q.ward) ? ' each' : '';
    uiText(m.pouch ? this.itemSays(m.pouch, u).replace(/^(heals|\+).*/, w => w + each) : fin.ward ? `wards ${range} each` : m.ally || m.party ? (heals ? (dmg ? `heals ${range}` + each : 'Already at full HP') : foreseeGift(m, u)) : dmg ? (u.side === 'enemy' && u.minHp > 0 && u.hp <= u.minHp ? 'Cannot fall yet' : u.side === 'enemy' && dmg >= u.hp && (!(u.minHp > 0) || (KITS[u.kind].yields && !KITS[u.kind].holds)) ? 'defeated if clean' : `clean ${range}` + each) : '', R, Y + 41, { color: HY.gold, align: 'right' });
    // a spell's element against it: learned by trying, '?' until then
    if (marks || rescue) uiText(marks || rescue, X + 16, Y + (plate ? 65 : 53) + elRow, { color: rescue ? HY.gold : '#d4baff' });
    if (elRow) {
      const k = early ? FirstFeedback.affinity(F, u, m.el) : u.studied && u.upWeakAll ? 'weak' : Bank.affOf(u.kind, m.el, F);
      let word = k === 'weak' ? 'WEAK TO ' + m.el.toUpperCase() : k === 'resist' ? 'RESISTS ' + m.el.toUpperCase() : k === 'normal' ? m.el.toUpperCase() + ': NORMAL DAMAGE' : m.el.toUpperCase() + ': ?';
      if (early && (k === 'weak' || k === 'resist')) word += '  ' + (k === 'weak' ? '+' : '') + Math.round((ELEMENT[k] - 1) * 100) + '%';
      uiText(word, X + 16, Y + (plate ? 65 : 53), { color: k === 'weak' ? '#ff9a6a' : k === 'resist' ? '#9a98ae' : HY.dim });
    }
    // Plate: what it takes off, and that a break knocks it loose
    if (plate) {
      uiText('PLATE', X + 16, Y + 53, { color: HY.dim });
      plateMark(X + 52, Y + 46, plate, !u.broken);
      const note = early && !u.broken && FirstFeedback.plate(u, m);
      uiText(u.broken ? 'plate broken off' : note || 'less per physical hit', R, Y + 53, { color: u.broken ? HY.hot[1] : note ? HY.gold : HY.dim, align: 'right' });
    }
  },
};

// ---------------------------------------------------------------- options

// (v0.57.5, the user: "make the pause menu less intimidating by including tabs for each thing") its 18 rows in five
// tabs, a few at a time: Q / E or Tab (or a click) turn the tabs; Up / Down choose, Left / Right change. Close ends
// every tab's list.
const OPT_TABS = [['battle', 'Battle'], ['display', 'Display'], ['sound', 'Sound'], ['help', 'Help']];          // (2026-12-15) the user: "remove the practice option from the main menu": practice fights are the Yard's;
const Options = {
  open: false, row: 0, tab: 'battle',
  rows: [
    { label: 'Stop the lesson', tab: null, only: () => App.screen === 'fight' && App.runKind === 'lesson' && typeof Tutorial !== 'undefined' && Tutorial.course && Tutorial.leavable(), get: () => '', step() { Options.open = false; Sfx.play('uiBack'); Tutorial.done(); }, hint: 'Leave this lesson and go back to the Yard.' },          // (2026-12-10: Escape no longer stops it)
    { label: 'Timing windows', tab: 'battle', get: () => Settings.windows[0].toUpperCase() + Settings.windows.slice(1), step(d) { const L = ['strict', 'normal', 'generous', 'assist']; Settings.windows = L[clamp(L.indexOf(Settings.windows) + d, 0, 3)]; }, hint: () => Settings.windows === 'assist' ? 'Assist: presses count much earlier or later. CLEAN timing is the same as on Generous.' : 'How precise presses must be.' },
    { label: 'Timing offset', tab: 'battle', get: () => (Settings.offset > 0 ? '+' : '') + Settings.offset + ' ms', step(d) { Settings.offset = clamp(Settings.offset + d * 5, -150, 150); }, hint: 'Raise the offset if well-timed presses are judged late.' },
    { label: 'Calibrate timing', tab: 'battle', get: () => '', step() { TimingTest.start(); }, hint: 'Tap along with eight beats to measure the timing offset.' },
    { label: 'Time to read keys', tab: 'battle', get: () => ({ off: 'Off', short: 'Short' })[Settings.prep] || 'Normal', step(d) { const L = ['off', 'short', 'normal'], i = Math.max(0, L.indexOf(Settings.prep || 'normal')); Settings.prep = L[(i + d + 3) % 3]; }, hint: 'Extra time to read the keys of spells and ultimates.' },          // (2026-12-13: F.readT, engine.js readRoom)
    { label: 'Battle speed', tab: 'battle', get: () => ({ slow: 'Slow', calm: 'Calm', normal: 'Normal' })[Settings.pace] || 'Calm', step(d) { const L = ['slow', 'calm', 'normal'], i = L.indexOf(Settings.pace); Settings.pace = L[clamp((i < 0 ? 1 : i) + d, 0, 2)]; }, hint: 'How fast attacks play. Slower speeds give more time to press.' },          // (v0.56.0)
    { label: 'Enemy HP', tab: 'battle', get: () => (Settings.foeHp ? 'Numbers' : 'Bar only'), step() { Settings.foeHp = !Settings.foeHp; }, hint: 'Show the exact HP of each enemy next to its bar.' },          // (v0.86.0)
    { label: 'Enemy moves', tab: 'battle', get: () => (Settings.foeTells === false ? 'Name only' : 'Name and tip'), step() { Settings.foeTells = Settings.foeTells === false; }, hint: 'What shows when an enemy starts a move. The tip says what to watch for.' },          // (2026-12-10, js/foetells.js)
    { label: 'Text speed', tab: 'display', get: () => ({ slow: 'Slow', normal: 'Normal', fast: 'Fast', instant: 'Instant' })[Settings.textSpeed] || 'Normal', step(d) { const L = ['slow', 'normal', 'fast', 'instant'], i = L.indexOf(Settings.textSpeed); Settings.textSpeed = L[clamp((i < 0 ? 1 : i) + d, 0, 3)]; }, hint: 'How fast words appear in scenes and talk. Hold Space to skip ahead.' },          // (v0.56.0)
    { label: 'In town', tab: 'display', get: () => (Settings.townRun === false ? 'Walk' : 'Run'), step() { Settings.townRun = Settings.townRun === false; }, hint: 'Movement on the town street. Shift also switches between walking and running.' },          // (v0.85.0)
    { label: 'Auto text', tab: 'display', get: () => (Settings.autoText ? 'On' : 'Off'), step() { Settings.autoText = !Settings.autoText; }, hint: 'Scenes and talk advance automatically after each line.' },          // (v0.56.0)
    { label: 'Press timings', tab: 'battle', get: () => (Settings.practice ? 'On' : 'Off'), step() { Settings.practice = !Settings.practice; }, hint: 'Shows how early or late each press was (P).' },          // (v0.56.0: the ring itself is always shown)
    // (v0.32.0) volume in tenths: Off, 10% ... 100% (M and N still mute and unmute)
    { label: 'Sound', tab: 'sound', get: () => (Settings.sound && Settings.sfxVol ? Settings.sfxVol * 10 + '%' : 'Off'), step(d) { const v = clamp((Settings.sound ? Settings.sfxVol : 0) + d, 0, 10); Settings.sfxVol = v || Settings.sfxVol; Settings.sound = v > 0; if (v) Settings.sfxVol = v; }, hint: 'Volume of sound effects (M).' },
    { label: 'Music', tab: 'sound', get: () => (Settings.music && Settings.musicVol ? Settings.musicVol * 10 + '%' : 'Off'), step(d) { const v = clamp((Settings.music ? Settings.musicVol : 0) + d, 0, 10); Settings.music = v > 0; if (v) Settings.musicVol = v; }, hint: 'Volume of music (N).' },
    { label: 'Hero\'s name', tab: 'display', only: () => App.screen !== 'title' && typeof Naming !== 'undefined', get: () => heroName(), step() { Options.open = false; Naming.ask(() => { Options.open = true; }, () => { Options.open = true; }); }, hint: 'Change the hero\'s name in this save.' },          // (2026-12-13: js/names.js)
    { label: 'Depth blur', tab: 'display', get: () => (Settings.blur ? 'On' : 'Off'), step() { Settings.blur = !Settings.blur; }, hint: 'Softens the top and bottom of the stage.' },
    // (v0.83.0) the practice fight's R and T, here rather than on the crowded key bar (2026-12-15: on every tab, the Practice tab gone)
    { label: 'Restart this fight', tab: null, only: () => App.screen === 'fight' && !App.runKind, get: () => '', step() { Options.open = false; App.overAt = 0; newFight(); }, hint: 'Start this fight again (R).' },
    { label: 'Back to town', tab: null, only: () => App.screen === 'fight' && !App.runKind, get: () => '', step() { Options.open = false; Sfx.play('uiBack'); leavePractice(); }, hint: 'End this fight and return to town (T).' },
    { label: 'Motion', tab: 'display', get: () => (Settings.motion === 'reduced' ? 'Reduced' : 'Full'), step() { Settings.motion = Settings.motion === 'reduced' ? 'full' : 'reduced'; }, hint: 'Reduced: menus appear at once, and the camera shakes less.' },
    { label: 'Controls', tab: 'help', get: () => '', step() { Controls.open = true; Controls.note = ''; Controls.row = 0; Controls.wait = false; }, hint: 'Change the key for each action.' },
    { label: 'Mute in background', tab: 'sound', get: () => (Settings.bgQuiet ? 'On' : 'Off'), step() { Settings.bgQuiet = !Settings.bgQuiet; }, hint: 'Mute the game while it is in a background tab.' },
    { label: 'Fullscreen', tab: 'display', get: () => (document.fullscreenElement ? 'On' : 'Off'), step() { toggleFullscreen(); }, hint: () => 'Fill the screen (' + keyName(keyOf('fullscreen')) + '). Hold Esc to leave fullscreen.' },
    { label: 'Glossary', tab: 'help', get: () => '', step() { Glossary.show(); }, hint: 'Discovered effects, battle rules and lessons.' },
    { label: 'Stop for now', tab: null, only: () => RoadPause.available(), get: () => '', step() { RoadPause.ask(); }, hint: () => RoadPause.hint() },
    { label: 'Back to title', tab: null, only: () => App.screen === 'town', get: () => '', step() { Options.open = false; Bank.save(); Title.open(); }, hint: 'Return to the title screen to change save slot. Progress is saved.' },          // (2026-12-10: save slots)
    { label: 'Close', tab: null, get: () => '', step() { Options.open = false; }, hint: '' },

  ],
  X: 160, Y: 36, W: 320, H: 288, TY: 46, LY: 60,
  get RH() { return Math.min(16, Math.floor(181 / this.list().length)); },

  list() { return this.rows.filter(r => (r.tab === this.tab || r.tab === null) && (!r.only || r.only())); },          // (v0.83.0: only, rows for a practice fight alone)
  cur() { const L = this.list(); this.row = clamp(this.row, 0, L.length - 1); return L[this.row]; },
  turn(d) { const n = OPT_TABS.length, k = OPT_TABS.findIndex(t => t[0] === this.tab); this.pick(OPT_TABS[(k + d + n) % n][0]); },
  pick(t) { if (t === this.tab) return; this.tab = t; this.row = 0; Sfx.play('uiMove'); },
  change(d) {
    this.cur().step(d);
    Store.save();
    const F = App.F;
    F.win = WINDOWS[Settings.windows]; F.readT = readTime(); F.hold = Math.max(0, Settings.offset) / 1000;
    Sfx.play('ui');
  },
  key(code, ts) {
    if (TimingTest.open) return TimingTest.key(code, ts);
    if (Controls.open) { Controls.key(code); return; }          // (v0.33.0)
    const n = this.list().length;
    if (code === 'Escape' || code === 'KeyO' || code === 'Backspace') { this.open = false; Sfx.play('ui'); }
    else if (code === 'KeyQ') this.turn(-1);
    else if (code === 'KeyE') this.turn(1);
    else if (code === 'Tab') this.turn(App.shift ? -1 : 1);
    else if (code === 'ArrowUp' || code === 'KeyW') { this.row = (this.row + n - 1) % n; Sfx.play('uiMove'); }
    else if (code === 'ArrowDown' || code === 'KeyS') { this.row = (this.row + 1) % n; Sfx.play('uiMove'); }
    else if (ACT_KEYS.has(code)) this.change(1);
    else if (code === 'ArrowLeft' || code === 'KeyA' || code === 'ArrowRight' || code === 'KeyD') { if (!this.does()) this.change(code === 'ArrowLeft' || code === 'KeyA' ? -1 : 1); }
  },
  // (2026-12-23) a row that does something and has nothing to turn up or down (Back to title, Restart this fight) goes by Space, Enter or a click alone: left
  // or right on it carried it out, and one press too many while turning the sound down left for the title
  does(r = this.cur()) { return r.get() === '' || r.label === 'Hero\'s name'; },
  // the tabs across the top: where each label sits (centred as a group)
  tabs() {
    const ws = OPT_TABS.map(([, n]) => uiTextW(n.toUpperCase(), { track: 1 })), gap = 18, all = ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1);
    let x = Math.round(this.X + this.W / 2 - all / 2) + 4;
    return OPT_TABS.map(([t, n], i) => { const r = { t, n: n.toUpperCase(), x, w: ws[i] }; x += ws[i] + gap; return r; });
  },
  tabAt(x, y) { const T = this.tabs().find(q => x >= q.x - 6 && x < q.x + q.w + 6 && y >= this.Y + this.TY - 10 && y < this.Y + this.TY + 4); return T ? T.t : null; },
  rowAt(x, y) { const i = Math.floor((y - (this.Y + this.LY)) / this.RH); return x >= this.X + 10 && x <= this.X + this.W - 10 && i >= 0 && i < this.list().length ? i : -1; },
  click(x, y, button, ts) {
    if (TimingTest.open) return TimingTest.click(x, y, button, ts);
    if (Controls.open) { Controls.click(x, y, button); return; }
    const t = this.tabAt(x, y); if (t) { this.pick(t); return; }
    const i = this.rowAt(x, y);
    if (i >= 0) {
      this.row = i;
      const r = this.cur();
      if (this.does(r)) { if (button === 0) this.change(1); return; }
      // The arrows are right-aligned with the value. Keep a generous target around '<'.
      const left = this.X + this.W - 20 - uiTextW('< ' + r.get() + ' >');
      this.change(button === 2 || (x >= left - 6 && x < left + 10) ? -1 : 1);
      return;
    }
    // (2026-12-10) a click outside the panel, or a right click off the rows, closes it (as Esc does)
    if (button === 2 || x < this.X || x > this.X + this.W || y < this.Y || y > this.Y + this.H) { this.open = false; Sfx.play('ui'); }
  },
  hover(x, y) { if (TimingTest.open) return TimingTest.hover(x, y); if (Controls.open) return; const i = this.rowAt(x, y); if (i >= 0 && i !== this.row) { this.row = i; Sfx.play('uiMove'); } },          // (v0.56.0)
  draw() {
    if (TimingTest.open) return TimingTest.draw();
    if (Controls.open) { Controls.draw(); return; }          // (v0.33.0)
    const { X, Y, W, H } = this, L = this.list(), cur = this.cur();
    const w = UIA.now(), open = UIA.since('options', this.open, w), ps = UIA.since('options.row', this.tab + this.row, w), pt = UIA.since('options.tab', this.tab, w);
    uiBox(0, 0, AW, AH, 'rgba(10,5,5,' + (0.6 * Math.min(1, uiEase(open, 0.12) * 1.4)).toFixed(3) + ')');          // (v0.85.0) the dim comes in with it
    uiPanel(X - Math.round((1 - uiEase(open, 0.12)) * 40), Y, W, H, 'OPTIONS', { big: false });
    // the tabs: the chosen one lit, with an ember line under it that sweeps out as it is chosen (as the glossary's)
    for (const T of this.tabs()) {
      const on = T.t === this.tab, over = !on && App.mouse && this.tabAt(...App.mouse) === T.t;          // (v0.57.6: a tab lights under the cursor)
      uiText(T.n, T.x, Y + this.TY, { color: on ? HY.gold : over ? '#ffffff' : HY.dim, track: 1 });
      if (on) { const k = uiEase(pt, 0.14), lw = Math.max(1, Math.round((T.w + 6) * k)); uiBox(T.x - 3, Y + this.TY + 3, lw, 1, HY.hot[2]); uiBox(T.x - 3, Y + this.TY + 4, lw, 1, HY.coal[3]); }
    }
    uiBox(X + 26, Y + this.TY + 8, W - 50, 1, HY.coal[3]);
    // the tab's rows slide in a little as it is chosen
    const slide = Math.round((1 - uiEase(pt, 0.14)) * 10);
    L.forEach((r, i) => {
      const y = Y + this.LY + i * this.RH, on = i === this.row;
      if (on) uiRow(X + 10 - Math.round(4 * uiBack(ps, 0.09)), y, W - 24, this.RH - 2, true, w, { sweep: uiEase(ps, 0.12) });
      uiText(r.label, X + 20 + slide, y + 10, { color: on ? '#ffffff' : HY.body });
      const v = r.get();
      if (v) uiText(on ? '< ' + v + ' >' : v, X + W - 20, y + 10, { color: on ? '#ffe08c' : HY.cream, align: 'right' });
    });
    { const hh = cur.hint, s = typeof hh === 'function' ? hh() : hh; uiWrapLines(s || '', W - 40, { color: HY.dim }).slice(0, 2).forEach((l, i, A) => uiText(l, X + W / 2, Y + H - 34 + i * 10 - (A.length > 1 ? 4 : 0), { color: HY.dim, align: 'center' })); }
    uiText(shownKey('Q') + '/' + shownKey('E') + ' tabs  ·  ' + shownKey('ARROWS') + ' choose and change  ·  ' + shownKey('ESC') + ' close', X + W / 2, Y + H - 10, { color: HY.faint, align: 'center' });
  },
};

// ---------------------------------------------------------------- confirm
// (v0.56.0) "Are you sure?" before something that throws progress away (restarting or leaving a practice fight). The
// fight waits while it is up. Arrows or the mouse pick Yes or No (No first); Space takes it; Esc, Shift or a right
// click is No.
const Confirm = {
  open: false, text: '', yes: null, row: 1, X: 220, Y: 140, W: 200, H: 74, L: [],
  // (polish) the box is as wide as its words (up to 300), and taller for a second line: "Go home now?" ran out of both sides
  fit(text) { this.L = uiWrapLines(text, 264, {}); for (let w = 256, n = this.L.length; n > 1 && w > 120; w -= 8) { const T = uiWrapLines(text, w, {}); if (T.length > n) break; this.L = T; }          // (lines of about the same length, no word left alone)
    this.W = clamp(Math.max(...this.L.map(l => uiTextW(l))) + 44, 200, 308); this.H = 64 + this.L.length * 11; this.X = Math.round((AW - this.W) / 2); this.Y = Math.round((AH - this.H) / 2) - 3; },
  ask(text, yes) { this.open = true; this.text = text; this.fit(text); this.yes = yes; this.row = 1; this.n = (this.n || 0) + 1; Sfx.play('ui'); },
  close(take) { const y = this.yes; this.open = false; this.yes = null; if (take && y) y(); else Sfx.play('uiBack'); },
  rowAt(x, y) { const ry = this.Y + this.H - 36; if (y < ry || y >= ry + 18) return -1; const mid = this.X + this.W / 2; return x >= this.X + 14 && x < mid ? 0 : x >= mid && x < this.X + this.W - 14 ? 1 : -1; },
  key(code) {
    if (code === 'Escape' || DODGE_KEYS.has(code) || code === 'Backspace') this.close(false);
    else if (code.startsWith('Arrow') || code === 'KeyA' || code === 'KeyD') { this.row = 1 - this.row; Sfx.play('uiMove'); }
    else if (ACT_KEYS.has(code) || code === 'Enter') this.close(this.row === 0);
  },
  hover(x, y) { const i = this.rowAt(x, y); if (i >= 0 && i !== this.row) { this.row = i; Sfx.play('uiMove'); } },
  click(x, y, button) { if (button === 2) { this.close(false); return; } const i = this.rowAt(x, y); if (i >= 0) this.close(i === 0); },
  draw() {
    // (v0.85.0) the box rises in as the screen dims, not there at once
    const { X, W, H } = this, w = UIA.now(), k = uiEase(UIA.since('confirm', this.n, w), 0.12), Y = this.Y + Math.round((1 - k) * 12);
    uiBox(0, 0, AW, AH, 'rgba(10,5,5,' + (0.55 * Math.min(1, k * 1.5)).toFixed(3) + ')');
    UI.g.save(); UI.g.globalAlpha *= Math.min(1, k * 1.3);
    uiSlab(X, Y, W, H);
    this.L.forEach((l, i) => uiText(l, X + W / 2, Y + 22 + i * 11, { color: '#fff3d6', align: 'center', edge: 'line' }));
    ['Yes', 'No'].forEach((s, i) => {
      const bx = i === 0 ? X + 14 : X + W / 2, bw = W / 2 - 14, on = i === this.row;
      uiRow(bx, Y + H - 36, bw - 4, 18, on, w);
      uiText(s, bx + bw / 2, Y + H - 23, { color: on ? '#ffffff' : HY.body, align: 'center' });
    });
    UI.g.restore();
  },
};

// ---------------------------------------------------------------- controls
// (v0.33.0) Key remapping (the user: "Remapping 100%"). Each action can have a key of the player's choosing
// (Settings.keys[action] = a KeyboardEvent code). A bound key is read as that action's usual key (keyFrom), so every
// screen follows it; the usual keys still work unless another action has taken them. Enter, Escape, the arrows and
// Backspace stay fixed so a menu can always be worked.
const KEY_ACTIONS = [
  ['act', 'Attack, block, confirm', 'Space'], ['dodge', 'Dodge, back', 'ShiftLeft'],
  ['q', 'Key Q (ultimates, spells)', 'KeyQ'], ['w', 'Key W', 'KeyW'], ['e', 'Key E', 'KeyE'], ['r', 'Key R', 'KeyR'],
  ['a', 'Key A (spells)', 'KeyA'], ['s', 'Key S', 'KeyS'], ['d', 'Key D', 'KeyD'], ['f', 'Key F', 'KeyF'],
  ['glossary', 'Glossary', 'KeyG'], ['options', 'Options', 'KeyO'], ['fullscreen', 'Fullscreen', 'FullscreenKey'],
];
const KEY_FIXED = new Set(['Enter', 'Escape', 'Backspace', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab']);
function keyFrom(code) {
  const K = Settings.keys || {};
  for (const [a, , def] of KEY_ACTIONS) if (K[a] === code) return def;
  return code;
}
// What to print for a key: its letter, digit or a short name
function keyName(code) {
  if (!code) return '';
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Numpad')) return 'NUM ' + code.slice(6);
  const N = { Space: 'SPACE', ShiftLeft: 'SHIFT', ShiftRight: 'R-SHIFT', ControlLeft: 'CTRL', ControlRight: 'R-CTRL', AltLeft: 'ALT', AltRight: 'R-ALT', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', BracketLeft: '[', BracketRight: ']', Backquote: '`', Minus: '-', Equal: '=', Backslash: '\\', FullscreenKey: 'F' };
  return N[code] || code.toUpperCase();
}
// The key an action is on now (for the letters drawn on runes and key strings)
const keyOf = a => { const K = Settings.keys || {}, d = KEY_ACTIONS.find(q => q[0] === a); return K[a] || (a === 'fullscreen' ? keyOf('f') : d ? d[2] : a); };
const keyLabel = a => { const d = App.padUsed && KEY_ACTIONS.find(q => q[0] === a); return (d && PAD_NAME[d[2]]) || keyName(keyOf(a)); };          // (polish, 2026-12-23) with a controller in hand, its button (js/padfeel.js)
// (v0.56.0) The keys printed in hints follow the player: a key they moved shows where it is now, and after a gamepad
// button is used, the pad's buttons are shown (until a key or the mouse is used again). shownKey takes a hint's usual
// label (SPACE, SHIFT, Q, ESC...); keyWords rewrites "Space:" and "Shift:" in a sentence.
const PAD_NAME = { Space: 'A', ShiftLeft: 'B', KeyQ: 'X', KeyW: 'Y', KeyE: 'LB', KeyR: 'RB', KeyA: 'LT', KeyS: 'RT', KeyD: 'L3', KeyF: 'R3', KeyG: 'VIEW', Escape: 'MENU' };
const SHOWN_ACTION = { SPACE: 'act', SHIFT: 'dodge', Q: 'q', W: 'w', E: 'e', R: 'r', A: 'a', S: 's', D: 'd', F: 'f', G: 'glossary', O: 'options' };
function shownKey(k) {
  if (App.padUsed) {
    if (k === 'ARROWS' || k === 'UP/DOWN') return 'D-PAD';
    const code = { SPACE: 'Space', SHIFT: 'ShiftLeft', ESC: 'Escape' }[k] || (/^[A-Z]$/.test(k) ? 'Key' + k : null);
    return (code && PAD_NAME[code]) || k;
  }
  const a = SHOWN_ACTION[k];
  return a ? keyLabel(a) : k;
}
const keyWords = s => (s && (App.padUsed || Object.keys(Settings.keys || {}).length) ? s.replace(/\b(Space|Shift)\b/g, w => { const n = shownKey(w.toUpperCase()); return n === 'SPACE' ? 'Space' : n === 'SHIFT' ? 'Shift' : n; }) : s);
const Controls = {
  open: false, row: 0, wait: false, X: 150, Y: 22, W: 340, H: 314, RH: 16,
  rows() { return KEY_ACTIONS.concat([['reset', 'Reset all keys', ''], ['close', 'Back', '']]); },
  // Rebuild an older layout with duplicate keys, keeping every explicit binding
  // we can. Free defaults make good replacements for displaced spell keys.
  repair() {
    const old = Settings.keys || {}, K = Settings.keys = {}, taken = new Set();
    for (const [id, , def] of KEY_ACTIONS) {
      const code = old[id];
      if (!code || typeof code !== 'string' || code === def || KEY_FIXED.has(code) || taken.has(code)) continue;
      K[id] = code;
      taken.add(code);
    }
    for (const [id, , def] of KEY_ACTIONS) {
      if (id === 'fullscreen' || K[id] || !taken.has(def)) continue;
      const spare = KEY_ACTIONS.find(([k, , d]) => k !== 'fullscreen' && K[k] && !taken.has(d));
      K[id] = spare ? spare[2] : ['KeyU', 'KeyV', 'KeyH'].find(k => !taken.has(k));
      taken.add(K[id]);
    }
  },
  set(a, code) {
    const K = Settings.keys = { ...Settings.keys };
    this.note = '';
    // Fullscreen follows the F spell key outside timed prompts, unless
    // explicitly assigned. That shared shortcut has no spare key to swap.
    if (a === 'fullscreen' && (code === 'FullscreenKey' || code === keyOf('f'))) {
      delete K.fullscreen;
    } else {
      const old = keyOf(a);
      const other = KEY_ACTIONS.find(([id]) => id !== a &&
        (id !== 'fullscreen' || K.fullscreen) && keyOf(id) === code);
      if (other && a === 'fullscreen' && !K.fullscreen) {
        this.note = 'Key already in use. Choose a free key for fullscreen.';
        return false;
      }
      const assign = (id, key) => {
        if (key === KEY_ACTIONS.find(q => q[0] === id)[2]) delete K[id];
        else K[id] = key;
      };
      if (other) {
        assign(other[0], old);
        this.note = other[1] + ' moved to ' + keyName(old) + '.';
      }
      assign(a, code);
    }
    Store.save();
    return true;
  },
  key(code) {
    const R = this.rows(), r = R[this.row];
    if (this.wait) {
      if (code === 'Escape') { this.note = ''; this.wait = false; Sfx.play('uiBack'); return; }
      if (KEY_FIXED.has(code)) { Sfx.play('deny'); return; }
      if (!this.set(r[0], code)) { Sfx.play('deny'); return; }
      this.wait = false; Sfx.play('ui'); return;
    }
    if (code === 'Escape') { this.open = false; Sfx.play('uiBack'); }
    else if (code === 'ArrowUp' || code === 'KeyW') { this.row = (this.row + R.length - 1) % R.length; Sfx.play('uiMove'); }
    else if (code === 'ArrowDown' || code === 'KeyS') { this.row = (this.row + 1) % R.length; Sfx.play('uiMove'); }
    else if (code === 'Backspace' && r[2]) { this.set(r[0], r[2]); Sfx.play('uiBack'); }
    else if (code === 'Enter' || code === 'Space') {
      this.note = '';
      if (r[0] === 'close') { this.open = false; Sfx.play('uiBack'); }
      else if (r[0] === 'reset') { Settings.keys = {}; Store.save(); Sfx.play('ui'); }
      else { this.wait = true; Sfx.play('ui'); }
    }
  },
  // (v0.57.6) the cursor lights a row here too (not while it waits for a key)
  hover(x, y) { if (this.wait) return; const i = Math.floor((y - (this.Y + 36)) / this.RH); if (x >= this.X + 10 && x <= this.X + this.W - 10 && i >= 0 && i < this.rows().length && i !== this.row) { this.row = i; Sfx.play('uiMove'); } },
  click(x, y, button) {
    const i = Math.floor((y - (this.Y + 36)) / this.RH);
    // Cancel capture first. A click must never reassign a different row or reset all bindings.
    if (this.wait || button === 2 || x < this.X || x > this.X + this.W || y < this.Y || y > this.Y + this.H) return this.key('Escape');
    if (x >= this.X + 10 && x <= this.X + this.W - 10 && i >= 0 && i < this.rows().length) { this.row = i; this.key('Enter'); }
  },
  draw() {
    const { X, Y, W, H } = this, w = UIA.now(), ps = UIA.since('controls.row', this.row, w), R = this.rows();
    uiBox(0, 0, AW, AH, 'rgba(10,5,5,0.6)');
    uiPanel(X, Y, W, H, 'CONTROLS', { big: false });
    R.forEach((r, i) => {
      const y = Y + 36 + i * this.RH, on = i === this.row;
      if (on) uiRow(X + 22 - Math.round(4 * uiBack(ps, 0.09)), y, W - 36, 15, true, w, { sweep: uiEase(ps, 0.12) });
      uiText(r[1], X + 34, y + 11, { color: on ? '#ffffff' : r[2] ? HY.body : HY.cream });
      if (!r[2]) return;
      const mine = (Settings.keys || {})[r[0]], v = on && this.wait ? 'press a key' : keyName(keyOf(r[0]));
      uiText(v, X + W - 20, y + 11, { color: on && this.wait ? (Math.floor(w * 4) % 2 ? '#ffe08c' : '#ff9a4a') : mine ? '#ffe08c' : HY.cream, align: 'right' });
    });
    if (this.note) uiText(this.note, X + W / 2, Y + H - 24, { color: HY.gold, align: 'center' });
    uiText(this.wait ? 'Press the new key  ·  Esc: cancel' : 'Enter: change  ·  Backspace: back to default  ·  Esc: close', X + W / 2, Y + H - 10, { color: HY.faint, align: 'center' });
  },
};

// ---------------------------------------------------------------- glossary

// (v0.30.3) Every effect and battle rule in full (js/glossary.js): G opens it, at the entry under the mouse if a hover
// note is showing; the fight waits while it is open. A list down the left, the chosen entry on the right.
function glossIcon(icon, cx, y) {
  if (icon === 'bleed') bleedMark(cx, y, '');
  else if (icon === 'marks') gaugeDiamond(cx, y, PFX.duelist, false);
  else if (icon === 'plate') plateMark(cx - 2, y - 3, '', true);
  else if (icon === 'heat') uiEmber(cx - 2, y - 3, '#d8301a');
  else if (icon === 'steady') gaugeDiamond(cx, y, PFX.archer, false);
  else if (icon === 'resonance') gaugeDiamond(cx, y, PFX.healer, false);
  else if (icon === 'echoes') gaugeDiamond(cx, y, ECHO_GEM, false);
  else if (icon && STATUS_ART[icon]) statusIcon(icon, cx, y);
}
const ECHO_GEM = ['#0a1a2a', '#2a5a8a', '#6ab8f0', '#d0f0ff', '#ffffff'];   // (an Echo's diamond in the glossary: frost blue)
// (v0.56.0) A fighter's section of the Characters tab shows once they have joined (the mage's once she is met)
const GLOSS_WHO = { Mage: 'mage', Duelist: 'duelist', Archer: 'archer', Healer: 'healer' };
let glossCat = null;
function glossShown(e) {
  if (!glossCat) { glossCat = new Map(); let c = null; for (const q of GLOSSARY) { if (!q.id) c = q.cat; glossCat.set(q, c); } }
  if (e.menu) return Journal.any();          // (plan 107: the Enemies tab, js/journal.js)
  const who = GLOSS_WHO[glossCat.get(e)] || e.who;          // (v0.57.9: an entry can name its fighter, or wait to be unlocked)
  if (e.when && !e.when()) return false;
  // (v0.86.0, plan 34) only what has been met: a status once seen on someone in a fight, the rest once taught or first
  // seen (GLOSS_KNOW in js/glossary.js). Lessons keep their own rule.
  if (!e.lesson && e.id && !glossSeen(e.id)) return false;
  if (e.foes && !Journal.shown(e)) return false;
  return !who || rosterOpen(who);
}
// (v0.86.0, plan 34) the statuses seen in fights so far (Bank.story.metFx; saved with the story)
function glossSeen(id) { const M = typeof Bank !== 'undefined' && Bank.story && Bank.story.metFx; return !!M && (!!M.all || !!M[id]); }
function glossMet(id) {
  if (typeof Bank === 'undefined' || !Bank.story) return; const M = Bank.story.metFx || (Bank.story.metFx = {});
  // Older saves already know every entry (see glossSeen). Avoid writing the
  // entire bank on first contact with each status in those fights.
  if (M.all || M[id]) return; M[id] = true;
  if (typeof GlossNote !== 'undefined' && GLOSS[id]) GlossNote.add(id);          // "Burn added to the Glossary"
  if (typeof Bank.save === 'function') Bank.save();
}
// (v0.86.0) its NEW tag's key, while it is new since the glossary was last looked at
const glossFreshKey = e => e.lesson ? 'lesson.' + e.lesson : 'gloss.' + e.id;
const glossFresh = e => e.menu ? Journal.anyFresh() : Fresh.is(glossFreshKey(e));
const Glossary = {
  open: false, sel: -1, X: 68, Y: 18, W: 504, H: 324, TY: 42, LY: 62,
  // (v0.30.4) three tabs (GLOSS_TABS): the list shows the chosen entry's tab only
  tab() { return GLOSSARY[this.sel].tab; },
  // (v0.86.0) a heading with nothing shown under it is left out (the lessons not seen yet), and so is a tab with nothing in it
  rows() { const t = this.tab(), L = GLOSSARY.filter(e => e.tab === t && glossShown(e)); return L.filter((e, i) => e.id || (L[i + 1] && L[i + 1].id)); },
  first(t) { return GLOSSARY.findIndex(e => e.id && e.tab === t && glossShown(e)); },
  tabList() { return GLOSS_TABS.filter(t => this.first(t) >= 0); },
  show(id) {
    Fresh.clear();
    // (plan 107) an enemy's own effect: that enemy's page, at the effect
    Journal.home(); if (id) Journal.open(id); const tabs = this.tabList(), i = Journal.level ? GLOSSARY.findIndex(e => e.menu) : id ? GLOSSARY.findIndex(e => e.id === id && e.tab && glossShown(e)) : -1;
    if (!tabs.length) this.sel = -1;
    else if (i >= 0) this.sel = i;
    else if (!GLOSSARY[this.sel]?.id || !glossShown(GLOSSARY[this.sel])) this.sel = this.first(tabs[0]);
    this.open = true; Sfx.play('ui');
  },
  close() { this.open = false; Sfx.play('uiBack'); },
  step(d) { const L = this.rows().filter(e => e.id), k = L.indexOf(GLOSSARY[this.sel]); this.sel = GLOSSARY.indexOf(L[(k + d + L.length) % L.length]); Sfx.play('uiMove'); },
  turn(d) { const T = this.tabList(), n = T.length, k = T.indexOf(this.tab()); this.pick(T[(k + d + n) % n]); },
  pick(t) { if (t === this.tab() || this.first(t) < 0) return; this.sel = this.first(t); Sfx.play('uiMove'); },
  // (v0.86.0) a lesson is read a page at a time: Space (or a click on it) turns the page, round to the first again
  pg: 0, pgOf: -1,
  page() { const e = GLOSSARY[this.sel]; if (this.pgOf !== this.sel) { this.pgOf = this.sel; this.pg = 0; } return !e ? null : e.lesson ? this.pages(e) : null; },
  pages(e) { return COACH[e.lesson].pages.map(coachPage); },
  turnPage() { const P = this.page(); if (!P || P.length < 2) return false; this.pg = (this.pg + 1) % P.length; Sfx.play('uiMove'); return true; },
  // (plan 107) the Enemies tab is a menu of its own
  foes() { const e = GLOSSARY[this.sel]; return !!e && !!e.menu; },
  key(code) {
    if (this.foes() && Journal.key(code)) return;
    if (code === 'Escape' || code === 'KeyG' || code === 'Backspace' || DODGE_KEYS.has(code)) this.close();
    else if (this.sel < 0) { if (ACT_KEYS.has(code)) this.close(); }
    else if (code === 'ArrowUp' || code === 'KeyW') this.step(-1);
    else if (code === 'ArrowDown' || code === 'KeyS') this.step(1);
    else if (code === 'ArrowLeft' || code === 'KeyA' || code === 'KeyQ') this.turn(-1);
    else if (code === 'ArrowRight' || code === 'KeyD' || code === 'KeyE') this.turn(1);
    else if (code === 'Tab') this.turn(App.shift ? -1 : 1);
    else if (ACT_KEYS.has(code)) this.turnPage();
  },
  // the tabs across the top: where each label sits
  tabs() { let x = this.X + 32; return this.tabList().map(t => { const w = uiTextW(t.toUpperCase(), { track: 1 }), r = { t, x, w }; x += w + 22; return r; }); },
  // the list's rows: a heading is 14 below the last row (10 if first), an entry 11
  // (v0.83.0) a tab longer than the panel scrolls: it holds still until the chosen row would leave sight (as the town
  // lists do, so a row lit by the cursor stays under it); rows out of sight are marked hid and not drawn
  BOT: 296,
  layout() {
    let y = this.LY; const L = this.rows().map(e => { const r = { e, y }; y += e.id ? 11 : (y === this.LY ? 10 : 14); return r; });
    const tab = this.tab(), O = this.offs = this.offs || {}, max = Math.max(0, L.length ? L[L.length - 1].y - this.BOT : 0);
    let off = clamp(O[tab] || 0, 0, max);
    const k = L.findIndex(r => r.e === GLOSSARY[this.sel]);
    if (k >= 0) {
      const top = k > 0 && !L[k - 1].e.id ? L[k - 1].y : L[k].y;          // (a group's first row brings its heading into sight with it)
      if (top - off < this.LY) off = top - this.LY;
      if (L[k].y - off > this.BOT) off = L[k].y - this.BOT;
    }
    off = clamp(off, 0, max); O[tab] = off;
    for (const r of L) { r.y -= off; r.hid = r.y < this.LY - 1 || r.y > this.BOT; }
    L.more = { up: off > 0, down: off < max };
    return L;
  },
  tabAt(x, y) { return this.tabs().find(q => x >= q.x - 6 && x < q.x + q.w + 6 && y >= this.Y + this.TY - 10 && y < this.Y + this.TY + 4); },
  entryAt(x, y) { return this.layout().find(q => q.e.id && !q.hid && x >= this.X + 26 && x < this.X + 180 && y >= this.Y + q.y - 8 && y < this.Y + q.y + 3); },
  // (v0.57.6) the cursor shows the entry under it, as the arrows would
  hover(x, y) { if (this.sel < 0) return; if (this.foes()) { Journal.hover(x, y); return; } const r = this.entryAt(x, y); if (r && GLOSSARY.indexOf(r.e) !== this.sel) { this.sel = GLOSSARY.indexOf(r.e); Sfx.play('uiMove'); } },
  click(x, y) {
    if (this.sel < 0) { this.close(); return; }
    if (this.foes() && Journal.level) { Journal.click(x, y); return; }
    const T = this.tabAt(x, y);
    if (T) { this.pick(T.t); return; }
    if (this.foes() && Journal.click(x, y)) return;
    const r = this.entryAt(x, y);
    if (r) { this.sel = GLOSSARY.indexOf(r.e); Sfx.play('uiMove'); }
    else if (x < this.X || x > this.X + this.W || y < this.Y || y > this.Y + this.H) this.close();
    else if (x > this.X + 190) this.turnPage();          // (v0.86.0) a click on a lesson turns its page
  },
  draw() {
    const { X, Y, W, H } = this, e = GLOSSARY[this.sel], w = UIA.now(), open = UIA.since('glossary', this.open, w), ps = UIA.since('glossary.sel', this.sel, w);
    uiBox(0, 0, AW, AH, 'rgba(10,5,5,' + (0.6 * Math.min(1, uiEase(open, 0.12) * 1.4)).toFixed(3) + ')');          // (v0.85.0)
    if (e && e.menu && Journal.level) { Journal.draw(w); return; }          // (plan 107)
    uiPanel(X - Math.round((1 - uiEase(open, 0.12)) * 40), Y, W, H, 'GLOSSARY', { big: false });
    const back = shownKey('ESC') + (Options.open ? ' back to Help' : ' close');
    if (!e) {
      uiText('No entries yet', X + W / 2, Y + 136, { color: HY.gold, align: 'center', track: 1 });
      uiText('Effects and lessons appear here once discovered.', X + W / 2, Y + 155, { color: HY.body, align: 'center' });
      uiText(shownKey('SPACE') + ' or click to go back', X + W / 2, Y + H - 16, { color: HY.faint, align: 'center' });
      return;
    }
    const tab = this.tab(), pt = UIA.since('glossary.tab', tab, w);
    // the tabs: the chosen one lit, with an ember line under it that sweeps out as it is chosen
    for (const T of this.tabs()) {
      const on = T.t === tab, M = App.mouse && this.tabAt(...App.mouse), over = !on && M && M.t === T.t;          // (v0.57.6)
      uiText(T.t.toUpperCase(), T.x, Y + this.TY, { color: on ? HY.gold : over ? '#ffffff' : HY.dim, track: 1 });
      if (GLOSSARY.some(q => q.id && q.tab === T.t && glossShown(q) && glossFresh(q))) uiBox(T.x + T.w + 2, Y + this.TY + 1, 3, 3, '#ffb84a');          // (v0.86.0) something new not looked at yet
      if (on) { const k = uiEase(pt, 0.14), lw = Math.max(1, Math.round((T.w + 6) * k)); uiBox(T.x - 3, Y + this.TY + 3, lw, 1, HY.hot[2]); uiBox(T.x - 3, Y + this.TY + 4, lw, 1, HY.coal[3]); }
    }
    uiBox(X + 26, Y + this.TY + 8, W - 50, 1, HY.coal[3]);
    if (e.menu) { Journal.drawAreas(w); return; }
    const LL = this.layout();
    for (const r of LL) {
      if (r.hid) continue;
      const ry = Y + r.y;
      if (!r.e.id) { uiText(r.e.cat.toUpperCase(), X + 32, ry, { color: HY.hot[2], track: 1 }); continue; }
      const on = r.e === e;
      if (on) uiRow(X + 26 - Math.round(3 * uiBack(ps, 0.09)), ry - 9, 150, 12, true, w, { sweep: uiEase(ps, 0.12) });
      glossIcon(r.e.icon, X + 40, ry - 3);
      uiText(r.e.name, X + 50, ry, { color: on ? '#ffffff' : HY.body });
      { const fk = glossFreshKey(r.e); if (glossFresh(r.e)) { if (uiTextW(r.e.name) > 96) uiBox(X + 171, ry - 5, 3, 3, '#ffb84a'); else Fresh.draw(X + 174, ry); } if (on) Fresh.look(fk); }          // (v0.86.0) new since the last look (2026-12-23: a long name gets the tabs' dot, the tag covered its end)
    }
    // (v0.83.0) small ember arrows where the list goes on past the panel
    const arrow = (ax, ay, d) => { for (let i = 0; i < 3; i++) uiBox(ax - i, ay + (d > 0 ? -i : i), 1 + 2 * i, 1, HY.hot[2]); };
    if (LL.more.up) arrow(X + 172, Y + this.LY - 11, -1);
    if (LL.more.down) arrow(X + 172, Y + this.BOT + 6, 1);
    // the entry: its icon and name, the few words its hover note says, then all of it
    const PX = X + 200, PW = W - 200 - 22, PY = Y + this.LY + 2;
    uiBox(X + 188, Y + this.LY - 10, 1, H - this.LY - 14, HY.coal[3]);
    if (e.icon) glossIcon(e.icon, PX + 3, PY - 4);
    uiText(e.name.toUpperCase(), PX + (e.icon ? 13 : 0), PY, { color: HY.gold, track: 1 });
    // (v0.83.0) the full text only: the short line (the hover note's) said the same thing twice
    const LP = this.page();
    if (LP) {
      // (v0.86.0) a lesson: who teaches it (the face that page has), the page typed out whole, its picture, and the page count
      const C = COACH[e.lesson], P = LP[this.pg], who = P.who || C.who;
      const pq = UIA.since('glossary.pg', this.sel + ':' + this.pg, w);
      uiText((this.pg + 1) + ' / ' + LP.length, X + W - 24, PY, { color: HY.dim, align: 'right' });
      uiPortrait(COACH_FACE[who] || who, P.face || C.face, PX, PY + 10, 32);
      uiText(who === 'master' ? 'THE MASTER' : KITS[who].name.toUpperCase(), PX + 40, PY + 22, { color: HY.hot[2], track: 1 });
      const dx = Math.round((1 - uiEase(pq, 0.12)) * 8);
      const L = uiWrapLines(P.say, PW, { color: HY.cream });
      L.forEach((l, i) => uiTextTint(l, PX + dx, PY + 58 + i * 11, { color: HY.cream }, COACH_TINT));
      if (P.pic) Coach.pic(P.pic, PX + 6, PY + 70 + L.length * 11, PW - 12, w);
      // the pages as pips, the one being read lit
      for (let i = 0; i < LP.length; i++) uiBox(PX + i * 7, Y + H - 34, 5, 2, i === this.pg ? HY.hot[1] : i < this.pg ? HY.hot[3] : HY.coal[3]);
    } else uiWrapLines(e.full, PW, { color: HY.cream }).forEach((l, i) => uiText(l, PX, PY + 18 + i * 11, { color: HY.cream }));
    uiText((LP && LP.length > 1 ? shownKey('SPACE') + ' next page  ·  ' : '') + shownKey('UP/DOWN') + ' choose  ·  ' + shownKey('Q') + '/' + shownKey('E') + ' tabs  ·  ' + back, X + W / 2, Y + H - 10, { color: HY.faint, align: 'center' });
  },
};

// ---------------------------------------------------------------- input

const ACT_KEYS = new Set(['Space', 'Enter', 'KeyJ', 'KeyZ']);
const DODGE_KEYS = new Set(['ShiftLeft', 'ShiftRight', 'KeyK', 'KeyX']);
// the keys of a keyed move (the ultimate). While one plays (and for a moment after), R is a game key,
// not restart.
const QWER_KEYS = { KeyQ: 'q', KeyW: 'w', KeyE: 'e', KeyR: 'r', KeyA: 'a', KeyS: 's', KeyD: 'd', KeyF: 'f' };
// (the ultimate's keys are Q W E R; a spell's reach down to A S D F)
// The last blow, falls and yield play on the fight clock. It can slow down,
// speed up or freeze on a follow-up. Once they finish, the banner, XP and
// Continue share one fixed wall-clock start, independent of battle speed.
function overWait(F) {
  const clock = F && F.overClock;
  if (clock && clock.wait != null) return clock.wait;
  const bow = F && F.units.some(u => u.yielded) ? (typeof VG_YIELD_LEN === 'number' ? VG_YIELD_LEN : 3.4) : 0;
  const fall = typeof View !== 'undefined' && View.fallsLeft ? View.fallsLeft(clock?.start) : 0;
  // Nobody sets his own banner time after his staged ending. Standalone
  // viewers can also set App.overAt directly without running the frame loop.
  if (!clock || F.nobFake || F.nobDone) return Math.max(0.9, bow, fall) + (F?.fuWon ? F.fuWon + 0.6 : 0);
  const elapsed = App.wall - App.overAt;
  // The fall already starts at the delayed hit. FollowFx stops F.t itself.
  const left = Math.max(bow, fall, F.fuWon ? F.fuWon + 0.9 : 0) - (F.t - clock.start);
  if (left <= 0 && elapsed >= 0.9) clock.wait = elapsed;
  return Math.max(0.9, elapsed + Math.max(0, left));
}
// (v0.86.1: qKeys too, the mage's Q Q Q basic attack: without it every Q press of hers was dropped) (2026-12-29: and a.pc, any move that opens on a row of keys)
const keyedNow = () => { const F = App.F, a = F.act || F.lastAct; return !!a && (!!a.move.keyed || a.move.kind === 'cast' || !!a.move.qKeys || !!a.move.sweep || !!a.move.string || !!a.pc) && !F.over && (F.act === a || F.t < a.endT + 1); };

// (v0.86.1) The user: "transition from map to fights should also just transition from that screen".
// (2026-12-13) No push any more: the walk to the stop ends and the map burns away from it (introBurnDraw). BURN_FROM is
// how soon before the end of the walk the fight takes over.
const BURN_FROM = 0.03;
// Test before dispatching to any buttons, including those drawn under the transition.
function screenInputCovered(advance = false) {
  if (App.screen !== 'run' && App.screen !== 'town') return false;
  if (UIA.wipeT !== undefined && UIA.now() < uiWipeOpensAt() + 0.2) {
    if (advance && UIA.wipeCard) uiCardHurry();
    return true;
  }
  if (!UIA.setSnap) return false;
  const age = UIA.now() - UIA.setT;
  if (UIA.setO === STORY_FADE) return age < STORY_FADE.dim + STORY_FADE.fade * 0.55;
  if (UIA.setO !== SETTLE) return false;
  if (age >= SETTLE.dim + SETTLE.fade * 0.55) return false;
  if (advance) {
    // Bring the menu and the battle fade forward together. Require a fresh
    // press once the choices show, even for two clicks in the same frame.
    const skip = Math.max(0, SETTLE.dim + SETTLE.fade * 0.45 - age);
    UIA.setT -= skip;
    if (App.screen === 'town') {
      UIA.t['town.screen'] -= skip;
      Town.t0 -= skip;
    } else {
      UIA.t['run.screen'] -= skip; UIA.t['run.side'] -= skip;
      RunUI.t0 -= skip;
    }
  }
  return true;
}
if (typeof RunUI !== 'undefined') {
  const go0 = RunUI.go;
  RunUI.go = function (n) {
    const had = this.travel; go0.call(this, n); const T = this.travel;
    if (!T || T === had || !uiMotion()) return;
    if (n.type === 'fight' || n.type === 'elite' || n.type === 'boss') { if (!T.flip) T.end = T.walk - BURN_FROM; burnNoise(); }          // (and the fire's noise is made ready as the walk sets out)
  };
  // where on the screen the stop is, for the fire to catch there
  const arrive0 = RunUI.arrive;
  RunUI.arrive = function () {
    const T = this.travel;
    if (T) { const s = this.stopScreen(T.n), c = App.canvas, u = view.s * APX; App.burnFrom = [(view.ox + s.x * u) / c.width, (view.oy + s.y * u) / c.height]; }
    try { arrive0.call(this); } finally { App.burnFrom = null; }
  };
}

// A practice fight is left: back to the Yard, or to the run's map if it was started from there.
function leavePractice() { if (App.fight === 'drill') return YardDrill.exit(); if (App.backTo === 'town' || !Run.s || Run.s.result) Town.open('yard', true); else RunUI.open('map'); }

// Preview the same XP shares used by Levels.award without rolling stats,
// learning skills, touching the save or consuming any of the fight's dice.
const VictoryXP = {
  auto(F) {
    return F.over === 'won' && !F.loreNew?.length && !F.ospWord && this.live(F) && !Run.s.duel;
  },
  live(F) {
    return Run.s && !Run.s.result && !F.drill && !F.def?.arena && !F.nobFake && !F.qsAwayEnd &&
      ['fight', 'elite', 'boss'].includes(App.runKind);
  },
  draw(F, age) {
    if (this.F !== F) {
      if (App.lvGiven) return;
      this.F = F;
      this.rows = Object.entries(Levels.xpOf(F, App.runKind)).filter(([k, n]) => LV_GROWTH[k] && n > 0)
        .map(([kind, xp]) => {
          const { lv, xp: start } = Levels.rec(kind);
          let end = lv, left = start + xp;
          while (end < LV_MAX && left >= lvNeed(end)) { left -= lvNeed(end); end++; }
          return { kind, xp, lv, end, start };
        });
    }
    const g = UI.g, w = 110, p = uiMotion() ? uiEase(age, 0.72) : 1;
    this.rows.forEach(({ kind, xp, lv, end, start }, i) => {
      const x = Math.round((AW - w * this.rows.length) / 2) + i * w, y = 50;
      const col = (THEMES[kind]?.hot || HOT)[1], up = end > lv, max = lv === LV_MAX;
      const amount = max ? 1 : clamp((start + xp * p) / lvNeed(lv), 0, 1);
      slab(g, x, y, w - 3, 32, 4, 'rgba(14,9,12,0.94)');
      uiPic(r2Face(kind), x + 5, y + 5);
      const label = max ? 'MAX' : '+' + Math.round(xp * p) + ' XP';
      uiText(label, x + 29, y + 11, { color: CREAM });
      uiText('LV ' + lv + (up && amount === 1 ? '  >  ' + end : ''), x + 29, y + 22, { color: up ? HY.gold : HY.body });
      uiBox(x + 6, y + 26, w - 15, 3, '#48343a');
      uiBox(x + 6, y + 26, Math.round((w - 15) * amount), 3, up && amount === 1 ? HY.gold : col);
    });
  },
};

function gamePress(key, ts) {
  const F = App.F;
  if (F.over) {
    if (key === 'act' && !LevelShow.on && (!App.runKind || App.runKind === 'lesson' || !App.lvGiven) && App.wall > App.overAt + overWait(App.F)) {
      // a run's fight: on to its reward, or the end of the run; a practice fight: back to the map
      if (App.runKind === 'lesson') Tutorial.done();
      else if (App.runKind) {
        // (v0.41.0) a run's fight won: the experience, and any levels it brings, shown before going on (js/levels.js)
        const kind = App.runKind, rs = Run.s, r = rs ? makeRng((rs.seed * 733 + rs.n * 97 + 5) >>> 0) : Math.random;
        const q = (F.over === 'won' || typeof nobPays === 'function' && nobPays(F)) ? Levels.award(F, kind, r) : [];
        App.lvGiven = true;
        if (q.length) LevelShow.start(q, done => {
          applyArts();
          // A Mistpine rematch opens and saves its reward inside duelOver.
          // Apply the level there, after recovery and before that save.
          if (rs?.duel) F.duelLevels = done;
          Run.afterFight(F, kind);
          if (!F.duelLevels) lvRunHp(done);
        });
        else Run.afterFight(F, kind);
      }
      else leavePractice();
    }
    return;
  }
  const ft = fightTimeOf(ts);
  F.press(key, ft);
  if (key !== 'release') View.press(key, ft);
}

// Compile the long chains of hit handlers and allocate their first fire and
// lettering buffers while the loader is still up. Never start a live encounter
// or dispatch an end-of-turn event (those can advance a lesson or save).
function prepareCombat() {
  const c = document.createElement('canvas'), mask = document.createElement('canvas');
  c.width = AW; c.height = AH;
  const q = c.getContext('2d');
  mask.width = 90; mask.height = 70;
  mask.getContext('2d').fillRect(0, 0, mask.width, mask.height);
  const def = withParty(FIGHTS.tuskers, [{ kind: 'mage' }, { kind: 'healer' }]);
  for (const u of def.heroes) u.odMode = OD_KITS[u.kind][0];
  def.enemies.push({ ...def.enemies[1], x: def.enemies[1].x + 80 });

  // Some renderers consult the shared view even when given a private fight.
  // Only lend them these fields synchronously, before newFight and Sfx.start.
  const undo = [];
  function lend(obj, fields) {
    for (const k of Object.keys(fields)) {
      const old = obj[k], had = Object.prototype.hasOwnProperty.call(obj, k);
      undo.push(() => { if (had) obj[k] = old; else delete obj[k]; });
      obj[k] = fields[k];
    }
  }
  try {
    lend(Store, { canWrite: false });
    // Status drawing can discover glossary entries and register hover areas.
    // Let the preview see its own already-complete glossary.
    lend(Bank, { story: { ...Bank.story, metFx: { all: true } } });
    lend(Tips, { list: [] });
    lend(Sfx, { play() {} });
    lend(Looks, { over: { hero: null } });
    lend(UI, { c, g: q });
    lend(PressFeel, { F: null, word: null, chain: 0, hits: [], blows: [] });
    lend(Duo, { _cel: new Map() });
    // The practice hits only contain a few digits. Prepare the other masks
    // too, including the larger first frame of clean hits and counters.
    for (const [g] of lettersOf('0123456789', FONTS.M, 1).out) {
      for (let size = 2; size <= 4; size++) numGlyph(g, FONTS.M, size, false);
    }
    // Prime the flame grid directly. Sampling a real blade here would also
    // advance its animation state before the first frame.
    skBlaze(q, 0, 0, 48, 48, (x, y) => y > 35 && x < 30 ? 1 : 0, { t: 0, len: 14, c01: true });
    // Only the first pass samples the full arc. Three short repeats let
    // the browser optimise the shared handlers before the first real hit.
    // The first incoming hit also starts the guard pane, sparks and spray.
    // Exercise those once with a plain block, without running a boss script.
    for (let pass = 0; pass < 5; pass++) {
      const guard = pass === 4;
      const F = makeFight(def, { seed: 2, od: false, kindle: false });
      const hero = F.units[0], foe = F.living('enemy')[0];
      F.pouch = {}; F.turn = guard ? foe : hero; hero.focus = FOCUS_MAX; F.phase = 'menu';
      const vis = F.units.map(u => View.mkVis(u));
      for (const v of vis) {
        v.st = { c: mask, w: mask.width, h: mask.height, ox: -45, oy: -70 };
        v.alpha = 1;
      }
      lend(View, { F, vis, nums: [], props: [], lights: [], readout: [], sayLines: [],
        shake: { t0: -9, amp: 0 }, warp: null, punch: null, slowmo: null, perf: null, banner: null, impact: null });
      lend(Fx, { list: [], newest: {}, seed: 1, lastT: 0 });
      lend(AF, { L: [], O: [] });
      lend(HeroFx, { flashes: [] });
      lend(Nums, { cueSide: {}, SIDE: new Map() });
      fightStart(F, F.turn, guard ? 'gore' : 'cinderWheel', guard ? hero : foe);
      for (const b of F.act.blows) {
        F.press('act', b.L);
        F.n = Math.ceil(b.L / STEP) - 1; F.t = F.n * STEP; F.step();
        const hit = F.events.find(e => e.type === 'land' && e.blow === b);
        if (!hit) return;
        PressFeel.scan(F.t);
        View.on(hit);
        if (!pass) {
          for (const e of F.events) if (e.type === 'tkMark') View.on(e);
          for (const u of F.units) statusRow(F, u, 0, 16);
        }
        for (const dt of pass && !guard ? [0.06] : [STEP, 0.085, 0.2]) {
          const t = F.t + dt;
          Fx.drawFloor(q, t);
          for (const v of vis) Fx.drawBehind(q, v.u, t);
          for (const p of View.props) if (t >= p.t0 && t < p.t1) p.draw(q, t);
          Fx.draw(q, t); Nums.draw(t); HeroFx.drawUI(t);
        }
      }
    }
  } finally {
    while (undo.length) undo.pop()();
  }
}

function boot() {
  Store.load(); Controls.repair(); Bank.load(); if (typeof baseGearGive === 'function') baseGearGive(); applyArts();          // (v0.41.0: what each has learned, even with nothing saved yet)
  App.canvas = document.getElementById('game'); App.ctx = App.canvas.getContext('2d');
  resize();
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', bgMute);          // (v0.32.0)
  // A click or key that closes a panel must never release a hold in the battle underneath.
  const actions = new Map();
  function pressAction(source, e) {
    actions.set(source, App.F);
    gamePress('act', e.timeStamp);
  }
  function releaseAction(source, e) {
    const fight = actions.get(source);
    actions.delete(source);
    if (fight && fight === App.F && App.screen === 'fight' && !gameWindowOpen() && !Menu.mode) gamePress('release', e.timeStamp);
  }
  const actionSource = e => (e.pad ? 'pad:' : 'key:') + e.code;
  // Shift held down (a spell chosen with it is cast blind)
  window.addEventListener('keydown', e => { if (e.key === 'Shift') App.shift = true; }, true);
  window.addEventListener('keyup', e => { if (e.key === 'Shift') App.shift = false; }, true);
  window.addEventListener('blur', () => { actions.clear(); App.shift = false; App.actHeld = App.fieldHeld = false; App.blurred = true; if (typeof Away !== 'undefined') Away.mark(); });
  window.addEventListener('focus', () => { App.blurred = false; if (typeof Away !== 'undefined') Away.mark(); });          // (2026-12-10: the fight waits while the window is away; 2026-12-13: js/away.js says when)
  window.addEventListener('keydown', e0 => {
    // (v0.33.0) the Controls screen hears the raw key; everywhere else a bound key is read as its action's usual one
    if (!e0.pad) App.padUsed = false;          // (v0.56.0: a real key: the hints show keys again)
    if (Options.open && Controls.open) {
      e0.preventDefault();
      if (e0.repeat || (e0.pad && Controls.wait && e0.code !== 'Escape' && !DODGE_KEYS.has(e0.code))) return;
      Sfx.start(); Controls.key(e0.pad && DODGE_KEYS.has(e0.code) ? 'Escape' : e0.code); return;
    }
    // (2026-12-10, a playtest: "using the [screenshot] shortcut just cancels the attack") a key pressed with Win, Ctrl or
    // Alt held is the system's or the browser's (Win+Shift+S, Ctrl+R...), never a press in the game
    if (!e0.pad && (e0.metaKey || e0.ctrlKey || e0.altKey) && e0.key !== 'Meta' && e0.key !== 'Control' && e0.key !== 'Alt') return;
    if (typeof Naming !== 'undefined' && Naming.open) { e0.preventDefault(); Sfx.start(); if (!e0.repeat || e0.code === 'Backspace') Naming.key(e0); return; }          // (2026-12-13) his name being typed: every letter is a letter
    const e = { code: e0.pad ? e0.code : keyFrom(e0.code), repeat: e0.repeat, timeStamp: e0.timeStamp, key: e0.key, preventDefault: () => e0.preventDefault() };
    if (e.code !== e0.code) e0.preventDefault();
    App.keyAt = App.wall;          // (v0.57.1) when a key was last pressed
    if (e.repeat) { if (ACT_KEYS.has(e.code) || e.code.startsWith('Arrow')) e.preventDefault(); return; }
    Sfx.start();
    if (ACT_KEYS.has(e.code) || e.code.startsWith('Arrow') || e.code === 'Tab') e.preventDefault();
    if (Confirm.open) { Confirm.key(e.code); return; }          // (v0.56.0)
    if (Glossary.open) { Glossary.key(e.code); return; }
    if (Options.open) { Options.key(e0.pad && DODGE_KEYS.has(e.code) ? 'Escape' : e.code, e.timeStamp); return; }
    if (ACT_KEYS.has(e.code)) {
      if (screenInputCovered(true)) return;
      App.actHeld = true; App.actDownAt = App.wall;
    }
    if ((e.code === 'FullscreenKey' || (e.code === 'KeyF' && !(Settings.keys || {}).fullscreen)) && !(App.screen === 'fight' && keyedNow())) { toggleFullscreen(); return; }          // (v0.32.0)
    if (e.code === 'KeyG' && App.screen !== 'title' && App.screen !== 'cutscene' && !(App.screen === 'fight' && !Menu.mode && keyedNow())) { if (!Coach.takeTip()) Glossary.show(Tips.hovered); return; }          // (2026-12-10) G on a lesson's note opens that lesson
    if (App.screen !== 'fight') {
      if (Coach.on && App.screen !== 'title' && App.screen !== 'cutscene') { Coach.key(e.code); return; }          // (v0.86.0, plan 34) a lesson on a run screen or in town (2026-12-10: Escape skips it)
      if (e.code === 'Escape') { Options.open = true; Sfx.play('ui'); return; }          // (2026-12-10) Escape is always Options; Shift skips a scene or goes back
      if (e.code === 'KeyO') { Options.open = true; Sfx.play('ui'); }
      else if (e.code === 'KeyM') { Settings.sound = !Settings.sound; Store.save(); Sfx.play('ui'); }
      else if (e.code === 'KeyN') { Settings.music = !Settings.music; Store.save(); Sfx.play('ui'); }
      else if (App.screen === 'title') Title.key(e.code);
      else if (App.screen === 'cutscene') Cutscene.key(e.code);
      else if (App.screen === 'town') Town.key(e.code);
      else if (!screenInputCovered()) RunUI.key(e.code);
      return;
    }
    if (App.F.drill && e.code === 'KeyR') return YardDrill.retry();
    if (App.F.drill && e.code === 'KeyT') return YardDrill.exit();
    if (Coach.key(e.code)) return;          // (v0.59.0) a lesson up: Space reads on
    if (Tutorial.key(e.code)) return;
    if (LevelShow.on) {
      if (e.code === 'Escape' || e.code === 'KeyO') { Options.open = true; Sfx.play('ui'); }
      else LevelShow.key(e.code);
      return;
    }
    Menu.update();
    if (e.code === 'Tab' && App.screen === 'fight' && App.auto) { App.auto = false; App.autoAt = null; Sfx.play('uiBack'); return; }          // (v0.33.0)
    if (Menu.mode && Menu.key(e.code)) return;
    if (!Menu.mode && /^(Digit|Numpad)[1-9]$/.test(e.code) && !App.F.over && !App.auto) { Menu.ahead = (Menu.ahead || []).filter(q => App.wall - q.w < 1.2).slice(-2).concat({ code: e.code, w: App.wall }); return; }          // (2026-12-23) numbers pressed as the last blow lands: kept, and picked as the menu opens (they were lost)
    if (e.code === 'Escape' || e.code === 'KeyO') { Options.open = true; Sfx.play('ui'); }
    else if (!App.runKind && App.F.over && (e.code === 'Digit1' || e.code === 'Digit2' || e.code === 'Digit3' || e.code === 'Digit4') && practiceOK(FIGHT_ORDER[+e.code.slice(5) - 1])) { App.fight = FIGHT_ORDER[+e.code.slice(5) - 1]; App.overAt = 0; newFight(); }
    else if (e.code === 'KeyP') { Settings.practice = !Settings.practice; Store.save(); Sfx.play('ui'); }
    else if (e.code === 'KeyM') { Settings.sound = !Settings.sound; Store.save(); Sfx.play('ui'); }
    else if (e.code === 'KeyN') { Settings.music = !Settings.music; Store.save(); Sfx.play('ui'); }
    else if (QWER_KEYS[e.code] && keyedNow()) gamePress(QWER_KEYS[e.code], e.timeStamp);
    else if (e.code === 'KeyR' && App.runKind && typeof HowClose !== 'undefined' && HowClose.easier()) { /* (2026-12-23) a step easier, from the DEFEATED screen */ }
    // (v0.56.0) asked first, unless the fight is already over
    else if (e.code === 'KeyR' && !App.runKind) { const go = () => { App.overAt = 0; newFight(); }; if (App.F.over) go(); else Confirm.ask('Restart this fight? Progress in this fight is lost.', go); }
    else if (e.code === 'KeyT' && !App.runKind) { const go = () => { Sfx.play('uiBack'); leavePractice(); }; if (App.F.over) go(); else Confirm.ask('Return to town? Progress in this fight is lost.', go); }
    else if (ACT_KEYS.has(e.code)) pressAction(actionSource(e0), e);
    else if (DODGE_KEYS.has(e.code)) gamePress('dodge', e.timeStamp);
  });
  // a key or button let go: what a hold skill is judged on
  window.addEventListener('keyup', e => {
    if (ACT_KEYS.has(e.pad ? e.code : keyFrom(e.code))) App.actHeld = false;
    releaseAction(actionSource(e), e);
  });
  const artXY = e => { const dpr = window.devicePixelRatio || 1, r = App.canvas.getBoundingClientRect(); return [((e.clientX - r.left) * dpr - view.ox) / (view.s * APX), ((e.clientY - r.top) * dpr - view.oy) / (view.s * APX)]; };
  // A sideways swipe and a vertical drag both scroll the road. Lock the axis
  // once and use the last position even if no frame ran before mouseup.
  const dragMapTo = (x, y) => {
    const D = App.mapDrag;
    if (App.screen !== 'run' || RunUI.mode !== 'map' || RunUI.n !== D.screen || !RunUI.canLook() ||
        gameWindowOpen() || Coach.on || screenInputCovered()) return cancelMapDrag();
    const dx = x - D.x, dy = y - D.y;
    if (!D.axis) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) <= 3) return;
      D.axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
      App.canvas.style.cursor = 'grabbing';
    }
    RunUI.camY = RunUI.lookY = clamp(D.look0 - (D.axis === 'x' ? dx : dy), 0, mapScroll(Run.s.map));
  };
  window.addEventListener('blur', () => {
    cancelMapDrag();
    if (typeof G2 !== 'undefined') G2.drag = null;
  });
  App.canvas.addEventListener('mousedown', e => {
    Sfx.start(); App.padUsed = false; App.keyAt = App.wall;
    e.preventDefault();
    if (typeof Naming !== 'undefined' && Naming.open) { Naming.click(...artXY(e), e.button); return; }
    if (Confirm.open) { Confirm.click(...artXY(e), e.button); return; }          // (v0.56.0)
    if (Glossary.open) { if (e.button === 2) { if (!(Glossary.foes() && Journal.back())) Glossary.close(); } else Glossary.click(...artXY(e)); return; }
    if (Options.open) { Options.click(...artXY(e), e.button, e.timeStamp); return; }
    if (screenInputCovered(e.button === 0)) return;
    if (Coach.on && App.screen !== 'title' && App.screen !== 'cutscene') {
      const h = uiKeyAt(...artXY(e));
      if (e.button === 0) Coach.key(h && (h.code === 'Escape' || DODGE_KEYS.has(h.code)) ? h.code : 'Space');
      return;
    }
    if (uikitMouse(e.button === 2 ? 'right' : 'click', ...artXY(e))) return;          // (plan 40) the new interface's buttons
    // (v0.56.0) a key shown on screen is a button: the click presses that key (not mid-fight, where a click is a press)
    if (e.button === 0 && !(App.screen === 'fight' && fightTakesPress(App.F))) {
      const h = uiKeyAt(...artXY(e));
      if (h) { padSend('keydown', h.code); padSend('keyup', h.code); return; }
    }
    if (App.screen === 'title') { Title.click(...artXY(e), e.button); return; }
    if (App.screen === 'cutscene') { if (Cutscene.anim && Cutscene.anim.click) Cutscene.anim.click(...artXY(e), e.button); else Cutscene.key('Space'); return; }          // (plan 41: an animated scene's choice can be clicked)
    if (App.screen === 'town') { Town.click(...artXY(e), e.button); return; }
    // On a scrollable map, wait for release to distinguish clicks from drags.
    if (App.screen === 'run' && e.button === 0 && RunUI.mode === 'map' && RunUI.canLook()) {
      const [x, y] = artXY(e);
      if (x >= MAPV.x && x <= MAPV.x + MAPV.w && y >= MAPV.y && y <= MAPV.y + MAPV.h) {
        App.mapDrag = { x, y, look0: RunUI.camY, screen: RunUI.n, cursor: App.canvas.style.cursor }; return;
      }
    }
    if (App.screen !== 'fight') { RunUI.click(...artXY(e), e.button); return; }
    if (e.button === 0 && Tutorial.key('Space')) return;
    if (LevelShow.on) { LevelShow.click(...artXY(e), e.button); return; }
    Menu.update();
    if (Menu.mode) { Menu.click(...artXY(e), e.button); return; }
    if (typeof Away !== 'undefined' && Away.justBack()) return;          // (2026-12-13) a click on the window only brought it back
    if (e.button === 0) {
      if (!App.F.over && !App.F.drill && App.F.phase === 'gap' && !App.F.act) App.fieldHeld = true;
      else pressAction('mouse', e);
    }
    else if (e.button === 2) gamePress('dodge', e.timeStamp);
  });
  // (plan 41) a skill dragged on the fighter's page lands where the button comes up
  window.addEventListener('mouseup', e => {
    if (e.button !== 0) return;
    App.fieldHeld = false;
    if (typeof G2 !== 'undefined' && G2.drag) {
      const page = App.screen === 'town' ? Town : App.screen === 'run' && typeof CampSkills !== 'undefined' && CampSkills.on ? CampSkills : null;
      if (!page || gameWindowOpen() || Coach.on || screenInputCovered()) G2.drag = null;
      else G2.up(page, ...artXY(e));
    }
    if (App.mapDrag) {
      dragMapTo(...artXY(e));
      const D = App.mapDrag;
      cancelMapDrag();
      if (D && !D.axis) RunUI.click(D.x, D.y, 0);
    }
    releaseAction('mouse', e);
  });
  App.canvas.addEventListener('contextmenu', e => e.preventDefault());
  App.canvas.addEventListener('mousemove', e => {
    App.mouse = artXY(e);          // (v0.30.1) for the hover notes
    const [x, y] = App.mouse;
    if (typeof Naming !== 'undefined' && Naming.open) { Naming.hover(x, y); return; }
    if (Confirm.open) { Confirm.hover(x, y); return; }
    if (Glossary.open) { Glossary.hover(x, y); return; }
    if (Options.open) { if (Controls.open) Controls.hover(x, y); else Options.hover(x, y); return; }
    if (Coach.on || screenInputCovered()) return;
    if (typeof G2 !== 'undefined' && G2.drag) { G2.move(...App.mouse); return; }          // (plan 41) a skill being dragged
    if (App.mapDrag) return dragMapTo(x, y);
    // (v0.56.0) the cursor lights what it is over, as the arrows would (only when it moves, so the arrows still lead)
    if (!(e.movementX || e.movementY)) return;
    if (uikitMouse('move', x, y)) return;
    if (App.screen === 'fight') { const h = (App.fightBoonHits || []).find(q => x >= q.x && x < q.x + 22 && y >= q.y && y < q.y + 22); App.fightTip = h ? h.id : null; }          // (2026-12-15) a boon's note
    if (App.screen === 'cutscene' && Cutscene.anim && Cutscene.anim.hover) Cutscene.anim.hover(x, y);          // (plan 41)
    else if (App.screen === 'town') Town.hover(x, y);
    else if (App.screen === 'run') RunUI.hover(x, y);
    else if (App.screen === 'fight' && LevelShow.on) LevelShow.hover(x, y);
    else if (App.screen === 'fight' && Menu.mode) Menu.hover(x, y);
  });
  App.canvas.addEventListener('mouseleave', () => { App.mouse = null; });
  // (v0.56.0) the wheel steps through a list as the up and down arrows do (long town lists scroll with it). Not on the
  // street, where the arrows walk, nor mid-attack. A notch at a time, however fine the wheel or pad reports.
  let wheelAcc = 0;
  App.canvas.addEventListener('wheel', e => {
    e.preventDefault();
    if (!gameWindowOpen()) {
      if (Coach.on || screenInputCovered()) return;
      if (App.screen === 'town' && Town.mode === 'street') return;
      if (App.screen === 'fight' && !Menu.mode && !LevelShow.on) return;
      if (App.screen === 'run' && RunUI.mode === 'map' && RunUI.canLook()) {
        const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        if (!App.mapDrag && d) RunUI.scrollBy(d * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? MAPV.w : 1) * 0.6);
        return;
      }
    } else if (Confirm.open || (typeof Naming !== 'undefined' && Naming.open) || Controls.wait) return;
    wheelAcc += e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY;
    while (Math.abs(wheelAcc) >= 100) {          // (a notch is 100)
      const code = wheelAcc > 0 ? 'ArrowDown' : 'ArrowUp';
      wheelAcc -= Math.sign(wheelAcc) * 100;
      padSend('keydown', code); padSend('keyup', code);
    }
  }, { passive: false });
  document.addEventListener('visibilitychange', () => { App.last = performance.now(); if (typeof Away !== 'undefined') Away.mark(); });
  setInterval(padPoll, 4);          // (v0.33.0) a gamepad, read often so its presses keep their timing
  try { prepareCombat(); } catch (err) { console.warn('Combat warm-up skipped', err); }
  Stage.later = true; try { newFight(); } finally { Stage.later = false; }          // (its place isn't painted: nobody sees it under the title)
  Title.open();                  // the game opens on the title picture (2026-12-05), then the town's street; the Gate starts a run
  // (2026-12-15) The user: "can we make it so the music starts without having to click on the start screen". The sound
  // starts with the page: where the browser lets a page play at once (a site played often, or an app window) the title's
  // piano is there from the first frame; where it doesn't, the songs load now and wait, and the first touch of any kind
  // anywhere on the page (not only a key or a click on the picture) lets them out.
  Sfx.start();
  for (const ev of ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click']) window.addEventListener(ev, () => Sfx.start(), { capture: true, passive: true });
  App.last = performance.now();
  setTimeout(() => Lens.warm(), 300);          // (2026-12-30: js/lens.js)
  if (typeof Skit !== 'undefined') setTimeout(() => Skit.warm(), 3500);          // (2026-12-30: js/skits.js)
  requestAnimationFrame(frame);
}
window.addEventListener('load', boot);

// (v0.33.0) Gamepad (the standard layout, which the browser gives most pads). Each button stands for a key and goes
// through the same handlers, so every screen works with it: A = Space (attack, block, confirm), B = Shift (dodge,
// back), X = Q, Y = W, LB = E, RB = R, LT = A, RT = S, left stick press = D, right stick press = F, Back = G (glossary),
// Start = Esc (options), the d-pad and left stick = the arrows. It is read every 4 ms, so a press is late by 2 ms on
// average; Timing offset in Options covers the rest.
const PAD_KEYS = { 0: 'Space', 1: 'ShiftLeft', 2: 'KeyQ', 3: 'KeyW', 4: 'KeyE', 5: 'KeyR', 6: 'KeyA', 7: 'KeyS', 10: 'KeyD', 11: 'KeyF', 8: 'KeyG', 9: 'Escape', 12: 'ArrowUp', 13: 'ArrowDown', 14: 'ArrowLeft', 15: 'ArrowRight' };
const GAMEPAD = { down: {} };
function padSend(type, code, controller = false) {
  const ev = new KeyboardEvent(type, { code, key: code === 'ShiftLeft' ? 'Shift' : code });
  ev.pad = true;          // (a pad's key is already the action's usual key: no remapping)
  ev.controller = controller; // Only a physical button can be held. Clicks also use padSend.
  window.dispatchEvent(ev);
}
function padPoll() {
  const L = navigator.getGamepads ? navigator.getGamepads() : [];
  const now = {};
  for (const gp of L) {
    if (!gp || gp.mapping !== 'standard') continue;
    gp.buttons.forEach((b, i) => { if (PAD_KEYS[i] && (b.pressed || b.value > 0.5)) now[PAD_KEYS[i]] = true; });
    const [x, y] = gp.axes;
    if (y < -0.6) now.ArrowUp = true; if (y > 0.6) now.ArrowDown = true; if (x < -0.6) now.ArrowLeft = true; if (x > 0.6) now.ArrowRight = true;
  }
  for (const k in now) if (!GAMEPAD.down[k]) { App.padUsed = true; padSend('keydown', k, true); }          // (v0.56.0: the key hints show pad buttons)
  for (const k in GAMEPAD.down) if (!now[k]) padSend('keyup', k, true);
  GAMEPAD.down = now;
}

// (plan 42) which great moves open with a foe's strip (js/art2-data.js), and the strip itself: a line shoots across,
// the strip splits open from it (white, then the foe's colour), a glint crosses it, and it snaps shut. High on the stage,
// above the move's banner, so the two read together.
const FOE_ULT_STRIP = { 'Starfall Waltz': 'cutin.rival', "World's Seam": 'cutin.sable', 'All Souls': 'cutin.stranger', 'What the Light Keeps': 'cutin.stranger' };
const FOE_STRIP_TONE = { 'cutin.rival': ['#fff4c0', '#ffd04a'], 'cutin.sable': ['#ffffff', '#b8b8c8'], 'cutin.stranger': ['#ffe6b0', '#e8a040'] };
function uiFoeStrip(pic, c, len) {
  const g = UI.g, S = PicArt.size(pic), mid = 34 + Math.floor(S.h / 2), [hotC, rim] = FOE_STRIP_TONE[pic] || ['#ffffff', '#ffd27a'];
  const SHOOT = 0.08, OPEN = 0.08, SHUT = 0.07, HOLD = Math.max(0.6, len - SHOOT - OPEN - SHUT);
  if (c < 0 || c > len + 0.1) return;
  if (c < SHOOT) {
    const x = Math.round(AW - easeOut(c / SHOOT) * (AW + 40));          // (from the right: the foes' side)
    uiBox(Math.max(0, x), mid - 1, AW - Math.max(0, x), 2, rim); uiBox(Math.max(0, x), mid - 2, 18, 4, '#ffffff');
    return;
  }
  if (c > SHOOT + OPEN + HOLD + SHUT) {
    const k = clamp((c - SHOOT - OPEN - HOLD - SHUT) / 0.1, 0, 1), x1 = Math.round(AW - easeIn(k) * AW);
    uiBox(0, mid - 1, x1, 2, rim); uiBox(Math.max(0, x1 - 40), mid - 1, 40, 2, '#ffffff');
    return;
  }
  const q = c - SHOOT, open = q < OPEN ? easeOut(q / OPEN) : q > OPEN + HOLD ? 1 - easeIn((q - OPEN - HOLD) / SHUT) : 1;
  const hh = Math.max(2, Math.round(S.h * open)), top = mid - Math.floor(hh / 2), sy = Math.floor((S.h - hh) / 2);
  uiBox(0, top - 2, AW, hh + 4, '#030206');
  uiPic(pic, Math.round((AW - S.w) / 2), top, { clip: [0, sy, S.w, hh] });
  if (q < OPEN * 0.5) { g.save(); g.globalAlpha = 0.85; uiBox(0, top, AW, hh, '#ffffff'); g.restore(); }
  else if (q < OPEN * 1.3) { g.save(); g.globalAlpha = 0.3; uiBox(0, top, AW, hh, rim); g.restore(); }
  const gq = (q - OPEN - 0.15) / 0.36;
  if (gq > 0 && gq < 1) {
    g.save(); g.globalAlpha = 0.22;
    const gx = Math.round(AW + 60 - gq * (AW + 120));
    for (let r = 0; r < hh; r++) uiBox(gx - Math.round((hh - r) * 0.6), top + r, 14, 1, '#ffffff');
    g.restore();
  }
  const edge = q < OPEN * 1.3 ? hotC : rim;
  uiBox(0, top - 1, AW, 1, edge); uiBox(0, top + hh, AW, 1, edge);
}
