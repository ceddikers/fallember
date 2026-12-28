'use strict';
// (plan 52 scene 6) HIS SWORD: straight after the first duel 3 Ash wins, before the spoils. First built as a quiet handover; the user,
// 2026-12-19: "make the cutscene more epic for getting the sword. dialogue still feels very AI. give it life".
//   The rival is down, and arguing about the score. The wound over the bridge lets go: lightning takes out one of the great chains and the
//   whole span lurches. He gets in front of everyone and his sword won't light. He throws it. Ash goes up after it, catches it in the air,
//   both embers light at once, and he cuts the next bolt in half. Nobody can believe it, least of all him. The rival tells him to keep it, as a loan.
// The way in is Run.afterFight in js/rival3-story.js. Lines follow docs/plan/14-writing-style.md.
// Viewer: tools/bridgeway.html?id=rest

const R3N = n => ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][n] || String(n);
function rv3RestLines(s) {
  const has = k => rv2Has(s, k), L = [];
  const add = (id, who, mood, text, direction) => L.push({ id, who, mood, text, hold: -0.45,
    ...(typeof direction === 'string' ? { react: direction } : direction) });
  const any = ['archer', 'mage', 'healer', 'duelist'].some(has), sc = rv2Score(), him = sc.him, you = sc.you;
  add('okay', 'rival', 'laughing', 'Okay, okay, I\'m done! You got me!');
  add('score', 'rival', 'grin', him > you ? `So that's ${R3N(him)} to ${R3N(you)}. I'm still up, by the way.` : him === you ? `That's ${R3N(you)} all. So technically nobody won.` : `That's ${R3N(you)} to ${R3N(him)}, you. It was really close, though.`);
  add('floor', 'hero', 'deadpan', 'You\'re literally on the floor.');
  add('sat', 'rival', 'annoyed', 'I sat down. People sit down.', { friends: { mage: 'soft' }, cueWord: "sat" });
  // (the sky lets go: a chain breaks, the bridge lurches)
  if (has('archer')) add('chain', 'archer', 'surprised', 'The chain! It\'s gone!', { friends: { healer: 'recoil' }, cueWord: 'chain' });
  else if (has('mage')) add('chain', 'mage', 'surprised', 'What was that? Was that the bridge?');
  else if (has('duelist')) add('chain', 'duelist', 'surprised', 'Uh, was that chain holding us up?');
  else add('chain', 'hero', 'surprised', 'Was that chain holding us up?');
  if (has('healer')) add('look', 'healer', 'worried', "Look up! Here comes another one!");
  else if (has('mage')) add('look', 'mage', 'worried', 'It\'s doing it again! Look, look, up there!');
  add('move', 'rival', 'shout', any ? 'Everybody get behind me! I got this!' : 'Get behind me! I got this!');
  add('come', 'rival', 'annoyed', 'Wait, no, come on. Light up! Why won\'t you light up?', { friends: { hero: 'look' }, cueWord: "Light" });
  add('catch', 'rival', 'shout', 'Matchstick! Catch!');
  // (thrown, caught, and the bolt cut in half)
  add('what', 'rival', 'surprised', '...What.');
  add('since', 'rival', 'shout', 'WHAT was that? Since when does it do that?', { friends: { duelist: 'recoil' }, cueWord: "WHAT" });
  add('threw', 'hero', 'half', 'I don\'t know, you threw it at me!');
  add('hide', 'rival', 'surprised', 'I thought you\'d hold it up like a shield! You just cut lightning in half!', { friends: { archer: 'look' }, cueWord: "lightning" });
  if (has('archer')) { add('again', 'archer', 'laughing', 'Do it again!', { friends: { healer: 'look' } }); if (has('healer')) add('dont', 'healer', 'worried', 'Please don\'t. I\'m still seeing spots.', { friends: { archer: 'duck' }, cueWord: 'spots' }); }
  else if (has('mage')) add('again', 'mage', 'happy', 'That was so cool! Do it again! Wait, no, don\'t.');
  else if (has('healer')) add('dont', 'healer', 'worried', 'Please never do that again.');
  add('here', 'hero', 'neutral', 'Here, you want it back?');
  add('keep', 'rival', 'quiet', 'Keep it a bit, would you? Look at it. Soon as you touch it, it lights right up.');
  add('sick', 'rival', 'quiet', 'I\'ve made it carry me home five times. I think it\'s sick of me.', { friends: { hero: 'lean' }, cueWord: "carry" });
  const bowl = typeof Bank !== 'undefined' && Bank.story && Bank.story.rival2Bowl;
  add('once', 'hero', 'neutral', bowl ? "You know, I bet it likes hearing about your day." : "Five times. It came back for you every time.");
  add('lots', 'rival', 'quiet', bowl ? "You'd better tell it how today ends, then." : "Yeah. I guess it did.");
  add('loan', 'rival', 'serious', 'Hey. It\'s a loan, okay? You\'ve got to come back and give it to me.', { friends: { duelist: 'tilt' }, cueWord: "loan" });
  add('deal', 'hero', 'neutral', 'Okay. Deal.');
  add('scarf', 'rival', 'grin', 'Cool. Also your scarf\'s on fire.', { friends: { hero: 'recoil' }, cueWord: 'fire' });
  add('where', 'hero', 'surprised', 'What? Where?', 'notice');
  return L;
}
function rv3RestScene(s) {
  return [{ pic: 'rival-ring', desc: 'High above the clouds, the rival is down on one knee in front of {hero}. Lightning flickers along the chains of the bridge.', lines: rv3RestLines(s).map(l => ({ who: l.who, mood: l.mood, text: l.text })) }];
}

