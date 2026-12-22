'use strict';
// PLAN 69, step 1, fourth round (2026-12-22, the user: "can we make it so she isnt holding the sword so weirdly" and "the hair looks a bit
// weird, can you restart the design a bit to make sure it looks fine too"). Hair is one smooth sheet with strands, a shine band and soft
// ends now (the old locks were tubes with sharp tips); her arm and hand show on the sword. Face, skirt and scarf from tools/sister-dawn.js.
//   siK long and loose    siL two tails tied low    siM to her shoulders       ...a ...b ...c the three holds
const SF_HEAD = {
  SE: ['................', '.....33443......', '...3344444433...', '..334444444443..', '.33444554444443.', '.34455535554443.', '3345554455354544', '3344444344444343', '3343444434443443', '334434S443443S43', '2334SSS34SS3SS33', '2334SeeSSSSeeS32', '2333SiUSSSSiUS32', '2233SiXSSSSiXS2.', '.22.xxSSSSSSxx..', '....sSSSSSSSs...', '......SSSSS.....', '................'],
  E: ['................', '....33443.......', '..334444433.....', '.3344444444433..', '33444554444443..', '34455535554444..', '34555445535544..', '334444344444343.', '3343444434443S..', '334344344S34SS..', '2334343SSSSSSS..', '2333433SSSSeeS..', '2233332SSSSiUS..', '2223322SSSSiXS..', '.22.22.SSSSxx...', '..2....sSSSSs...', '........SSSS....', '................'],
};
const SF_HUE = [['#8676b4', '#ab9cd6', '#cdc0ec', '#e9e0fa', '#ffffff'], ['#a477ac', '#cf9ccb', '#efbcd8', '#fbd9e6', '#fff2f4'], ['#c0726e', '#ec9688', '#ffb9a0', '#ffd6b8', '#fff0d8']].map(r => r.map(hexRGB));
const sfTone = (tone, g) => { const a = Math.min(1, Math.floor(g)), f = clamp(g - a, 0, 1), i = clamp(Math.round(tone), 0, 4), p = SF_HUE[a][i], q = SF_HUE[a + 1][i]; return packRGB(...p.map((v, k) => Math.round(v + (q[k] - v) * f))); };
// a sheet of hair, row by row. L(u), R(u): its two edges (x) from the root (u 0) to the ends (u 1); K locks across it, each ending where it likes
function sfSheet(y0, len, L, R, K, o = {}) {
  prPart(); const n = Math.ceil(len) + 1, hue = o.hue || [0.4, 1.9];
  for (let j = 0; j < n; j++) {
    const u = j / (n - 1), l = L(u), r = R(u); if (r - l < 0.4) continue;
    for (let x = Math.floor(l); x <= Math.floor(r); x++) {
      const v = clamp((x + 0.5 - l) / (r - l), 0, 0.999), k = Math.floor(v * K), w = v * K - k, end = (o.ends ? o.ends[k % o.ends.length] : 1), tip = clamp((u - end + 0.26) / 0.26, 0, 1);
      if (u > end || Math.abs(w - 0.5) > 0.5 * Math.sqrt(1 - tip * tip) + 0.12) continue;          // (round, soft ends)
      let t = 2.5 + (0.45 - w) * 1.5 - u * 0.5 + (o.lift || 0);          // lit on the side the light comes from, one step darker where two locks meet
      if (K > 1 && w > 0.82 && (j + k * 3) % 7 !== 0) t -= 0.8; if (Math.abs(u - (o.shine ?? 0.2) - Math.abs(v - 0.5) * 0.1) < 0.045) t += 1.1; if (x === Math.floor(l) || x === Math.floor(r)) t -= 0.7;
      prDot({ x, y: y0 + j }, sfTone(t, clamp((u - hue[0]) / (1 - hue[0]), 0, 1) * hue[1]));
    }
  }
}
const sfWave = (J, t, k = 0, a = 1) => u => dwSway(J) * 0.55 * Math.pow(u, 1.5) * a + Math.sin(t * 2.6 - u * 3.2 + k) * 0.95 * u * a;
const SF_HAIR = {
  K: { back: (st, J, t) => { const x = st.at.hx + 8, y = st.at.hy, w = sfWave(J, t); sfSheet(y + 6, 28, u => x - 7.2 - 4.6 * Math.sin(u * 2.2) - 2 * u * u * u + 0.7 * Math.sin(u * 9) * u + w(u), u => x + 6.8 + 0.8 * Math.sin(u * 3) + w(u) * 0.6, 6, { ends: [0.88, 1, 0.95, 0.9, 0.84, 0.9] }); },
    front: (st, J, t) => { const x = st.at.hx + 8, y = st.at.hy, w = sfWave(J, t, 1, 0.35); sfSheet(y + 9, 14, u => x - 7.6 + 0.6 * u + w(u), u => x - 4.4 - 0.4 * u + w(u), 1, { shine: 0.12 }); sfSheet(y + 10, 11.5, u => x + 5.4 + 0.3 * u + w(u), u => x + 7.6 + 0.2 * u + w(u), 1, { shine: 0.12, lift: -0.4 }); } },
  L: { back: (st, J, t) => { const x = st.at.hx + 8, y = st.at.hy, w = sfWave(J, t, 2, 0.6); sfSheet(y + 13, 19, u => x + 4.8 + 2.4 * Math.sin(u * 2.2) + w(u), u => x + 7.2 + 3.6 * Math.sin(u * 2.4) + w(u), 2, { ends: [1, 0.9], lift: -0.5 }); },
    front: (st, J, t) => { const x = st.at.hx + 8, y = st.at.hy, w = sfWave(J, t); sfSheet(y + 14, 21, u => x - 7.8 - 5.6 * Math.sin(u * 2.3) + w(u), u => x - 4.6 - 1.8 * Math.sin(u * 2.3) - 0.6 * u + w(u), 2, { ends: [0.92, 1] }); cuBow(x - 7.4, y + 15.2, J, 0.75); } },
  M: { back: (st, J, t) => { const x = st.at.hx + 8, y = st.at.hy, w = sfWave(J, t, 0, 0.5); sfSheet(y + 7, 14, u => x - 7.4 - 2 * Math.sin(u * 2) + w(u), u => x + 7 + 0.8 * u + w(u), 5, { ends: [0.94, 1, 0.92, 0.96, 1], hue: [0.55, 1.2] }); },
    front: (st, J, t) => { const x = st.at.hx + 8, y = st.at.hy, w = sfWave(J, t, 1, 0.35); sfSheet(y + 9, 11, u => x - 7.8 + 0.3 * u + w(u), u => x - 4.4 - 0.4 * u + w(u), 1, { shine: 0.14 }); sfSheet(y + 10, 9, u => x + 5.4 + w(u), u => x + 7.7 + w(u), 1, { shine: 0.14, lift: -0.4 }); } },
};
// (the sun is dwSun, tools/sister-dawn.js: two slimmer ones were tried and read as nails, then as a queen's crown)
// the three holds: where her hand is and which way the blade goes, from the middle of her belt
const SF_HOLD = { a: { H: [2.6, -3.4], E: [-4.6, 0.6], d: [-0.83, -0.56], over: 1 }, b: { H: [-3.4, 1.4], E: [-5.4, -2.6], d: [0.86, 0.5], over: 1 }, c: { H: [-5.4, 1.2], E: [-6.2, -2.8], d: [-0.86, 0.5], over: 0 } };
const SF_SLEEVE = GCH_R(['#5a3592', '#9a72d4', '#bf9cee', '#e4d2fc']), sfCuff = (H, S, pals, k) => dwBell(H, S, { R: { sleeve: SF_SLEEVE, hand: pals.R.hand } }, k);          // (lighter than the coat, so her arms read against it)
function sfHold(st, pals, h, tick) {
  const x = st.at.cx, y = st.at.cy, H = { x: x + h.H[0], y: y + h.H[1] }, E = { x: x + h.E[0], y: y + h.E[1] }, S = st.shoulder, T = { x: H.x + h.d[0] * 25, y: H.y + h.d[1] * 25 }, R = pals.R;
  GC.hunterSword(H, T, pals, false, tick);
  prPart(); prCap(S, E, 1.8, 1.5, SF_SLEEVE); prCap(E, { x: E.x + (H.x - E.x) * 0.5, y: E.y + (H.y - E.y) * 0.5 }, 1.5, 1.5, SF_SLEEVE); sfCuff(H, E, pals, 0.72);
}
const SF_LEGS = { SE: ['.....nNMn676....', '.....nNMn676....', '.....nNMn676....', '.....nNMn676....', '.....nNMn676....', '.....nMn..67....', '.....nMn..67....', '.....nMn..67....', '.....nMn..67....', '.....nMn..67....', '....lLyl..lL....', '....oOQo..89....', '....oOQo..898...', '....oOOQo.8998..', '....ooooo.8888..'] };
const SF_MAPS = Object.assign({}, DW_MAPS, { legs: Object.assign({}, DW_MAPS.legs, { stand: Object.assign({}, DW_MAPS.legs.stand, SF_LEGS) }), head: Object.assign({}, DW_MAPS.head, SF_HEAD, { tag: 'soft' }) });
const SF_PAL = Object.assign({}, DW_PAL, { hair: SF_HUE[0].map(c => rgbHex(c)), blade: { half: [[0, 1.1, 1.1], [0.05, 1.5, 1.3], [0.7, 1.5, 1.1], [0.9, 1.1, 0.5], [1, 0.1, -0.3]], core: [0.1, 0.84] }, steel: ['#3a3454', '#6a6288', '#b8b4d4', '#ffffff'], guard: ['#8e5a26', '#e0a040', '#ffe08a'], grip: '#8a2a3c' });
function sfLook(k, h, hold0 = 'a') {
  const mk = (id, rest, sol, hold) => { let cur = null; const pals = siPal(Object.assign({ maps: SF_MAPS }, SF_PAL, { noSkirt: true })); pals.scarfEnds = { *[Symbol.iterator]() { if (cur) { dwSun(cur.st, cur.t, 1); SF_HAIR[h].back(cur.st, cur.J, cur.t); } } };
    ART[id] = Object.assign(Object.create(ART.heroGC), { rest: 'idle', poses: Object.assign({}, GCH.poses, { idle: rest, home: rest, ready: rest }), mirror: true, idle() {}, live: null,
      draw(p, st, o = {}) { const J = gcSolve(p), t = o.t ?? (App.wall || 1.2), posed = p.stOn > 0.5, f = gcFrameInfo(p, J, t, posed, {}); if (!posed) f.sheathed = 'down'; cur = { st, J, t };
        GC.hunterFrame(st, J, pals, f, { rim: '#fff0dc', post: () => {
          dwSkirt(st, J, pals); if (st.hand && !posed) sfCuff(st.hand, { x: st.at.cx + 1, y: st.at.cy - 7 }, pals, 0.72); dwWrap(st, pals, J); SF_HAIR[h].front(st, J, t); if (!posed) sfHold(st, pals, SF_HOLD[hold], f.tick); else if (st.handAt) sfCuff(st.handAt, st.shoulder, pals, 0.9); } });
        if (sol) siSolid(st, sol, Math.floor(t * 10) + 3); } });
    KITS[id] = Object.assign({}, KITS.siA, { art: id }); };
  mk(k, DW_IDLE, 0, hold0); for (const q of 'abc') mk(k + q, DW_IDLE, 0, q); mk(k + 's', DW_ACT, 0, 'a'); for (const s of [1, 2, 3]) mk(k + s, DW_IDLE, s, hold0);
}
sfLook('siK', 'K', 'c'); sfLook('siL', 'L', 'c'); sfLook('siM', 'M', 'c');
