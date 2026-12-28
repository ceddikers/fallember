'use strict';
// THE PAINTER (plan 44, step 5; 2026-12-12): how the Ink Master is met on act 2's road, what she leaves behind, and
// the picture she keeps of the party. Her voice, picked by the user: bossy, a painter talking to her model ("Chin up.
// No, the other way. Hold that."). The scene itself: js/scene-painter.js. The rules of her boons: js/engine.js (wetInk,
// cleanPage, steadyHand, sketch, mixEl, foesFirst).
//
// Two ways through it:
//   STAND FOR HER        an hour of holding still: a small sketch to keep, and the next fight's enemies act first.
//   ASK ABOUT THE BRUSH  the fight (js/foes/inkmaster*.js). A loss ends the event, not the run (RoadEv.afterLoss).
// She remembers: Bank.story.painter = { how: 'stood' | 'won' | 'lost', who: [kinds], beat }. The next time she is met,
// that is what's on her easel.

// ---------------------------------------------------------------- her boons (only beating her offers them), her keepsakes
Object.assign(BOONS, {
  wetInk:     { party: true, tier: 2, set: true, own: 'THE PAINTER', name: 'Wet Ink', text: 'The first time each fighter hits an enemy, they leave ink on it. The next ally to hit that enemy deals 50% more damage.', mod: { wetInk: 0.5 } },
  cleanPage:  { party: true, tier: 2, set: true, own: 'THE PAINTER', name: 'Clean Page', text: "In each fight, the first bad effect put on each fighter doesn't work.", mod: { cleanPage: 1 } },
  steadyHand: { party: true, tier: 2, set: true, own: 'THE PAINTER', count: true, name: 'Steady Hand', text: 'After 5 clean presses in a row, by anyone, the next skill costs no Focus. Any other press starts the count over.', mod: { steadyHand: 5 } },
  kSketch:    { party: true, keep: true, set: true, tier: 2, name: 'Small Sketch', text: 'The first time anyone uses Brace in a fight, everyone gets 1 Focus.', mod: { sketch: 1 } },
  kPainting:  { party: true, keep: true, set: true, tier: 2, name: 'The Painting', text: 'The fighters in the painting start each fight with 1 more Focus.' },
});
const PAINTER_BOONS = ['wetInk', 'cleanPage', 'steadyHand'];
if (typeof BOON_ICONS !== 'undefined') {
  const I = {
    // a blot, still running
    wetInk: ['.....JJJ.......', '...JJJJJJJ.....', '..JJiiJJJJJJ...', '.JJiiJJJJJJJJ..', '.JJiJJJJJJJJJ..', 'JJJJJJJJJJJJJJ.', 'JJJJJJJJJJJJJJ.', '.JJJJJJJJJJJJ..', '.JJJ.JJJJ.JJJ..', '..JJ..JJJ..J...', '..JJ..JJJ......', '...J...JJ......', '.......JJ......', '........J......'],
    // an empty sheet, one corner turned up
    cleanPage: ['..nnnnnnnnnn...', '..nNNNNNNNNNn..', '..nNNNNNNNNNn..', '..nNNNNNNNNNn..', '..nNNNNNNNNNn..', '..nNNNNNNNNNn..', '..nNNNNNNNNNn..', '..nNNNNNNNNNn..', '..nNNNNNNNNbb..', '..nNNNNNNNbNb..', '..nNNNNNNbNb...', '..nnnnnnnbb....'],
    // a brush held upright, one straight stroke under it
    steadyHand: ['.......c.......', '.......c.......', '.......c.......', '.......b.......', '.......c.......', '.......b.......', '......ggg......', '......nnn......', '.....nnnnn.....', '.....kkkkk.....', '......kkk......', '.......k.......', '...............', '..kkkkkkkkkkk..', '...kkkkkkkkk...'],
    // a little drawing of someone on a torn sheet
    kSketch: ['..nnnnnnnnn....', '.nNNNNNNNNNn...', '.nNNNkkNNNNn...', '.nNNkNNkNNNn...', '.nNNNkkNNNNn...', '.nNNkkkkNNNn...', '.nNkNkkNkNNn...', '.nNNNkkNNNNn...', '.nNNkNNkNNNn...', '.nNNkNNkNNNn...', '.nNNNNNNNrNn...', '..nnnNnnnnn....'],
    // the finished painting, framed, three of them in it and her red seal
    kPainting: ['BBBBBBBBBBBBBBB', 'BcccccccccccccB', 'BcNNNNNNNNNNNcB', 'BcNNNNNkNNNNNcB', 'BcNkNNkkkNNkNcB', 'BckkkNkkkNkkkcB', 'BckkkNkkkNkkkcB', 'BcNkNNkkkNNkNcB', 'BcNkNNkNkNNkNcB', 'BcNNNNNNNNNrNcB', 'BcccccccccccccB', 'BBBBBBBBBBBBBBB'],
  };
  for (const id in I) { BOON_ICONS[id] = I[id].map(r => r.padEnd(15, '.').slice(0, 15)); if (typeof boonIconCache !== 'undefined') delete boonIconCache[id]; }
}

