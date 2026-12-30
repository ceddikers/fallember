'use strict';
// Shared constants and small helpers. Every other script relies on these.

const VERSION = 'v0.88.2';
// The game's name, a draft (2026-12-05, the user: "maybe.. Fallember"). On the title it is a logo (js/logo-data.js,
// made by tools/mklogo.py, which has its own copy of the name); this is for the name written as text.
const GAME_NAME = 'FALLEMBER';

// The logical view is 1280 x 720. Art is drawn at half that (640 x 360) and enlarged without smoothing,
// so one art pixel is a 2 x 2 block of the scene; light, glow and blur stay smooth on top of it.
const VW = 1280, VH = 720, APX = 2, AW = VW / APX, AH = VH / APX, LPAD = 16;
const TAU = Math.PI * 2;
// (2026-12-30) Math.hypot is asked thousands of times a picture, and the browser's own makes a list for every call. This gives the same number to the last digit
// (its way of adding up, step for step: 8 million compared) in a quarter of the time. Anything out of the ordinary still goes to the browser's.
Math.hypot = (own => {
  const A = Math.abs, Q = Math.sqrt;
  return function hypot(a, b, c) {
    const n = arguments.length;
    if (n === 2) { const x = A(a), y = A(b), m = x > y ? x : y; if (m > 0 && m < Infinity) { const p = x / m, q = y / m, r = Q(p * p + q * q) * m; if (r === r) return r; } }
    else if (n === 3) { const x = A(a), y = A(b), z = A(c), w = x > y ? x : y, m = z > w ? z : w; if (m > 0 && m < Infinity) { const p = x / m, q = y / m, k = z / m, s = p * p, d = q * q, e = s + d, r = Q(e + (k * k - (e - s - d))) * m; if (r === r) return r; } }
    return own(...arguments);
  };
})(Math.hypot);
const FLOOR_TOP = 198;       // art y where the stage floor starts
const FIGHT_Y = 288;         // art y of the line the fighters stand on

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const easeOut = t => { t = 1 - clamp(t, 0, 1); return 1 - t * t * t; };
const easeIn = t => { t = clamp(t, 0, 1); return t * t * t; };

// (plan 30) EACH FOE'S OWN ENTRANCE AND FALL. A foe's art file fills these in; view.js and main.js play them.
//   ARRIVE[kind] = { len, keys, at, cues, star }   how it comes on when the fight opens
//   FALL[kind]   = { len, keys, at, cues, lie }    how it falls when it is beaten
//  - len   seconds it takes.
//  - keys  poses of its own art, timed from its start: [[s, pose, easeIn, ease], ...] (as a move's keys). The first key's
//          pose is where it begins. Left out: it stands in its rest pose (an entrance) or its down/kneel pose (a fall).
//  - at(v, s, p)  optional, every frame: s seconds in, p the pose (change it in place). Returns { dx, dy, alpha } (art
//          pixels from where it stands; alpha 0..1) or nothing. Paths, slides, a body sinking out of sight.
//  - cues  [[s, fn(V, v, t)], ...]: run once as s passes (sounds, Fx, shake). t is the fight time of the cue.
//  - star  (an entrance) the fight opens the boss's way (the swirl, the camera close on it, its name), as the Rival's and
//          Sable's do. Bosses (kit boss: true) always open that way.
//  - lie   (a fall) seconds it stays down after len before it fades (default 0.5).
// Nobody arrives in a fight opened with Reduced motion, or in the checking tools (unless film.html is given &arrive=1).
const ARRIVE = {}, FALL = {};
// a hump from 0 up to 1 and back to 0 while x runs from a to a + d (for idle moments that come and go)
const bump = (x, a, d) => (x >= a && x <= a + d ? Math.sin(Math.PI * (x - a) / d) : 0);

// A fixed pseudo-random number for a pair of whole numbers. Effects use this instead of Math.random,
// so nothing that is only drawn can ever change a fight.
// Math.hypot(a, b, 1) to the last digit (the browser's own way of adding them up), without the list it makes for every call
function hypot1(a, b) {
  if (a < 0) a = -a; if (b < 0) b = -b; let m = a > b ? a : b; if (m < 1) m = 1; if (!(m < Infinity)) return Math.hypot(a, b, 1);
  let n = a / m, s = n * n, k = 0; n = b / m; let q = n * n, p = s + q; k = (p - s) - q; s = p; n = 1 / m; q = n * n - k; return Math.sqrt(s + q) * m;
}
function hash2(x, y, s = 0) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1013904223)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

