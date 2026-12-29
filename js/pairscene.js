'use strict';
// PAIR SCENES (v0.68.0, docs/plan/done/26-pair-scenes.md). The user: "i want the pair skill to pop and it creates a sort of
// cutscene (this is for every character) i want the third character to disappear and then the two of them and the
// targeted enemies are like ported to a new area and then the two pair skill users do a sort of pose, and then start a
// sort of cutscene move ... each char to get their moment and then together do an all out attack ... like persona 5
// royal pair skills". v0.69.0: "these can be like 20-25s long scenes! i like the transition you did, just make it even
// cooler and more animated! more vfx!"
//
// Every pair move with an area (m.pair.area) plays on this frame:
//   the pop      a hot line cuts across the screen, speed lines, the name and both cut-ins (HeroFx's banner)
//   the wipe     two slabs, one in each of their colours, sparks streaming off their torn edges, slam together on a
//                slant (m.pair.portAt). Cracks run out from where they meet. Behind them everyone who is not in the move
//                is hidden, the stage becomes the pair's area (a FIELDS entry, js/pairfields.js), and the two of them
//                and the enemies they strike stand in its places. Then the whole screen shatters like glass, the shards
//                fly out spinning, and the camera punches in on the area
//   the scene    the camera follows m.pair.shots; the two of them follow m.pair.path (worked out once, on arrival:
//                dashes, jumps, blinks, afterimages behind them); their lines (m.pair.lines) come up over their heads;
//                the name burns in, each half in one of their fires (m.pair.title); m.pair.frames: speed lines and
//                impact frames on the screen
//   the finish   m.pair.finish (or half a second after the last hit, if the enemies all fell first): both cut-ins on
//                two slanted slabs, the name, the damage done
//   the way back the slabs again, the shatter, everything back where it was, and the one left out shimmers back in
// The engine holds the fight for all of it (m.pair.len, m.pair.outro: engine.js fightResolve).

const PS_CLOSE = 0.32, PS_COVER = 0.16, PS_OPEN = 0.55, PS_CARD = 1.6;
const PS_WIPE = PS_CLOSE;          // (the old name, for anything still reading it)
// where the enemies stand in an area, by how many there are (the pair's own places come from m.pair.place). They stand
// in the order the engine hops through them (the first aimed at, then the next standing, ...), left to right.
const PS_FOES = [[], [[452, 288]], [[432, 282], [528, 294]], [[418, 280], [500, 294], [574, 284]], [[408, 278], [468, 296], [530, 280], [590, 294]]];

// a pair move's full length, and its length after its last hit when it ends early
function psTimes(P) { const w = P.stay ? PS_CLOSE : PS_CLOSE + PS_COVER + PS_OPEN; P.len = P.finish + PS_CARD + w + 0.35; P.outro = 0.6 + PS_CARD + w + 0.35; }
const psEase = { lin: k => k, in: k => k * k, out: k => 1 - (1 - k) * (1 - k), io: k => smooth(k), cut: k => (k >= 1 ? 1 : 0) };
// (plan 61) weight on the paths: a body that sets off from standing pushes off (its speed builds over the first frames),
// and one that comes to a stop with nothing to hit brakes into it, instead of starting or stopping at full speed in one
// frame. Curves with a set speed at each end (h<start><end>: 0 still, 1 the average, 2 twice it, as 'in' ends and 'out'
// starts), and two with their peak late or early ('inb' a dash that brakes at the end, 'outb' a push-off into a glide).
// Only where the body is at rest on that side, and never on a blow's landing, a jump's take-off or landing, or a cut.
psEase.inb = k => k * k * k * (4 - 3 * k);
psEase.outb = k => 1 - psEase.inb(1 - k);
for (const a of [0, 1, 2]) for (const b of [0, 1, 2]) psEase['h' + a + b] = k => a * (k * k * k - 2 * k * k + k) + b * (k * k * k - k * k) + (3 * k * k - 2 * k * k * k);
const PS_V0 = { lin: 1, in: 0, out: 2, io: 0 }, PS_V1 = { lin: 1, in: 2, out: 0, io: 0 };
function psWeigh(paths, m) {
  if (typeof ANIM59 === 'undefined' || !ANIM59 || !paths) return paths;
  const d = (A, B) => Math.hypot(B[1] - A[1], B[2] - A[2]) + Math.abs((B[4] || 0) - (A[4] || 0));
  for (const who of ['actor', 'partner']) {
    const K = paths[who]; if (!Array.isArray(K)) continue;
    const at = (m.blows || []).filter(b => (who === 'partner') === !!b.partner).map(b => b.at), near = t => at.some(q => Math.abs(q - t) < 0.08);
    const still = j => j < 1 || (K[j][3] || 'lin') === 'cut' || d(K[j - 1], K[j]) < 1.5;          // the body was at rest coming into point j-... (segment j-1 -> j)
    for (let i = 1; i < K.length; i++) {
      const A = K[i - 1], B = K[i], e = B[3] || 'lin';
      if (!(e in PS_V0) || d(A, B) < 4) continue;
      const fromRest = i < 2 || still(i - 1), toRest = i + 1 >= K.length || still(i + 1);
      let v0 = PS_V0[e], v1 = PS_V1[e];
      if (fromRest && v0 > 0 && !near(A[0]) && !(!(A[4] > 0) && B[4] > 0)) v0 = 0;          // (a take-off off the floor keeps its spring)
      if (toRest && v1 > 0 && !near(B[0]) && !(A[4] > 0 && !(B[4] > 0))) v1 = 0;          // (a landing keeps its weight)
      if (v0 === PS_V0[e] && v1 === PS_V1[e]) continue;
      K[i] = B.slice(); K[i][3] = !v0 && !v1 ? (e === 'in' ? 'inb' : e === 'out' ? 'outb' : 'io') : 'h' + v0 + v1;
    }
  }
  return paths;
}

// the shards the screen breaks into: a jittered grid, each cell two triangles (they tile the screen exactly)
const PS_SHARDS = (function () {
  const C = 9, R = 6, P = [];
  for (let j = 0; j <= R; j++) for (let i = 0; i <= C; i++) {
    const edgeX = i === 0 || i === C, edgeY = j === 0 || j === R;
    P.push([i / C * AW + (edgeX ? 0 : (hash2(i, j, 811) - 0.5) * AW / C * 0.7), j / R * AH + (edgeY ? 0 : (hash2(i, j, 812) - 0.5) * AH / R * 0.7)]);
  }
  const at = (i, j) => P[j * (C + 1) + i], out = [];
  for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) {
    const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1), flip = hash2(i, j, 813) < 0.5;
    for (const tri of flip ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]) {
      const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3, cy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3, n = out.length;
      const dx = cx - AW / 2, dy = cy - AH / 2, L = Math.hypot(dx, dy) || 1;
      out.push({ tri, cx, cy, ux: dx / L, uy: dy / L, sp: 260 + hash2(n, 1, 814) * 520 + L * 0.9, w: (hash2(n, 2, 814) - 0.5) * 16, late: hash2(n, 3, 814) * 0.08 + L / 2400 });
    }
  }
  return out;
})();