// ---------------------------------------------------------------- The Long Brush, for the mage: hers, cut down to size
if (typeof NEW_WEAPONS !== 'undefined') {
  GEAR.longBrush = NEW_WEAPONS.longBrush = { name: 'The Long Brush', slot: 'weapon', who: 'mage', rar: 4, relic: true, own: 'THE PAINTER', stat: { mag: 27, spd: 2 },
    fx: { mixEl: 1 }, text: 'When Sophie switches elements, her spell costs 1 less Focus, down to 1.',
    fx5: { mixEl: 1, startFocus: 1 }, text5: 'When Sophie switches elements, her spell costs 1 less Focus, down to 1. Start each fight with 1 extra Focus.', embers: 200 };
  ITEMS.relic_longBrush = { name: 'Relic: The Long Brush', rar: 4, kind: 'relic', gear: 'longBrush' };
}
if (typeof WEAPON_LOOKS !== 'undefined') {
  WEAPON_LOOKS.longBrush = { brush: true, cover: ['#1c0e0a', '#4a2a20', '#7a4e36', '#b4805a'], trim: ['#7a5a20', '#c8962e', '#f4d27a', '#fff4c8'], page: ['#8a7c64', '#c8bca0', '#ece2ca', '#fffaf0'],
    crystal: ['#1a2a5a', '#5a7ad8', '#b8d0ff', '#ffffff'], feather: ['#5a0c08', '#a81c10', '#e03c20', '#ff8058'], corners: 'none', emblem: 'none', ink: ['#07080f', '#141826', '#2c3858', '#7e94c4'], glow: '#a8c0ff' };
}
// Slung up over her shoulder while she stands by; when she casts it lifts out of her hand and paints by itself, as her
// books float. R: her ramps dressed in this look (lookBookR); c: the book's place, p.bo how far it has left her hand.
function mageBrush(G, p, R, LK) {
  const k = smooth(clamp(p.bo, 0, 1)), g = clamp(p.glow, 0, 1), H = { x: lerp(G.hand.x, G.book.x, k), y: lerp(G.hand.y, G.book.y, k) };
  const ang = lerp(-139, -58, k) + (p.br || 0) * lerp(1, 1.3, k), f = lerp(12, 7, k), ux = Math.cos(ang * D2R), uy = Math.sin(ang * D2R);
  const at = (a, w = 0) => ({ x: H.x + ux * a - uy * w, y: H.y + uy * a + ux * w }), b = uy < -0.1 ? Math.min(15, (-1.5 - H.y) / -uy) : 15, ink = Looks.ramp(LK.ink), T = R.sash;
  prPart(); prCap(at(-b), at(f), 0.9, 1, R.cover);
  for (let i = -b + 3; i < f - 1; i += 5) prDot(at(i, -0.5), R.cover.h);
  prPart(); prCap(at(-b - 0.8), at(-b + 0.4), 1.1, 1, R.gold);
  // her red cord, tied under the collar, the end hanging
  const q = at(f - 2); prPart(); prCap(q, { x: q.x - 0.6, y: q.y + 4.5 }, 0.6, 0.5, T); prPart(); prCap({ x: q.x - 0.6, y: q.y + 4.5 }, { x: q.x - 1.2, y: q.y + 7.5 }, 1, 0.5, T); prDot(q, T.h);
  prPart(); prCap(at(f - 1.2), at(f + 0.6), 1.7, 1.9, R.gold);
  // the hair: cream at the root, soaked to a point; the wet part takes the light of the spell
  const L = 12.5, T0 = at(f), T1 = at(f + L), [x0, y0, x1, y1] = prBox(Math.min(T0.x, T1.x) - 6, Math.min(T0.y, T1.y) - 6, Math.max(T0.x, T1.x) + 6, Math.max(T0.y, T1.y) + 6);
  prPart();
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const dx = x + 0.5 + PR.ox - T0.x, dy = y + 0.5 + PR.oy - T0.y, u = (dx * ux + dy * uy) / L, w = -uy * dx + ux * dy;
    if (u < 0 || u > 1) continue;
    const hw = u < 0.4 ? lerp(1.5, 3.3, Math.sin(u / 0.4 * Math.PI / 2)) : 3.3 * Math.pow(Math.max(0, 1 - (u - 0.4) / 0.6), 0.6); if (Math.abs(w) > hw + 0.2) continue;
    const i = y * PR.SW + x, s = Math.floor(w + 20), lit = -w / hw;
    if (u < 0.3 + 0.2 * hash2(s, 3, 5)) prPut(i, R.page, lit > 0.3 ? 3 : lit > -0.4 ? 2 : 1);
    else if (g > 0.6 && u > 1.05 - 0.5 * (g - 0.4)) prPut(i, R.crystal, lit > 0 ? 3 : 2);
    else prPut(i, ink, lit > 0.4 && u < 0.85 ? 3 : lit > 0 ? 2 : 1);
  }
}
if (typeof mageBook === 'function') {
  const mb0 = mageBook;
  mageBook = function (G, p, R) { const L = Looks.of('mage'); if (L && L.brush) return mageBrush(G, p, R, L); return mb0(G, p, R); };
}

