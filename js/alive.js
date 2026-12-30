'use strict';
// SCENES THAT BREATHE (plan 104, 2026-12-29). The user: "take a deep dive into the cutscenes and really add life to them,
// like the road events, story beats, anything thats animated and add like small reactions, not too over the top, but make
// the scenes really breathe and feel like the situations make sense".
//
// Between their own moves everybody in a staged scene used to stand and breathe. This layer sits on the two hooks every
// scene's people go through (CampScene, js/campscene.js) and gives them, all as a function of the scene's own time:
//   listening   the head goes to whoever talks, each a little later than the next
//   weight      a slow shift from foot to foot, everybody on a clock of their own
//   habits      each person's own small thing, one person at a time, only when nothing is going on
//   talking     one gesture on a line whose speaker the scene gives nothing to do
//   bangs       a loud cue() makes whoever stands idle flinch, the nearest first
//   choices     all of that goes on at normal speed while the player thinks (the scene itself is slowed right down)
// and the direction of each scene (js/alive/*.js):
//   Alive.direct('shrineAfter', [['huge one', 'hero', 'look', { at: 'mage' }], ...])
// A beat is [when, who, verb, options]. when: words out of the script (the moment they're said), '<id or words' (the start
// of that line), '>id or words' (its end), '@name' (a moment of the scene, SC.T.name), a number (seconds), or [any of
// those, seconds later]. who: a name, or several with a space (each 0.13 s after the one before). A beat whose line isn't
// in this version of the scene, or whose actor isn't there, drops out by itself.

