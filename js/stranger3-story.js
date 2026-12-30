'use strict';
// (plan 52 scenes 13 and 15, plan 54 section 3) The Stranger's second fight: what happens before it and after it.
//   strangerSwords  they come into the wound and he is waiting, as he promised. He asks once for it to be left open, won't say
//                   why yet, and shows them what he carried up. The fight opens with those swords coming down (js/foes/stranger3-stand-fx.js).
//   area3Truth      the first win. He tells them what the embers are. Ash tries to leave a gap just wide enough for them
//                   with his sword: the embers go out by the hundred, and the voice in the sword shouts at him to let go. It is his
//                   sister. He lets go, everything lights again, and she carries them all home.
// Way in: Run.fight (below) and the boss's afterCut (js/area3.js). Viewer: tools/bridgeway.html?id=swords | swordsagain | truth
// Lines follow DIALOGUE.md and docs/plan/14-writing-style.md. Nobody makes a speech, and he never says anything untrue.

const S3S = { boss: [452, 288], end: 398, staff: [432, 289], own: [336, 289], light: [320, 108], slit: [150, 104] };
const s3Kin = ['mage', 'archer', 'duelist', 'healer'];

// ---------------------------------------------------------------- what is said
// has(kind): who is there. Every line is only ever given to somebody who is.
function s3Lines(has) {
  const L = [], add = (id, who, mood, text, o) => L.push(Object.assign({ id, who, mood, text }, o || {})), first = (...k) => k.find(has);
  return { L, add, first, any: s3Kin.some(has) };
}
function s3SwordsLines(has, how) {
  const { L, add, first } = s3Lines(has), who = first('mage', 'archer', 'duelist', 'healer') || 'hero';
  if (how === 'after') {
    add('edge', 'stranger', 'smile', 'You came all the way up here again. Is anything wrong?');
    add('see', 'hero', 'half', 'No. I wanted to see if I could still beat you.');
    add('big', 'stranger', 'smile', 'All right, then. Mind the big one, it comes down hard.');
    return L;
  }
  if (how === 'again') {
    add('edge', 'stranger', 'thankful', 'You\'re back. Are you hurt?');
    add('see', 'hero', 'neutral', 'I\'m all right. Are you going to let me close the wound?');
    add('big', 'stranger', 'sad', 'No. I\'m sorry. Mind the big one this time.');
    return L;
  }
  add('edge', 'stranger', 'smile', 'There you are. Come in from the edge, it\'s a long way down.');
  if (who !== 'hero') {
    add('embers', who, who === 'mage' ? 'surprised' : 'neutral', 'Are those all embers?');
    add('all', 'stranger', 'lantern', 'All of them. You can touch one, if you\'re gentle.', { friends: { mage: 'lean' } });
  }
  add('said', has('healer') ? 'healer' : 'hero', 'worried', has('healer') ? "You promised you'd tell us. What happened when you brought that sword up here? The one we heard singing." : "You promised. What happened to the sword you heard singing at the Abbey?");
  add('will', 'stranger', 'sad', "Just about where you're standing, a light came out of it. It called me by my name.", { friends: { healer: 'lean', archer: 'look' }, cueWord: 'name' });
  add('answer', 'hero', 'worried', "What did you say to it?");
  add('listen', 'stranger', 'sad', "Nothing. I dropped the sword. By the time I picked it up, the light was gone.", { hold: 0.55 });
  add('please', 'stranger', 'asking', "Would you put yours down, please?", { friends: { hero: 'look' }, cueWord: 'yours' });
  add('use', 'hero', 'determined', "So you can take it back to the Abbey? No.");
  add('ask', 'stranger', 'sad', 'I\'ll stop you again if I have to. If you close the wound, every one of these lights will go out.', { friends: { mage: 'bow' }, cueWord: "lights" });
  add('why', 'hero', 'neutral', 'And the monsters will stop coming down the mountain.');
  add('stall', 'stranger', 'sad', 'Yes. But the ember in your sword will go out too. Have you thought about that?', { friends: { hero: 'lean' }, cueWord: "too" });
  add('are', 'hero', 'determined', "Then I'll walk home.");
  if (typeof Bank !== 'undefined' && Bank.story.rival3Met) {
    add('crawl', 'hero', 'worried', "Or crawl, if I have to.", { friends: { mage: 'bow', archer: 'bow' }, cueWord: 'crawl' });
  }
  add('little', 'stranger', 'sad', "I'm sure you'd manage. I'm worried about who'd be carrying you.", { friends: { healer: 'look' }, cueWord: "carrying" });
  if (has('healer')) {
    add('dont', 'healer', 'worried', 'Please. Don\'t make me fight you again.', { friends: { hero: 'bow' } });
    add('big', 'stranger', 'sad', 'I\'m sorry, Celestia. Keep clear of the big one, will you?', { friends: { archer: 'tilt' }, cueWord: "big" });
  } else add('big', 'stranger', 'sad', 'Please keep clear of the big one.');
  add('what', first('archer', 'mage', 'duelist') || 'hero', 'surprised', 'The big what?');
  add('carry', 'stranger', 'sad', 'You remember the swords at the Abbey? I brought seven up with me. Please don\'t make me take an eighth back.', { friends: { duelist: 'recoil' }, cueWord: "seven" });
  return L;
}
function s3TruthLines(has) {
  const { L, add, first, any } = s3Lines(has), E = (id, text, o) => L.push({ id, voice: 'ember', text, ...o });
  const B = typeof Bank !== 'undefined' && Bank.story, falls = B && Bank.falls && Bank.falls();
  const chair = B && B.campAct8 && has('archer') && has('healer');
  add('how', 'stranger', 'sad', falls ? "Did you ever wonder why that ember brings you home?" : "If you'd fallen on the way up, what would have brought you home?");
  add('sword', 'hero', 'neutral', falls ? "That's what a live ember does." : "The ember in my sword. That's what they do.");
  add('where', 'stranger', 'asking', 'I\'m afraid it isn\'t. I\'ve seen hundreds fall. Most of them don\'t move again.', { friends: { mage: 'lean' }, cueWord: "hundreds" });
  add('fell', 'hero', 'neutral', falls ? 'Then why does mine?' : "How do you know mine would?");
  if (any) add('before', first('mage', 'healer', 'archer', 'duelist'), has('mage') ? 'surprised' : 'neutral', "Wait. You said you were worried about who'd be carrying him. Who?", { friends: { hero: 'look' }, cueWord: 'who' });
  else { add('before', 'stranger', 'asking', "Who'd come all this way to bring you home?"); add('dunno', 'hero', 'neutral', "What do you mean, who?"); }
  add('people', 'stranger', 'sad', "When someone dies on this mountain, the wound catches them. That's what an ember is. It's a person.", { friends: { archer: 'bow', healer: 'bow' }, cueWord: "person" });
  if (any) add('those', first('archer', 'duelist', 'healer', 'mage'), 'worried', 'All of those?');
  add('out', 'stranger', 'sad', (any ? 'Every one. ' : '') + "Close the wound and they'll be gone for good. Even the one in your sword.", { friends: { duelist: 'bow' }, cueWord: 'sword' });
  add('no', 'hero', 'worried', "What if I don't shut it all the way?");
  add('gap', 'hero', 'determined', "I could leave a gap. Big enough for an ember. The monsters wouldn't fit.", { friends: { archer: 'look', healer: 'lean' }, cueWord: 'gap' });
  add('stop', 'stranger', 'sad', "Wait. You won't be able to hold it there!", { friends: { mage: 'bow' } });
  if (any) add('look', first('mage', 'healer', 'duelist', 'archer'), 'worried', 'They\'re going out! {hero}, they\'re all going out!', { friends: { archer: 'look' }, cueWord: "out" });
  else add('look', 'stranger', 'sad', 'Please, look up. They\'re going out.');
  add('works', 'hero', 'worried', "I'm trying to pull it loose! It's got my sword!");
  E('letgo', '{hero}! Let go! I\'m IN here!', { cueWord: 'Let go', friends: { hero: 'recoil', mage: 'look' } });
  add('say', 'hero', 'surprised', 'Say that again. Say anything.');
  E('elbow', 'Your elbow\'s sticking out again.', { friends: { mage: 'recoil' }, cueWord: "elbow" });
  if (any) {
    add('talk', first('mage', 'duelist', 'archer', 'healer'), 'worried', B && B.campAct5 ? "{hero}? Is that who you thought it was?" : B && B.nestWord ? "That's the voice from the storm. Who is she?" : "{hero}? Do you know her?");
    add('sis', 'hero', 'half', 'That\'s my sister.', { friends: { mage: 'look', healer: 'bow' }, cueWord: "sister" });
  } else {
    add('talk', 'stranger', 'asking', 'Do you know her?');
    add('sis', 'hero', 'half', 'My sister.');
  }
  E('hi', 'Hi.');
  add('didnt', 'hero', 'worried', "I thought I'd forgotten what you sounded like.", { friends: { duelist: 'bow' }, cueWord: "forgotten" });
  add('long', 'hero', 'worried', 'How long have you been in there?');
  E('woke', falls ? (falls === 1 ? "Since I died. I woke up when you fell. I had to get you home." : "Since I died. I kept waking up on the way home with you.") : "Since I died. I slept a lot. Sometimes I could hear you.");
  add('shut', 'hero', 'worried', 'And if I\'d shut it just now?');
  E('gone', 'I\'d be gone, and so would they. He was telling you the truth.', { friends: { hero: 'bow' }, cueWord: "gone" });
  add('sorry', 'hero', 'worried', "I'm sorry. I thought I could leave you room.");
  E('heard', 'I know. I was scared too.');
  add('missed', 'hero', 'worried', "I've missed you so much.");
  E('too', "I've missed you too, {hero}.");
  if (has('healer')) add('promise', 'healer', 'sad', "You knew that could be somebody he loved. Why didn't you tell him that at the Abbey?", { friends: { hero: 'bow' } });
  else add('promise', 'hero', 'worried', "Why didn't you tell me at the Abbey? That it could be somebody I knew?");
  add('same', 'stranger', 'sad', "I wanted you to turn round and go home. If I'd told you that, you'd have run all the way up here.", { friends: { healer: 'bow' }, cueWord: 'home' });
  add('right', 'hero', 'worried', 'Yeah. I would have.');
  add('fault', 'stranger', 'sad', "I should've told you anyway. I'm sorry.");
  if (chair) {
    add('mon', 'archer', 'worried', "Celestia? I told my aunt she could put that chair back at the table when we got home.", { friends: { healer: 'bow' }, cueWord: 'chair' });
    add('aunt', 'healer', 'sad', "I'll come with you when you tell her.");
    add('when', 'archer', 'worried', "Tell her what? How long do we have to leave it open?");
  } else if (has('archer')) add('mon', 'archer', 'worried', "What do I tell the people back home? The monsters are still coming down.");
  else add('mon', first('duelist', 'healer', 'mage') || 'hero', any ? 'worried' : 'neutral', "What do we do about the monsters? They'll keep coming through.");
  add('way', 'stranger', 'sad', "I wish I knew. I've been trying to get these people out for years. Then we could close it.");
  add('old', 'hero', 'neutral', "Maybe the old man knows how. He's the one who gave me this sword.");
  add('knew', 'hero', 'worried', 'Wait. Did he know it was you?', { friends: { mage: 'lean' }, cueWord: 'know' });
  E('knows', 'He used to talk to me. Watch his ears when you ask him.', { friends: { hero: 'look' }, cueWord: "ears" });
  add('carry', 'hero', 'determined', any ? 'Then let\'s go and ask him. Can you carry all of us?' : 'Then I\'m going to go and ask him. Can you get me home from up here?');
  E('grab', any ? (falls ? "I've only ever carried you. " : "Well, let's find out. ") + "Everybody grab on to him. Not the scarf!" : 'Of course I can. Hang on to your scarf.', { friends: { duelist: 'duck' } });
  add('you', 'hero', 'neutral', 'Are you coming?');
  add('stay', 'stranger', 'smile', 'No, somebody has to stand these up again. Go home' + (any ? ', all of you.' : '.'));
  E('hold', 'Hold on tight!');
  return L;
}
const s3Panel = (desc, L) => [{ pic: 'stranger-swords', desc, lines: L.map(l => ({ who: l.who, voice: l.voice, mood: l.mood, text: l.text })) }];
const s3SwordsScene = (s, how) => Object.assign(s3Panel('Inside the wound: a round stone floor under a great light, embers hanging still all round it. The stranger stands on the far side with his lantern, and seven cold swords hang in the dark above him.', s3SwordsLines(k => rv2Has(s, k), how)), {});
const s3TruthScene = s => s3Panel('The stranger kneels among the fallen swords. Only his own is still upright, buried point first in the stone. The embers burn overhead.', s3TruthLines(k => rv2Has(s, k)));