const R3R = {
  rival: [382, 286], hero0: [284, 287], run: [300, 287], top: 318, land: [304, 288], lift: 104, wound: [322, 62], cut: [324, 142],
  in: { duelist: [[206, 262], [236, 262]], mage: [[204, 306], [234, 306]], archer: [[170, 277], [198, 278]], healer: [[180, 295], [208, 296]] },
  go: { duelist: 0.5, mage: 0.2, archer: 0.7, healer: 0.35 },
  halves: [[196, 216], [474, 214]],          // where the two halves of the bolt come down: the rail, either side of them
};
const R3R_GOLD = ['#ffffff', '#fff2c0', '#f0c860', '#b8862a'];
if (typeof Rv2Base !== 'undefined' && typeof ANIM_SCENES !== 'undefined') {
  ANIM_SCENES.rivalRest = Object.assign(Object.create(Rv2Base), {
    ID: 'rivalRest', FIELD: 'bridge', FOCUS: 430,
    variant() { return {}; },
    script(s) { return rv3RestLines(s); },
    start(s, E, then) { BridgeSpan.reset(RV3.lanterns, 4); Rv2Base.start.call(this, s, E, i => { rsOpen = 0; BridgeSpan.reset(RV3.lanterns, 4); if (then) then(i); }); },
    sAt(id, d) { const i = this.li(id); return i >= 0 ? this.S_(id) + d : Infinity; },
    eAt(id, d) { const i = this.li(id); return i >= 0 ? this.E_(id) + d : Infinity; },
    plan() {
      this.S = []; this.E = []; this.C = []; const T = this.T = {};
      this.wait = (i, t) => {
        const id = this.LINES[i].id;
        if (i === 0) return 2.0;
        if (id === 'chain') { T.stand = t + 0.1; T.boom = t + 1.0; return T.boom + 0.3; }          // call out on the first lurch
        if (id === 'move') { T.front = t - 0.1; return t + 0.35; }
        if (id === 'come') { T.fizz = t + 0.15; return t + 0.9; }
        if (id === 'what') {
          T.wind = t - 0.25; T.thrown = T.wind + 0.45; T.leap = T.thrown + 0.42; T.catch = T.thrown + 1.0; T.lit = T.catch + 0.16; T.coil = T.lit + 0.5;
          T.cut = T.lit + 1.05; T.bolt = T.cut - 0.16; T.drop = T.cut + 0.75; T.land = T.drop + 0.34; T.rise = T.land + 1.1; return T.land + 1.5;
        }
        if (id === 'since') return t + 0.5;
        if (id === 'threw') return t + 0.1;
        if (id === 'here') { T.offer = t + 0.2; return t + 0.7; }
        if (id === 'keep') { T.push = t + 0.1; return t + 0.35; }
        if (id === 'loan') return t + 0.6;
        if (id === 'scarf') return t + 0.5;
        if (id === 'where') return t - 0.15;
        return t + 0.1;
      };
      this.times(0, 0);
      const n = this.LINES.length - 1;
      this.out = this.E[n] + 1.0; this.len = this.out + 1.2;
    },

    // ---- the bridge under them: one hard lurch as the chain goes, a shiver when he lands
    span(t) {
      const S = BridgeSpan, T = this.T, q = t - T.boom, l = t - T.land; S.clock = t;
      S.broke = []; if (q > -0.5) S.broke[5] = T.boom;
      S.tilt = q > 0 ? 30 * Math.exp(-q * 2.1) * Math.sin(q * 7) : 0; S.bob = q > 0 ? 9 * Math.exp(-q * 3.2) * Math.abs(Math.sin(q * 9)) : 0;
      if (l > 0) S.bob += 6 * Math.exp(-l * 6) * Math.cos(l * 20);
      S.swing = []; for (const i of [3, 4, 5]) if (l > 0) S.swing[i] = T.land; else if (q > 0) S.swing[i] = T.boom;
    },
    render(ctx, t) { this.span(t); Rv2Base.render.call(this, ctx, t); },
    dy(x) { return Math.round(BridgeSpan.dy(x)); },

    place(k, t) {
      const T = this.T;
      if (k === 'rival') {
        // thrown sideways by the lurch; a step in front of them to take the next one; pushed back by the cut
        const st = 8 * this.ev(t, T.boom, T.boom + 0.5, 0.12, 0.5), w = this.walk(t, T.front, [[R3R.rival[0], R3R.rival[1]], [R3R.rival[0] - 12, R3R.rival[1]]], 34);
        const x = w.x + st + 10 * this.up(t, T.cut + 0.02, 0.2); return { x, y: w.y + this.dy(x), dir: -1, on: w.on, gone: w.gone };
      }
      const w = this.walk(t, R3R.go[k], R3R.in[k], 26), st = 6 * this.ev(t, T.boom + 0.03, T.boom + 0.5, 0.12, 0.5); return { x: w.x - st, y: w.y + this.dy(w.x), dir: 1, on: w.on, gone: w.gone };
    },

    pose(k, t) {
      const ev = this.ev, T = this.T, up = this.up;
      if (k !== 'rival') return this.member(k, t, 0, p => {
        for (const L of this.LINES) if (L.who === k) { const w = ev(t, this.S_(L.id) - 0.15, this.E_(L.id), 0.2, 0.4); p.tip += 5 * w; p.lean += 1.5 * w; p.drop -= 1.2 * w * Math.abs(Math.sin((t - this.S_(L.id)) * 9)) * (L.id === 'again' ? 2.5 : 0.4); }
        const b = ev(t, T.boom, T.boom + 0.5, 0.08, 0.5); p.lean -= 4 * b; p.drop += 4 * b;
        p.tip -= 13 * ev(t, T.boom + 0.8, T.cut + 0.5, 0.5, 0.8);          // (up at the sky, and at him in it)
        const c = ev(t, T.cut, T.land + 0.2, 0.06, 0.6); p.lean -= 4 * c; p.drop += 3 * c;
      });
      const O = (n, o) => rvq(n, Object.assign({ face: 0, scb: 0 }, o || {})), G = { nos: 1, fire: 0 };
      const KNEE = O('ocKnee', { tip: 16 }), UPF = O('ocKnee', { tip: -4, lean: 3 }), BR = O('ocBreath', { fire: 0.1 }), SKY = O('ready', { tip: -20, lean: -2, lEx: -5, lEy: -20, lHx: -9, lHy: -17, rHx: 8, rHy: -13, wa: 40, fire: 0.2 });
      const HIGH = O('rnOhG', { adv: 0, drop: 3, fire: 0.25 }), SEE = O('ready', { tip: 12, lean: 3, drop: 3, rEx: 4, rEy: -17, rHx: 9, rHy: -20, wa: -64, lEx: 5, lEy: -18, lHx: 9, lHy: -17, fire: 0 });
      const STAND = O('idle', Object.assign({ tip: 0, rEx: -3, rEy: -16, rHx: -4, rHy: -11, lEx: 4, lEy: -16, lHx: 5, lHy: -11 }, G)), S = o => Object.assign({}, STAND, o);
      const CALL = O('ready', { tip: -8, lean: 2, fire: 0, rHx: 4, rHy: -20, wa: -40 });
      const THG = O('rnA', { adv: 0, drop: 6, lean: 6, fire: 0 }), THR = O('rnLoF', Object.assign({}, G, { adv: 0, drop: 1, lean: 1, tip: -12, rEx: 6, rEy: -27, rHx: 9, rHy: -36 })), WATCH = S({ tip: -18, lean: -2, lEx: 5, lEy: -20, lHx: 8, lHy: -22 });
      const COVER = S({ lean: -5, tip: 8, drop: 5, ff: 9, fb: -9, lEx: 6, lEy: -26, lHx: 4, lHy: -33, rEx: 5, rEy: -24, rHx: 2, rHy: -31 });
      const GAPE = S({ lean: -2, tip: -9, drop: 1 }), HEAD = S({ lean: -1, tip: -5, ff: 7, fb: -7, drop: 2, lEx: 9, lEy: -30, lHx: 4, lHy: -36, rEx: -8, rEy: -29, rHx: -4, rHy: -36 });
      const BLOCK = S({ lean: 3, tip: 3, ff: 8, fb: -6, drop: 2, lEx: 7, lEy: -22, lHx: 13, lHy: -25, rEx: 6, rEy: -21, rHx: 12, rHy: -20 }), POINT = S({ lean: 4, tip: 0, ff: 9, fb: -7, drop: 2, lEx: 8, lEy: -22, lHx: 16, lHy: -24 });
      const PALM = S({ lean: -1, tip: 4, lEx: 7, lEy: -20, lHx: 12, lHy: -25 }), NECK = S({ tip: 12, lean: 1, lEx: 7, lEy: -28, lHx: -2, lHy: -32 }), AWAY = S({ tip: -10, lean: -2, lEx: 8, lEy: -20, lHx: 14, lHy: -24, rEx: -7, rEy: -20, rHx: -13, rHy: -24 });
      const cutW = this.atId('hide', 'cut');
      const p = this.rvTrack([
        [0, KNEE], [this.sAt('okay', -0.35), KNEE], [this.sAt('okay', 0.1), UPF, 0.4],
        [this.sAt('sat', -0.1), UPF], [this.sAt('sat', 0.2), O('ocKnee', { tip: -12, lean: 1, drop: 11 }), 0.2, 'out'], [this.sAt('sat', 0.9), UPF, 0.4],
        [T.stand, UPF], [T.stand + 0.75, BR, 0.6], [T.boom, BR], [T.boom + 0.12, O('hurt', { fire: 0.1, drop: 5 }), 0.12, 'out'], [T.boom + 0.75, SKY, 0.5],
        [T.front, SKY], [T.front + 0.55, HIGH, 0.4, 'out'], [T.fizz + 0.25, HIGH], [T.fizz + 0.7, SEE, 0.35],
        [this.sAt('catch', -0.15), SEE], [this.sAt('catch', 0.25), CALL, 0.35], [T.wind, CALL],
        [T.thrown - 0.12, THG, 0.3], [T.thrown, Object.assign({}, THR, { nos: 0, wa: -70 }), 0.11, 'in'], [T.thrown + 0.01, THR, 0.01], [T.thrown + 0.5, WATCH, 0.35],
        [T.bolt - 0.05, WATCH], [T.cut + 0.05, COVER, 0.14, 'out'], [T.land + 0.3, COVER], [T.land + 0.95, GAPE, 0.6],
        [this.sAt('since', -0.2), GAPE], [this.sAt('since', 0.1), HEAD, 0.28, 'out'], [this.sAt('hide', -0.1), HEAD], [this.sAt('hide', 0.25), BLOCK, 0.3, 'out'],
        [cutW - 0.35, BLOCK], [cutW, POINT, 0.22, 'out'], [this.eAt('hide', 0.1), POINT], [this.eAt('hide', 0.6), STAND, 0.5],
        [T.push, STAND], [T.push + 0.35, PALM, 0.3], [this.sAt('sick', -0.2), PALM], [this.sAt('sick', 0.4), NECK, 0.5],
        [this.sAt('lots', -0.1), NECK], [this.sAt('lots', 0.12), AWAY, 0.2, 'out'], [this.eAt('lots', 0.1), AWAY], [this.eAt('lots', 0.5), STAND, 0.4],
        [this.sAt('loan', 0), STAND], [this.sAt('loan', 0.3), POINT, 0.28], [this.eAt('loan', 0), POINT], [this.eAt('loan', 0.5), STAND, 0.45],
        [this.sAt('scarf', 0.2), STAND], [this.sAt('scarf', 0.55), S({ lean: 1, tip: -2, lEx: 7, lEy: -20, lHx: 13, lHy: -25 }), 0.3], [this.out + 1, S({ lean: -3, tip: -12, lEx: 4, lEy: -17, lHx: 3, lHy: -15 }), 0.8],
      ], t);
      // it lights and dies, lights and dies, and then nothing
      if (t > T.front + 0.3 && t < T.thrown) {
        const a = t - T.fizz, b = this.sAt('come', 1.0), r = hash2(Math.floor(t * 20), 3, 71);
        p.fire = Math.max(a > -0.5 && a < 0.3 ? 1.9 * Math.abs(Math.sin(a * 17)) * (r < 0.6 ? 1 : 0.1) : 0, t > b && t < b + 0.35 ? 0.9 * r : 0);
      }
      // shaking it: "Light up!"
      const sh = ev(t, this.sAt('come', 0.9), this.eAt('come', -0.2), 0.15, 0.2); if (sh > 0) { const w = Math.sin((t - this.S_('come')) * 26); p.rHy += 3 * sh * w; p.wa += 9 * sh * w; p.lHy += 2 * sh * w; p.tip += 2 * sh * w; }
      // laughing, still out of breath; bouncing while he shouts
      const la = ev(t, this.sAt('okay', 0), this.eAt('okay', 0), 0.15, 0.3) + ev(t, this.out - 0.6, this.len + 1, 0.2, 0.2); p.drop += la * 1.1 * Math.abs(Math.sin(t * 11));
      const ya = ev(t, this.sAt('since', 0), this.eAt('hide', 0), 0.1, 0.3); p.drop += ya * 0.8 * Math.abs(Math.sin(t * 8));
      p.breath = 0; p.drop += (0.5 + 0.5 * Math.sin(t * (t < T.stand ? 4.4 : 2.4))) * 0.9;
      return p;
    },

    // ---- Ash: the run, the jump, the catch, the cut, the landing
    HP(n) { return Object.assign({}, ART[artOf('hero')].poses[n], { air: 0, adv: 0 }); },
    heroAt(t) {
      const T = this.T, up = this.up, ev = this.ev, H = n => this.HP(n);
      const w = this.walk(t, T.thrown + 0.02, [R3R.hero0, R3R.run], 90); let { p, S } = this.heroStand(t, w), x = w.x, y = w.y, lift = 0, ang = 0;
      const b = ev(t, T.boom, T.boom + 0.45, 0.08, 0.45); p = poseMix(p, H('ready'), Math.max(b, up(t, this.sAt('move', 0), 0.4) * (t < T.leap ? 1 : 0))); x -= 5 * b;
      if (t >= T.leap - 0.16 && t < T.rise + 0.6) {
        const K = [[T.leap - 0.16, p], [T.leap, H('reLow'), 0.15], [T.leap + 0.14, H('reRise'), 0.14, 'out'], [T.catch - 0.06, H('reUp'), 0.3], [T.lit + 0.1, H('reUp')], [T.coil, H('reApex'), 0.35], [T.cut - 0.14, H('reLow'), 0.36],
          [T.cut, H('reRise'), 0.12, 'in'], [T.cut + 0.12, H('reUp'), 0.12, 'out'], [T.drop, H('reApex'), 0.32], [T.land, H('reSlam'), 0.3, 'in'], [T.land + 0.14, H('reSlamF'), 0.13, 'out'], [T.rise, H('reSlamF')], [T.rise + 0.6, p, 0.6]];
        p = Object.assign({}, this.keys(K, t));
      }
      if (t >= T.leap) {
        const u = clamp((t - T.leap) / (T.catch - T.leap), 0, 1), f = clamp((t - T.drop) / (T.land - T.drop), 0, 1);
        lift = t < T.catch ? 92 * (1 - (1 - u) * (1 - u)) : 92 + (R3R.lift - 92) * smooth((t - T.catch) / (T.cut - T.catch)) + 8 * ev(t, T.cut, T.drop, 0.1, 0.3); lift *= 1 - f * f;
        x = lerp(R3R.run[0], R3R.top, smooth(clamp((t - T.leap) / (T.cut - T.leap), 0, 1))) + (R3R.land[0] - R3R.top) * smooth(clamp((t - T.cut) / (T.land - T.cut), 0, 1)); y = lerp(R3R.run[1], R3R.land[1], u);
      }
      // a look at it; held out to him; kept; and then the scarf
      if (t > T.rise + 0.2) {
        const st = (hR, lean, more) => gcFlat(GC.pz(Object.assign({ st: S.st, crouch: 0, leanF: lean, twist: 0, hR, hL: this.SIDE_L, bYaw: 0, bPitch: 0 }, more || {})), { face: 1, lunge: 1 });
        const LOW = st({ f: 15, s: 8, u: 70 }, 0.04, { bPitch: -0.45 }), LOOK = st({ f: 17, s: 5, u: 88 }, 0.02, { bPitch: 1.15 }), OUT = st({ f: 27, s: 3, u: 78 }, 0.16, { bPitch: 1.2 });
        p = poseMix(p, LOW, up(t, T.rise + 0.2, 0.5)); p = poseMix(p, LOOK, ev(t, this.sAt('threw', -0.4), this.eAt('threw', 0.4), 0.4, 0.5)); p = poseMix(p, OUT, ev(t, T.offer, T.push + 0.5, 0.4, 0.5));
        p = poseMix(p, LOOK, ev(t, this.sAt('deal', -0.3), this.sAt('scarf', 0.6), 0.4, 0.3));
        // A startled glance over his shoulder, a beat to check the scarf,
        // then one turn back to the rival.
        // The sword and burning scarf share the hero's lift.
        lift += this.reactionLift(t - this.sAt('where', -0.08), 6);
        const check = ev(t, this.sAt('where', 0.26), this.sAt('where', 0.96), 0.32, 0.34);
        ang = Math.PI * check;
        p.leanF += 0.16 * check;
        p.hLu += 10 * check;
      }
      return { x, y: y + this.dy(x), lift, ang, p, sheathed: t < T.catch, walking: w.on > 0.01, ladle: null, glance: false };
    },
    // from the catch on it is the rival's sword in his hand, whatever he has equipped
    heroSprite(t) {
      const T = this.T; rsOpen = t < T.lit ? 0 : clamp((t - T.lit) * 6, 0, 1) * (1 - this.up(t, T.rise + 0.2, 0.6));
      const id0 = Looks.id, on = t >= T.catch; Looks.id = function (k) { return k === 'hero' && on ? 'rivalSword' : id0.call(this, k); };
      try { const st = SceneA.heroSprite.call(this, t); this.P.hero.lift = this.P.hero.h.lift; return st; } finally { Looks.id = id0; }
    },
    handUp() { const a = this.heroHand(); return a ? { x: a.x, y: a.y - (this.P.hero.lift || 0) } : { x: R3R.top, y: 160 }; },

    // ---- the sword in the air: up out of his hand, over and over, down into Ash's
    fly(t) {
      const T = this.T, u = clamp((t - T.thrown) / (T.catch - T.thrown), 0, 1), A = [R3R.rival[0] - 22, R3R.rival[1] - 42], C = this.handUp(), B = [lerp(R3R.top, C.x, u), lerp(162, C.y, u)];
      return { x: lerp(A[0], B[0], u), y: lerp(A[1], B[1], u) - 150 * u * (1 - u), a: -70 - 1010 * u };
    },
    afterOf(k) {
      const T = this.T, t = this.t;
      if (k === 'rival') return t < T.thrown && this.seats.rival && this.seats.rival.p.fire > 0.15 ? Rv2Base.afterOf.call(this, k) : null;          // (its light goes out with it)
      if (k !== 'hero') return null;
      return q => {
        const C = this.P.hero, S = this.seats.hero, lift = C.lift || 0;
        // his scarf, smouldering since he landed; it gets going about when somebody tells him
        const f = this.up(t, T.land + 0.8, 1) * 0.45 + 0.55 * this.up(t, this.sAt('scarf', -0.6), 0.8);
        const tip = S.st.scarfTip;
        if (f > 0.02 && tip) {
          const facing = Math.cos(C.h.ang);
          const x = C.x + tip.x, y = C.y - lift + tip.y, w = 3 + 4 * f;
          skBlaze(q, Math.floor(x) - 16, Math.floor(y) - 32, 32, 38, (px, py) => { const d = Math.hypot((px - x) / w, (py - y) / 2.6); return d > 1 ? 0 : (1.05 - d * d * 0.6) * (0.75 + 0.5 * f); }, { len: 7 + 9 * f, wind: -0.3 * facing, wisp: 0.7, seed: 9, t, c01: FIRE_C01 });
        }
        const E = S && S.st && S.st.edge; if (t < T.lit || !E) return;
        const w = t < T.cut + 0.4 ? 1 : 0.15 + 0.85 * (1 - this.up(t, T.land + 0.2, 1.4)), P = e => [C.x + e.x, C.y - lift + e.y];
        rsBladeFx(q, P(E[0]), P(E[E.length - 1]), w, w > 0.3, t, C.y + 1);
      };
    },

    // ---- the sky. The wound crackles, worse and worse, from the first bolt to the cut
    charge(t) { const T = this.T; return this.up(t, T.boom - 1.2, 0.8) * (0.35 + 0.65 * smooth(clamp((t - T.boom) / (T.cut - T.boom), 0, 1))) * (1 - this.up(t, T.cut + 0.1, 0.5)); },
    under(q, t) {
      const T = this.T, d = 0.5 * this.ev(t, T.boom - 0.6, T.land + 0.3, 0.8, 1.4), k = this.charge(t), [wx, wy] = R3R.wound, tq = Math.floor(t * 24);
      if (d > 0.01) { q.globalAlpha = d; q.fillStyle = '#0a0a20'; q.fillRect(-16, -16, AW + 32, AH + 32); q.globalAlpha = 1; }
      if (k > 0.03) for (let i = 0, n = 3 + Math.round(9 * k); i < n; i++) {
        if (hash2(i, tq >> 1, 81) < 0.45) continue;
        const a = hash2(i, tq >> 2, 82) * TAU, r0 = 14, r1 = 26 + 70 * k * hash2(i, tq >> 1, 83);
        trBoltDraw(q, wx + Math.cos(a) * r0, wy + Math.sin(a) * r0 * 0.6, wx + Math.cos(a) * r1, wy + Math.sin(a) * r1 * 0.5, 820 + i * 7 + (tq >> 1), k > 0.6 ? 3 : 2, 1, { thin: true, forks: 0.4, pal: RV3_SKY });
      }
      // the first one, into the chain
      const b = t - T.boom;
      if (b >= 0 && b < 0.34) { const lv = trLvl(b, 0.34); if (lv) for (const o of [-2, 2, 0]) trBoltDraw(q, wx + o, wy, 438 + o * 0.4, 168, 840 + Math.floor(b * 20), lv, o ? 1 : 0, { forks: o ? 0 : 0.5, pal: RV3_SKY }); }
    },
    over(q, t) {
      const T = this.T, [wx, wy] = R3R.wound, tq = Math.floor(t * 30);
      // the sword thrown: a wheel of its own light behind it
      if (t >= T.thrown && t < T.catch) for (let i = 7; i >= 0; i--) {
        if (t - i * 0.022 < T.thrown) continue;
        const B = this.fly(t - i * 0.022), c = Math.cos(B.a * D2R), s = Math.sin(B.a * D2R);
        if (i) { q.globalAlpha = 0.5 * (1 - i / 8); q.fillStyle = i < 3 ? '#fff2c0' : '#f0c860'; for (let d = -10; d < 20; d++) if ((d + i) % 2) q.fillRect(Math.round(B.x + c * d), Math.round(B.y + s * d), 1, 1); q.globalAlpha = 1; }
        else { rv2Blade(q, B.x - c * 10, B.y - s * 10, B.a, { len: 28 }); if (tq % 4 === 0) faPx(q, B.x + c * 18, B.y + s * 18, '#ffffff'); }
      }
      // the bolt: out of the wound and down at him, and then two of them
      const X = R3R.cut[0], Y = R3R.cut[1], g = clamp((t - T.bolt) / (T.cut - T.bolt), 0, 1), c = t - T.cut;
      if (t >= T.bolt && c < 0.7) {
        const lv = c < 0.45 ? 3 : 2, sd = 860 + (tq >> 1), ex = lerp(wx, X, g), ey = lerp(wy, Y, g);
        if (c < 0.4) for (const o of [-4, 4, -2, 2, 0]) trBoltDraw(q, wx + o * 2, wy, ex + o, ey, sd + (o ? 1 : 0), lv, o ? 1 : 0, { forks: o ? 0 : 0.5, rough: 0.8, pal: RV3_SKY });
        if (c >= 0) R3R.halves.forEach(([hx, hy], i) => { const r = Math.min(1, c / 0.07); for (const o of [-2, 2, 0]) trBoltDraw(q, X + (i ? 5 : -5), Y - 4 + o, lerp(X, hx, r), lerp(Y, hy, r) + o, sd + 20 + i * 9 + (o ? 1 : 0), lv, o ? 1 : 0, { forks: o ? 0 : 0.6, pal: RV3_SKY }); });
      }
      // the cut itself goes on up where the bolt came from: a crescent of the two fires, wider all the way, into the wound
      const u = c / 0.85;
      if (u >= 0 && u < 1) {
        const cy = lerp(Y + 6, wy - 34, easeOut(u)), W = lerp(36, 190, u), h = W * 0.42, th = lerp(9, 15, u), out = smooth(clamp((u - 0.6) / 0.4, 0, 1)), top = k => cy + k * k * h;
        skBlaze(q, Math.floor(X - W), Math.floor(cy - 16), Math.ceil(W * 2), Math.ceil(h + 50), (px, py) => {
          const k = (px - X) / W; if (Math.abs(k) > 0.97) return 0;
          const b = py - top(k), l = (22 + 16 * hash2(Math.floor(k * 14), tq >> 1, 87)) * (1 - k * k); return b < 0 || b > l ? 0 : (1 - b / l) * (1 - out) * 1.15;
        }, { len: 12, wisp: 0.8, seed: 12, t, c01: FIRE_C01, pal: rsRed() });
        for (let px = Math.floor(X - W); px < X + W; px++) {
          const k = (px - X) / W, n = th * (1 - k * k) * 0.6;
          for (let j = 0; j < n; j++) { if (hash2(px, j + tq, 88) < out) continue; q.fillStyle = R3R_GOLD[j < n * 0.45 ? 0 : j < n * 0.75 ? 1 : 2]; q.fillRect(px, Math.round(top(k)) + j, 1, 1); }
        }
        for (let i = 0; i < 5; i++) if (hash2(i, tq >> 1, 89) > 0.4) { const k = -0.8 + i * 0.4; trBoltDraw(q, X + k * W, top(k), X + k * W * 1.05 + (hash2(i, tq, 90) - 0.5) * 30, top(k) + 24, 880 + i + tq, 2, 1, { thin: true, forks: 0.3, pal: RV_EL }); }
      }
      // Let the approaching bolt light the bridge before the blades meet.
      // Keep Ash and the two halves of the bolt visible at contact.
      if (c > -0.12 && c < 0.18) {
        const flash = smooth((c + 0.12) / 0.12) * (1 - smooth(c / 0.18));
        q.save();
        q.globalAlpha *= (uiMotion() ? 0.28 : 0.06) * flash;
        q.fillStyle = '#fff4dc';
        q.fillRect(-16, -16, AW + 32, AH + 32);
        q.restore();
      }
      // embers coming down all round them afterwards
      const em = this.ev(t, T.cut + 0.3, T.land + 7, 0.4, 3);
      if (em > 0) for (let i = 0; i < 70; i++) {
        const per = 2.6 + 2 * hash2(i, 1, 91), v = ((t - T.cut) / per + hash2(i, 2, 91)) % 1, a = em * (1 - v); if (hash2(i, 3, 91) > em || a < 0.12) continue;
        faPx(q, 110 + 440 * hash2(i, 4, 91) + Math.sin(t * 2 + i) * 6, 70 + 235 * v, i % 4 ? (a > 0.5 ? '#ffb04a' : '#c8401a') : '#ffe9a8');
      }
    },
    glows(t) {
      const T = this.T, k = this.charge(t), out = [], H = this.P.hero, c = t - T.cut;
      if (k > 0.02) out.push({ x: R3R.wound[0], y: R3R.wound[1], r: 150, soft: 60, col: [200, 216, 255], a: 0.6 * k * (0.7 + 0.3 * Math.sin(t * 31)) });
      if (t >= T.boom && t < T.boom + 0.4) out.push({ x: 438, y: 180, r: 240, soft: 60, col: [214, 228, 255], a: 0.9 * (1 - (t - T.boom) / 0.4) });
      const l = this.ev(t, T.lit, T.land + 0.6, 0.06, 1.6); if (l > 0 && H) out.push({ x: H.x + 6, y: H.y - (H.lift || 0) - 24, r: 120, soft: 40, col: [255, 160, 90], a: 0.6 * l });
      if (c >= 0 && c < 1) out.push({ x: R3R.cut[0], y: R3R.cut[1], r: 320, soft: 80, col: [255, 214, 160], a: 0.8 * (1 - c) });
      return out;
    },
    camera(t) {
      const T = this.T, w = { x: 330, y: 96, z: 1.3 }, two = { x: 336, y: 254, z: 1.95 };
      const c = this.camTrack([
        [0, { x: 330, y: 170, z: 1.3 }], [1.9, { x: 344, y: 254, z: 2.0 }], [this.sAt('floor', 0.2), two], [this.sAt('sat', 0.3), { x: 356, y: 254, z: 2.2 }], [T.stand + 0.4, { x: 352, y: 248, z: 2.0 }], [T.boom - 0.05, { x: 350, y: 220, z: 1.7 }], [T.boom + 0.18, { x: 342, y: 190, z: 1.3 }],
        [this.sAt('chain', 0.3), { x: 322, y: 238, z: 1.45 }], [this.sAt('look', 0.1), { x: 322, y: 238, z: 1.45 }], [this.sAt('look', 0.9), w], [T.front - 0.1, this.li('look') >= 0 ? w : { x: 322, y: 180, z: 1.3 }], [T.front + 0.6, { x: 346, y: 244, z: 1.75 }],
        [this.sAt('come', 0), { x: 356, y: 250, z: 2.1 }], [this.sAt('come', 0.6), { x: 358, y: 252, z: 2.4 }], [this.sAt('catch', 0.2), { x: 346, y: 246, z: 1.9 }], [T.thrown, { x: 340, y: 222, z: 1.8 }], [T.thrown + 0.5, { x: 332, y: 168, z: 1.6 }],
        [T.catch, { x: 328, y: 166, z: 2.1 }], [T.lit, { x: 328, y: 160, z: 2.5 }], [T.lit + 0.75, { x: 328, y: 154, z: 2.7 }], [T.cut - 0.12, { x: 328, y: 146, z: 2.2 }], [T.cut + 0.1, { x: 326, y: 140, z: 1.22 }], [T.drop, { x: 326, y: 146, z: 1.24 }],
        [T.land, { x: 326, y: 230, z: 1.6 }], [T.land + 1.2, { x: 340, y: 250, z: 1.95 }], [this.sAt('what', 0.4), { x: 350, y: 254, z: 2.3 }], [this.sAt('since', 0.2), { x: 340, y: 253, z: 2.0 }], [this.sAt('again', -0.1), two], [this.sAt('again', 0.3), { x: 300, y: 252, z: 1.7 }],
        [T.offer, two], [this.sAt('keep', 0.3), { x: 340, y: 254, z: 2.2 }], [this.sAt('sick', 0.5), { x: 348, y: 256, z: 2.5 }], [this.sAt('once', 0.2), { x: 342, y: 255, z: 2.4 }], [this.sAt('lots', 0.2), { x: 342, y: 254, z: 2.2 }], [this.sAt('loan', 0.5), { x: 344, y: 255, z: 2.4 }],
        [this.sAt('scarf', 0.3), { x: 334, y: 254, z: 2.2 }], [this.sAt('where', 0.3), { x: 326, y: 253, z: 2.0 }], [this.len, { x: 330, y: 200, z: 1.4 }],
      ], t);
      for (const [at, a, d] of [[T.boom, 7, 5], [T.lit, 2, 8], [T.cut, 8, 4.5], [T.land, 6, 6]]) { const q = t - at; if (q > 0 && q < 1.5) { const k = a * Math.exp(-q * d); c.x += k * Math.sin(q * 61); c.y += k * Math.cos(q * 47) * 0.8; } }
      return c;
    },
    cueList() {
      const T = this.T;
      return [['wind', 0.2, 'rv3Wind'], ['far', T.boom - 1.1, 'rv3Far'], ['b1', T.boom, 'rvThunder'], ['b2', T.boom, 'rv3Slam'], ['b3', T.boom + 0.1, 'rvBoom'], ['cr', T.boom + 0.7, 'rv3Creak'], ['far2', this.sAt('look', 0.2), 'rv3Far'], ['glint', T.front + 0.35, 'rvGlint'],
        ['f1', T.fizz - 0.3, 'zap'], ['f2', T.fizz + 0.1, 'zap'], ['f3', this.sAt('come', 1.0), 'zap'], ['far3', this.sAt('catch', -0.3), 'rv3Far'], ['thr', T.thrown, 'windC'], ['leap', T.leap, 'windB'], ['grab', T.catch, 'rv3Creak'], ['lit', T.lit, 'rvIgnite'], ['lit2', T.lit + 0.02, 'ignite'], ['warm', T.lit + 0.35, 'rv2Pulse'],
        ['bolt', T.bolt, 'rvThunder'], ['cut', T.cut, 'rvWaveBig'], ['cut2', T.cut, 'ultBoom'], ['cut3', T.cut + 0.05, 'rvShock'], ['half', T.cut + 0.08, 'rvBoom'], ['land', T.land, 'rv3Slam'], ['land2', T.land, 'crack'], ['sc', this.sAt('scarf', -0.4), 'ignite'], ['wind2', this.out - 1.6, 'rv3Wind']];
    },
    sounds(t) {
      Rv2Base.sounds.call(this, t);
      const T = this.T, GT = ['#ffffff', '#ffe08a', '#ff9a3c', '#e8402a'];
      this.cue('xboom', T.boom, null, () => { Fx.kind('rv3Chips', { x: 438, y: 222, n: 22, seed: 7, t0: T.boom, life: 1 }); Fx.sparks({ x: 438, y: 170, dx: 0, dy: 0.4, n: 30, speed: 170, t0: T.boom, tones: ['#ffffff', '#dfe8ff', '#8fa4d8'] }); });
      this.cue('xfizz', T.fizz + 0.2, null, () => Fx.sparks({ x: R3R.rival[0] - 10, y: R3R.rival[1] - 50, dx: 0, dy: -0.3, n: 9, speed: 60, t0: t, tones: ['#ffe9a8', '#b8862a', '#5a5060'] }));
      this.cue('xlit', T.lit, null, () => { const H = this.handUp(); Fx.ring({ x: H.x, y: H.y, t0: T.lit, r0: 6, r1: 70, life: 0.4, tones: ['#ffffff', '#ffd45a', '#f0482a'] }); Fx.sparks({ x: H.x, y: H.y, dx: 0, dy: -0.2, n: 34, speed: 200, t0: T.lit, tones: GT }); });
      this.cue('xcut', T.cut, null, () => {
        Fx.sparks({ x: R3R.cut[0], y: R3R.cut[1], dx: 0, dy: -0.4, n: 46, speed: 260, t0: T.cut, tones: ['#ffffff', '#dfe8ff', '#ffd45a', '#f0482a'] });
        R3R.halves.forEach(([x, y], i) => { Fx.kind('rvBurst', { x, y: y + 2, t0: T.cut + 0.07, life: 0.8, seed: 40 + i }); Fx.kind('rv3Chips', { x, y: y + 4, n: 16, seed: 50 + i, t0: T.cut + 0.07, life: 0.9 }); Fx.kind('tongues', { c01: 1, x, y: y + 3, w: 26, n: 9, h: 22, life: 6, t0: T.cut + 0.1, spread: 0.3 }); });
      });
      this.cue('xland', T.land, null, () => {
        const [x, y] = R3R.land; Fx.kind('crack', { x, y, r: 46, n: 8, life: 6, t0: T.land }); Fx.kind('rv3Chips', { x, y, n: 18, seed: 61, t0: T.land, life: 0.9 });
        for (const d of [-1, 1]) { Fx.dust({ x: x + d * 8, y, dir: d, n: 9, t0: T.land }); Fx.kind('tongues', { c01: 1, x: x + d * 24, y: y + 2, w: 20, n: 7, h: 20, life: 2.4, t0: T.land, spread: 0.4 }); }
        Fx.sparks({ x, y: y - 6, dx: 0, dy: -1, n: 30, speed: 190, t0: T.land, tones: GT });
      });
    },
    // the space bar goes to the next line, but never over the top of the two big moments
    key(code) {
      const T = this.T, t0 = this.tc; if (ACT_KEYS.has(code) && t0 >= T.wind && t0 < T.land + 0.4) return true;
      const r = Rv2Base.key.call(this, code); if (ACT_KEYS.has(code)) for (const at of [T.boom - 0.4, T.wind]) if (t0 < at) this.limitRead(at);
      return r;
    },
    // nothing but the wind until it lights; both tunes at once for the cut; the piano once things calm down
    song() { const T = this.T, t = this.tc; return t < T.lit ? null : t < this.sAt('here', -0.6) ? 'rival-catch' : 'rival-rest'; },
  });
  if (typeof Music !== 'undefined' && Music.SCENES) {
    Music.SCENES.rivalRest = 'ember';
    const sc1 = Music.scene, f = function () { const A = typeof Cutscene !== 'undefined' && Cutscene.anim; return A === ANIM_SCENES.rivalRest && A.phase ? A.song() : sc1.call(this); }; f.rv3 = true; Music.scene = f;
    if (Music.NEXT && Music.NEXT['boss-rival-c-2']) Music.NEXT['boss-rival-c-2'].push('rival-catch');
  }
}
if (typeof CUTSCENES !== 'undefined') CUTSCENES.rivalRest = rv3RestScene(null);
if (typeof CUTSCENE_NAMES !== 'undefined') CUTSCENE_NAMES.rivalRest = 'HIS SWORD';