const Alive = (() => {
  const CAST = ['mage', 'duelist', 'archer', 'healer'], PARTY = ['hero', ...CAST], RIG = ['hero', 'sister'];
  const D = {}, names = new Map();          // the direction, by scene; which scene an object is
  const ev = (t, a, b, r1 = 0.2, r2 = r1) => smooth(clamp((t - a) / r1, 0, 1)) * (1 - smooth(clamp((t - b) / r2, 0, 1)));
  const calmMotion = () => typeof uiMotion === 'function' && !uiMotion();

  // ---------------------------------------------------------------- which scene is this
  function nameOf(SC) {
    if (names.has(SC)) return names.get(SC);
    let id = null;
    const find = o => { for (const k in ANIM_SCENES) if (ANIM_SCENES[k] === o) return k; if (typeof ROAD_SCENES !== 'undefined') for (const k in ROAD_SCENES) { try { if (ROAD_SCENES[k]() === o) return 'road.' + k; } catch (e) { /* not built yet */ } } return null; };
    for (let o = SC; o && !id; o = Object.getPrototypeOf(o)) id = (Object.prototype.hasOwnProperty.call(o, 'aliveId') && o.aliveId) || find(o);
    names.set(SC, id); return id;
  }

  // ---------------------------------------------------------------- when
  function lineOf(SC, w) {
    const L = SC.LINES || []; let i = L.findIndex(l => l.id === w); if (i >= 0) return i;
    if (/^[a-z]+$/i.test(w)) { const r = new RegExp('\\b' + w + '\\b', 'i'); return L.findIndex(l => l.text && r.test(l.text)); }          // (one word on its own is a whole word: 'ev' isn't in 'evening')
    i = L.findIndex(l => l.text && l.text.includes(w));
    if (i < 0) { const q = w.toLowerCase(); i = L.findIndex(l => l.text && l.text.toLowerCase().includes(q)); }
    return i;
  }
  function when(SC, w) {
    if (typeof w === 'number') return w;
    if (Array.isArray(w)) return when(SC, w[0]) + (w[1] || 0);
    const c = w[0], s = c === '<' || c === '>' ? w.slice(1) : w;
    if (c === '@') return SC.T && Number.isFinite(SC.T[w.slice(1)]) ? SC.T[w.slice(1)] : NaN;
    const i = lineOf(SC, s); if (i < 0 || !SC.S || !Number.isFinite(SC.S[i])) return NaN;
    if (c === '<') return SC.S[i]; if (c === '>') return SC.E[i];
    const x = SC.LINES[i]; if (x.id === s) return SC.S[i];
    const k = x.text.toLowerCase().indexOf(s.toLowerCase()), C = SC.C && SC.C[i];
    return SC.S[i] + (C && k >= 0 ? C[Math.min(k, C.length - 1)] : 0);
  }

  // ---------------------------------------------------------------- what a body can do
  // dur: how long it holds, in/out: how fast it comes and goes. do(b, w, u, s): b is the body (below), w how far into it,
  // u seconds since it began, s seconds until it ends. arm: it needs the free hand (left out while the hands are busy).
  const V = {
    // the head and the back
    look:    { dur: 1.1, do: (b, w) => { b.head(-7 * w); b.lean(-0.5 * w); } },
    down:    { dur: 1.3, in: 0.35, out: 0.5, do: (b, w) => { b.head(12 * w); b.lean(0.8 * w); } },
    up:      { dur: 1.2, in: 0.28, out: 0.45, do: (b, w) => { b.head(-13 * w); b.lean(-1 * w); } },
    nod:     { dur: 0.62, in: 0.1, out: 0.15, do: (b, w, u) => { b.head(9 * w * Math.max(0, Math.sin(u * 8.5))); } },
    shake:   { dur: 0.8, in: 0.12, out: 0.2, do: (b, w, u) => { b.turn(Math.sin(u * 13) * w); b.head(3 * w); } },
    tilt:    { dur: 1.1, in: 0.25, out: 0.4, do: (b, w) => { b.head(-5 * w); b.lean(-0.8 * w); b.turn(0.6 * w); b.side(w); } },
    peer:    { dur: 1.3, in: 0.3, out: 0.4, do: (b, w) => { b.lean(2.6 * w); b.head(5 * w); b.drop(0.6 * w); } },
    sigh:    { dur: 1.1, in: 0.4, out: 0.6, do: (b, w, u) => { b.rise(1.1 * ev(u, 0, 0.4, 0.3, 0.3)); b.drop(1.4 * ev(u, 0.65, 1.2, 0.3, 0.5)); b.head(7 * ev(u, 0.6, 1.2, 0.3, 0.5)); } },
    breath:  { dur: 0.9, in: 0.3, out: 0.5, do: (b, w) => { b.rise(1.1 * w); b.head(-3 * w); } },
    slump:   { dur: 1.6, in: 0.45, out: 0.6, do: (b, w) => { b.drop(1.8 * w); b.head(11 * w); b.lean(1.4 * w); } },
    tall:    { dur: 1.2, in: 0.25, out: 0.4, do: (b, w) => { b.rise(1.2 * w); b.head(-5 * w); b.lean(-0.8 * w); } },
    // the whole body
    flinch:  { dur: 0.3, in: 0.06, out: 0.42, do: (b, w) => { b.lean(-2.6 * w); b.drop(1.8 * w); b.head(-5 * w); b.arms(0.35 * w, 'guard'); } },
    recoil:  { dur: 0.45, in: 0.07, out: 0.5, do: (b, w) => { b.lean(-3.4 * w); b.head(-9 * w); b.foot(-2.5 * w); b.arms(0.5 * w, 'guard'); } },
    duck:    { dur: 0.5, in: 0.08, out: 0.4, do: (b, w) => { b.drop(5 * w); b.head(13 * w); b.lean(1.6 * w); b.arms(0.8 * w, 'cover'); } },
    hop:     { dur: 0.3, in: 0.05, out: 0.05, hop: 5 },
    start:   { dur: 0.26, in: 0.05, out: 0.3, hop: 3, do: (b, w) => { b.lean(-1.5 * w); b.head(-7 * w); } },
    bounce:  { dur: 1.0, in: 0.1, out: 0.15, do: (b, w, u) => { b.rise(1.9 * w * Math.abs(Math.sin(u * 9))); b.head(-3 * w); } },
    laugh:   { dur: 1.0, in: 0.1, out: 0.3, do: (b, w, u) => { b.head(-7 * w); b.lean(-1 * w); b.drop(1.3 * w * Math.max(0, Math.sin(u * 17))); } },
    giggle:  { dur: 1.0, in: 0.12, out: 0.3, arm: true, do: (b, w, u) => { b.head(6 * w); b.lean(1 * w); b.drop(1 * w * Math.max(0, Math.sin(u * 17))); b.arms(w, 'mouth'); } },
    shiver:  { dur: 0.9, in: 0.15, out: 0.3, do: (b, w, u) => { b.lean(0.9 * w * Math.sin(u * 38)); b.drop(1.3 * w); b.arms(w, 'hug'); } },
    lean:    { dur: 1.1, in: 0.25, out: 0.4, do: (b, w) => { b.lean(2.4 * w); b.head(2 * w); b.foot(1.2 * w); } },
    back:    { dur: 1.1, in: 0.2, out: 0.45, do: (b, w) => { b.lean(-2.6 * w); b.head(-4 * w); b.foot(-1.5 * w); } },
    brace:   { dur: 1.0, in: 0.14, out: 0.4, do: (b, w) => { b.drop(3 * w); b.lean(1.8 * w); b.foot(2.5 * w); b.head(3 * w); } },
    settle:  { dur: 0.7, in: 0.25, out: 0.4, do: (b, w) => { b.drop(1.1 * w); b.lean(0.4 * w); } },
    // the free hand
    wave:    { dur: 1.1, in: 0.18, out: 0.28, arm: true, do: (b, w, u) => { b.arms(w, 'high', 3 * Math.sin(u * 13)); b.head(-3 * w); } },
    point:   { dur: 1.0, in: 0.16, out: 0.32, arm: true, do: (b, w) => { b.arms(w, 'out'); b.lean(1 * w); } },
    pointUp: { dur: 1.2, in: 0.18, out: 0.35, arm: true, do: (b, w) => { b.arms(w, 'sky'); b.head(-9 * w); } },
    offer:   { dur: 1.1, in: 0.25, out: 0.4, arm: true, do: (b, w) => { b.arms(w, 'low'); b.lean(1.4 * w); b.head(2 * w); } },
    talk:    { dur: 0.75, in: 0.18, out: 0.4, arm: true, do: (b, w) => { b.arms(w, 'open'); b.lean(0.8 * w); } },
    shrug:   { dur: 0.7, in: 0.15, out: 0.32, arm: true, do: (b, w) => { b.arms(w, 'open'); b.rise(1.2 * w); b.head(-3 * w); } },
    chest:   { dur: 1.2, in: 0.22, out: 0.4, arm: true, do: (b, w) => { b.arms(w, 'chest'); b.head(3 * w); } },
    mouth:   { dur: 1.1, in: 0.14, out: 0.4, arm: true, do: (b, w) => { b.arms(w, 'mouth'); b.head(-3 * w); } },
    chin:    { dur: 1.7, in: 0.3, out: 0.4, arm: true, do: (b, w) => { b.arms(w, 'mouth'); b.head(5 * w); } },
    neck:    { dur: 1.3, in: 0.28, out: 0.4, arm: true, do: (b, w, u) => { b.arms(w, 'neck', 0.8 * Math.sin(u * 9)); b.head(8 * w); } },
    hair:    { dur: 1.1, in: 0.24, out: 0.38, arm: true, do: (b, w, u) => { b.arms(w, 'temple', 1.2 * Math.sin(u * 5)); b.head(-3 * w); } },
    brow:    { dur: 1.5, in: 0.22, out: 0.4, arm: true, do: (b, w) => { b.arms(w, 'temple'); b.lean(1 * w); b.head(-6 * w); } },
    palm:    { dur: 1.1, in: 0.16, out: 0.45, arm: true, do: (b, w) => { b.arms(w, 'mouth', -2); b.head(12 * w); b.drop(0.8 * w); } },          // (a hand over the eyes: oh no)
    hush:    { dur: 1.0, in: 0.16, out: 0.3, arm: true, do: (b, w) => { b.arms(w, 'mouth'); b.lean(1.2 * w); } },
    hip:     { dur: 2.0, in: 0.3, out: 0.45, arm: true, do: (b, w) => { b.arms(w, 'hip'); b.lean(-0.8 * w); b.rise(0.4 * w); } },
    fist:    { dur: 0.8, in: 0.12, out: 0.35, arm: true, do: (b, w) => { b.arms(w, 'chest', -2); b.rise(0.8 * w); b.head(-3 * w); } },
    cheer:   { dur: 0.7, in: 0.1, out: 0.35, hop: 4, arm: true, do: (b, w) => { b.arms(w, 'high'); b.head(-7 * w); } },
    clap:    { dur: 1.1, in: 0.16, out: 0.25, arm: true, do: (b, w, u) => { b.arms(w, 'both', 2 * Math.abs(Math.sin(u * 10))); } },
    hug:     { dur: 1.6, in: 0.3, out: 0.45, arm: true, do: (b, w) => { b.arms(w, 'hug'); b.head(5 * w); b.drop(0.5 * w); } },
    weapon:  { dur: 1.2, in: 0.14, out: 0.4, arm: true, do: (b, w) => { b.arms(w, 'hilt'); b.drop(1 * w); b.lean(0.8 * w); } },
    brush:   { dur: 1.1, in: 0.2, out: 0.3, arm: true, do: (b, w, u) => { b.arms(w, 'hip', 2 * Math.sin(u * 14)); b.head(9 * w); } },
    tap:     { dur: 1.2, in: 0.1, out: 0.15, do: (b, w, u) => { b.toe(2.2 * w * Math.max(0, Math.sin(u * 11))); } },
    rock:    { dur: 1.7, in: 0.2, out: 0.3, do: (b, w, u) => { b.lean(1.3 * w * Math.sin(u * 4.2)); b.rise(0.9 * w * Math.max(0, Math.sin(u * 4.2))); } },
    scan:    { dur: 1.7, in: 0.2, out: 0.3, do: (b, w, u) => { b.turn(w * Math.sin(u * 3.6)); b.head(-4 * w); } },
    yawn:    { dur: 1.3, in: 0.35, out: 0.45, arm: true, do: (b, w) => { b.arms(w, 'mouth'); b.head(-10 * w); b.rise(1 * w); } },
    stretch: { dur: 1.2, in: 0.4, out: 0.45, arm: true, do: (b, w) => { b.arms(w, 'high'); b.lean(-1.5 * w); b.rise(1.2 * w); b.head(-6 * w); } },
  };
  // Each person's own small things, for when nothing is going on.
  const HABITS = {
    hero: ['neck', 'weapon', 'up', 'settle'], mage: ['rock', 'hair', 'tilt', 'hug'], duelist: ['tap', 'hair', 'hip', 'tall'],
    archer: ['scan', 'neck', 'settle', 'hip'], healer: ['chest', 'brush', 'breath', 'tilt'], sister: ['rock', 'up', 'hair', 'scan'],
    rival: ['hair', 'hip', 'tall', 'tap'],
  };
  // What a speaker does with a line the scene left alone, by the mood of their face.
  const TALK = {
    happy: ['talk', 'bounce'], laugh: ['laugh'], laughing: ['laugh'], giggle: ['giggle'], smile: ['talk'], surprised: ['start'], shout: ['point'],
    worried: ['chest', 'lean'], sad: ['down'], quiet: ['down'], hurt: ['chest'], flustered: ['neck'], embarrassed: ['neck'], determined: ['fist'],
    deadpan: ['tilt'], half: ['tilt', 'talk'], sigh: ['sigh'], impressed: ['nod'], teasing: ['lean'], neutral: ['talk', 'lean', 'tilt', 'nod'],
  };
  const HEAVY = new Set(['sad', 'quiet', 'hurt', 'worried', 'lantern']);
  const LOUD = /thud|crash|boom|screech|roar|slam|quake|stomp|bang|break|shatter|smash|explo|thunder|hitClean|hurt/i;

  // ---------------------------------------------------------------- the bodies
  // Where the free hand goes, for the party's own drawings: [hand x, hand y, elbow x, elbow y] in front of them. Their other hand holds something.
  const FREE = { mage: 'r', duelist: 'l', archer: 'r', healer: 'l', rival: 'l' };
  const SPOT = {
    open: [9, -18, 5, -14], low: [12, -17, 6, -15], out: [15, -22, 8, -20], sky: [9, -36, 7, -27], high: [8, -34, 8, -25], chest: [4, -19, 5, -14],
    mouth: [5, -26, 7, -19], neck: [-4, -28, 4, -30], temple: [5, -31, 8, -24], hip: [1, -13, -5, -17], hug: [5, -17, 3, -13], hilt: [1, -13, 0, -17], both: [8, -19, 4, -15], guard: [8, -24, 7, -18], cover: [6, -33, 8, -26],
  };
  // (Sophie's wide sleeve and Tess's glove would cross their faces on the way to some of those)
  const SPOTOF = {
    mage: { neck: [-6, -27, -9, -20], high: [12, -33, 11, -23], sky: [13, -36, 11, -25] },
    archer: { neck: [-5, -28, -9, -22] },
  };
  // The same for Ash and his sister, who have joints: forward, side, up, of the hand on our side of them (their big heads hide the other one).
  const RSPOT = {
    open: [30, 8, 70], low: [28, 8, 62], out: [46, 3, 80], sky: [42, 8, 106], high: [40, 12, 104], chest: [18, 12, 74], mouth: [20, 25, 98], neck: [-6, 20, 100], temple: [24, 20, 108], hip: [2, 22, 64], hug: [18, 4, 72],
    hilt: [5, -7, 74], both: [30, 6, 74], guard: [28, 14, 86], cover: [26, 20, 112],
  };
  function castBody(p, kind, busy) {
    const has = c => typeof p[c] === 'number', f = FREE[kind] || 'l';
    return {
      raw: o => { for (const c in o) p[c] = (p[c] || 0) + o[c]; },
      head: n => { if (has('tip')) p.tip += n; }, lean: n => { if (has('lean')) p.lean += n; }, drop: n => { if (has('drop')) p.drop += n; }, rise: n => { if (has('drop')) p.drop -= n; },
      turn: n => { if (kind === 'mage') { p.tip += 2 * n; p.lean += 0.5 * n; } else { if (has('tip')) p.tip += 3 * n; if (has('lean')) p.lean += 0.7 * n; } },
      side: n => { if (has('lean')) p.lean -= 0.6 * n; },
      foot: n => { if (has('ff') && has('fb')) { if (n > 0) p.ff += n; else p.fb += n; } }, toe: n => { if (has('ffy')) p.ffy += n; },
      arms: (w, spot, wag = 0) => {
        const q = (SPOTOF[kind] && SPOTOF[kind][spot]) || SPOT[spot]; if (!q || busy >= 1 || !has(f + 'Hx')) return;
        const k = clamp(w * (1 - busy), 0, 1), to = (c, v) => { p[c] += (v - p[c]) * k; }, x = q[0] + (spot === 'high' ? wag : 0), y = q[1] + (spot === 'high' ? 0 : wag);
        to(f + 'Hx', x); to(f + 'Hy', y); to(f + 'Ex', q[2]); to(f + 'Ey', q[3]);
      },
    };
  }
  function rigBody(p, busy, dir = 1) {
    const has = c => typeof p[c] === 'number', add = (c, n) => { if (has(c)) p[c] += n; };
    return {
      raw: o => { for (const c in o) p[c] = (p[c] || 0) + o[c]; },
      head: n => { add('stt', n * 0.13); if (n > 0) add('sth', -n * 0.05); }, lean: n => { add('stt', n * 0.62); add('leanF', n * 0.03); }, drop: n => add('sth', -n * 0.6), rise: n => add('sth', n * 0.75),          // (what shows on them is the back and the hips, their necks hardly do)
      turn: n => { add('headYaw', 0.55 * n); add('twist', 0.3 * n); }, side: n => { if ('tilt' in p && Math.abs(n) > 0.5) p.tilt = Math.sign(n); else add('twist', 0.2 * n); }, foot: () => {}, toe: n => { add('sRu', n * 0.8); },
      arms: (w, spot, wag = 0) => {
        const q = RSPOT[spot]; if (!q || busy >= 1 || !has('hRf')) return;
        const k = clamp(w * (1 - busy), 0, 1), to = (c, v) => { p[c] += (v - p[c]) * k; }, up = spot === 'high' ? 0 : 2 * wag, on = spot === 'high' ? 2.6 * wag : 0;
        const hand = (h, m) => { to(h + 'f', q[0] + on); to(h + 's', m * q[1]); to(h + 'u', q[2] + up); }, near = spot === 'hilt' || dir > 0 ? 'hR' : 'hL';
        hand(near, near === 'hR' ? 1 : -1); if (spot === 'both' || spot === 'hug' || spot === 'cover') hand(near === 'hR' ? 'hL' : 'hR', near === 'hR' ? -1 : 1);
      },
    };
  }
  // How busy the hands are with the scene's own business: 0 hanging where they always hang, 1 doing something.
  const ARMS = ['rHx', 'rHy', 'lHx', 'lHy'], RARMS = ['hRf', 'hRs', 'hRu', 'hLf', 'hLs', 'hLu'];
  const HERO_REST = [{ hRf: 2, hRs: 8, hRu: 70, hLf: 2, hLs: -8, hLu: 70 }, { hRf: 6, hRs: -5, hRu: 74, hLf: 2, hLs: -8, hLu: 70 }];          // (two ways of standing about)
  function busyOf(kind, p) {
    if (RIG.includes(kind)) { const from = R => { let d = 0; for (const c of RARMS) if (typeof p[c] === 'number' && typeof R[c] === 'number') d = Math.max(d, Math.abs(p[c] - R[c])); return clamp((d - 9) / 10, 0, 1); }; return kind === 'hero' ? Math.min(...HERO_REST.map(from)) : from(ART.sister.poses.idle); }
    const R = ART[kind] && ART[kind].poses && ART[kind].poses.idle; if (!R) return 1;
    const f = FREE[kind]; let d = 0;
    if (kind === 'mage' && (p.bo > 0.2 || p.sb > 0.5)) return 1;
    for (const c of ARMS) if (typeof p[c] === 'number' && typeof R[c] === 'number' && c[0] === f) d = Math.max(d, Math.abs(p[c] - R[c]));
    return clamp((d - 3) / 3, 0, 1);
  }

  // ---------------------------------------------------------------- the clock, the beats
  // While a choice is open the scene's clock crawls. Life goes on: its own clock runs with the wall meanwhile, and keeps what it gained.
  function lifeTime(SC, t) {
    const L = SC.aliveL = SC.aliveL && SC.aliveL.S === SC.S ? SC.aliveL : { S: SC.S, add: 0, w: null, t: null, c: null, keep: -1 };
    if (SC.phase === 'choose') { if (!L.c) L.c = { t, T: t + L.add, add: L.add }; if (L.w != null && App.wall > L.w) L.add += Math.max(0, Math.min(0.2, App.wall - L.w) - Math.max(0, t - L.t)); L.w = App.wall; L.t = t; } else L.w = null;
    return t + L.add;
  }
  // a moment of the life clock on the scene's own clock
  const sceneTime = (SC, T) => { const L = SC.aliveL, c = L.c; return !c || T <= c.T ? T - (c ? c.add : L.add) : SC.phase === 'choose' ? c.t : Math.max(c.t, T - L.add); };
  function beatsOf(SC) {
    const B = SC.aliveB; if (B && B.S === SC.S && B.n === (SC.LINES || []).length && B.go === SC.go) return B.list;
    const id = nameOf(SC), list = [], out = [];
    for (const row of D[id] || []) {
      const [w, who, verb, o = {}] = row; let t = NaN; try { t = when(SC, w); } catch (e) { /* not in this version */ }
      if (!Number.isFinite(t)) { out.push(row); continue; }
      who.split(' ').forEach((k, i) => list.push({ t: t + i * (o.gap == null ? 0.13 : o.gap) + (o.lag || 0), who: k, verb, o }));
    }
    list.sort((a, b) => a.t - b.t);
    SC.aliveB = { S: SC.S, n: (SC.LINES || []).length, go: SC.go, list, out, by: {}, plan: {} }; return list;
  }
  // one person's beats, and whether they have nothing told to do from a to b
  function mineOf(SC, kind) { const l = beatsOf(SC), B = SC.aliveB; return B.by[kind] || (B.by[kind] = l.filter(b => b.who === kind)); }
  const idle = (SC, kind, a, b) => !mineOf(SC, kind).some(m => { const v = V[m.verb]; return v && m.t < b && m.t + (m.o.dur || v.dur) > a; });
  // The small things nobody directs are settled for their whole length, once, never from frame to frame: or one would stop dead
  // in the middle (or start there) as a line ends or a beat comes in.
  const plan = (SC, key, make) => { beatsOf(SC); const P = SC.aliveB.plan; return key in P ? P[key] : (P[key] = make()); };
  function talkPlan(SC, i, seed) {
    return plan(SC, 'talk' + i, () => {
      const L = SC.LINES[i], s = L.text || ''; if (s.length <= 13 || /^\.+$/.test(s) || L.react) return null;
      const A = TALK[L.mood] || TALK.neutral, v = V[A[Math.floor(hash2(i, seed, 43) * A.length)]], at = s.search(/[,.!?] \S|\b(you|that|this|all|never|every|really|there|up|back|down)\b/), c = SC.C && SC.C[i];
      const t = SC.S[i] + (c ? c[clamp(at, 0, Math.min(c.length - 1, 24))] : 0.2), dur = Math.min(v.dur, Math.max(0.35, SC.E[i] - t - 0.25)); return idle(SC, L.who, t, t + dur) ? { v, t, dur } : null;
    });
  }
  function answerPlan(SC, i, kind, n, seed, lag) {
    return plan(SC, 'ans' + i + kind, () => {
      const L = SC.LINES[i], r = hash2(i * 3 + 1, n + seed, 41); if (r >= 0.3 || SC.E[i] - SC.S[i] <= 1.5 || (L.friends && L.friends[kind])) return null;
      const heavy = HEAVY.has(L.mood) || L.calm, v = V[heavy ? 'down' : r < 0.12 ? 'tilt' : 'nod'], t = SC.E[i] - 0.25 + lag, N = SC.LINES[i + 1];
      return (N && N.who === kind && SC.S[i + 1] < t + v.dur) || !idle(SC, kind, t, t + v.dur) ? null : { v, t, k: heavy ? 0.6 : 0.75 };
    });
  }
  // back to standing about, and out of it, over a moment (a walk starts and stops from one frame to the next)
  function easeWalk(SC, kind, T, walking) {
    const G = SC.aliveG = SC.aliveG || {}, g = G[kind], to = walking ? 0 : 1; if (!g || T < g.T - 0.5 || T > g.T + 0.5) { G[kind] = { T, v: to }; return to; }
    if (T > g.T) { const d = T - g.T; g.v = to ? Math.min(1, g.v + d / 0.4) : Math.max(0, g.v - d / 0.12); g.T = T; } return smooth(g.v);
  }
  const seedOf = SC => { const s = nameOf(SC) || ''; let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h % 997; };
  const lineNow = (SC, t) => { const S = SC.S; if (!S) return -1; let i = S.length - 1; while (i >= 0 && t < S[i]) i--; return i; };
  const xOf = (SC, k) => { const C = SC.P && SC.P[k]; return C && Number.isFinite(C.x) ? C.x : null; };

  // one beat's part in a body at time t (its hop is added to where they're drawn)
  function play(b, v, o, t, t0, kind) {
    const u = t - t0, dur = o.dur || v.dur, rin = v.in || 0.18, rout = v.out || 0.35; if (u < 0 || u > dur + rin + rout) return 0;
    const w = (o.k == null ? 1 : o.k) * ev(u, 0, dur, rin, rout); if (v.do) v.do(b, w, u, dur + rout - u, kind); return w;
  }

  // ---------------------------------------------------------------- everything about one person now
  function live(SC, kind, p, t, C) {
    if (!SC.S || !SC.LINES || !p) return p;
    const rig = RIG.includes(kind), slow = calmMotion();
    if (rig ? typeof p.leanF !== 'number' : typeof p.tip !== 'number' || typeof p.lean !== 'number') return p;
    const id = nameOf(SC), opt = (D[id] && D[id].opt) || {}, mine = mineOf(SC, kind);
    const T = lifeTime(SC, t), q = { ...p }, walking = C && C.on > 0.05, busy = busyOf(kind, p), side = C && C.dir < 0 ? -1 : 1, b = rig ? rigBody(q, busy, side) : castBody(q, kind, busy);
    // 1. what the direction says
    let told = 0;
    for (const m of mine) {
      const v = V[m.verb]; if (!v || m.t > t) continue;
      const own = m.o.hands ? (rig ? rigBody(q, 0, side) : castBody(q, kind, 0)) : b;          // (hands: true, take the hands whatever they do)
      told = Math.max(told, play(own, v, slow ? { ...m.o, k: 0.5 * (m.o.k == null ? 1 : m.o.k) } : m.o, t, m.t, kind));
    }
    if (opt.off || (opt.skip && opt.skip.includes(kind))) return q;
    // (somebody on the ground is left alone; whoever sits or kneels keeps to their head; a tall guest's hands are the scene's)
    const between = (x, a, z) => smooth(clamp((x - a) / (z - a), 0, 1)), dn = rig ? (p.stOn > 0.5 ? p.sth : 99) : p.drop || 0;
    const up = rig ? (p.stOn > 0.5 ? between(dn, 2, 5) * (1 - between(Math.abs(p.leanF), 0.8, 1.1)) : 1) : (1 - between(Math.abs(p.tip), 30, 40)) * (1 - between(dn, 12, 16)), go = up * easeWalk(SC, kind, T, walking); if (go <= 0.001) return q;
    const low = rig ? dn < 11 : dn > 4.5, lowK = rig ? 1 - between(dn, 10, 12) : between(dn, 3.5, 5.5), a = rig || FREE[kind] ? b : castBody(q, kind, 1);
    const i = lineNow(SC, t), L = i >= 0 ? SC.LINES[i] : null, seed = seedOf(SC), n = PARTY.indexOf(kind) < 0 ? 6 + kind.length : PARTY.indexOf(kind), free = (1 - told) * go, still = slow ? 0 : 1;
    const heavyLine = l => HEAVY.has(l.mood) || l.calm; let sad = 0, mine1 = 0; for (let j = i; j >= 0 && j > i - 3; j--) { const l = SC.LINES[j]; if (heavyLine(l)) sad = Math.max(sad, ev(t, SC.S[j], SC.E[j] + 0.3, 0.4, 0.5)); if (l.who === kind) mine1 = Math.max(mine1, ev(t, SC.S[j], SC.E[j], 0.2, 0.35)); }
    // 2. weight, from foot to foot
    { const P = 5.2 + 1.3 * ((n * 7 + seed) % 5) / 4, s = Math.sin(TAU * (T / P + n * 0.37)), k = Math.sign(s) * Math.pow(Math.abs(s), 0.45); a.lean(0.75 * k * (1 - 0.55 * sad) * (1 - 0.65 * lowK) * free); a.head(-1.6 * k * free); }
    let left = 1;
    for (let j = i; j >= 0 && j > i - 4; j--) {
      const l = SC.LINES[j]; if (!l.who || t > SC.E[j] + 3) continue;
      if (l.who === kind) {
        // 4. talking: one gesture, on the first word of some weight, if the scene hasn't given the hands anything to do
        const g = still && talkPlan(SC, j, seed); if (g) play(a, g.v, { k: 0.85 * free, dur: g.dur }, t, g.t, kind); continue;
      }
      // 3. listening: the head comes round to whoever talks, a bit later for each (and from one to the next), and an answer at the end of some lines
      const lag = 0.16 + 0.11 * ((n * 5 + j) % 4), hear = Math.min(left, ev(t, SC.S[j] + lag, SC.E[j] + 0.1, 0.4, 0.6)), x = xOf(SC, l.who), me = C && C.x; left -= hear;
      if (x != null && me != null) { const far = clamp(Math.abs(x - me) / 160, 0, 1); a.lean((0.9 - 0.5 * far) * hear * free); a.head((heavyLine(l) ? 4 : -2.6) * hear * free); }
      const g = still && answerPlan(SC, j, kind, n, seed, lag); if (g) play(a, g.v, { k: g.k * free }, t, g.t, kind);
    }
    // 5. a habit: a slot of 3.4 s belongs to one person, and only if nobody is saying something heavy meanwhile
    if (still && HABITS[kind]) {
      const slot = Math.floor(T / 3.4), T0 = slot * 3.4 + 0.3, here = (SC.kinds || PARTY).filter(k => HABITS[k] && (SC.P[k] || k === 'hero')), who = here[Math.floor(hash2(slot, seed, 47) * here.length)];
      if (who === kind && hash2(slot, seed, 53) < 0.62) {
        const H = low ? ['look', 'down', 'tilt', 'breath'] : HABITS[kind], v = V[H[Math.floor(hash2(slot, seed + n, 59) * H.length)]], dur = Math.min(v.dur, 1.9), K = SC.aliveL;
        if (SC.phase === 'choose' && T0 >= K.c.T) K.keep = slot;
        const ok = K.keep === slot || (() => { const t0 = sceneTime(SC, T0), t1 = sceneTime(SC, T0 + dur + (v.out || 0.35)); if (!idle(SC, kind, t0, t1)) return false; for (let j = Math.max(0, lineNow(SC, t0)); j < SC.S.length && SC.S[j] < t1; j++) { const l = SC.LINES[j]; if (l && SC.E[j] + 0.3 > t0 && (l.who === kind || heavyLine(l))) return false; } return true; })();
        if (ok) play(a, v, { k: 0.85 * free * (1 - mine1) * between(Math.abs(dn - (rig ? 11 : 4.5)), 0, rig ? 1.5 : 0.8), dur }, T, T0, kind);
      }
    }
    // 6. a bang
    if (SC.aliveBang && C) for (const B of Object.values(SC.aliveBang)) { const u = t - B.at; if (u < 0 || u > 1.6) continue; const x = C.x, d = clamp(Math.abs(x - 320) / 320, 0, 1); play(a, V.flinch, { k: (slow ? 0.4 : 0.8) * free * (busy > 0.5 ? 0.5 : 1) }, t, B.at + 0.05 + 0.1 * d + 0.03 * n, kind); }
    return q;
  }
  // How high a hop has them now (only the drawing: feet, shadow and sorting stay).
  function lift(SC, kind, t) {
    if (calmMotion() || !SC.S) return 0; let y = 0;
    for (const m of beatsOf(SC)) { if (m.who !== kind) continue; const v = V[m.verb], u = t - m.t - 0.05; if (v && v.hop && u > 0 && u < 0.34) y = Math.max(y, v.hop * (m.o.k || 1) * 4 * (u / 0.34) * (1 - u / 0.34)); }
    return y;
  }
  // Where they turn: { verb: 'face', at: a person, 'left', 'right' or an x }, from then until 'free' or the end; { verb: 'step', dx } a few steps' width.
  function stand(SC, kind, t, C) {
    let dir = null, turned = -9, step = false;
    for (const m of beatsOf(SC)) {
      if (m.t > t) break; if (m.who !== kind) continue;
      if (m.verb === 'free') dir = null;
      else if (m.verb === 'face') { const a = m.o.at, x = a === 'left' ? -1e4 : a === 'right' ? 1e4 : typeof a === 'number' ? a : xOf(SC, a); if (x != null && Math.abs(x - C.x) > 3) { dir = Math.sign(x - C.x); turned = m.t; if (m.o.dur && t > m.t + m.o.dur) { dir = null; turned = m.t + m.o.dur; } } }
      else if (m.verb === 'step') { const T = m.o.dur || Math.max(0.35, Math.abs(m.o.dx || 0) / 26), k = smooth(clamp((t - m.t) / T, 0, 1)), dx = m.o.dx || 0; C.x += dx * k; C.y += (m.o.dy || 0) * k; if (k > 0 && k < 1) { step = { k, dx }; C.on = Math.max(C.on || 0, 0.6 * Math.sin(Math.PI * k)); C.gone = (C.gone || 0) + Math.abs(dx) * k; } }
    }
    return { dir, turned, step };
  }

  // Ash on such a step: the front foot goes first and stays where it lands, then the other one follows.
  function rigStep(q, { k, dx }, dir) {
    if (typeof q.sLf !== 'number' || typeof GC === 'undefined') return;
    const d = clamp(dx * dir / GC.ART_S, -24, 24), foot = u => { const g = smooth(clamp(u, 0, 1)); return [d * (g - k), 5 * Math.sin(Math.PI * g)]; }, a = foot(k / 0.52), b = foot((k - 0.48) / 0.52), front = d > 0 === q.sLf > q.sRf;
    const [L, R] = front ? [a, b] : [b, a]; q.stOn = 1; q.sLf += L[0]; q.sLu = Math.max(q.sLu || 0, L[1]); q.sRf += R[0]; q.sRu = Math.max(q.sRu || 0, R[1]); q.sth -= 0.8 * Math.sin(Math.PI * k);
  }

  // ---------------------------------------------------------------- on the scenes
  const R = CampScene, pose0 = R.listeningPose, cue0 = {};
  R.listeningPose = function (kind, t, p) {
    const C = this.P && this.P[kind]; p = pose0.call(this, kind, t, p); if (!C || !this.S || this.aliveOff) return p;
    try {
      const own = C.on > 0.3, s = stand(this, kind, t, C); if (s.dir && !own) C.dir = s.dir;          // (own: the scene is walking them itself)
      const q = live(this, kind, p, t, C), u = t - s.turned; if (u >= 0 && u < 0.3 && typeof q.drop === 'number') q.drop += 1.2 * Math.sin(Math.PI * u / 0.3);          // (a turn dips a little)
      if (s.step && typeof q.ff === 'number') this.castWalk(q, C.gone || 0, C.on);          // (only for a step of ours: the scene walks its own people)
      return q;
    } catch (e) { this.aliveOff = true; if (typeof console !== 'undefined') console.warn('alive', nameOf(this), kind, e); return p; }
  };
  // Ash: his pose comes out of heroAt, which every scene has its own of, so each of them is wrapped where it is.
  const own = (o, k) => { const d = Object.getOwnPropertyDescriptor(o, k); return d && typeof d.value === 'function' && !d.value.alive; };
  let depth = 0;
  function wrapHero(o) {
    if (!own(o, 'heroAt')) return; const f = o.heroAt;
    o.heroAt = function (t) {
      depth++; let h; try { h = f.call(this, t); } finally { depth--; }
      if (depth || !h || !h.p || !this.S || this.aliveOff) return h;
      try { const C = { x: h.x, y: h.y, on: h.walking ? 1 : 0 }, s = stand(this, 'hero', t, C); h.x = C.x; h.y = C.y; if (s.dir && !h.walking) h.ang = s.dir < 0 ? Math.PI : 0; C.dir = Math.cos(h.ang || 0) < -0.05 ? -1 : 1; h.p = live(this, 'hero', h.p, t, C); if (s.step && !h.walking) rigStep(h.p, s.step, C.dir); } catch (e) { this.aliveOff = true; console.warn('alive hero', nameOf(this), e); }
      return h;
    };
    o.heroAt.alive = true;
  }
  // His sister: her sprite asks pose() directly (js/area4-story.js), so it's her pose that is wrapped.
  let sis = 0;
  function wrapSister(o) {
    if (!own(o, 'pose')) return; const f = o.pose;
    o.pose = function (k, t, ...r) {
      if (k !== 'sister') return f.call(this, k, t, ...r); sis++; let p; try { p = f.call(this, k, t, ...r); } finally { sis--; }
      const C = this.P && this.P.sister; if (sis || !C || !p || !this.S || this.aliveOff) return p;
      // (a step of ours is on the legs she walks with, half as wide)
      try { const own = C.on > 0.3, s = stand(this, 'sister', t, C); if (s.dir && !own) C.dir = s.dir; let q = live(this, 'sister', p, t, C); if (s.step && !own) { const P = ART.sister.poses, k = s.step.k, w = 0.5 * Math.sin(Math.PI * k), arms = {}; for (const c of RARMS) arms[c] = q[c]; q = Object.assign(poseMix(q, poseMix(P.runA, P.runB, smooth(k)), w), arms); } return q; } catch (e) { this.aliveOff = true; console.warn('alive sister', nameOf(this), e); return p; }
    };
    o.pose.alive = true;
  }
  // Loud sounds of the scene, and hops.
  function wrapCue(o) {
    if (!own(o, 'cue')) return; const f = o.cue;
    o.cue = function (id, at, snd, fx) { if (snd && LOUD.test(snd) && Number.isFinite(at)) { if (!this.aliveBang || this.aliveBangS !== this.S) { this.aliveBang = {}; this.aliveBangS = this.S; } this.aliveBang[id] = { at, snd }; } return f.call(this, id, at, snd, fx); };
    o.cue.alive = true;
  }
  const react0 = R.stageReaction;
  R.stageReaction = function (t, actors) {
    const beat = react0.call(this, t, actors); if (this.aliveOff) return beat;
    for (const s of actors) { if (!s || !s.at || s.yDraw != null || s.at.lift || s.at.on > 0.05) continue; const y = lift(this, s.k, t); if (y > 0.05) s.yDraw = s.at.y - y; }
    return beat;
  };
  function install() {
    // The rival's ring and his night at the camp are two scenes each behind one name (js/scenes-d.js, rv2dPick): they are named here.
    const his = typeof Rv2Score !== 'undefined' ? { rivalScore: Rv2Score, rivalAgain: Rv2Again, rivalBowl: Rv2Bowl, rivalAfter: Rv2After } : {};
    for (const id in his) his[id].aliveId = id;
    const seen = new Set(), all = [...Object.values(ANIM_SCENES), ...Object.values(his)]; if (typeof ROAD_SCENES !== 'undefined') for (const f of Object.values(ROAD_SCENES)) { try { all.push(f()); } catch (e) { /* not here */ } }
    for (const s of all) for (let o = s; o && o !== Object.prototype && !seen.has(o); o = Object.getPrototypeOf(o)) { seen.add(o); wrapHero(o); wrapSister(o); wrapCue(o); }
  }
  if (typeof window !== 'undefined') { if (document.readyState === 'complete') install(); else window.addEventListener('load', install); }

  return {
    D, V, HABITS, SPOT, SPOTOF, RSPOT, when, nameOf, beatsOf, live, stand, install,
    // rows: the beats; opt: { off: true } no life of its own at all, { skip: ['hero'] } not for these
    direct(id, rows, opt) { const was = D[id] || [], d = D[id] = was.concat(rows); d.opt = Object.assign({}, was.opt, opt); },
    // beats whose moment isn't in the scene as it is now (for tools: a typo, or a line only said in another version)
    lost(SC) { beatsOf(SC); return SC.aliveB.out; },
  };
})();