// (plan 33) a solo ultimate plays as a scene too (m.scene: the same shape as m.pair, with no partner): the HSR / ZZZ
// ultimate, a short film of its own rather than a bigger skill
const psOf = m => (m && (m.pair && m.pair.area ? m.pair : m.scene)) || null;
const PairScene = {
  S: null,
  of(a) { return a && a.move && psOf(a.move) ? a : null; },
  // when the finish card comes: on time, or a moment after the last hit if the move ended early
  finAt(S) {
    const a = S.a, P = S.P;
    if (S.fin == null && a.done) S.fin = a.bi < a.blows.length && !P.stay ? Math.min(a.t0 + P.finish, a.lastL + 0.6) : a.t0 + P.finish;
    return S.fin != null ? S.fin : a.t0 + P.finish;
  },
  portAt(S) { return S.t0 + S.P.portAt; },
  backAt(S) { return this.finAt(S) + PS_CARD; },
  // called every frame after the view has stepped
  tick(V, t) {
    this.now = t;
    const F = V.F, a = F && F.act;
    if (this.S && this.S.a !== a) { if (this.S.ported) this.back(V); this.S = null; }
    if (!this.S && this.of(a) && !(a.pc && t < a.t0)) this.S = { a, P: psOf(a.move), t0: a.t0, ported: false, returned: false };
    const S = this.S;
    if (!S) return;
    const fin = this.finAt(S);
    if (!S.ported && !S.returned && t >= this.portAt(S) + PS_CLOSE && t < fin) this.port(V);
    if (S.ported && t >= this.backAt(S) + PS_CLOSE) this.back(V);
  },
  // behind the closed slabs: the area, the others hidden, the two of them and the targets in their places
  port(V) {
    const S = this.S, a = S.a, P = S.P, F = V.F;
    // (plan 33) m.scene.stay: a solo ultimate's film on the fight's own stage. No slabs, no other place: everyone
    // stays where they are, and the scene only brings its camera, paths, lines, frames and slow motion. (The user:
    // "i dont want the split screen to a new world as thats for pair skills".)
    if (P.stay) {
      S.field = null; S.hidden = new Set(); S.saved = new Map();
      S.foes = F.living('enemy');
      for (const u of [a.actor, ...S.foes]) S.saved.set(u, { x: u.x, y: u.y, bareAt: u.bareAt, maskAt: u.maskAt });
      S.paths = psWeigh(P.path ? P.path(this.api(S)) : {}, a.move);
      S.ported = true; S.portT = F.t;
      return;
    }
    S.field = Stage.field;
    Stage.use(P.area);
    // the targets, in the order the engine hops through them (engine.js: hop k, the k-th standing after the first)
    const L = F.living('enemy'), i0 = Math.max(0, L.indexOf(a.hop0 || a.target));
    let foes = P.targets === 'one' ? [a.target] : L.map((_, k) => L[(i0 + k) % L.length]);
    // (2026-12-28) a scene has room for four (kit.most: fewer). Of a boss with more bodies than that (the Lodger, the Stranger and his swords) the one you picked and the three
    // biggest are in it (or as many as there's room for). The rest are hurt like the others and are back when it's over
    if (P.kit && typeof DuoPhoto !== 'undefined') foes = DuoPhoto.seen(foes); const most = (P.kit && P.kit.most) || 4; if (P.kit && foes.length > most) { const big = new Set([foes[0], ...foes.slice(1).sort((u, v) => v.hpMax - u.hpMax).slice(0, most - 1)]); foes = foes.filter(u => big.has(u)); }
    const keep = new Set([a.actor, a.partner, ...foes].filter(Boolean));
    S.hidden = new Set(F.units.filter(u => !keep.has(u)));
    S.saved = new Map();
    for (const u of keep) S.saved.set(u, { x: u.x, y: u.y, bareAt: u.bareAt, maskAt: u.maskAt });
    const pl = P.place || {};
    [a.actor.x, a.actor.y] = pl.actor || [262, 290];
    if (a.partner) [a.partner.x, a.partner.y] = pl.partner || [204, 280];
    const slots = PS_FOES[Math.min(foes.length, 4)];
    foes.forEach((u, i) => { const s = slots[Math.min(i, slots.length - 1)]; u.x = s[0] + (i >= slots.length ? (i - slots.length + 1) * 30 : 0); u.y = s[1]; });
    S.foes = foes;
    // the duelist's mask comes off in the scene (m.pair.bareAt), and goes back as it was after
    if (P.bareAt != null && a.partner) { a.partner.bareAt = a.t0 + P.bareAt; a.partner.maskAt = undefined; }
    // the two of them on their paths, worked out now that everyone stands where they will
    S.paths = psWeigh(P.path ? P.path(this.api(S)) : {}, a.move);
    Fx.list = [];          // what was burning in the field stays there
    V.cam0 = null;
    S.ported = true; S.portT = F.t;
  },
  // what a move's path, and its effects, may ask of the scene
  api(S) {
    const a = S.a, n = S.foes.length;
    return {
      n, home: { actor: [a.actor.x, a.actor.y], partner: a.partner ? [a.partner.x, a.partner.y] : [a.actor.x, a.actor.y] },
      foe: k => { const u = S.foes[((k % n) + n) % n]; return u ? [u.x, u.y] : [452, 288]; },
      mid: () => [S.foes.reduce((s, u) => s + u.x, 0) / n, Math.max(...S.foes.map(u => u.y))],
    };
  },
  back(V) {
    const S = this.S;
    if (!S || !S.ported) return;
    if (!S.P.stay) Stage.use(S.field);
    for (const [u, p] of S.saved) { u.x = p.x; u.y = p.y; u.bareAt = p.bareAt; u.maskAt = p.maskAt; }
    const was = S.hidden;
    S.hidden = null; S.ported = false; S.returned = true; S.backT = V.F ? V.F.t : 0;
    if (!S.P.stay) { Fx.list = []; V.cam0 = null; }
    // the one left out shimmers back in where they stood
    const T = S.backT + PS_COVER;
    for (const u of was || []) if (u.side === 'hero' && !u.down && !u.off) Fx.kind('psAppear', { x: u.x, y: u.y, t0: T, life: 0.7, tones: (KITS[u.kind] && KITS[u.kind].tones) || ['#ffffff', '#ffe6a0', '#ff9a3a'] });
  },
  hides(u) {
    const S = this.S;
    if (!S) return false;
    // (plan 33) m.scene.hide: [[from, to], ...] seconds from the start, while the one doing it is out of sight (inside his volcano)
    if (S.P.hide && u === S.a.actor && S.ported && S.P.hide.some(([a, b]) => this.now - S.t0 >= a && this.now - S.t0 < b)) return true;
    // (plan 33) m.scene.alone: [[from, to], ...] while he is somewhere else (high in the sky): everyone else out of sight
    if (S.P.alone && u !== S.a.actor && S.ported && S.P.alone.some(([a, b]) => this.now - S.t0 >= a && this.now - S.t0 < b)) return true;
    return !!(S.hidden && S.hidden.has(u));
  },

  // ---------------------------------------------------------------- the paths
  // m.pair.path(api) gives { actor: keys, partner: keys }; a key is [t, x, y, ease, up, flip]: where they stand at t
  // (seconds from the start), how they got there from the key before (lin, in, out, io, or cut: a blink, there at
  // once), how high off the floor (art pixels), and which way they face from there on (true: turned round; null: as
  // posed)
  posAt(u, t) {
    const S = this.S;
    if (!S || !S.ported || !S.paths) return null;
    // (v0.71.1) m.pair.foeUp(q, i): the targets lifted off the floor (Rime Spiral's wind holds them up), i in S.foes
    // (v0.77.2) or { dx, up }: moved sideways too (Tide Hymn's whirlpool carries them round)
    if (S.P.foeUp && u.side === 'enemy' && S.foes && S.foes.includes(u)) { const r = S.P.foeUp(t - S.t0, S.foes.indexOf(u)), up = typeof r === 'number' ? r : (r && r.up) || 0, dx = (r && r.dx) || 0; return up || dx ? { x: u.x + Math.round(dx), y: u.y, up: Math.round(up), flip: null } : null; }
    const K = u === S.a.actor ? S.paths.actor : S.a.partner && u === S.a.partner ? S.paths.partner : null;
    if (!K || !K.length) return null;
    const q = t - S.t0;
    if (q < K[0][0]) return null;
    let i = 0;
    while (i < K.length - 1 && K[i + 1][0] <= q) i++;
    const A = K[i], B = K[i + 1];
    if (!B) return { x: Math.round(A[1]), y: Math.round(A[2]), up: Math.round(A[4] || 0), flip: A[5] == null ? null : A[5] };
    const k = (psEase[B[3]] || psEase.lin)(clamp((q - A[0]) / (B[0] - A[0]), 0, 1));
    return { x: Math.round(lerp(A[1], B[1], k)), y: Math.round(lerp(A[2], B[2], k)), up: Math.round(lerp(A[4] || 0, B[4] || 0, k)), flip: A[5] == null ? null : A[5] };
  },
  // (v0.70.7) his sword in the partner's far hand (m.pair.heldSword(q, pose): { ang } in degrees, ang null for the pose's
  // own; or null when she or he isn't holding it)
  heldSword(u, t, p) {
    const S = this.S;
    if (!S || !S.ported || u !== S.a.partner || !S.P.heldSword) return null;
    return S.P.heldSword(t - S.t0, p);
  },
  // his sword out of his hands (m.pair.bladeOff: [[from, to], ...], seconds from the start)
  bladeOff(u, t) {
    const S = this.S;
    if (!S || !S.ported || u !== S.a.actor || !S.P.bladeOff) return false;
    const q = t - S.t0;
    return S.P.bladeOff.some(([a, b]) => q >= a && q < b);
  },

  // ---------------------------------------------------------------- the camera
  // shots: [t, kind, zoom, ease (0: a cut), push (zoom added each second), { dx, dy }]
  point(V, kind, z, t) {
    const S = this.S, a = S.a, tv = V.of(a.target) || a.target;
    // where the two of them are now: on their paths if they are on one (not where they were last drawn)
    const at = (u, v) => { const o = t != null && this.posAt(u, t); return o ? { x: o.x, y: o.y, lift: -o.up } : { x: v.x, y: v.y, lift: v.lift || 0 }; };
    const hv = at(a.actor, V.of(a.actor)), pv = a.partner ? at(a.partner, V.of(a.partner)) : hv;
    const es = (S.foes || V.F.living('enemy')).filter(u => !this.hides(u)), ex1 = es.length ? Math.max(...es.map(u => u.x)) : tv.x;
    const up = v => v.y + (v.lift || 0);
    if (typeof kind === 'function') { const p = kind(this.api(S), t - S.t0); return { x: p[0], y: p[1], z }; }          // (plan 33) a shot's own point
    if (/^e\d$/.test(kind)) { const u = S.foes && S.foes.length ? S.foes[+kind[1] % S.foes.length] : a.target, v = V.of(u) || u; return { x: v.x, y: v.y - 30, z }; }
    switch (kind) {
      case 'pair': return { x: (hv.x + pv.x) / 2 + 4, y: Math.min(up(hv), up(pv)) - 30, z };
      case 'actor': return { x: hv.x + 16, y: up(hv) - 28, z };
      case 'actorUp': return { x: hv.x + 6, y: up(hv) - 26, z };
      case 'partner': return { x: pv.x + 8, y: up(pv) - 30, z };
      case 'partnerUp': return { x: pv.x + 4, y: up(pv) - 28, z };
      case 'faceA': return { x: hv.x + 4, y: up(hv) - 42, z };
      case 'faceP': return { x: pv.x + 2, y: up(pv) - 42, z };
      case 'partnerWide': return { x: (pv.x - 30 + ex1 + 50) / 2, y: FIGHT_Y - 46, z };
      case 'strike': { const st = V.strikeAt(a); return { x: (st.x + tv.x) / 2, y: tv.y - 34, z }; }
      case 'air': return { x: (pv.x + tv.x) / 2 + 16, y: tv.y - 74, z };
      case 'sky': return { x: AW / 2 + 40, y: 120, z };
      case 'foes': { const xs = es.map(u => u.x); return { x: xs.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : tv.x, y: FIGHT_Y - 44, z }; }
      case 'fieldPair': { const xs = [hv.x, pv.x]; return { x: (Math.min(...xs) + Math.max(...xs)) / 2 + 20, y: FIGHT_Y - 40, z }; }
      default: { const xs = [hv.x, pv.x, ...es.map(u => u.x)]; return { x: (Math.min(...xs) + Math.max(...xs)) / 2 + 10, y: FIGHT_Y - 70, z }; }
    }
  },
  camera(t, V) {
    const S = this.S;
    if (!S || S.returned) return null;
    const P = S.P, q = t - S.t0;
    if (!S.ported) return this.point(V, 'fieldPair', 1.5, t);
    const sh = P.shots, fin = this.finAt(S) - S.t0;
    let i = 0;
    for (let k = 0; k < sh.length; k++) if (sh[k][0] <= q) i = k;
    let c;
    // after the last hit, out wide for the finish
    if (q >= fin && sh[i][1] !== 'wide') { const w = this.point(V, 'wide', 1.15, t), c0 = this.shotAt(V, sh, i, fin, t); const k = smooth((q - fin) / 0.4); c = { x: lerp(c0.x, w.x, k), y: lerp(c0.y, w.y, k), z: lerp(c0.z, w.z, k) }; }
    else c = this.shotAt(V, sh, i, q, t);
    // the punch-in as the shatter clears
    const r = t - S.portT - PS_COVER;
    if (r >= 0 && r < 0.7 && !P.stay) c = { x: c.x, y: c.y, z: c.z * (1 + 0.3 * (1 - easeOut(r / 0.7))) };
    // the camera kicks on the biggest hits (m.pair.frames 'impact')
    for (const f of P.frames || []) if (f[1] === 'impact') { const d = q - f[0]; if (d >= 0 && d < 0.3) c = { x: c.x, y: c.y, z: c.z * (1 + 0.12 * (1 - d / 0.3)) }; }
    // (v0.70.6) m.pair.lens(q, S, V, c, t): the scene's camera tricks for this frame (turned, split, under the ice,
    // strobe dark: see js/lens.js); with reduced motion the camera does not turn
    if (P.lens && typeof Lens !== 'undefined') {
      const L = P.lens(q, S, V, c, t);
      if (L) { if (Settings.motion === 'reduced') delete L.rot; Lens.fx = Object.assign({ t }, L); }
    }
    return c;
  },
  shotAt(V, sh, i, q, t) {
    const s = sh[i], o = s[5] || {}, c = this.point(V, s[1], s[2] * (1 + (s[4] || 0) * Math.max(0, q - s[0])), t);
    c.x += o.dx || 0; c.y += o.dy || 0;
    if (i > 0 && s[3] > 0 && q - s[0] < s[3]) {
      const p = sh[i - 1], po = p[5] || {}, c0 = this.point(V, p[1], p[2] * (1 + (p[4] || 0) * Math.max(0, s[0] - p[0])), t), k = smooth((q - s[0]) / s[3]);
      c0.x += po.dx || 0; c0.y += po.dy || 0;
      return { x: lerp(c0.x, c.x, k), y: lerp(c0.y, c.y, k), z: lerp(c0.z, c.z, k) };
    }
    return c;
  },
  // how far the cutscene's bars and darkening are in: all the way for the whole scene, out after the way back
  cutK(t) {
    const S = this.S;
    if (!S) return null;
    const inn = smooth((t - S.t0) / 0.3);
    if (!S.returned) return inn;
    return inn * (1 - smooth((t - S.backT) / 0.4));
  },

  // ---------------------------------------------------------------- what is drawn over the stage
  drawUI(t, V) {
    this.drawBadge(t);
    const S = this.S;
    if (!S) return;
    const P = S.P, q = t - S.t0, fin = this.finAt(S);
    // the pop: a white-hot line cuts across on the slant, speed lines rush in, the screen flashes once
    if (q >= 0 && q < 0.5) {
      const g = UI.g;
      if (q < 0.08) { g.save(); g.globalAlpha = 0.35 * (1 - q / 0.08); uiBox(0, 0, AW, AH, '#fff4e0'); g.restore(); }
      if (q < 0.26) this.slash(q / 0.26);
      this.speed(q / 0.5, AW / 2, AH / 2, '#fff0d0', 0.5);
    }
    if (S.ported || (S.returned && t < (S.backT || 0) + 0.01)) {
      if (P.overlay) P.overlay(t, q, S);          // (v0.70.0) a shot drawn over the whole stage (Sunfall's view from above)
      for (const f of P.frames || []) this.drawFrame(t, V, f);
      for (const L of P.lines || []) this.drawLine(t, V, L);
      if (P.title) this.drawTitle(t, P.title);
      for (const c of P.cutins || []) this.drawCutin(t, c, S);
    }
    if (t >= fin && t < fin + PS_CARD) this.drawCard(t - fin, S);
    const kinds = [S.a.actor.kind, (S.a.partner || S.a.actor).kind];
    if (P.stay) return;
    this.drawWipe(t - this.portAt(S), kinds);
    if (S.fin != null || t >= fin) this.drawWipe(t - this.backAt(S), kinds);
  },
  // the pop's cut: a white-hot diagonal line with an ember wake, across the whole screen
  slash(k) {
    const x0 = -40, y0 = AH - 30, x1 = AW + 40, y1 = 30, head = easeOut(Math.min(1, k * 2)), tail = clamp(k * 2 - 0.6, 0, 1);
    const n = 120;
    for (let i = Math.floor(tail * n); i <= Math.floor(head * n); i++) {
      const u = i / n, x = Math.round(lerp(x0, x1, u)), y = Math.round(lerp(y0, y1, u)), hot = head * n - i < 8;
      uiBox(x - 3, y - 1, 7, 3, hot ? '#ffffff' : '#ffd890'); uiBox(x - 4, y + 2, 8, 1, '#ff9a3a');
    }
  },
  // speed lines rushing in toward (cx, cy) from the screen's edges; k 0..1 through them
  speed(k, cx, cy, col, a) {
    if (k < 0 || k >= 1) return;
    const g = UI.g, f = Math.floor(k * 40);
    g.save(); g.globalAlpha = a * (k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85);
    for (let i = 0; i < 46; i++) {
      if (hash2(i, f >> 1, 77) < 0.35) continue;
      const an = hash2(i, 1, 78) * TAU, R0 = 380, R1 = 120 + hash2(i, f, 79) * 150, w = hash2(i, 2, 78) < 0.3 ? 2 : 1;
      const n = Math.round((R0 - R1) / 2);
      for (let s = 0; s < n; s++) { const r = R1 + s * 2, x = cx + Math.cos(an) * r, y = cy + Math.sin(an) * r * 0.62; if (x < -2 || x > AW + 2 || y < -2 || y > AH + 2) continue; uiBox(x, y, w, w, col); }
    }
    g.restore();
  },
  // the transition. c: the time since the slabs began closing (closing PS_CLOSE, held PS_COVER, then the shatter)
  drawWipe(c, kinds) {
    const total = PS_CLOSE + PS_COVER + PS_OPEN;
    if (c < 0 || c > total) return;
    const g = UI.g, cols = kinds.map(k => PS_SAY[k] || PS_SAY.hero), seamAt = y => Math.round(AW / 2 + (AH / 2 - y) * 0.55);
    const hot = cols.map(c0 => [c0.rim, c0.text]);
    if (c < PS_CLOSE + PS_COVER) {
      // ---- the slabs closing: each of their colours, a torn edge, sparks streaming off it, stripes racing across
      const k = c < PS_CLOSE ? easeIn(c / PS_CLOSE) : 1, off = (1 - k) * AW * 1.05, held = c >= PS_CLOSE, h = held ? c - PS_CLOSE : -1;
      const f = Math.floor(c * 30);
      for (let y = 0; y < AH; y++) {
        const seam = seamAt(y), tear = Math.round((hash2(y >> 1, f >> 1, 61) - 0.5) * 6 * (held ? 0.3 : 1));
        const L = Math.round(seam - off) + tear, R = Math.round(seam + off) - tear;
        for (const [side, x0, x1] of [[0, 0, L], [1, R, AW]]) {
          if (x1 <= x0) continue;
          const stripe = ((y + Math.floor((side ? -1 : 1) * c * 220)) % 14 + 14) % 14;
          uiBox(x0, y, x1 - x0, 1, stripe < 2 ? '#1a0c1e' : '#07040b');
          // a band of their colour near the edge, and the edge itself, white at the very front
          const ex = side ? x0 : x1;
          uiBox(side ? ex : ex - 10, y, 10, 1, stripe < 7 ? '#140814' : '#0e0610');
          uiBox(side ? ex + 1 : ex - 4, y, 3, 1, hot[side][0]);
          uiBox(side ? ex : ex - 1, y, 1, 1, held ? '#ffffff' : hot[side][1]);
        }
      }
      // sparks streaming off the edges as they come in, back along the way they came
      if (!held) for (let i = 0; i < 40; i++) {
        const y = Math.round(hash2(i, 1, 62) * AH), side = i % 2, seam = seamAt(y), ex = side ? seam + off : seam - off;
        const life = (c * 6 + hash2(i, 2, 62)) % 1, dx = (side ? 1 : -1) * life * 60 * (0.6 + hash2(i, 3, 62));
        const x = Math.round(ex + dx), yy = Math.round(y + (hash2(i, 4, 62) - 0.5) * life * 20);
        if (x < 0 || x >= AW) continue;
        uiBox(x, yy, life < 0.3 ? 2 : 1, 1, life < 0.25 ? '#ffffff' : life < 0.6 ? hot[side][1] : hot[side][0]);
      }
      if (held) {
        // where they meet: a flash along the seam, cracks running out from the middle, a burst of sparks
        const s = h / PS_COVER;
        if (h < 0.06) { g.save(); g.globalAlpha = 0.55 * (1 - h / 0.06); uiBox(0, 0, AW, AH, '#ffffff'); g.restore(); }
        for (let y = 0; y < AH; y++) { const seam = seamAt(y), w = Math.max(1, Math.round(5 * (1 - s))); uiBox(seam - (w >> 1), y, w, 1, s < 0.5 ? '#ffffff' : '#ffd890'); }
        this.cracks(easeOut(Math.min(1, s * 1.6)), hot);
        for (let i = 0; i < 28; i++) {
          const an = hash2(i, 5, 63) * TAU, r = (20 + hash2(i, 6, 63) * 180) * easeOut(s), x = AW / 2 + Math.cos(an) * r, y = AH / 2 + Math.sin(an) * r * 0.6;
          uiBox(x, y, 2, 2, s < 0.4 ? '#ffffff' : hot[i % 2][1]);
        }
      }
      return;
    }
    // ---- the shatter: the screen breaks into shards that fly out from the middle, spinning, and fall away
    const s = c - PS_CLOSE - PS_COVER;
    for (let n = 0; n < PS_SHARDS.length; n++) {
      const P = PS_SHARDS[n], a = Math.max(0, s - P.late), side = P.cx > seamAt(P.cy) ? 1 : 0;
      const d = P.sp * a + 900 * a * a * 0.25, rot = P.w * a, ox = P.ux * d, oy = P.uy * d * 0.7 + 380 * a * a;
      const sc = 1 - 0.35 * Math.min(1, a / PS_OPEN), alpha = a < 0.02 ? 1 : 1 - clamp((a - PS_OPEN * 0.55) / (PS_OPEN * 0.45), 0, 1);
      if (alpha <= 0) continue;
      const pts = P.tri.map(([x, y]) => { const dx = (x - P.cx) * sc, dy = (y - P.cy) * sc, cs = Math.cos(rot), sn = Math.sin(rot); return [P.cx + ox + dx * cs - dy * sn, P.cy + oy + dx * sn + dy * cs]; });
      g.save(); g.globalAlpha = alpha;
      g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); g.lineTo(pts[1][0], pts[1][1]); g.lineTo(pts[2][0], pts[2][1]); g.closePath();
      g.fillStyle = (n % 5 === 0) ? '#1a0c1e' : '#07040b'; g.fill();
      // the glint on each shard: its edges in their colour, one face catching the light as it turns
      g.strokeStyle = Math.sin(rot * 3 + n) > 0.6 ? '#ffffff' : hot[side][Math.sin(rot * 2 + n) > 0 ? 1 : 0]; g.lineWidth = 1; g.stroke();
      g.restore();
    }
    // a white flash as it breaks, and sparks thrown out with the shards
    if (s < 0.05) { g.save(); g.globalAlpha = 0.4 * (1 - s / 0.05); uiBox(0, 0, AW, AH, '#ffffff'); g.restore(); }
    for (let i = 0; i < 36; i++) {
      const an = hash2(i, 7, 64) * TAU, r = s * (300 + hash2(i, 8, 64) * 400), x = AW / 2 + Math.cos(an) * r, y = AH / 2 + Math.sin(an) * r * 0.6 + 200 * s * s;
      if (s < 0.4) uiBox(x, y, 2, 1, s < 0.15 ? '#ffffff' : hot[i % 2][1]);
    }
  },
  // the cracks running out from the middle as the slabs meet (k 0..1: how far they have run)
  cracks(k, hot) {
    for (let i = 0; i < 12; i++) {
      let x = AW / 2, y = AH / 2, an = i / 12 * TAU + (hash2(i, 1, 65) - 0.5) * 0.4;
      const steps = Math.round(18 * k);
      for (let s = 0; s < steps; s++) {
        an += (hash2(i, s, 66) - 0.5) * 0.7;
        const L = 8 + hash2(i, s, 67) * 10, nx = x + Math.cos(an) * L, ny = y + Math.sin(an) * L * 0.62;
        const n = Math.ceil(L);
        for (let j = 0; j <= n; j++) uiBox(lerp(x, nx, j / n), lerp(y, ny, j / n), 1, 1, s > steps - 3 ? '#ffffff' : hot[i % 2][1]);
        x = nx; y = ny;
      }
    }
  },
  // m.pair.frames: [t, kind, how long, { at }]. speed: lines rushing in toward a point (at: actor, partner, foes, or
  // the middle of the screen); impact: a frame of white with black streaks, then one of black with white
  drawFrame(t, V, f) {
    const S = this.S, [at, kind, dur, o = {}] = f, q = t - S.t0 - at;
    if (q < 0 || q > (dur || 0.1)) return;
    let cx = AW / 2, cy = AH / 2;
    const w = o.at === 'actor' ? V.of(S.a.actor) : o.at === 'partner' ? V.of(S.a.partner || S.a.actor) : o.at === 'foes' ? { x: this.api(S).mid()[0], y: this.api(S).mid()[1], lift: 0 } : null;
    if (w) { const p = V.toUI(w.x, w.y + (w.lift || 0) - 24); cx = p.x; cy = p.y; }
    if (kind === 'speed') { this.speed(q / dur, cx, cy, o.col || '#ffffff', o.a || 0.55); return; }
    if (kind === 'impact') {
      const g = UI.g, first = q < (dur || 0.1) * 0.5, bg = first ? '#ffffff' : '#000000', fg = first ? '#000000' : '#ffffff';
      g.save(); g.globalAlpha = 0.92; uiBox(0, 0, AW, AH, bg); g.restore();
      for (let i = 0; i < 30; i++) {
        const an = hash2(i, 1, 91) * TAU, r0 = 10 + hash2(i, 2, 91) * 30, r1 = 200 + hash2(i, 3, 91) * 260, n = Math.round((r1 - r0) / 1.5);
        for (let s = 0; s < n; s++) { const u = s / n, r = r0 + (r1 - r0) * u, wd = Math.max(1, Math.round(5 * (1 - u))); uiBox(cx + Math.cos(an) * r, cy + Math.sin(an) * r * 0.6, wd, wd, fg); }
      }
    }
  },
  // a line said over the speaker's head: [t, kind, text, how long]
  drawLine(t, V, L) {
    const S = this.S, [at, who, text, dur, off = [0, 0]] = L, q = t - S.t0 - at;          // (off: moved over that far, where somebody stands in the way)
    if (q < 0 || q > dur) return;
    const u = who === S.a.actor.kind || !S.a.partner ? S.a.actor : S.a.partner, v = V.of(u);
    if (!v) return;
    // (v0.70.8) over the head, where the key prompts go, unless a key is coming: then under the feet, clear of them
    const t0 = S.t0 + at, keyNear = S.a.blows.some(b => b.def.input === 'press' && b.L > t0 - 0.2 && b.L - t0 - dur < 0.95);          // (settled for the whole line, so it never jumps)
    const p = V.toUI(v.x, keyNear ? v.y + 16 : v.y + (v.lift || 0) - (v.art.tall || 50) - 6), up = uiMotion() ? Math.round(4 * (1 - easeOut(Math.min(1, q / 0.1)))) : 0;
    const s = '"' + text + '"', w = uiTextW(s) + 14, x = clamp(p.x + off[0], w / 2 + 4, AW - w / 2 - 4), y = clamp(p.y + off[1], 52, AH - 40) + up;
    const col = PS_SAY[who] || PS_SAY.hero;
    // a small sword-cut slab: slanted ends, a line of their colour under it
    for (let j = 0; j < 13; j++) uiBox(Math.round(x - w / 2 + (12 - j) * 0.4), y - 10 + j, w, 1, '#0a060e');
    uiBox(Math.round(x - w / 2), y + 3, w, 1, col.rim);
    uiText(s, x, y, { color: col.text, edge: 'line', align: 'center' });
  },
  // the name, burning in: each part in its own fighter's fire. title: [t, [[text, kind], ...], how long]
  drawTitle(t, T) {
    const S = this.S, [at, parts, life] = T, q = t - S.t0 - at;
    if (q < 0 || q > life || typeof kinWordBurn !== 'function') return;
    const Ns = parts.map(([text, who]) => { const K = KIN_WORD[who] || KIN_WORD.hero; return { text, N: { style: K.style, n: 3, bold: K.bold, cut: K.cut, kin: K }, M: kinMask(text, { style: K.style, n: 3, bold: K.bold, cut: K.cut }) }; });
    const gap = 6, W = Ns.reduce((n, p) => n + p.M.w, 0) + gap * (Ns.length - 1);
    let x = Math.round(AW / 2 - W / 2);
    Ns.forEach((p, i) => { kinWordBurn(UI.g, { text: p.text, life }, p.N, x, 56, Math.max(0, q - i * 0.12), t); x += p.M.w + gap; });
  },
  // (v0.69.1) a cut-in: on a big beat, a slanted strip with one of them close up slices across the screen and is gone,
  // the way Persona's Showtimes punch in on a face. c: [t, kind, how long, { y, side, spark: [x, y] (a share of the
  // picture: a sparkle there, the wink), col }]
  drawCutin(t, c, S) {
    const [at, who, life, o = {}] = c, q = t - S.t0 - at;
    if (q < 0 || q > life) return;
    const g = UI.g, pic = 'cutin.' + who, S2 = PicArt.has(pic) ? PicArt.size(pic) : { w: AW, h: 44 }, h = S2.h + 8, y = o.y != null ? o.y : 150, side = o.side || 1;
    const col = (PS_SAY[who] || PS_SAY.hero).rim, inK = easeOut(Math.min(1, q / 0.1)), outK = q > life - 0.1 ? easeIn((q - life + 0.1) / 0.1) : 0;
    const dx = Math.round(side * (1 - inK) * (AW + 80) - side * outK * (AW + 80));
    // speed streaks behind it, in their colour
    for (let i = 0; i < 14; i++) { const yy = y - 20 + Math.round(hash2(i, 1, 71) * (h + 40)), len = 40 + hash2(i, 2, 71) * 120, xx = ((hash2(i, 3, 71) * AW + side * q * 900) % (AW + 200)) - 100; g.save(); g.globalAlpha = 0.5 * (1 - outK); uiBox(Math.round(xx), yy, Math.round(len), 1, i % 3 ? col : '#ffffff'); g.restore(); }
    for (let j = 0; j < h; j++) uiBox(dx - 30 + Math.round((h - j) * 0.5), y + j, AW + 60, 1, j < 2 || j >= h - 2 ? col : '#06040a');
    g.save(); g.beginPath(); g.rect(0, y + 4, AW, S2.h); g.clip();
    uiPic(pic, dx + Math.round(h * 0.25), y + 4);
    g.restore();
    if (q < 0.07) { g.save(); g.globalAlpha = 0.7 * (1 - q / 0.07); uiBox(0, y, AW, h, '#ffffff'); g.restore(); }
    if (o.spark) {
      const sx = dx + Math.round(h * 0.25) + Math.round(o.spark[0] * S2.w), sy = y + 4 + Math.round(o.spark[1] * S2.h), k = Math.sin(clamp((q - 0.12) / 0.45, 0, 1) * Math.PI), L = Math.round(14 * k);
      for (let i = -L; i <= L; i++) { const c2 = Math.abs(i) < L * 0.3 ? '#ffffff' : '#d8c4ff'; uiBox(sx + i, sy, 1, 1, c2); uiBox(sx, sy + i, 1, 1, c2); }
      if (L > 4) { uiBox(sx - 1, sy - 1, 3, 3, '#ffffff'); for (const [a2, b2] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) uiBox(sx + a2 * 3, sy + b2 * 3, 1, 1, '#b88eff'); }
      const k2 = Math.sin(clamp((q - 0.3) / 0.35, 0, 1) * Math.PI), L2 = Math.round(6 * k2);
      for (let i = -L2; i <= L2; i++) { uiBox(sx + 22 + i, sy - 12, 1, 1, '#ffffff'); uiBox(sx + 22, sy - 12 + i, 1, 1, '#ffffff'); }
    }
  },
  // the finish: the screen dims, two slanted slabs cut in from opposite sides with their cut-ins, the name, the damage
  drawCard(c, S) {
    const g = UI.g, a = S.a, U = HeroFx.ult, dmg = U && U.a === a ? U.dmg : 0;
    const inK = easeOut(Math.min(1, c / 0.16)), outK = c > PS_CARD - 0.14 ? easeIn((c - PS_CARD + 0.14) / 0.14) : 0;
    g.save(); g.globalAlpha = 0.5 * Math.min(1, c / 0.1) * (1 - outK); uiBox(0, 0, AW, AH, '#05030a'); g.restore();
    const kinds = [a.actor.kind, (a.partner || a.actor).kind], cols = kinds.map(k => PS_SAY[k] || PS_SAY.hero);
    // (plan 42) the user's pair strip: both of them in one picture, their colours crossing in the middle. It cuts in
    // once, in place of their two strips, and the name sits under it
    const pairPic = a.partner && 'pair.' + a.move.name.toLowerCase().replace(/ /g, '-');
    if (pairPic && PicArt.has(pairPic)) {
      const S2 = PicArt.size(pairPic), h = S2.h + 8, y = 96, dx = Math.round((1 - inK) * (AW + 80) + outK * (AW + 80) * -1);
      for (let j = 0; j < h; j++) {
        const rim = j < 2 ? cols[0].rim : j >= h - 2 ? cols[1].rim : '#06040a';
        uiBox(dx - 30 + Math.round((h - j) * 0.5), y + j, AW + 60, 1, rim);
      }
      g.save(); g.beginPath(); g.rect(0, y + 4, AW, S2.h); g.clip();
      uiPic(pairPic, dx + Math.round((AW - S2.w) / 2), y + 4);
      g.restore();
      if (c < 0.1) { g.save(); g.globalAlpha = 0.6 * (1 - c / 0.1); uiBox(0, y, AW, h, '#ffffff'); g.restore(); }
      const nk = clamp((c - 0.12) / 0.12, 0, 1) * (1 - outK);
      if (nk > 0) {
        g.save(); g.globalAlpha = nk;
        if (!S.P.stay) uiText(a.move.name.toUpperCase(), AW / 2, y + h + 22, { font: 'M', n: 2, color: '#fff0b8', edge: 'line', align: 'center', track: 3 });
        if (dmg > 0) uiText(dmg.toLocaleString('en-US') + ' DAMAGE', AW / 2, y + h + 44, { font: 'M', n: 1, color: '#ffc062', edge: 'line', align: 'center', track: 2 });
        g.restore();
      }
      return;
    }
    (a.partner ? [[96, -1], [214, 1]] : [[112, -1]]).forEach(([y, side], i) => {
      const pic = 'cutin.' + kinds[i], S2 = PicArt.has(pic) ? PicArt.size(pic) : { w: AW, h: 44 }, h = S2.h + 8;
      const dx = Math.round(side * (1 - inK) * (AW + 80) - side * outK * (AW + 80));          // in from one side, out the other
      // the slab, leaning: each row a little further over
      for (let j = 0; j < h; j++) uiBox(dx - 30 + Math.round((h - j) * 0.5), y + j, AW + 60, 1, j < 2 || j >= h - 2 ? cols[i].rim : '#06040a');
      g.save(); g.beginPath(); g.rect(0, y + 4, AW, S2.h); g.clip();
      uiPic(pic, dx + Math.round(h * 0.25), y + 4);
      g.restore();
      if (c < 0.1) { g.save(); g.globalAlpha = 0.6 * (1 - c / 0.1); uiBox(0, y, AW, h, '#ffffff'); g.restore(); }
    });
    // the name, and what it did, between them
    const nk = clamp((c - 0.12) / 0.12, 0, 1) * (1 - outK);
    if (nk > 0) {
      g.save(); g.globalAlpha = nk;
      uiText(a.move.name.toUpperCase(), AW / 2, 172, { font: 'M', n: 2, color: '#fff0b8', edge: 'line', align: 'center', track: 3 });
      if (dmg > 0) uiText(dmg.toLocaleString('en-US') + ' DAMAGE', AW / 2, 194, { font: 'M', n: 1, color: '#ffc062', edge: 'line', align: 'center', track: 2 });
      g.restore();
    }
  },
  // (P5R's prompt) when a pair move is ready on the hero's turn, a badge pops up by the menu
  drawBadge(t) {
    const F = App.F;
    if (!F || F.over || F.phase !== 'menu' || !F.turn || F.turn.side !== 'hero' || typeof pairMovesOf !== 'function' || App.noHud) { this.badgeT = null; return; }
    const id = pairMovesOf(F.turn.kind).find(id => !pairWhyNot(F, F.turn, MOVES[id]));
    if (!id) { this.badgeT = null; return; }
    if (this.badgeT == null || t < this.badgeT) this.badgeT = t;
    const q = t - this.badgeT, k = easeOut(Math.min(1, q / 0.16)), m = MOVES[id], p = pairPartner(F, F.turn, m);
    const text = 'PAIR MOVE READY: ' + m.name.toUpperCase(), w = uiTextW(text) + 54, x = Math.round(AW - w - 8 + (1 - k) * (w + 20)), y = 56;
    const hot = q < 0.2 || Math.floor(t * 2) % 2 === 0;
    for (let j = 0; j < 22; j++) uiBox(x + Math.round((21 - j) * 0.4), y + j, w, 1, j < 1 || j > 20 ? (hot ? '#ffd890' : '#ff9a3a') : '#0a060e');
    uiPic('face.' + F.turn.kind + '.ready.20', x + 6, y + 1);
    if (p) uiPic('face.' + p.kind + '.ready.20', x + 22, y + 1);
    uiText(text, x + 46, y + 11, { color: hot ? '#fff0b8' : '#ffc062', edge: 'line' });
    uiText('in Skills', x + 46, y + 19, { color: HY.faint });
    if (q < 0.1) { const g = UI.g; g.save(); g.globalAlpha = 0.6 * (1 - q / 0.1); uiBox(x, y, w, 22, '#ffffff'); g.restore(); }
  },
};
const PS_SAY = {
  hero: { text: '#ffe0a8', rim: '#e8642a' },
  mage: { text: '#ffd0e4', rim: '#d0507e' },
  duelist: { text: '#e4d8ff', rim: '#7a48e4' },
  archer: { text: '#e4f8c8', rim: '#46a42c' },
  healer: { text: '#fff0c4', rim: '#eca032' },
};