if (typeof Rv2Base !== 'undefined' && typeof ANIM_SCENES !== 'undefined') {
  // ---------------------------------------------------------------- what the two scenes share
  const S3Base = Object.assign(Object.create(Rv2Base), {
    FIELD: 'woundin', OTHERS: ['stranger'], FOCUS: 470,
    variant() { return {}; },
    sAt(id, d) { const i = this.li(id); return i >= 0 ? this.S_(id) + d : Infinity; },
    eAt(id, d) { const i = this.li(id); return i >= 0 ? this.E_(id) + d : Infinity; },
    // whoever is talking leans to it a little
    talk(p, k, t) { for (const L of this.LINES) if (L.who === k) { const w = this.ev(t, this.S_(L.id) - 0.15, this.E_(L.id), 0.25, 0.4); p.tip += 4 * w; p.lean += 1.2 * w; } return p; },
    // the stranger without his staff: hands folded
    bare(o) { return Object.assign({}, KS_POSES.idle, { ns: 1, vgHide: 1, lg: 0, rEx: 5, rEy: -40, rHx: 11, rHy: -34, lEx: 4, lEy: -40, lHx: 12, lHy: -36 }, o || {}); },
    // her voice: no box and no name, the words alone in warm light, as when she carries him home (js/cutscene.js)
    drawUI(t) {
      const N = this.lineAt(t), mine = N && N.L.voice === 'ember';
      if (mine) { const f = this.lineAt; this.lineAt = () => null; try { Rv2Base.drawUI.call(this, t); } finally { delete this.lineAt; if (this.lineAt !== f) this.lineAt = f; } } else Rv2Base.drawUI.call(this, t);
      if (!mine) return;
      const g = UI.g, y = AH - SCB.BAR - 60; g.save(); g.globalAlpha = 0.5 * N.a; uiBox(0, y - 8, AW, 46, '#05040a'); g.globalAlpha = N.a;
      const rows = uiWrapLines(N.L.text, 380, {}); let left = N.n, y0 = y + (rows.length > 1 ? 4 : 11);
      rows.forEach((r, i) => { if (left <= 0) return; const w = uiTextW(r); uiText(r.slice(0, left), Math.round((AW - w) / 2), y0 + i * 14, { color: '#ffc890', edge: 'line' }); left -= r.length + 1; });
      g.restore();
    },
  });

  // ================================================================ 1. BEFORE THE FIGHT
  const S3W = {
    hero0: [70, 288], hero: [232, 288],
    in: { duelist: [[-30, 262], [170, 262]], mage: [[-24, 306], [172, 301]], archer: [[-56, 277], [138, 279]], healer: [[-70, 293], [118, 294]] },
    go: { duelist: 0.5, mage: 0.7, archer: 0.95, healer: 1.2 },
    hang: { frost: [368, 152], long: [396, 134], plain: [436, 126], hook: [474, 134], heavy: [506, 150], pair: [384, 186], thin: [494, 184] },
    order: ['thin', 'pair', 'frost', 'hook', 'long', 'heavy', 'plain'],
  };
  ANIM_SCENES.strangerSwords = Object.assign(Object.create(S3Base), {
    ID: 'strangerSwords',
    variant() { const P = CUTSCENES.strangerSwords; return { how: (P && P.how) || '' }; },
    script() { return s3SwordsLines(k => this.here(k), this.V.how); },
    plan() {
      this.S = []; this.E = []; this.C = []; const T = this.T = {}; T.go = 0.5; T.there = T.go + this.walkLen([S3W.hero0, S3W.hero], 34); T.show = Infinity;
      this.wait = (i, t) => {
        const id = this.LINES[i].id;
        if (i === 0) return Math.max(t, T.there - 1.6);
        if (id === 'said') return t + 0.4;
        if (id === 'crawl') return t + 0.7;
        if (id === 'little') return t + 0.35;
        if (id === 'carry') { T.show = t - 0.2; return t + 1.7; }
        return t;
      };
      this.times(0, 0);
      const n = this.LINES.length - 1; if (!isFinite(T.show)) T.show = this.S[n] + 0.5;
      T.draw = this.E[n] - 0.5; this.out = this.E[n] + 0.9; this.len = this.out + 1.1;
    },
    place(k, t) {
      if (k === 'stranger') return { x: S3S.boss[0], y: S3S.boss[1], dir: -1, on: 0, gone: 0 };
      const w = this.walk(t, S3W.go[k], S3W.in[k], 34); return { x: w.x, y: w.y, dir: 1, on: w.on, gone: w.gone };
    },
    pose(k, t) {
      const ev = this.ev, T = this.T;
      if (k !== 'stranger') return this.member(k, t, 0, p => {
        this.talk(p, k, t);
        p.tip -= 9 * ev(t, T.there - 0.5, this.S1('said', 'see') - 0.2, 0.6, 0.6);          // (all those lights)
        if (k === 'healer' && this.li('dont') >= 0) {
          // She reaches for him, then lets her hand fall as he apologizes.
          const plead = ev(t, this.S_('dont') - 0.25, this.S_('big') + 0.4, 0.55, 0.7);
          this.toward(p, { lEx: 7, lEy: -23, lHx: 14, lHy: -30, lean: 3, tip: -6 }, plead);
          p.tip += 9 * ev(t, this.S_('big') + 0.5, T.show, 0.6, 0.4);
        }
        const up = this.up(t, T.show + 0.3, 0.35); p.tip -= 8 * up; p.lean -= 1.5 * up;
      });
      const p = Object.assign({}, KS_POSES.idle), q = Math.floor(t * 30) / 30; p.rHy += 0.6 * Math.sin(q * 1.4); p.lg = 0.6 + 0.06 * Math.sin(q * 1.3); p.tip += 3 * Math.sin(q * 0.7);
      this.talk(p, k, t);
      const inn = ev(t, this.S_('edge') - 0.1, this.E_('edge'), 0.35, 0.5); this.toward(p, { lEx: 9, lEy: -44, lHx: 19, lHy: -42 }, inn);          // (his free hand out to them)
      const all = ev(t, this.sAt('all', -0.1), this.eAt('all', 0.1), 0.4, 0.5); if (all > 0) this.toward(p, { lEx: 9, lEy: -52, lHx: 17, lHy: -62, tip: -12 }, all);
      const ask = ev(t, this.sAt('ask', 0.2), this.eAt('ask', 0.4), 0.5, 0.6); if (ask > 0) this.toward(p, { lean: 5, tip: 16, drop: 2 }, ask);
      const sh = this.up(t, T.show - 0.3, 0.6); this.toward(p, { rHx: 12, rHy: -54, sa: -36, lean: -2, tip: -8, lg: 1, sl: 90 }, sh);          // (the lantern up, and what is over him)
      return p;
    },
    heroAt(t) {
      const w = this.walk(t, this.T.go, [S3W.hero0, S3W.hero], 34); let { p, S } = this.heroStand(t, w);
      const look = this.ev(t, this.sAt('use', -0.2), this.eAt('use', 0.2), 0.35, 0.4); if (look > 0) p = poseMix(p, this.heroFlat(S.st, { f: 8, s: 4, u: 62 }, this.SIDE_L, 0.1), look);
      const wary = this.up(t, this.T.draw, 0.45); if (wary > 0) p = poseMix(p, this.heroFlat(S.st, { f: 6, s: -5, u: 74 }, this.SIDE_L, 0.12), wary);
      return { x: w.x, y: w.y, ang: 0, p, walking: w.on > 0.01, ladle: null, glance: false };
    },
    // the swords, up in the dark over him: each comes down into the light as its turn comes, turning a little on nothing
    hangs(t) {
      return S3W.order.map((id, i) => {
        const t0 = this.T.show + i * 0.13, k = smooth(clamp((t - t0) / 0.7, 0, 1)), [x, y] = S3W.hang[id]; if (k <= 0) return null;
        return { id, x, y: y - 46 * (1 - k) + 1.4 * Math.sin(t * 1.3 + i * 1.7), a: k, t0, ang: 90 + 5 * Math.sin(t * 0.9 + i * 2.1) };
      }).filter(Boolean);
    },
    over(q, t) {
      // one of the embers comes to whoever asked, and back
      const who = this.li('embers') >= 0 && this.LINES[this.li('embers')].who, P = who && this.P[who], k = P ? this.ev(t, this.sAt('all', 0.9), this.sAt('use', 0.4), 1.1, 1.4) : 0;
      if (k > 0) { const x = lerp(P.x + 70, P.x + 15, k) + 2 * Math.sin(t * 1.7), y = lerp(P.y - 96, P.y - 30, k) + 1.5 * Math.sin(t * 2.3); q.globalAlpha = Math.min(1, k * 2); for (const [a, b, c] of [[0, 0, '#fffae0'], [1, 0, '#ffc860'], [-1, 0, '#ffc860'], [0, 1, '#ffc860'], [0, -1, '#ffc860'], [2, 0, '#f0803a'], [-2, 0, '#f0803a'], [0, 2, '#f0803a'], [0, -2, '#f0803a']]) faPx(q, x + a, y + b, c); q.globalAlpha = 1; }
      for (const h of this.hangs(t)) {
        q.globalAlpha = h.a; cswDraw(q, h.id, h.x, h.y, h.ang, 'cold', 0); q.globalAlpha = 1;
        const g = t - h.t0 - 0.35; if (g > 0 && g < 0.3) { const r = 1 + 4 * Math.sin(g / 0.3 * Math.PI); for (let i = -r; i <= r; i++) { faPx(q, h.x + i, h.y + 8, '#e8f6ff'); faPx(q, h.x, h.y + 8 + i, '#e8f6ff'); } }
      }
    },
    glows(t) {
      const out = [{ x: S3S.boss[0] - 14, y: S3S.boss[1] - 74, r: 90, soft: 22, col: KS_LIGHT, a: 0.34 + 0.3 * this.up(t, this.T.show - 0.3, 0.6) }];
      if (t > this.T.show) out.push({ x: 440, y: 150, r: 130, soft: 40, col: [168, 212, 236], a: 0.3 * this.up(t, this.T.show, 1) });
      return out;
    },
    camera(t) {
      // (the faces of whoever talks stand on the talk box: the party's at the left, his at the right. "us": Celestia, Tess and the
      // others right of theirs, and him whole at the far side; "both": Ash clear of his own face and the stranger clear of his, so
      // the two of them can argue without the frame going to and fro; "no": Ash with his friends behind him)
      const T = this.T, both = { x: 344, y: 239, z: 1.34 }, near = { x: 344, y: 240, z: 1.36 }, us = { x: 244, y: 238, z: 1.32 }, no = { x: 270, y: 240, z: 1.5 }, here = this.li('what') >= 0;
      return this.camTrack([
        [0, { x: 320, y: 150, z: 1.05 }], [1.6, { x: 320, y: 160, z: 1.12 }], [this.S_('edge') + 0.4, { x: 372, y: 238, z: 1.6 }], [this.sAt('embers', 0.2), { x: 250, y: 214, z: 1.45 }], [this.sAt('all', 0.8), { x: 292, y: 216, z: 1.36 }],
        [this.sAt('said', 0.3), us], [this.eAt('said', -1.4), us], [this.sAt('will', 1.9), both],
        [this.eAt('please', -1.1), near], [this.S1('use', 'see') + 1.2, no], [this.E1('use', 'see') - 0.6, no], [this.sAt('ask', 2.2), both],
        [this.eAt('little', -1.3), near], [this.sAt('dont', 1.0), us], [this.sAt('big', here ? 0.6 : 1.2), here ? us : near], [T.show - 0.2, here ? { x: 252, y: 238, z: 1.35 } : near],
        [T.show + 1.9, { x: 352, y: 208, z: 1.3 }], [this.len, { x: 348, y: 206, z: 1.28 }],
      ], t);
    },
    cueList() { const T = this.T; return [['hum', this.S_('edge') - 0.4, 'vgHum'], ['up', T.show - 0.2, 'sgHush'], ...S3W.order.map((id, i) => ['h' + id, T.show + 0.3 + i * 0.13, 'cwGlint'])]; },
  });

  // ================================================================ 2. THE TRUTH
  const S3T = {
    hero0: [232, 288], talk: [292, 288], mid: [318, 274], back: [288, 287], thin: [482, 300],
    at: { duelist: [226, 264], archer: [196, 280], mage: [221, 300], healer: [180, 296] },
    near: { duelist: [276, 276], archer: [312, 279], mage: [272, 298], healer: [306, 296] },
    lie: { frost: [398, 282, 14], long: [418, 272, 172], hook: [476, 270, 8], heavy: [496, 285, 176], pair: [412, 299, 20], thin: [482, 301, 6] },
    fly: 1.75,
  };
  const S3_NIGHT = '#100e26';
  // the embers of the place, ours to put out: where each hangs, how big, and which of his pulls it goes out on
  const S3_EMB = Array.from({ length: 420 }, (_, i) => {
    let x = hash2(i, 1, 3301) * (AW + 20) - 10, y = 2 + hash2(i, 2, 3301) * 326;
    if (y > 186 && x > 60 && x < 580) y = hash2(i, 5, 3301) * 180;
    const d = Math.hypot((x - 320) / 1.5, y - 108), r = clamp(1 - d / 250, 0, 1) * 0.75 + hash2(i, 3, 3301) * 0.25;
    return { x, y, r, d: Math.hypot(x - 318, y - 200), big: hash2(i, 4, 3301) < 0.16, ph: hash2(i, 6, 3301) * 6.3, j: hash2(i, 7, 3301) };
  }).filter(e => Math.hypot(e.x - 320, e.y - 108) > 34);
  ANIM_SCENES.area3Truth = Object.assign(Object.create(S3Base), {
    ID: 'area3Truth',
    script() { return s3TruthLines(k => this.here(k)); },
    plan() {
      this.S = []; this.E = []; this.C = []; this.staff = null; const T = this.T = {};
      this.wait = (i, t) => {
        const id = this.LINES[i].id;
        if (i === 0) return 2.6;
        if (id === 'those') return t + 0.7;
        if (id === 'no') return t + 1.1;
        if (id === 'gap') return t + 0.35;
        if (id === 'look') { T.go = t - 0.15; T.at = T.go + this.walkLen([S3T.talk, S3T.mid], 44); T.raise = T.at - 0.1; T.touch = T.raise + 0.75; T.h1 = T.touch + 1.0; return T.h1 + 0.75; }
        if (id === 'works') { T.h2 = t + 0.1; return T.h2 + 0.4; }
        if (id === 'letgo') { T.h3 = t + 0.15; return T.h3 + 1.0; }
        if (id === 'say') { T.let = this.E[i - 1] - 0.55; T.land = T.let + 0.5; return T.let + 4.1; }
        if (id === 'elbow') return t + 0.45;
        if (id === 'talk') return t + 0.8;
        if (id === 'hi') return t + 0.65;
        if (id === 'didnt') return t + 1;
        if (id === 'long') return t + 0.35;
        if (id === 'sorry') return t + 0.7;
        if (id === 'heard' || id === 'too') return t + 0.6;
        if (id === 'missed') return t + 1.1;
        if (id === 'promise') return t + 1.8;
        if (id === 'right') return t + 1.15;
        if (id === 'fault' || id === 'mon') return t + 0.7;
        if (id === 'aunt') return t + 0.65;
        if (id === 'way') return t + 0.4;
        if (id === 'old') return t + 0.7;
        if (id === 'knew') return t + 0.65;
        if (id === 'grab') { T.near = t + 0.3; return t; }
        if (id === 'hold') { T.sup = this.S[i - 1] + 0.9; T.col = t + 0.1; return Math.max(t + 0.7, T.near + 2.4); }
        return t;
      };
      this.times(0, 0);
      const n = this.LINES.length - 1; T.col = Math.max(T.col, this.S[n] - 0.7);
      T.up = this.E[n] - 0.2; T.gone = T.up + S3T.fly; this.out = T.gone + 1.5; this.len = this.out + 1.5;
      T.kn = T.sup + 0.8 + this.walkLen([[S3S.end, 288], [440, 298], [466, 301]], 26); T.stood = T.kn + 0.8;
    },
    // ---- the wound: how wide it still stands (half its width), and how dark it is round it
    eye(t) {
      const T = this.T;
      const w = this.num([[0, 400], [T.touch, 400], [T.touch + 0.5, 268, 0.5, 'out'], [T.h1, 262], [T.h1 + 0.22, 158, 0.22, 'in'], [T.h1 + 0.9, 172, 0.5], [T.h2, 170], [T.h2 + 0.22, 82, 0.22, 'in'], [T.h2 + 1.0, 96, 0.6], [T.h3, 92], [T.h3 + 0.24, 26, 0.24, 'in'], [T.let, 20, 1], [T.let + 0.4, 420, 0.4, 'out']], t);
      const a = this.num([[0, 0], [T.touch, 0], [T.touch + 0.5, 0.3, 0.5], [T.h1, 0.32], [T.h1 + 0.25, 0.58, 0.25], [T.h2, 0.6], [T.h2 + 0.25, 0.78, 0.25], [T.h3, 0.78], [T.h3 + 0.25, 0.92, 0.25], [T.let, 0.93], [T.let + 0.3, 0.55, 0.3], [T.let + 2.2, 0, 1.9]], t);
      return { w: w + (t > T.h3 + 0.3 && t < T.let ? 1.6 * Math.sin(t * 47) : 0), a };
    },
    // his sword's fire: up as it takes hold, less of it with every pull, and hers again after
    fire(t) {
      const T = this.T; let k = this.num([[0, 0], [T.raise, 0], [T.touch, 1.25, 0.5], [T.h1, 1.2], [T.h1 + 0.3, 0.9, 0.3], [T.h2, 0.85], [T.h2 + 0.3, 0.5, 0.3], [T.h3, 0.45], [T.h3 + 0.3, 0.14, 0.3], [T.let - 0.1, 0.06, 0.8], [T.let + 0.1, 1.9, 0.12, 'out'], [T.let + 2.4, 0.42, 2.2]], t);
      const N = this.lineAt(t); if (N && N.L.voice === 'ember') k += (t < T.let ? 0.14 : 0.45) * N.a * (0.6 + 0.4 * Math.sin(t * 17) * Math.sin(t * 6.1));          // (it burns up as she talks)
      return k;
    },

    // ---- where they are
    place(k, t) {
      const T = this.T;
      if (k === 'stranger') {
        if (t < T.sup + 0.8) return { x: S3S.end, y: 288, dir: t < T.sup + 0.55 ? -1 : 1, on: 0, gone: 0 };
        const w = this.walk(t, T.sup + 0.8, [[S3S.end, 288], [440, 298], [466, 301]], 26); return { x: w.x, y: w.y, dir: 1, on: w.on, gone: w.gone };
      }
      const g = { duelist: 0, mage: 0.2, archer: 0.35, healer: 0.1 }[k], w = this.walk(t, T.near + g, [S3T.at[k], S3T.near[k]], 38), blow = 7 * this.ev(t, T.let, T.let + 0.3, 0.08, 0.9);
      const toCelestia = k === 'archer' && this.li('aunt') >= 0 && t >= this.S_('mon') - 0.28 && t < this.S_('when') + 0.55;
      const toAsh = (k === 'archer' || k === 'healer') && t > T.near + 2.2;
      return { x: w.x - blow, y: w.y, dir: toCelestia || toAsh ? -1 : 1, on: w.on, gone: w.gone, a: this.shown(t) };
    },
    shown(t) { return 1 - clamp((t - this.T.up + 0.32) / 0.3, 0, 1); },          // (gone into the fire)
    // ---- the acting
    pose(k, t) {
      const ev = this.ev, T = this.T, up = this.up;
      if (k !== 'stranger') return this.member(k, t, 0, p => {
        this.talk(p, k, t);
        p.tip -= 10 * ev(t, this.S_('people') + 1.6, this.E_('out') - 0.4, 0.8, 0.7);          // (up at them, all round)
        const h = ev(t, T.touch + 0.2, T.let + 0.2, 0.7, 0.7); p.tip -= 6 * h; p.lean += 1.5 * h; p.drop += 2 * h;
        for (const at of [T.h1, T.h2, T.h3]) { const s = ev(t, at + 0.15, at + 0.35, 0.1, 0.6); p.lean += 3 * s; p.drop += 2 * s; }          // (dragged toward it at each pull)
        const b = ev(t, T.let, T.let + 0.6, 0.08, 1.0); p.lean -= 6 * b; p.drop += 5 * b; p.tip += 8 * b;
        p.tip -= 9 * ev(t, T.let + 1.5, T.let + 3.8, 0.6, 0.7);
        // Once he's answered, give the siblings a little privacy.
        const down = { mage: 0.5, duelist: 0, archer: 0.25, healer: 0.8 }[k];
        p.tip += 8 * ev(t, this.S_('sorry') + down, this.S_('promise') - down, 0.7, 0.7);
        if (k === 'healer' && this.li('aunt') >= 0) {
          const lean = ev(t, this.E_('mon') - 0.5, this.S_('when') + 0.3, 0.65, 0.75);
          p.lean += 2.4 * lean;
          p.tip += 6 * lean;
        }
        const n = up(t, T.near + 1.6, 0.5); p.lean += 2 * n; p.drop += 1.5 * n; p.tip += 5 * up(t, T.col, 0.4);
      });
      const p = Object.assign({}, KS_POSES.idle), C = this.P.stranger;
      if (t < T.sup) {
        cwPoseSeq(p, [[0, 'cwLKnee'], [this.S_('how') - 0.6, 'cwLKnee'], [this.S_('how') + 0.1, 'cwLUp', 0.7], [T.h1 + 30, 'cwLUp']], t);
        // a hand up at them as he says it; both out as Ash starts to pull; his head down while it opens again
        const pe = ev(t, this.S_('people') + 0.5, this.E_('people') + 0.4, 0.6, 0.6); this.toward(p, { lEx: 8, lEy: -36, lHx: 18, lHy: -48, tip: -12 }, pe);
        const no = ev(t, this.S_('stop'), T.let + 0.1, 0.35, 0.3); this.toward(p, { lEx: 10, lEy: -34, lHx: 23, lHy: -40, rEx: 8, rEy: -30, rHx: 18, rHy: -34, lean: 9, tip: -2 }, no);
        this.toward(p, { tip: 20, lean: 7 }, ev(t, T.let, T.let + 1.2, 0.08, 0.9)); this.toward(p, { tip: -10 }, ev(t, T.let + 1.6, T.let + 3.4, 0.5, 0.8));
        const sr = ev(t, this.S_('same') - 0.1, this.E_('same'), 0.3, 0.5); p.tip += 7 * Math.sin((t - this.S_('same')) * 3) * 0.4 * sr;
      } else {
        // up off his knee, over to the smallest of them, down beside it, and it is stood up again
        const UP = this.bare(), K = Object.assign({}, KS_POSES.cwTKneel, { ns: 1, vgHide: 1, lg: 0, rHx: 10, rHy: -26 });
        cwPoseSeq(p, [[0, 'cwLUp']], t); const q = poseMix(poseMix(Object.assign({}, p, { ns: 1 }), UP, up(t, T.sup, 0.7)), K, up(t, T.kn, 0.7));
        Object.assign(p, q); p.ns = 1; p.go = C.on; p.gait = C.gone / 20;
        p.tip -= 26 * up(t, T.up + 0.1, 0.8);          // (his head up, to watch them go)
      }
      this.talk(p, k, t); p.drop += 0.4 + 0.4 * Math.sin(t * 2); return p;
    },
    heroAt(t) {
      const T = this.T, ev = this.ev, up = this.up, H = n => Object.assign({}, ART[artOf('hero')].poses[n], { air: 0, adv: 0 });
      const w = t < T.go ? this.walk(t, 0.5, [S3T.hero0, S3T.talk], 30) : this.walk(t, T.go, [S3T.talk, S3T.mid], 44);
      let { p, S } = this.heroStand(t, w), x = w.x, y = w.y, lift = 0, ang = 0;
      const st = (hR, hL, lean, crouch, bPitch) => gcFlat(GC.pz({ st: S.st, crouch, leanF: lean, twist: 0, hR, hL, bYaw: 0, bPitch }), { face: 1, lunge: 1 });
      if (t >= T.raise - 0.05 && t < T.let) {
        // the point of it up into the light, and then he hauls: down, and down again, his whole back in it
        const UP = st({ f: 8, s: 2, u: 104 }, { f: 9, s: -2, u: 95 }, 0.12, 0, 1.42), P1 = st({ f: 9, s: 2, u: 88 }, { f: 10, s: -2, u: 79 }, -0.22, 0.25, 1.38), P2 = st({ f: 9, s: 2, u: 76 }, { f: 10, s: -2, u: 67 }, -0.36, 0.5, 1.36), P3 = st({ f: 8, s: 2, u: 64 }, { f: 9, s: -2, u: 55 }, -0.5, 0.75, 1.34);
        const LOW = st({ f: 12, s: 4, u: 66 }, { f: 12, s: -3, u: 60 }, 0.22, 0.3, 0.9);
        p = Object.assign({}, this.keys([[T.raise - 0.05, p], [T.raise + 0.35, LOW, 0.35, 'out'], [T.touch, UP, 0.2, 'in'], [T.h1, UP], [T.h1 + 0.22, P1, 0.2, 'in'], [T.h2 - 0.3, P1], [T.h2, UP === P1 ? P1 : poseMix(P1, UP, 0.45), 0.28], [T.h2 + 0.22, P2, 0.2, 'in'], [T.h3 - 0.3, P2], [T.h3, poseMix(P2, P1, 0.6), 0.28], [T.h3 + 0.24, P3, 0.22, 'in']], t));
        const sh = Math.max(ev(t, T.h1 + 0.25, T.h2 - 0.3, 0.1, 0.1) * 0.5, ev(t, T.h2 + 0.25, T.h3 - 0.3, 0.1, 0.1) * 0.8, up(t, T.h3 + 0.3, 0.2) * 1.4); x += sh * Math.sin(t * 61) * 0.8; p.leanF = (p.leanF || 0) + 0.02 * sh * Math.sin(t * 53);
      }
      if (t >= T.let) {
        // it goes, and he goes with it: back off his feet, down on a knee, the sword still in his hand
        const u = clamp((t - T.let) / (T.land - T.let), 0, 1), KN = H('kneel'), LOOK = st({ f: 17, s: 5, u: 82 }, this.SIDE_L, 0.04, 0, 1.15), LOW = st({ f: 15, s: 8, u: 68 }, this.SIDE_L, 0.04, 0, -0.35);
        x = lerp(S3T.mid[0], S3T.back[0], 1 - (1 - u) ** 2); y = lerp(S3T.mid[1], S3T.back[1], u); lift = 15 * 4 * u * (1 - u);
        const rise = this.S_('elbow') + 0.6;
        p = Object.assign({}, this.keys([[T.let, st({ f: 8, s: 2, u: 60 }, { f: 9, s: -2, u: 55 }, -0.45, 0.6, 1.2)], [T.let + 0.12, H('hurt'), 0.12, 'out'], [T.land, KN, 0.24, 'in'], [rise, KN], [rise + 0.7, LOOK, 0.7]], t));
        p = poseMix(p, LOW, ev(t, this.S_('sorry') - 0.3, this.E_('heard'), 0.5, 0.7));
        // On her answer he draws the hilt back against his chest.
        const close = ev(t, this.S_('missed') - 0.25, this.E_('too') + 0.65, 0.85, 0.9);
        if (close > 0) p = poseMix(p, st({ f: 9, s: 4, u: 82 }, { f: 9, s: 0, u: 73 }, 0.13, 0, 1.18), close);
        p = poseMix(p, LOW, ev(t, this.S_('promise') - 0.3, this.E_('way') + 0.2, 0.5, 0.5));
        p = poseMix(p, LOW, ev(t, this.S_('you') - 0.2, this.E_('stay'), 0.4, 0.5));
        const T2 = this.anyHere() ? [this.S_('sis') - 0.25, this.E_('sis') + 0.1] : [Infinity, Infinity];          // turn back to her as she answers
        const a = up(t, T2[0], 0.3) * (1 - up(t, T2[1], 0.35)); ang = Math.PI * a;
      }
      return { x, y, lift, ang, p, sheathed: t < T.raise, walking: w.on > 0.01, ladle: null, glance: false };
    },
    heroSprite(t) { const st = SceneA.heroSprite.call(this, t); this.P.hero.lift = this.P.hero.h.lift; this.P.hero.a = this.shown(t); return st; },
    // the sword in his hand: its hilt end and its point, on the field
    blade() {
      const C = this.P.hero, S = this.seats.hero, E = S && S.st && S.st.edge; if (!C || !E || !E.length || C.h.sheathed) return null;
      const P = e => [C.x + e.x * (C.dir < 0 && !S.st.mir ? 1 : 1), C.y - (C.lift || 0) + e.y]; return { a: P(E[0]), z: P(E[E.length - 1]) };
    },
    afterOf(k) {
      if (k !== 'hero') return null;
      return q => {
        const t = this.t, B = this.blade(), f = this.fire(t) * this.shown(t); if (!B) return;
        const [ax, ay] = B.a, [zx, zy] = B.z, L2 = (zx - ax) ** 2 + (zy - ay) ** 2 || 1;
        if (f > 0.03) {
          const r = 1.3 + 1.7 * f, x0 = Math.min(ax, zx) - 24, y0 = Math.min(ay, zy) - 26 - 34 * f, x1 = Math.max(ax, zx) + 24, y1 = Math.min(this.P.hero.y + 5, Math.max(ay, zy) + 8);
          skBlaze(q, Math.floor(x0), Math.floor(y0), Math.ceil(x1 - x0), Math.ceil(y1 - y0), (px, py) => { const s = clamp(((px - ax) * (zx - ax) + (py - ay) * (zy - ay)) / L2, 0, 1), d = Math.hypot(px - lerp(ax, zx, s), py - lerp(ay, zy, s)) / r; return d > 1 ? 0 : (1.1 - 0.6 * d * d) * Math.min(1, 0.35 + f); }, { len: 3 + 10 * f, wisp: 0.85, seed: 21, t, c01: FIRE_C01, minCool: 0.7 });
        } else if (t > this.T.h3 && t < this.T.let) for (let i = 0; i < 5; i++) { const u = (t * 0.7 + i / 5) % 1; q.globalAlpha = 0.5 * (1 - u); faPx(q, zx + 4 * Math.sin(u * 6 + i), zy - 24 * u, '#8a86a0'); q.globalAlpha = 1; }
      };
    },

    // ---- the sky. Dark comes in from both sides with a burning edge, the shape the wound has from outside
    render(ctx, t) {
      const A = FIELD_ANIM.woundin, on = t > this.T.touch - 0.4 && t < this.T.let + 1.2;
      if (on) FIELD_ANIM.woundin = Object.assign({}, A, { back() {}, glow() {} });
      try { Rv2Base.render.call(this, ctx, t); } finally { FIELD_ANIM.woundin = A; }
    },
    half(e, y) { const v = (y - 100) / 142; return Math.abs(v) >= 1 ? 0 : e.w * Math.pow(1 - v * v, 0.8); },
    under(q, t) {
      const T = this.T, e = this.eye(t), tq = Math.floor(t * 14);
      if (e.a > 0.005) {
        q.fillStyle = S3_NIGHT;
        for (let y = -16; y < AH + 16; y++) {
          const h = this.half(e, y), jag = h > 0 ? (hash2(y >> 1, tq, 3303) - 0.5) * (3 + e.w * 0.02) : 0, hw = Math.max(0, h + jag), al = e.a * (y < 196 ? 1 : lerp(1, 0.52, clamp((y - 196) / 60, 0, 1)));
          q.globalAlpha = al; q.fillRect(-16, y, 336 - hw, 1); q.fillRect(320 + hw, y, 336 - hw, 1);
        }
        q.globalAlpha = 1;
        if (e.w < 390) for (let y = -16; y < 242; y++) {
          const h = this.half(e, y); if (h < 1.5) continue; const hw = h + (hash2(y >> 1, tq, 3303) - 0.5) * (3 + e.w * 0.02), n = 1 + 2.4 * hash2(y >> 1, tq >> 1, 3305);
          for (const s of [-1, 1]) { const x = 320 + s * hw; q.fillStyle = '#b8462c'; q.fillRect(Math.round(x + (s > 0 ? 1 : -n - 1)), y, Math.ceil(n) + 1, 1); q.fillStyle = '#f0a058'; q.fillRect(Math.round(x - (s > 0 ? 0 : 1)), y, 2, 1); q.fillStyle = '#fff0cc'; q.fillRect(Math.round(x - s), y, 1, 1); }
        }
      }
      this.embers(q, t);
    },
    // what he has hold of: lines of its light from both edges down to the point of his sword, tight at every pull. When he lets go they fly back
    threads(q, t) {
      const T = this.T, B = this.blade(); if (t < T.touch || t > T.let + 0.35) return;
      const e = this.eye(t), Z = B ? B.z : [318, 210], out = clamp((t - T.let) / 0.35, 0, 1), inn = clamp((t - T.touch) / 0.45, 0, 1);
      if (!out) this.lastZ = Z; const [zx, zy] = this.lastZ || Z;
      const tight = Math.max(this.ev(t, T.h1 + 0.1, T.h1 + 0.6, 0.12, 0.5), this.ev(t, T.h2 + 0.1, T.h2 + 0.6, 0.12, 0.5), t > T.h3 ? 1 : 0);
      for (let i = 0; i < 14; i++) {
        const s = i % 2 ? 1 : -1, y = -6 + (i >> 1) * 32 + 6 * Math.sin(i * 2.3), w = out ? this.half({ w: 20 + 300 * out }, y) : this.half(e, y); if (w < 1) continue;
        const x = 320 + s * Math.min(w, 330), sag = (1 - tight) * (10 + 6 * Math.sin(t * 2.1 + i)), n = Math.ceil(Math.hypot(x - zx, y - zy) / 1.6);
        for (let j = 0; j <= n; j++) {
          const u = j / n; if (u < 1 - inn || u > 1 - out) continue;          // (they run down to him; and let go they run back up)
          const px = lerp(x, zx, u) + s * Math.sin(u * Math.PI) * sag * 1.6 + (tight ? 0.7 * Math.sin(t * 90 + j) * tight : 0), py = lerp(y, zy, u) + Math.sin(u * Math.PI) * sag, r = ((u * 3 - t * 2.4 + i * 0.37) % 1 + 1) % 1;
          if (hash2(j, i, 3307) < 0.18 - 0.18 * tight) continue; faPx(q, px, py, r < 0.12 ? '#ffffff' : u > 0.8 ? '#ffe6a8' : r < 0.5 ? '#ffc070' : '#e8844a');
        }
      }
    },
    embers(q, t) {
      const T = this.T, inn = this.up(t, T.touch - 0.5, 0.5); if (inn <= 0) return;
      for (const e of S3_EMB) {
        const at = e.r < 0.3 ? T.h1 + 0.1 : e.r < 0.52 ? T.h2 + 0.1 : e.r < 0.8 ? T.h3 + 0.1 : Infinity, o = at + e.j * 0.75, b = T.let + 0.1 + e.d / 230 + e.j * 0.2, x = e.x + 1.5 * Math.sin(t * 0.8 + e.ph), y = e.y + 1.2 * Math.sin(t * 1.1 + e.ph * 2);
        if (t >= o && t < b) {          // (out: a last white point, and a grey fleck coming down)
          const s = t - o; if (s < 0.09) { faPx(q, x, y, '#ffffff'); continue; } if (s > 1.7) continue;
          q.globalAlpha = 0.75 * (1 - s / 1.7); faPx(q, x + 2 * Math.sin(s * 4 + e.ph), y + 20 * s * s, '#8a86a0'); q.globalAlpha = 1; continue;
        }
        const s = t - b, fl = s >= 0 && s < 0.5 ? 1 - s / 0.5 : 0, big = e.big || fl > 0.35; if (hash2(e.x | 0, 9, 3309) > inn) continue;
        faPx(q, x, y, fl > 0.2 || e.big ? '#fffae0' : '#ffd890');
        if (big) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) faPx(q, x + i, y + j, fl > 0.5 ? '#fff0b0' : '#ffb454');
        if (fl > 0.6) for (const [i, j] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) faPx(q, x + i, y + j, '#f0803a');
      }
    },
    // ---- his things on the floor: the staff, his sword where it stuck, the six lying round
    extras(t) {
      const T = this.T, X = [], put = (x, y, f) => X.push({ k: 'thing', at: { x, y }, a: 1, st: null, after: f });
      if (!this.staff) { const V = { F: { units: [{ kind: 'strangerII' }] }, of: () => ({}), props: [], lights: [] }; this.staffU = V.F.units[0]; try { cwStaffProp(V, S3S.staff[0], S3S.staff[1], -30); } catch (e) { console.error(e); } this.staff = V.props[0] || { draw() {} }; }
      this.staffU.cwStaffOut = t > T.h2 + 0.25 && t < T.let + 0.8; put(S3S.staff[0], S3S.staff[1] - 2, q => this.staff.draw(q, t));
      put(S3S.own[0], S3S.own[1], q => cswDraw(q, 'plain', S3S.own[0], S3S.own[1] - 14, 90, 'cold', 0));
      for (const id in S3T.lie) { const [x, y, a] = S3T.lie[id], k = id === 'thin' ? this.up(t, T.stood - 0.45, 0.45) : 0; put(x, y, q => cswDraw(q, id, x, y - 2 - 8 * k, lerp(a, 90, k), 'cold', 0)); }
      return X;
    },

    // ---- home: a fire up round all of them, and out through the way in
    path(u) { const e = u * u * (3 - 2 * u), a = [290, 262], c = [236, -20], b = S3S.slit; return [(1 - e) ** 2 * a[0] + 2 * e * (1 - e) * c[0] + e * e * b[0], (1 - e) ** 2 * a[1] + 2 * e * (1 - e) * c[1] + e * e * b[1]]; },
    over(q, t) {
      const T = this.T; this.threads(q, t);
      const c = this.up(t, T.col, 0.5), d = 1 - clamp((t - T.up) / 0.6, 0, 1);
      if (c > 0 && d > 0.06) {
        const X = 290, Y = 300, W = 46 * c * (0.25 + 0.75 * d), rise = this.up(t, T.up - 0.7, 0.55) * d;
        skBlaze(q, X - 64, Y - 190, 128, 196, (px, py) => { const dy = Y + 2 - py, dx = (px - X) / W; if (Math.abs(dx) >= 1) return 0; const rim = 1 - Math.abs(Math.abs(dx) - 0.86) * 4, low = dy >= 0 && dy < 6; return low ? Math.max(rim, rise > 0.15 ? 1 - dx * dx * 0.7 : 0) : dy < 74 * rise && dy > 0 ? 0.95 - 0.7 * dx * dx : 0; }, { len: 16 + 70 * rise, wisp: 0.6, seed: 33, t, c01: FIRE_C01, minCool: 0.7 });
      }
      const u = (t - T.up) / S3T.fly;
      if (u >= 0 && u < 1) {
        const [x, y] = this.path(u), r = lerp(9, 1.5, u);
        for (let i = 60; i >= 0; i--) { const v = u - i / 60 * 0.34; if (v < 0) continue; const [a, b] = this.path(v), k = 1 - i / 60, w = Math.max(1, Math.round(r * 1.5 * k)); q.fillStyle = HF_TONE[Math.min(5, Math.floor((1 - k) * 6.2))]; q.fillRect(Math.round(a - w / 2), Math.round(b - w / 2), w, w); }
        const R = Math.ceil(r * 3 + 10); skBlaze(q, Math.round(x - R), Math.round(y - R), R * 2, R * 2, (px, py) => { const s = Math.hypot(px - x, py - y) / (r * 1.3); return s < 1 ? 1.1 - s * 0.7 : 0; }, { len: 6 + 12 * (1 - u), wisp: 0.7, seed: 35, t, c01: FIRE_C01 }); hfDisc(q, x, y, r * 0.65, '#fff6dc');
      }
      const s = t - T.gone; if (s > -0.05 && s < 0.6) { const [x, y] = S3S.slit, r = 12 * Math.sin(clamp(s / 0.6, 0, 1) * Math.PI); for (let i = -r; i <= r; i++) { faPx(q, x + i * 0.5, y, '#fff6dc'); faPx(q, x, y + i * 1.6, '#ffe08c'); } }
    },
    glows(t) {
      const T = this.T, out = [], e = this.eye(t), st = !(this.staffU && this.staffU.cwStaffOut), B = this.blade(), f = this.fire(t) * this.shown(t);
      if (st) out.push({ x: S3S.staff[0] - 9, y: S3S.staff[1] - 74, r: 74, soft: 20, col: KS_LIGHT, a: 0.34 });
      if (B && f > 0.05) out.push({ x: (B.a[0] + B.z[0]) / 2, y: (B.a[1] + B.z[1]) / 2, r: 40 + 50 * Math.min(1.6, f), soft: 18 + 10 * f, col: [255, 170, 96], a: Math.min(0.6, 0.4 * f) });
      if (t > T.touch && t < T.let) out.push({ x: 320, y: 120, r: 60 + Math.min(200, e.w), soft: 40, col: [255, 220, 190], a: 0.35 });
      const l = this.ev(t, T.let, T.let + 0.2, 0.05, 1.6); if (l > 0) out.push({ x: 318, y: 190, r: 330, soft: 70, col: [255, 196, 130], a: 0.5 * l });
      const c = this.up(t, T.col, 0.5) * (1 - clamp((t - T.up) / 0.9, 0, 1)); if (c > 0) out.push({ x: 290, y: 270, r: 170, soft: 50, col: [255, 160, 80], a: 0.6 * c });
      const u = (t - T.up) / S3T.fly; if (u > 0 && u < 1) { const [x, y] = this.path(u); out.push({ x, y, r: 120 * (1 - u) + 30, soft: 30, col: [255, 180, 100], a: 0.6 }); }
      return out;
    },
    camera(t) {
      const T = this.T, two = { x: 346, y: 254, z: 1.95 }, wide = { x: 320, y: 168, z: 1.12 }, low = { x: 306, y: 220, z: 1.41 };          // (low: the embers and the faces looking up at them, over the talk box and right of the face on it)
      const c = this.camTrack([
        [0, { x: 330, y: 200, z: 1.25 }], [2.4, { x: 350, y: 250, z: 1.8 }], [this.S_('where') + 0.3, two], [this.S_('before') + 0.2, { x: 282, y: 250, z: 1.74 }], [this.E_('before') - 0.9, { x: 284, y: 250, z: 1.74 }], [this.S_('people') + 1.0, { x: 342, y: 248, z: 1.8 }], [this.S_('people') + 3.2, { x: 330, y: 224, z: 1.5 }],
        [this.E_('people') - 0.4, low], [this.S_('out') - 0.1, low], [this.S_('out') + 1.6, { x: 336, y: 248, z: 1.72 }], [this.E_('out') - 1.2, { x: 334, y: 248, z: 1.72 }],
        // (his friends stand behind him: right of his own face while he talks)
        [this.S_('no') + 0.6, { x: 276, y: 250, z: 1.7 }], [this.E_('gap') - 0.7, { x: 280, y: 250, z: 1.74 }], [this.S_('stop') + 1.6, { x: 316, y: 250, z: 1.86 }], [T.go + 0.2, { x: 322, y: 250, z: 2.0 }],
        [T.touch, { x: 320, y: 214, z: 1.5 }], [T.touch + 0.6, { x: 320, y: 170, z: 1.13 }], [T.h1 + 0.05, wide], [this.S_('look') + 0.1, { x: 302, y: 220, z: 1.38 }], [this.S_('works') + 0.1, { x: 308, y: 230, z: 1.6 }], [this.S_('works') + 1.1, { x: 304, y: 220, z: 1.42 }],
        [T.h3 + 0.3, { x: 312, y: 216, z: 1.38 }], [this.S_('letgo') + 0.3, { x: 320, y: 232, z: 2.2 }], [T.let - 0.08, { x: 320, y: 230, z: 2.3 }], [T.let + 0.3, wide], [T.let + 2.7, { x: 320, y: 172, z: 1.1 }],
        [this.S_('say') + 0.1, { x: 300, y: 254, z: 2.3 }], [this.E_('elbow'), { x: 296, y: 254, z: 2.4 }], [this.S_('talk') + 0.3, { x: 262, y: 252, z: 2.0 }], [this.S_('hi') + 0.3, { x: 292, y: 254, z: 2.2 }],
        [this.S_('missed'), { x: 295, y: 254, z: 2.42 }], [this.E_('too') + 0.35, { x: 295, y: 254, z: 2.42 }],
        [this.S_('promise') + 0.15, this.here('healer') ? { x: 284, y: 252, z: 1.58 } : two],
        [this.S_('same') + 0.2, two], [this.S_('mon') + 0.3, { x: 263, y: 250, z: 1.78 }],
        ...(this.li('aunt') >= 0 ? [[this.S_('aunt'), { x: 235, y: 250, z: 1.84 }], [this.S_('when') + 0.5, { x: 235, y: 250, z: 1.84 }]] : []),
        [this.S_('way') + 0.4, { x: 366, y: 250, z: 1.95 }],
        [this.S_('old') + 0.3, { x: 300, y: 253, z: 2.1 }], [T.near + 0.8, { x: 300, y: 250, z: 1.85 }], [this.S_('stay') + 0.3, { x: 350, y: 250, z: 1.8 }], [T.col + 0.4, { x: 316, y: 236, z: 1.55 }], [T.up, { x: 310, y: 200, z: 1.25 }], [T.up + 0.8, { x: 300, y: 168, z: 1.1 }], [this.len, { x: 316, y: 176, z: 1.08 }],
      ], t);
      for (const [at, a, d] of [[T.h1 + 0.2, 4, 5], [T.h2 + 0.2, 5, 5], [T.h3 + 0.22, 6, 4], [T.let, 7, 3.4], [T.land, 3, 8], [T.up, 5, 5]]) { const q = t - at; if (q > 0 && q < 1.6) { const k = a * Math.exp(-q * d); c.x += k * Math.sin(q * 57); c.y += k * Math.cos(q * 43) * 0.8; } }
      return c;
    },
    cueList() {
      const T = this.T;
      return [['hum', 1.2, 'vgHum'], ['take', T.raise + 0.1, 'cwLift'], ['tch', T.touch, 'wdTouch'], ['p1', T.h1, 'wdPull'], ['o1', T.h1 + 0.2, 'wdOut'], ['p2', T.h2, 'wdPull'], ['o2', T.h2 + 0.2, 'wdOut'], ['p3', T.h3, 'wdPull'], ['o3', T.h3 + 0.2, 'wdOut'], ['strain', T.h3 + 0.3, 'wdStrain'],
        ['open', T.let, 'wdOpen'], ['kn', T.land, 'rv3Slam'], ['relit', T.let + 0.35, 'wdLight'], ['stand', T.stood - 0.4, 'cwLift'], ['stood', T.stood, 'cwLaySoft'], ['kindle', T.col, 'hfKindle'], ['lift', T.up - 0.1, 'ignite'], ['fly', T.up, 'hfFall'], ['gone', T.gone, 'cwGlint']];
    },
    sounds(t) {
      Rv2Base.sounds.call(this, t); const T = this.T;
      this.cue('xlet', T.let, null, () => { const [x, y] = this.lastZ || [318, 214]; Fx.sparks({ x, y, dx: 0, dy: -0.3, n: 44, speed: 230, t0: T.let, tones: ['#ffffff', '#ffe08a', '#ff9a3c', '#e8402a'] }); });
      this.cue('xland', T.land, null, () => { for (const d of [-1, 1]) Fx.dust({ x: S3T.back[0] + d * 8, y: S3T.back[1], dir: d, n: 6, t0: T.land }); });
    },
    // the space bar goes on to the next line, but not over the end of the pull and everything lighting again
    key(code) {
      const T = this.T, t0 = this.tc; if (ACT_KEYS.has(code) && t0 >= T.h3 && t0 < T.let + 2.2) return true;
      const r = Rv2Base.key.call(this, code); if (ACT_KEYS.has(code)) for (const at of [T.raise, T.h3]) if (t0 < at) this.limitRead(at);
      return r;
    },
    // his theme while he tells it; nothing while Ash pulls; hers once she has spoken
    song() { const T = this.T, t = this.tc; return t < T.go ? 'lantern' : t < T.let + 1.2 ? null : 'truth'; },
  });

  Object.assign(SOUNDS, {
    wdTouch(S, t) { S.ring(t, { f: 587, dur: 2.2, gain: 0.05, parts: [1, 1.5, 2.76], vary: 0.003 }); S.noise(t, 1.2, { filter: 'bandpass', f0: 500, f1: 1500, q: 0.8, gain: 0.09, attack: 0.3 }); },
    wdPull(S, t) { S.thump(t + 0.18, { f0: 92, f1: 30, dur: 0.7, gain: 0.4 }); S.noise(t, 0.7, { filter: 'lowpass', f0: 260, f1: 900, q: 1.4, gain: 0.2, attack: 0.16 }); S.tone(t + 0.1, 1.1, { type: 'sawtooth', f0: 74, f1: 55, gain: 0.05, attack: 0.1 }); },
    wdOut(S, t) { for (let i = 0; i < 16; i++) { const q = t + i * 0.045 + 0.02 * Math.random(); S.noise(q, 0.12, { filter: 'highpass', f0: 5200, f1: 2600, q: 0.8, gain: 0.02, attack: 0.004 }); if (i % 3 === 0) S.tone(q, 0.5, { type: 'sine', f0: 1500 - i * 40, f1: 700, gain: 0.012, attack: 0.01 }); } },
    wdStrain(S, t) { S.tone(t, 2.2, { type: 'sawtooth', f0: 52, f1: 68, gain: 0.05, attack: 0.6 }); S.noise(t, 2.2, { filter: 'bandpass', f0: 180, f1: 420, q: 3, gain: 0.1, attack: 0.8 }); },
    wdOpen(S, t) { S.thump(t, { f0: 130, f1: 34, dur: 0.6, gain: 0.42 }); S.noise(t, 1.6, { filter: 'bandpass', f0: 2600, f1: 400, q: 0.6, gain: 0.2, attack: 0.01 }); for (const [i, f] of [293.66, 440, 587.33, 739.99, 880].entries()) S.tone(t + 0.05 + i * 0.05, 2.6, { type: 'sine', f0: f, f1: f, gain: 0.04, attack: 0.1 }); },
    wdLight(S, t) { const N = [587.33, 739.99, 880, 1174.66, 1479.98, 1760]; for (let i = 0; i < 26; i++) S.ring(t + i * 0.075 + 0.03 * Math.random(), { f: N[(i * 5 + (i >> 2)) % 6] * (i % 4 ? 1 : 2), dur: 0.9, gain: 0.014, parts: [1, 2.01], vary: 0.003 }); },
  });
  if (typeof Music !== 'undefined' && Music.scene) {
    const sc2 = Music.scene, f = function () { const A = typeof Cutscene !== 'undefined' && Cutscene.anim; return A && A.phase && (A === ANIM_SCENES.area3Truth || A === ANIM_SCENES.area3Home) ? A.song() : sc2.call(this); };
    Object.assign(f, sc2); Music.scene = f;
  }
}