// ---------------------------------------------------------------- her picture of the party
// Ink on paper: the pines and the mist first, then everyone in it, their own drawings turned to four tones of ink with
// the reds left red, and her seal. P: { how: 'stood' | 'won' | 'lost', who: [kinds] }. 176 x 112, kept once made.
const PA_W = 176, PA_H = 112, PA_POSE = {
  stood: { hero: 'stand', mage: 'vic', duelist: 'vic', archer: 'vic', healer: 'vic' },
  won: { hero: 'followB', mage: 'stormUp', duelist: 'cutF', archer: 'full', healer: 'raise' },
  lost: { hero: 'hurt', mage: 'hurt', duelist: 'hurt', archer: 'hurt', healer: 'hurt' },
};
PA_POSE.walked = PA_POSE.stood;          // (they left before she got past their legs)
const paKept = {};
function inkFigure(kind, pose) {
  const A = ART[kind === 'hero' ? 'heroGC' : kind], stand = pose === 'stand', p = Object.assign({}, A.poses[stand ? 'idle' : pose] || A.poses[A.rest], stand ? { stOn: 0, lunge: 0, leanF: 0.04, hRf: 2, hRs: 8, hRu: 70, hLf: 2, hLs: -8, hLu: 70 } : {}), st = {};
  if (A.live) { const L = A.live({ x: 0, y: 0, lift: 0, art: A, u: { id: 0 } }, p, 0, true); GC.hunterFrame(st, L.J, heroSwordPal(), stand ? Object.assign({}, L.f, { sheathed: true, stance: 'stand' }) : L.f, { rim: '#ffd6a8' }); }
  else A.draw(p, st, {});
  return st;
}
function inkPicture(P) {
  const key = [P.how, ...P.who, Looks.key('hero'), ...P.who.map(k => Looks.key(k))].join();
  if (paKept[key]) return paKept[key];
  const c = document.createElement('canvas'); c.width = PA_W; c.height = PA_H;
  const g = c.getContext('2d', { willReadFrequently: true }), I = g.createImageData(PA_W, PA_H), D = I.data, hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const put = (x, y, h, a = 1) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= PA_W || y >= PA_H) return; const i = (y * PA_W + x) * 4, q = hex(h); for (let k = 0; k < 3; k++) D[i + k] += (q[k] - D[i + k]) * a; D[i + 3] = 255; };
  // the paper: a warm sheet with its fibres showing, darker toward the edges
  for (let y = 0; y < PA_H; y++) for (let x = 0; x < PA_W; x++) {
    const n = hash2(x >> 2, y, 3), e = Math.min(x, y, PA_W - 1 - x, PA_H - 1 - y);
    put(x, y, '#e6dcc4'); put(x, y, n < 0.12 ? '#d2c6aa' : '#f0e8d2', 0.35); if (e < 5) put(x, y, '#b8aa8a', (5 - e) * 0.09);
  }
  // the hill behind and the ground, in gray washes that fade out as the brush runs dry
  for (let x = 0; x < PA_W; x++) {
    const h = 48 + 9 * Math.sin(x * 0.035 + 0.8) + 4 * Math.sin(x * 0.09), gr = 92 + 2 * Math.sin(x * 0.07);
    for (let y = Math.floor(h); y < 74; y++) { const k = (y - h) / (74 - h); put(x, y, '#8c8a86', 0.34 * (1 - k) * (k < 0.05 ? 1.7 : 1)); }
    for (let y = Math.floor(gr); y < 106; y++) { const r = y - Math.floor(gr), k = r / 13; if (hash2(r, 7, 2) < 0.18 + 0.6 * x / PA_W * (0.4 + k) && hash2(x >> 3, r, 5) < 0.7) continue; put(x, y, '#6a6e78', 0.42 * (1 - 0.6 * k)); }
  }
  const pine = (x0, y0, h, col, a, n, sd) => {
    for (let i = 0; i <= h; i++) { put(x0 + Math.sin(i * 0.1 + sd) * 0.8, y0 - i, col, a); if (i < h * 0.6) put(x0 + 1 + Math.sin(i * 0.1 + sd) * 0.8, y0 - i, col, a * 0.8); }
    for (let b = 0; b < n; b++) { const k = (b + 0.8) / n, L = h * 0.28 * (0.25 + 0.75 * k) * (0.8 + 0.4 * hash2(b, sd, 3)), y = y0 - h + h * 0.84 * k;
      for (const s of [-1, 1]) for (let i = 0; i <= L; i++) for (let w = 0; w < 3; w++) if (hash2(i, b * 7 + w, sd) < 0.92 - 0.6 * i / L) put(x0 + s * i, y + i * 0.3 + w - 1, col, a * (1 - 0.35 * i / L)); }
  };
  pine(38, 72, 40, '#8c8a86', 0.5, 6, 1); pine(121, 74, 34, '#8c8a86', 0.45, 5, 2); pine(146, 80, 56, '#4c5268', 0.75, 8, 3); pine(13, 90, 78, '#20253a', 0.95, 10, 4); pine(165, 94, 70, '#20253a', 0.9, 9, 5);
  // everyone, back to front, spaced across the middle
  const tone = v => (v < 44 ? ['#11131f', 1] : v < 80 ? ['#2c3244', 0.96] : v < 124 ? ['#5c6070', 0.92] : v < 178 ? ['#a8a294', 0.95] : ['#f4ecd8', 1]);
  const n = P.who.length, gap = Math.min(P.how === 'lost' ? 47 : 42, 136 / Math.max(1, n)), order = P.who.map((k, i) => ({ k, x: 88 + (i - (n - 1) / 2) * -gap, y: 99 + [3, 0, 4, 1, 3][i % 5], i })).sort((a, b) => a.y - b.y);
  for (const F of order) {
    let st; try { st = inkFigure(F.k, PA_POSE[P.how][F.k]); } catch (e) { continue; }
    const t = document.createElement('canvas'); t.width = t.height = 150; const q = t.getContext('2d', { willReadFrequently: true }); q.imageSmoothingEnabled = false;
    // (beaten: each of them flat on their back on the ground, one this way, the next that way)
    if (P.how === 'lost') { const s = F.i % 2 ? 1 : -1; q.setTransform(0, -1, -s, 0, 75 - s * 22, 75); } else q.translate(75, 120);
    q.drawImage(st.c, 0, 0, st.w, st.h, st.ox, st.oy, st.w, st.h);
    const S = q.getImageData(0, 0, 150, 150).data, on = (x, y) => x >= 0 && y >= 0 && x < 150 && y < 150 && S[(y * 150 + x) * 4 + 3] > 100;
    let low = 120; if (P.how === 'lost') { low = 0; for (let y = 0; y < 150; y++) { let m = 0; for (let x = 0; x < 150; x++) m += on(x, y); if (m > 13) low = y; } }
    for (let x = -13; x <= 13; x++) for (let y = -1; y <= 2; y++) if (hash2(x, y, F.i) < 0.8) put(F.x + x * (P.how === 'lost' ? 1.6 : 1), F.y + y, '#2c3244', 0.4 * (1 - Math.abs(x) / 15));
    for (let y = P.how === 'walked' ? low - 15 : 0; y < 150; y++) for (let x = 0; x < 150; x++) {
      if (!on(x, y)) continue;
      const i = (y * 150 + x) * 4, r = S[i], gg = S[i + 1], b = S[i + 2], X = F.x + x - 75, Y = F.y + y - low, edge = !on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1);
      if (edge) { if (hash2(x, y, F.i + 9) < 0.9) put(X, Y, '#11131f', 0.95); continue; }
      const red = r > 110 && r > gg * 1.9 && r > b * 1.7, [h, a] = red ? [r > 190 ? '#e4502e' : '#b4261a', 0.95] : tone(0.3 * r + 0.59 * gg + 0.11 * b);
      put(X, Y, h, a);
    }
    // (the mage said to put trees on top)
    if (P.how === 'walked') pine(F.x, F.y - 13, [34, 41, 37, 44, 36][F.i % 5], '#20253a', 0.95, 7, 11 + F.i);
  }
  // her seal, pressed on last
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const e = x === 0 || y === 0 || x === 8 || y === 8, m = (x + y) % 2 && x % 3 && y > 1 && y < 7; if ((e && hash2(x, y, 4) < 0.15) || (!e && m)) continue; put(PA_W - 20 + x, PA_H - 22 + y, '#c8301c', 0.92); }
  g.putImageData(I, 0, 0);
  return (paKept[key] = c);
}
// the picture on the interface, in a plain wooden frame, its middle at (x, y)
function inkPictureDraw(P, x, y, a = 1) {
  if (a <= 0.01) return;
  const g = UI.g, X = Math.round(x - PA_W / 2), Y = Math.round(y - PA_H / 2);
  g.save(); g.globalAlpha = a; g.imageSmoothingEnabled = false;
  uiBox(X - 5, Y - 3, PA_W + 12, PA_H + 11, 'rgba(5,4,10,0.55)');
  uiBox(X - 6, Y - 6, PA_W + 12, PA_H + 12, '#1c0e0a'); uiBox(X - 5, Y - 5, PA_W + 10, PA_H + 10, '#5c382a'); uiBox(X - 5, Y - 5, PA_W + 10, 1, '#86583e'); uiBox(X - 5, Y - 5, 1, PA_H + 10, '#86583e'); uiBox(X - 1, Y - 1, PA_W + 2, PA_H + 2, '#1c0e0a');
  g.drawImage(inkPicture(P), X, Y, PA_W, PA_H);
  g.restore();
}