// ---------------------------------------------------------------- hooks
(function () {
  // the view: the hidden stay hidden (drawn, lit, their stars); the scene steps after the view each frame; the two of
  // them stand where their paths put them; his sword out of his hands while someone else has it
  const vDraw = View.draw, vGlows = View.glows, vFx = View.drawFx, vUpd = View.update;
  // (while somebody's out of sight they're not in the row, and everyone after them has moved up one: whoever is looked for is looked for in the whole of it)
  const vo = View.of; View.of = function (u) { const L = PairScene.all; if (!L || !u) return vo.apply(this, arguments); const v = L[u.id]; return v && v.u === u ? v : L.find(q => q && q.u === u); };
  const only = (V, f) => { if (!PairScene.S || !PairScene.S.hidden) return f(); const all = V.vis; const was = PairScene.all; PairScene.all = all; V.vis = all.filter(v => !PairScene.hides(v.u)); try { return f(); } finally { V.vis = all; PairScene.all = was; } };
  View.draw = function (g, t) { return only(this, () => vDraw.call(this, g, t)); };
  View.glows = function (t) { return only(this, () => vGlows.call(this, t)); };
  View.drawFx = function (q, t) { return only(this, () => vFx.call(this, q, t)); };
  View.update = function (t) { vUpd.call(this, t); PairScene.tick(this, t); };
  View.posHook = (v, t) => PairScene.posAt(v.u, t);
  View.bladeOff = (u, t) => PairScene.bladeOff(u, t);
  View.heldSword = (u, t, p) => PairScene.heldSword(u, t, p);
  // (v0.69.1) the scene's slow motion (m.pair.slow: [t, how long, rate], seconds from the start): the clock eases down
  // to the rate and back up over a few hundredths, on the beats that should be seen (a throw, a catch, a hit)
  const vRate0 = View.rate0;
  View.rate0 = function (t) {
    const r = vRate0.call(this, t), S = PairScene.S;
    if (!S || !S.ported || !S.P.slow) return r;
    const q = t - S.t0;
    for (const [at, d, k] of S.P.slow) if (q >= at && q < at + d) return r * lerp(1, k, Math.min(1, Math.min(q - at, at + d - q) / 0.04));
    return r;
  };
  // (v0.69.1) no damage numbers over the scene, so what they do can be seen (the tally stays in the corner, the total
  // comes on the finish card)
  if (typeof Nums !== 'undefined') { const nDraw = Nums.draw; Nums.draw = function (t, o) { const S = PairScene.S; if (S && S.ported) return; return nDraw.call(this, t, o); }; }
  if (typeof HeroFx !== 'undefined') {
    const hCam = HeroFx.camera, hCut = HeroFx.cut, hUI = HeroFx.drawUI, hExit = HeroFx.exitAt, hDark = HeroFx.dark;
    // the stage is darkened behind an ultimate; in a pair's area it is the scene, so only a little (and the cutscene's
    // state is kept to the end of the scene: HeroFx.dark lets it go 1.2 s after the last hit)
    HeroFx.dark = function (t) { const S = PairScene.S; if (S && this.ult && this.ult.a === S.a) return Math.max((S.ported ? 0.1 : 0.68) * PairScene.cutK(t), S.ported && S.P.dim ? S.P.dim(t - S.t0) : 0); return hDark.call(this, t); };          // (v0.70.0) m.pair.dim(q): a scene's own darkening (the firebird against the sky)
    HeroFx.camera = function (t, V, base) { const S = PairScene.S; if (S && this.ult && this.ult.a === S.a && !S.returned) { const c = PairScene.camera(t, V); if (c) return c; } return hCam.call(this, t, V, base); };
    HeroFx.cut = function (t) { const S = PairScene.S; if (S && this.ult && this.ult.a === S.a) return PairScene.cutK(t); return hCut.call(this, t); };
    HeroFx.drawUI = function (t) { hUI.call(this, t); PairScene.drawUI(t, View); };
    // the banner and the cut-ins leave as the slabs close
    HeroFx.exitAt = function (a) { return PairScene.of(a) ? a.t0 + psOf(a.move).bannerOut : hExit.call(this, a); };
  }
})();
if (typeof FX_KINDS !== 'undefined') Object.assign(FX_KINDS, {
  // the one left out of the scene coming back: a ring on the floor, a column of light that thins, motes rising
  psAppear(q, e, u, dt) {
    const T = e.tones, h = Math.round(64 * (1 - u * 0.5));
    mfxQuarter(q, 0.5 * (1 - u));
    for (let y = 0; y < h; y++) { const w = Math.round((10 - y / h * 6) * (1 - u)); if (w > 0) mfxRow(q, e.x - w, e.x + w, e.y - y, T[1]); }
    q.globalAlpha = 1;
    for (let i = 0; i < 10; i++) {
      const r = 6 + hash2(i, 1, 5) * 10, an = hash2(i, 2, 5) * TAU + dt * 3, x = e.x + Math.cos(an) * r, y = e.y - 4 - dt * (30 + hash2(i, 3, 5) * 40) - hash2(i, 4, 5) * 30;
      if (u < 0.9) { q.fillStyle = i % 3 ? T[1] : T[0]; q.fillRect(Math.round(x), Math.round(y), 1, 1); }
    }
    const R = 4 + 22 * easeOut(u);
    for (let i = 0; i < 40; i++) { const an = i / 40 * TAU; q.fillStyle = u < 0.5 ? T[0] : T[2]; if (u < 0.85) q.fillRect(Math.round(e.x + Math.cos(an) * R), Math.round(e.y + Math.sin(an) * R * 0.3), 1, 1); }
  },
});
// each pair move's lengths, for the engine
if (typeof PAIR_MOVES !== 'undefined') for (const id of Object.values(PAIR_MOVES)) if (MOVES[id] && MOVES[id].pair && MOVES[id].pair.area) psTimes(MOVES[id].pair);
for (const id in MOVES) if (MOVES[id].scene && MOVES[id].scene.len == null) psTimes(MOVES[id].scene);          // (plan 33) solo ultimates
