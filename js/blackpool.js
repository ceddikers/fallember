'use strict';
// THE STILL WATER, on the road (docs/plan/82-area-5-acts-2-and-3.md, section 3.4; 2026-12-25). An optional boss of area 5's last act: Otto, three o'clock.
// A black pool among the rocks under the lighthouse. The storm goes round it. Somebody very polite is standing on the water, and somebody else is standing under him.
//   ASK WHICH ONE HE IS     the fight.
//   POST HIS LETTER         no fight. He's written to his brother. A hand takes it, and gives you something for it.
//   GO BACK UP THE PATH     free.
// Bank.story.otto = { how, won, lost, posted, left }. The place: FIELDS.pool5 (js/fields-pool5.js). The fight: js/foes/otto*.js. The road part of it: js/weatherhouse.js.

const BPL_ACT = 15, BPL_GIFT = 2;
a5Road('otto', {
  FIELD: 'pool5', OTHERS: ['sister', 'otto'], FROM: 'stand', FIRST: 3.4, FOCUS: 330, Z: 1.5, LOW: 16, SONG: 'event', WAITS: {},
  NAMES: castTags(Object.assign({}, typeof A5S !== 'undefined' ? A5S.NAMES : {}, { otto: 'OTTO' })), RIGHT: Object.assign({}, a5RoadBase ? a5RoadBase.RIGHT : {}, { otto: true }),
  AT: { hero: [230, 284], sister: [276, 292], mage: [186, 300], duelist: [160, 268], archer: [128, 288], healer: [94, 302], otto: [446, 238] },
  mode() { const P = a5Past('otto'); return P.won ? 'won' : P.lost ? 'lost' : P.how ? 'met' : 'first'; },
  start(s, then) { this.M = this.mode(); this.tornS = this.tornD = null; a5RoadBase.start.call(this, s, then); },
  say(h, one) {
    const m = one('mage', 'healer', 'archer', 'duelist') || 'hero', c = one('healer', 'archer', 'mage', 'duelist') || 'hero';
    if (this.M === 'won') return a5Say(add => {
      add('slp', 'otto', 'x', 'Good evening. I\'ve slept. I can\'t recommend it highly enough.');
      add('him', 'sister', 'x', 'Did he sleep too?');
      add('snr', 'otto', 'x', 'He snores. I\'d forgotten.', { pre: 0.6 });
    });
    if (this.M === 'lost') return a5Say(add => { add('wr', 'otto', 'x', 'I wrote to you to say sorry about last time.'); add('wet', 'hero', 'neutral', 'We didn\'t get it.'); add('was', 'otto', 'x', 'No. They do get wet.', { pre: 0.6 }); });
    if (this.M === 'met') return a5Say(add => { add('gd', 'otto', 'x', 'Good evening. He said you\'d come back. I said you wouldn\'t.'); add('wh', 'hero', 'neutral', 'He talks to you?'); add('kn', 'otto', 'x', 'He knocks.', { pre: 0.6 }); });
    return a5Say(add => {
      add('dry', m, 'surprised', 'It\'s stopped raining.');
      add('ov', c, 'neutral', 'It hasn\'t. It\'s raining over there. And over there.', { friends: { mage: 'look' }, cueWord: "rain", pre: 0.3 });
      add('ev', 'otto', 'x', 'Good evening. Did you get my letter?', { pre: 1.6, tag: 'SOMEBODY ON THE WATER' });
      add('no', 'hero', 'neutral', "No. Did one of you get a letter?");
      add('wet', 'otto', 'x', 'Ah. They do get wet. I\'m Otto. I wrote to say I was going to be a nuisance, and that I was sorry about it.', { pre: 0.5 });
      add('who', 'sister', 'x', "{hero}, can you see him too? The boy under his feet?", { pre: 1.4 });
      add('bro', 'otto', 'x', 'That\'s my brother.', { friends: { hero: 'look' } });
      add('ups', 'sister', 'x', "But he's upside down.", { pre: 0.3 });
      add('say', 'otto', 'x', 'He says I am.', { friends: { mage: 'tilt' }, pre: 0.6, hold: 0.7 });
      add('ask', c, 'worried', 'What happened to him?');
      add('ice', 'otto', 'x', 'We were eight. The ice broke. One of us got out.', { friends: { healer: 'bow' }, cueWord: "eight", pre: 0.7 });
      add('wch', 'sister', 'x', 'Which one?', { pre: 0.5 });
      add('dot', 'otto', 'x', '...', { pre: 0.7, hold: 1.2 });
      add('how', 'otto', 'x', 'I was hoping you could tell us how you came back.', { pre: 0.3 });
      add('him', 'otto', 'x', 'He keeps asking me to bring him up.', { friends: { hero: 'bow' }, cueWord: "asking", pre: 1.2, hold: 0.5 });
    });
  },
  CHOICES() { return [{ label: 'Draw your swords', sub: A5_HARD, go: 'fight' }, { label: 'Offer to post a letter', sub: `He's written one to his brother. +${BPL_GIFT} Weather Glass: the smith builds with it`, go: 'post' }, { label: 'Go back up the path', sub: 'Nothing gained, nothing lost', go: 'leave' }]; },
  more(go, h, one) {
    if (go === 'fight') return a5Say(add => { add('f1', 'hero', 'determined', 'We can\'t tell you. We don\'t know how it works either.'); add('f2', 'otto', 'x', 'No. I was afraid of that. I do beg your pardon.', { friends: { hero: 'bow' }, pre: 0.7 }); });
    if (go === 'post') return a5Say(add => { add('p1', one('mage', 'healer', 'archer') || 'sister', 'neutral', 'Have you ever written to him?'); add('p2', 'otto', 'x', 'I\'ve got one here. I\'ve had it for years. I can\'t reach.', { pre: 0.9 }); add('p3', 'sister', 'x', 'I can.', { pre: 0.5, hold: 1.0 }); add('p4', 'sister', 'x', 'He took it! Look, he gave me these!', { friends: { mage: 'lean' }, pre: 4.0 }); add('p5', 'otto', 'x', 'Did he read it? No, don\'t tell me. Give him a minute. Thank you.', { pre: 1.0 }); });
    return a5Say(add => { add('l1', 'hero', 'neutral', 'We\'re wanted upstairs.'); add('l2', 'otto', 'x', 'Of course. Mind the third step. It isn\'t there.', { friends: { hero: 'look' }, pre: 0.5 }); });
  },
  ways() {
    const w = {}, L = ['hero', 'sister', 'duelist', 'archer', 'mage', 'healer']; L.forEach((k, i) => { const p = this.AT[k], d = 0.4 + i * 0.3; w[k] = [[0, -70 - i * 26, p[1]], [d, -70 - i * 26, p[1]], [d + 3.0 + 0.1 * i, p[0], p[1]]]; });
    const g = this.sAt('p3', 0.4); if (isFinite(g)) w.sister.push([g, 276, 292], [g + 1.2, 352, 290], [this.sAt('p4', -0.8), 352, 290], [this.sAt('p4', 0.2), 290, 292]);
    const l = this.sAt('l1', 1.0); if (isFinite(l)) L.forEach((k, i) => { const p = this.AT[k]; w[k].push([l + i * 0.15, p[0], p[1]], [l + i * 0.15 + 4, -80, p[1]]); }); return w;
  },
  face(k) { return k === 'otto' ? -1 : 1; },
  acts() {
    const f = this.sAt('f2', 0.2), P = ART.sister.poses, up = Object.assign({}, P.up, { bYaw: 2.1, bPitch: -0.42 }), back = Object.assign({}, P.braced, { twist: 0.1, hRf: -7, hRs: 9, hRu: 45, bYaw: 2.2, bPitch: -0.4 });          // (his sister: a step back from what she sees, her sword left hanging from her hand as it does when she stands. up: as she stands, but free to move)
    return { otto: [[0, 'idle', 0], [this.sAt('ev', -0.5), 'bwA', 0.35], [this.sAt('ev', 0.1), 'bwB', 0.3], [this.sAt('ev', 1.4), 'idle', 0.5], [this.sAt('bro', 0.1), 'lk', 0.4], [this.sAt('say', 0.9), 'idle', 0.4], [this.sAt('dot', -0.2), 'lk', 0.5], [this.sAt('how', 0.2), 'idle', 0.4], [f, 'bwA', 0.3], [f + 0.4, 'bwB', 0.3]], sister: [[0, 'idle', 0], [this.sAt('who', -0.6), up, 0], [this.sAt('who', -0.3), back, 0.28], [this.sAt('ask', -0.25), up, 0.35], [this.sAt('ask', -0.2), 'idle', 0]] };
  },
  // the one underneath: he does what he likes
  low(t) { return t > this.sAt('him', -0.4) ? 1 : t > this.sAt('say', 0.3) && t < this.sAt('ask', -0.2) ? 2 : 0; },
  shots() { return [[0, 330, 170, 1.0], [3.0, 330, 196, 1.12], [this.sAt('dry', -0.2), 230, 210, 1.5], [this.sAt('ev', -0.9), 420, 192, 1.7], [this.sAt('no', -0.2), 250, 212, 1.6], [this.sAt('wet', -0.3), 430, 192, 1.8], [this.sAt('who', -0.7), 410, 226, 1.36], [this.sAt('say', -0.2), 420, 224, 1.42], [this.sAt('bro', -0.2), 430, 222, 1.7], [this.sAt('ask', -0.2), 270, 216, 1.5], [this.sAt('ice', -0.3), 436, 198, 1.9], [this.sAt('wch', -0.2), 290, 220, 1.9], [this.sAt('dot', -0.4), 420, 224, 1.45], [this.sAt('how', 0.2), 420, 198, 1.7], [this.sAt('him', -0.6), 420, 222, 1.46], [this.sAt('slp', -0.3), 430, 192, 1.7], ...(this.M === 'won' ? [[this.sAt('him', -0.2), 300, 220, 1.7]] : []), [this.sAt('wr', -0.3), 430, 192, 1.7], [this.sAt('gd', -0.3), 430, 192, 1.7], [this.choiceAt(), 336, 180, 1.12], [this.sAt('f1', -0.2), 260, 214, 1.6], [this.sAt('f2', -0.3), 436, 198, 1.7], [this.sAt('p1', -0.2), 250, 214, 1.6], [this.sAt('p2', -0.4), 436, 194, 1.8], [this.sAt('p3', -0.1), 330, 230, 1.8], [this.sAt('p4', -0.6), 320, 226, 1.7], [this.sAt('p5', -0.3), 430, 198, 1.7], [this.sAt('l1', 1.0), 250, 200, 1.3], [this.sAt('l2', -0.3), 430, 192, 1.7]].sort((a, b) => a[0] - b[0]); },
  // under him: the same man the other way up, torn, drawn again from his own picture. He's a moment late, and then he isn't copying at all
  under(q, t) {
    const O = this.P.otto; if (!O || !ART.otto) return; const L = this.low(t), torn = L && ART.otto.poses.wId; let st = this.sprite('otto', Math.max(0, t - 0.22)); if (torn) { if (!this.tornS) { this.tornS = {}; ART.otto.draw(Object.assign({}, typeof CAST_BASE !== 'undefined' ? CAST_BASE : {}, ART.otto.poses.wId, { sw: 0, tm: 0 }), this.tornS, {}); } st = this.tornS; } if (!st || !st.c) return; const kn = L === 1 ? Math.max(0, Math.sin(t * 9)) : 0, y = O.y + 1 - (L === 2 ? 3 : 0) - 5 * kn, x = O.x + (L ? 3 * Math.sin(t * 1.7) : 0), D = torn && this.tornD ? this.tornD : this.dim(st); if (torn && !this.tornD) this.tornD = Object.assign({}, D, { c: (() => { const c = document.createElement('canvas'); c.width = D.c.width; c.height = D.c.height; c.getContext('2d').drawImage(D.c, 0, 0); return c; })() });
    q.save(); q.imageSmoothingEnabled = false; q.globalAlpha = L ? 0.92 : 0.7; q.translate(Math.round(x), Math.round(y)); q.scale(-1, -0.9); for (let r = 0; r < st.h; r += 2) { const w = Math.round(Math.sin(r * 0.33 + t * 2.4) * (L ? 0.5 : 1.1)); q.drawImage(D.c, 0, r, st.w, 2, st.ox + w, st.oy + r, st.w, 2); } q.restore();
    if (L) { for (let i = 0; i < 3; i++) { const u = (t * 1.4 + i / 3) % 1; q.globalAlpha = 0.5 * (1 - u) * (0.3 + 0.7 * kn); for (let j = 0; j < 44; j++) { const a = j / 44 * Math.PI * 2; q.fillStyle = '#c8e8f0'; q.fillRect(Math.round(O.x + Math.cos(a) * 30 * u), Math.round(O.y + 3 + Math.sin(a) * 7 * u), 2, 1); } } q.globalAlpha = 1; }
  },
  // his picture again, the color of what he's in
  dim(st) { const c = this.dimC = this.dimC || document.createElement('canvas'); c.width = st.c.width; c.height = st.c.height; const g = c.getContext('2d'); g.drawImage(st.c, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.42; g.fillStyle = '#2c5468'; g.fillRect(0, 0, c.width, c.height); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; return Object.assign({}, st, { c }); },
  // the letter, and the hand
  over(q, t) {
    const g = this.sAt('p3', 1.6), S = this.P.sister; if (!isFinite(g) || !S || t < g - 0.9) return; const px = (x, y, w, h, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); }, X = 372, Y = 292, up = smooth(clamp((t - g) / 0.7, 0, 1)) * (1 - smooth(clamp((t - g - 1.6) / 0.5, 0, 1))), up2 = smooth(clamp((t - g - 2.2) / 0.5, 0, 1)) * (1 - smooth(clamp((t - this.sAt('p4', 0.2)) / 0.5, 0, 1))), k = Math.max(up, up2);
    if (t < g + 0.9) { const c = clamp((t - g + 0.9) / 0.8, 0, 1); px(lerp(S.x + 8, X - 5, c), lerp(S.y - 16, Y - 20, c), 11, 7, '#1c2434'); px(lerp(S.x + 8, X - 5, c) + 1, lerp(S.y - 16, Y - 20, c) + 1, 9, 5, '#f0ead8'); px(lerp(S.x + 8, X - 5, c) + 4, lerp(S.y - 16, Y - 20, c) + 3, 2, 2, '#a01c30'); }
    if (k > 0) { const h = 24 * k; for (let j = 0; j < h; j++) { const w = j < 6 ? 0 : 3, f = j < 7; px(X - 3 - (f ? 1 : 0), Y - h + j, 7 + (f ? 2 : 0), 1, '#0a1020'); px(X - 2, Y - h + j, 5, 1, j < 9 ? '#a8bcc8' : j < 12 ? '#d8e4e8' : '#1c2840'); void w; } for (let i = 0; i < 4; i++) px(X - 3 + i * 2, Y - h - 4 + (i === 0 || i === 3 ? 1 : 0), 1, 5, '#a8bcc8'); if (up > 0 && t > g + 0.9 && t < g + 2.2) { px(X - 5, Y - h - 7, 11, 7, '#1c2434'); px(X - 4, Y - h - 6, 9, 5, '#f0ead8'); px(X - 1, Y - h - 4, 2, 2, '#a01c30'); } if (up2 > 0) { px(X - 3, Y - h - 8, 3, 7, '#d0e8f8'); px(X + 2, Y - h - 9, 3, 8, '#a8c4d8'); px(X - 3, Y - h - 8, 1, 6, '#ffffff'); }
      for (let a = 0; a < 40; a++) { const A = a / 40 * Math.PI * 2, r = 9 + 3 * Math.sin(t * 5); px(X + Math.cos(A) * r, Y + 1 + Math.sin(A) * r * 0.3, 2, 1, '#c8e8f0'); } }
  },
  cuesOf() { const L = [['hb0', 0.9, 'hrsBell'], ['hb1', 1.8, 'hrsBell'], ['hb2', 2.7, 'hrsBell'], ['kn', this.sAt('him', 0.1), 'edgHeavy'], ['kn2', this.sAt('him', 0.8), 'edgHeavy'], ['ha', this.sAt('p3', 1.7), 'a5Lap'], ['ha2', this.sAt('p3', 3.9), 'a5Lap']]; return L.filter(c => typeof SOUNDS === 'undefined' || SOUNDS[c[2]]); },
});
A5_AFTER_AT.otto = 'pool5';
{
  const D = text => ({ name: 'OTTO', text }), H = (who, mood, text) => ({ who, mood, text }), S = text => ({ name: 'HIS SISTER', text });
  const won = {
    fx: s => a5Spoils(s, 'otto', 'OTTO DEFEATED', ['handMirror']),
    get after() {
      const n = a5Past('otto').won || 0, s = Run.s || {}, g = s.a5Got && s.a5Got.g, L = [];
      if (n < 2) L.push({ say: 'He\'s lying on the rock with one hand in the water. There\'s another hand in it.' }, H('mage', 'neutral', 'Which one are you?'), D('I\'d have to ask.'), { say: 'His eyes are shut. So are the other ones.' }, H('healer', 'neutral', 'Come on. Quietly.'));
      else L.push(D('He says well done. I say you were lucky.'), S('He said that?'), D('With a hand gesture.'));
      if (g) L.push(S('He left us his mirror. I\'m in it, but I\'m not doing what I\'m doing.')); return L;
    }, gain: s => a5GainText(s, 'his three boons'),
  };
  const lost = { fx: () => a5Keep('otto', 'lost'), get after() { const n = a5Past('otto').lost || 0; return n < 2 ? [D('I\'m so sorry. Can you stand?'), H('hero', 'tired', 'Give us a minute.'), D('Take as long as you like. I\'ve put you on the dry part.')] : [D('Again, my apologies. I thought you had us, that time.'), H('archer', 'tired', 'So did we.'), D('I\'ll write.')]; }, gain: 'Nothing gained. Everyone is left badly hurt' };
  ROAD_EVENTS.otto = {
    title: 'THE STILL WATER', act: BPL_ACT, scene: 'otto', talk: [], when: s => RE.all5(s) && gateFar(s) && ART.otto && makeRng((s.seed * 6151 + 37) >>> 0)() < 0.65,
    choices: [
      { label: 'Draw your swords', go: 'fight', fight: { name: 'Otto', kinds: ['otto'], kind: 'elite', field: 'pool5' }, won, lost },
      { label: 'Offer to post a letter', go: 'post', fx: s => { Run.stow({ weatherGlass: BPL_GIFT }, 0); if (!a5Past('otto').won) a5Keep('otto', 'posted'); }, after: [], gain: `+${BPL_GIFT} Weather Glass` },
      { label: 'Go back up the path', go: 'leave', fx: () => { if (!a5Past('otto').won) a5Keep('otto', 'left'); }, after: [], gain: 'Nothing gained, nothing lost' },
    ],
  };
  if (typeof DEST_EXTRA !== 'undefined') (DEST_EXTRA[BPL_ACT] = DEST_EXTRA[BPL_ACT] || []).push('otto');
  if (typeof ROAD_GIVES !== 'undefined') { ROAD_GIVES.otto = ['relic_handMirror', 'heartstone']; ROAD_BOSS.otto = true; }
}
a5Secret('otto', { kind: 'otto', acts: [BPL_ACT], row: 3, name: 'OTTO', tag: 'THREE O\'CLOCK', col: '#8cc4d8', her: false }, P => {
  // a man on a line, and the same man under it
  P.box(1, 9, 18, 2, '#c8e8f0'); P.box(3, 11, 14, 1, '#486a78'); for (const s of [-1, 1]) { const y = (a, h) => (s < 0 ? 9 - a - h : 11 + a), A = s < 0 ? '#141c34' : '#24344c', B = s < 0 ? '#f0d8c4' : '#a8bcc8'; P.box(8, y(0, 3), 1, 3, A); P.box(11, y(0, 3), 1, 3, A); P.box(7, y(3, 3), 6, 3, A); P.box(9, y(3, 3), 2, 1, s < 0 ? '#ecc054' : '#c8e8f0'); P.box(8, y(6, 2), 4, 2, B); P.box(8, y(8, 1), 4, 1, '#0a1020'); } P.box(8, 18, 1, 1, '#e8fcff'); P.box(11, 18, 1, 1, '#e8fcff');
});