// ---------------------------------------------------------------- the event
const PAINTER_CHANCE = 0.5;          // (how many runs have her at all: her own dice, so the map stays as it was)
const painterPast = () => (typeof Bank !== 'undefined' && Bank.story && Bank.story.painter) || null;
const painterField = s => ['hero'].concat((s.party || []).slice(0, PARTY_MAX).map(p => p.kind));
function painterKeep(s, how) { const P = painterPast() || {}; Bank.story.painter = { how, who: how === 'stood' ? ['hero'].concat((s.party || []).map(p => p.kind)) : painterField(s), beat: (P.beat || 0) + (how === 'won' ? 1 : 0) }; }
// how far along the act's road the party is: she is built for two levels over act 2's usual, so never near its start
const painterFar = s => { const n = s.map && s.at && s.map.nodes[s.at]; return !!n && n.row >= 4; };
function painterSpoils(s) {
  const got = { heartstone: 1 }, brush = !Run.have().longBrush;
  if (brush) got.relic_longBrush = 1; else got.heartstone = 2;
  s.painterBrush = brush; s.paintWho = painterField(s);
  Run.stow(got, 0); RE.keep(s, 'kPainting'); painterKeep(s, 'won');
  const R = RunUI.reward;
  if (R) {
    R.title = 'THE PAINTER DEFEATED'; R.drops = (R.drops || []).concat(itemList(got));
    const left = PAINTER_BOONS.filter(id => !Run.owns(id)); if (left.length) R.boons = left;
  }
}
const PAINTER_HER = 'THE PAINTER';
ROAD_SCENES.painter = () => Painter;
ROAD_EVENTS.painter = {
  title: 'THE PAINTER', act: 2, scene: 'painter',
  when: s => ['mage', 'duelist'].every(k => (s.party || []).some(p => p.kind === k)) && painterFar(s) && makeRng((s.seed * 5387 + 31) >>> 0)() < PAINTER_CHANCE,
  talk: [],
  choices: [
    { label: 'Stand for her', go: 'stand', fx: s => { RE.keep(s, 'kSketch'); s.foesFirst = true; painterKeep(s, 'stood'); }, after: [],
      gain: 'Small Sketch  ·  Enemies act first next fight' },
    { label: 'Ask her to paint you in motion', go: 'fight',
      fight: { name: 'The Painter', kinds: ['inkmaster'], kind: 'elite' },
      won: { fx: painterSpoils,
        get after() {
          const s = Run.s, L = [
            { name: PAINTER_HER, text: "Hold it! Stay just where you are." },
            { who: 'hero', mood: 'surprised', text: "Are you hurt?" },
            { name: PAINTER_HER, friends: { hero: 'tilt' }, cueWord: "sword", text: "I'm fine. Leave your sword up a moment. I've nearly got the light on it." },
            { say: "She puts in one last stroke from where she's sitting, then turns the picture round." },
            { who: 'mage', mood: 'happy', text: "Oh, that's when we knocked you down! You could see all that from there?" },
            { name: PAINTER_HER, friends: { mage: 'soft' }, cueWord: "view", text: "Best view I had all day. Here, take it by the edges. It's still wet." },
          ];
          if (s && s.painterBrush) L.push(
            { who: 'mage', mood: 'surprised', text: "How'd you get a line that thin? Can you show me before we go?" },
            { name: PAINTER_HER, text: "Just the tip. Here, try it. Bit long for you, though." },
            { say: "She cuts the handle down to size and puts the brush in Sophie's hands." },
            { who: 'mage', mood: 'surprised', text: "Wait, I can keep it?" },
            { name: PAINTER_HER, text: "Yes. Start with the pines. The top branches are good practice." });
          else L.push(
            { who: 'mage', mood: 'happy', text: "I've still got the brush you gave me. I can almost do that now." },
            { name: PAINTER_HER, text: "Almost? Keep your wrist loose. Here, a couple of Heartstones for your trouble." },
            { say: "She drops two Heartstones into Sophie's palm." });
          return L;
        },
        gain: s => 'The Painting  ·  ' + (s.painterBrush ? 'The Long Brush  ·  +1 Heartstone' : '+2 Heartstones') },
      lost: {
        get after() {
          painterKeep(Run.s, 'lost');
          return [
            { who: 'hero', mood: 'hurt', text: "All right, you win. Sophie, can you get up? Here, put your arm round my neck." },
            { who: 'mage', mood: 'hurt', text: "I think so. She's got her brush over me again." },
            { name: PAINTER_HER, text: "I'm only finishing the picture. Leave your arm there a moment." },
            { who: 'duelist', mood: 'hurt', text: "Could we have a look when you're done?" },
            { say: "By the time they can sit up, she's packed her easel and gone." },
            { who: 'hero', mood: 'tired', text: "We'll ask her next time. Here, lean on me." },
          ];
        }, gain: 'Nothing gained. Everyone is left badly hurt' } },
    { label: 'Keep walking', go: 'walk', fx: s => painterKeep(s, 'walked'), after: [], gain: 'Nothing gained, nothing lost' },
  ],
};
if (typeof DEST_EXTRA !== 'undefined' && !DEST_EXTRA[2].includes('inkmaster')) DEST_EXTRA[2].push('inkmaster');
// the picture stands over the talk while she hands it over, and while they look at the result
{
  const d0 = RoadEv.draw;
  RoadEv.draw = function (open) {
    const r = d0.call(this, open);
    if (this.id !== 'painter' || !this.E || this.phase === 'choose') { this.paT = null; return r; }
    const P = painterPast(), L = this.lines[this.i];
    const show = P && (this.phase === 'done' ? P.how !== 'lost' : this.phase === 'talk' && P.how === 'won' && this.i >= 4);
    if (show) { if (this.paT == null) this.paT = App.wall; inkPictureDraw(P, 403, this.phase === 'done' ? 263 : 168, smooth((App.wall - this.paT) / 0.4)); } else if (L) this.paT = null;
    return r;
  };
}