// Smooth noise, 0 to 1, over cells one wide with a hash2 at each corner. Painting goes dot by dot along a row, so the corners of the cell
// it was last asked about are kept: most dots are in the same one.
let CN_X = NaN, CN_Y = NaN, CN_S = NaN, CN_A = 0, CN_B = 0, CN_C = 0, CN_D = 0;
function cellNoise(x, y, s = 0) {
  const i = Math.floor(x), j = Math.floor(y);
  if (i !== CN_X || j !== CN_Y || s !== CN_S) { CN_X = i; CN_Y = j; CN_S = s; CN_A = hash2(i, j, s); CN_B = hash2(i + 1, j, s); CN_C = hash2(i, j + 1, s); CN_D = hash2(i + 1, j + 1, s); }
  let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const p = CN_A + (CN_B - CN_A) * u, q = CN_C + (CN_D - CN_C) * u; return p + (q - p) * v;
}

// A seeded random source for fight logic (mulberry32). The same seed always gives the same numbers.
function makeRng(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.state = () => a >>> 0;
  return next;
}

// Ordered dither threshold, 0 to 1.
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bayer = (x, y) => (BAYER4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

// '#rgb', '#rrggbb', 'rgb(…)' or 'rgba(…)' as [r, g, b, a] with a from 0 to 1.
function cssRGB(c) {
  if (c[0] === '#') {
    let s = c.slice(1);
    if (s.length === 3) s = s.split('').map(x => x + x).join('');
    const n = parseInt(s, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1];
  }
  const m = c.match(/[\d.]+/g).map(Number);
  return [m[0], m[1], m[2], m.length > 3 ? m[3] : 1];
}

// Where the logical view sits on the screen: scale and offset, in device pixels.
const view = { s: 1, ox: 0, oy: 0 };

// Player options. The first three are the timing options the plan asks for from the first build.
const Settings = { windows: 'normal', offset: 0, practice: false, sound: true, music: true, blur: true, enemyLook: 'gc', motion: 'full', sfxVol: 10, musicVol: 10, bgQuiet: false, keys: {}, pace: 'calm', textSpeed: 'normal', autoText: false, townRun: true, foeHp: false, foeTells: true, prep: 'normal', noSpider: false };          // (2026-12-26: noSpider, the Arena's big spider without its hair and keeping still, js/foes/ar-spider-hooks.js)          // (2026-12-10: foeTells, a line of words for each enemy move)          // (v0.86.0: foeHp, enemy health as numbers)          // (v0.85.0: townRun, he runs in town)          // (v0.56.0: pace, the fight's speed)          // (v0.33.0: keys: the player's own key for an action)          // (v0.32.0: volumes in tenths, mute while hidden)
// (v0.56.0) Battle speed (the user: "the attacks maybe go a bit too fast"). The whole fight clock runs at this share of
// real time, so every swing, wind-up and landing comes slower, and each timing window lasts longer in real time with it.
// Calm is the default; Normal is the speed every move was made at.
const PACES = { slow: 0.72, calm: 0.85, normal: 1 };
const fightPace = () => PACES[Settings.pace] || 1;
// (v0.56.0) Text speed: how fast lines type out in cutscenes, campfire talk and lessons (Instant: whole at once)
const TEXT_SPEEDS = { slow: 0.6, normal: 1, fast: 1.8, instant: 1000 };
const textK = () => TEXT_SPEEDS[Settings.textSpeed] || 1;
const Store = {
  key: 'hyuugame.settings', canWrite: true, writes: 0,
  load() {
    try {
      const s = JSON.parse(localStorage.getItem(this.key) || 'null');
      if (s) for (const k in Settings) if (typeof s[k] === typeof Settings[k]) Settings[k] = s[k];
      Settings.enemyLook = 'gc';          // (v0.86.0, plan 34) the Old look is no longer offered (tools may still set it)
    } catch (e) { /* no storage: keep the defaults */ }
  },
  // Test pages set canWrite to false, so a test can never touch what the player saved.
  save() {
    if (!this.canWrite) return;
    this.writes++;
    try { localStorage.setItem(this.key, JSON.stringify(Settings)); } catch (e) { /* ignore */ }
  },
};