// ---------------------------------------------------------------- the way in: the act's boss, in a run
let s3Shown = null;          // (the fight he has just been met before: he is standing there already, js/foes/stranger3-stand-fx.js)
if (typeof Run !== 'undefined' && !Run.fight.s3) {
  const f0 = Run.fight;
  Run.fight = function (enc, kind) {
    const s = this.s, on = kind === 'boss' && enc && (enc.kinds || []).includes('strangerII') && typeof Cutscene !== 'undefined' && typeof ANIM_SCENES !== 'undefined' && ANIM_SCENES.strangerSwords;
    s3Shown = null; if (!on || s.s3Met) return f0.call(this, enc, kind);
    s.s3Met = true; const B = Bank.story, how = B['cut.area3Truth'] ? 'after' : B.strangerSwords ? 'again' : ''; B.strangerSwords = true; Bank.save();
    CUTSCENES.strangerSwords = Object.assign(s3SwordsScene(s, how), { how });
    Cutscene.play('strangerSwords', () => { App.screen = 'run'; s3Shown = true; f0.call(this, enc, kind); });
  };
  Object.assign(Run.fight, f0, { s3: true });
  // the first time it plays, its pictures (if there are ever any) are of who was there
  const af0 = Run.afterFight;
  Run.afterFight = function (F, kind) { if (this.s && this.s.bossAfterCut === 'area3Truth') CUTSCENES.area3Truth = s3TruthScene(this.s); return af0.call(this, F, kind); };
  Object.assign(Run.afterFight, af0);
}
if (typeof CUTSCENES !== 'undefined') { CUTSCENES.strangerSwords = s3SwordsScene(null, ''); CUTSCENES.area3Truth = s3TruthScene(null); }
if (typeof CUTSCENE_NAMES !== 'undefined') Object.assign(CUTSCENE_NAMES, { strangerSwords: 'WHAT HE CARRIED UP', area3Truth: 'THE TRUTH' });