// ---------------------------------------------------------------- what her boons look like in a fight
if (typeof BoonPop !== 'undefined') {
  const e0 = BoonPop.event;
  BoonPop.event = function (V, e) {
    if (e.type === 'boonHit' && (e.kind === 'wetOn' || e.kind === 'wetPop' || e.kind === 'mix')) {
      const u = e.unit, c = SigFx.body(V, u), v = V.of(u), t = e.t;
      if (e.kind === 'wetOn') {
        // ink thrown on it: drops on their way in, and runs that stay on its body until someone hits it there
        for (let i = 0; i < 5; i++) { const a = -2.6 + i * 0.5; Fx.kind('ikShot', { x0: c.x + Math.cos(a) * 20, y0: c.y + Math.sin(a) * 18, x1: c.x + (i - 2) * 3, y1: c.y + (i % 2) * 4, h: 4, r: i % 2, T: 0.14, t0: t, life: 0.14 }); }
        if (v) Fx.kind('paWet', { v, u, dx: c.x - v.x, dy: c.y - v.y, seed: u.id * 7 + 3, t0: t + 0.1, life: 60 });
        Sfx.play('ikDrip', Math.max(0, t - V.F.t));
      } else if (e.kind === 'wetPop') {
        for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.3, r = 18 + 16 * hash2(i, u.id, 5); Fx.kind('ikShot', { x0: c.x, y0: c.y, x1: c.x + Math.cos(a) * r, y1: c.y + Math.sin(a) * r * 0.8 + 6, h: 5, r: i % 3 ? 0 : 1, T: 0.26, t0: t, life: 0.26 }); }
        Fx.ring({ x: c.x, y: c.y, t0: t, r0: 5, r1: 26, life: 0.3, tones: ['#d4e0f8', '#7e94c4', '#2c3858'] });
        Sfx.play('ikSplat', Math.max(0, t - V.F.t));
      } else Fx.ring({ x: c.x, y: c.y - 6, t0: t, r0: 14, r1: 4, life: 0.35, tones: ['#d4e0f8', '#7e94c4', '#2c3858'] });
      return;
    }
    return e0.call(this, V, e);
  };
  // the ink on an enemy that is waiting for the next ally's hit: a blot on its body with three runs creeping down
  FX_KINDS.paWet = function (q, e, u, dt) {
    const on = e.u.wetBy != null && !e.u.down; if (!on && e.off == null) e.off = dt; const a = Math.min(1, dt / 0.12) * (e.off != null ? Math.max(0, 1 - (dt - e.off) / 0.2) : 1); if (a <= 0.02) return;
    const x = e.v.x + e.dx, y = e.v.y + e.dy + (e.v.lift || 0);
    for (let j = -4; j <= 4; j++) for (let i = -6; i <= 6; i++) { const d = Math.hypot(i / 6, j / 4) + 0.35 * (hash2(i, j, e.seed) - 0.5); if (d < 0.95) ikPx(q, x + i, y + j, j < -1 && d > 0.55 ? IK_WET.h : d < 0.5 ? IK_WET.d : IK_WET.m, a); }
    for (let k = 0; k < 3; k++) { const L = Math.min(5 + 7 * hash2(k, e.seed, 2), dt * 5); for (let j = 0; j < L; j++) ikPx(q, x - 4 + k * 4, y + 3 + j, j > L - 2 ? IK_WET.h : IK_WET.m, a); }
    q.globalAlpha = 1;
  };
}

// ---------------------------------------------------------------- auto-battle: what they are worth to it
{
  const sa = typeof sigAuto === 'function' ? sigAuto : null;
  if (sa) sigAuto = function (F, u, id, m, t) {
    let v = sa(F, u, id, m, t);
    if (!m || !m.blows) return v;
    const hurt = m.ally ? 0 : m.blows.reduce((n, b) => n + (b.str || 0) + (b.mag || 0), 0);
    // Wet Ink: an enemy with an ally's ink on it takes half as much again from this one's first hit
    if (F.mods.wetInk && hurt > 0 && t && t.side === 'enemy' && t.wetBy != null && t.wetBy !== u.id) { const b = m.blows.find(q => q.str || q.mag); if (b) v += fightDamage(u, t, b, m, 1, F.K) * F.mods.wetInk; }
    // Steady Hand: the free skill should be a dear one
    if (F.steadyFree && m.cost && !m.ult) v += 14 * m.cost;
    // The Long Brush: the cheaper spell keeps Focus for the next
    if (modsOf(F, u).mixEl && m.kind === 'cast' && m.el && u.lastEl && u.lastEl !== m.el) v += 12;
    return v;
  };
}
