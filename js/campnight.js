'use strict';
// THE FIRST NIGHT (v0.45.0): the first rest with the mage at the fire, played once in a run (js/camptalk.js).
// The story plan (docs/plan/12-story.md, section 12, step 2): "Camp scenes and remarks for act 1, to prove the voices
// in the game." The user had asked for camp scenes to be animated, with movement ("like him bringing the soup").
//
// The two of them at the rest camp of js/camp.js, sitting where they always sit. She names the Duskwings and asks
// how long he has been climbing; he answers in as few words as he can. Then he tastes his soup, is pleased with it,
// gets up and brings it round the fire to her. She is a terrible liar about it. He goes back and sits down, and she
// writes in her book what she thinks of his cooking. This is where the soup joke of area 2's first campfire starts.
//
// Built on the campfire scene (js/campscene.js): its clock, walking, ladle, pot and cups, and its slab with the
// talk faces. Only what is different is here.

const CNP = {
  heroSeat: [285, 247], heroUp: [287, 249],
  toHer: [[287, 249], [298, 259], [317, 264], [330, 256]],
  mage: [357, 246],
  pot: [299, 252], cup: [348, 243],          // (her cup on the log beside her, where her hand can reach it)
};

// ordinal words for how many times he has set out (he counts)
const CN_ORD = ['', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth', 'Eleventh', 'Twelfth'];

const CampNight = Object.assign(Object.create(CampScene), {
  seats: {}, P: {}, S: null,
  DIR: { hero: 1, mage: -1 },

  LINES: [
    { who: 'mage', mood: 'happy', friends: { hero: 'soft' }, cueWord: "bit", text: "See the little one? That's Pip. The one that bit me doesn't get a name.", pre: 1.4 },
    { who: 'hero', mood: 'half', text: "How can you tell them apart?" },
    { who: 'mage', mood: 'neutral', friends: { hero: 'lean' }, text: "Pip's got a white tail. See? He's still following us." },
    { who: 'mage', mood: 'neutral', text: "You knew where they'd come from, too. Have you been up this road before?", pre: 0.9 },
    { who: 'hero', mood: 'neutral', text: "Second time up." },
    { who: 'mage', mood: 'surprised', friends: { hero: 'look' }, cueWord: "midair", text: "Is that how you knew where to swing? You hit one in midair!" },
    { who: 'hero', mood: 'half', text: "I just held my sword up. I think he was as surprised as I was.", friends: { mage: 'soft' }, cueWord: 'surprised', cps: 16 },
    { who: 'hero', mood: 'smirk', text: "Here. Try a little first." },
    { who: 'mage', mood: 'surprised', friends: { hero: 'lean' }, text: 'Oh. Thank you. It\'s... hot.' },
    { who: 'hero', mood: 'half', text: 'Good?' },
    { who: 'mage', react: 'sweat', mood: 'flustered', friends: { hero: 'duck' }, cueWord: "thick", text: 'Yes! Good. It\'s very... thick.' },
    { who: 'mage', mood: 'neutral', friends: { hero: 'lean' }, cueWord: "swordsman", text: "Let's see. First day. Met a swordsman at the shrine. He made me...", cps: 18 },
    { who: 'hero', mood: 'worried', friends: { mage: 'duck' }, text: "Are you writing down what you thought of the soup?", pre: 0.5 },
    { who: 'mage', mood: 'flustered', text: "Just that you made it! Don't look yet. I haven't got your face right." },
    { who: 'hero', mood: 'half', text: "Can I see when it's done?", pre: 0.55 },
    { who: 'mage', mood: 'happy', friends: { hero: 'soft' }, cueWord: 'tomorrow', text: "If you sit still for me tomorrow." },
  ],

  // Count the earlier trip when the Master came after him. It wasn't a fall.
  setup() {
    const n = (typeof Bank !== 'undefined' ? Bank.runs : 0) + 2;
    this.LINES[4].text = n < CN_ORD.length ? CN_ORD[n] + ' time up.' : 'This makes ' + n + '.';
    this.S = null; this.seats = {}; this.P = {}; this.bowl = null;
    this.plan();
  },

  plan() {
    const S = this.S = [], E = this.E = [], C = this.C = [], T = this.T = {};
    const len = pts => { let d = 0; for (let i = 1; i < pts.length; i++) d += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return d; };
    T.walkD = len(CNP.toHer) / CS.V + 0.4;
    let t = 2.2;
    this.LINES.forEach((L, i) => {
      t += L.pre || 0;
      if (i === 7) { T.taste = E[6] + 0.35; T.stand = T.taste + 1.7; T.walk1 = T.stand + 1.0; T.arr = T.walk1 + T.walkD; t = Math.max(t, T.arr + 0.7); }
      if (i === 8) t = Math.max(t, T.arr + 3.1);
      if (i === 11) { T.back = E[10] + 0.25; T.backArr = T.back + 0.35 + T.walkD; T.sit = T.backArr + 0.35; t = Math.max(t, T.sit + 1.5); }
      S.push(t);
      const cps = L.cps || CS.CPS, at = []; let u = 0;
      for (let k = 0; k < L.text.length; k++) {
        at.push(u); u += 1 / cps;
        const ch = L.text[k], nx = L.text[k + 1];
        if (nx === ' ' && (ch === '.' || ch === '?' || ch === '!')) u += 0.34; else if (ch === ',') u += 0.16;
      }
      C.push(at);
      t += u + 0.85 + L.text.split(' ').length * 0.2 + (L.hold || 0);
      E.push(t); t += 0.3;
    });
    T.cupDown = T.back + 0.5;                       // (she puts the cup down by her log once he has gone back)
    this.out = t + 0.5; this.len = this.out + 1.3;
  },

  // is he on his log now (his coat's tails gathered in, the talk mark lower)
  seated(t) { return t < this.T.stand + 0.4 || t > this.T.sit + 0.5; },

  place(kind, t) {
    if (kind === 'mage') return { x: CNP.mage[0], y: CNP.mage[1], dir: -1, gone: 0, on: 0 };
    return null;
  },

  // her near hand taken to a place in the clearing (from her feet), the elbow between
  mageReach(p, k, C, wx, wy) {
    if (k <= 0.001) return;
    const L = Math.round(p.lean), body = 6 + Math.max(Math.round(p.drop), 0);
    let hx = (wx - C.x) * C.dir - L * 0.6, hy = wy - C.y - body;
    const sx = -4 + 0.8 * L, sy = -19;
    // (her arm is only so long: past it, the hand stops short, so it never stretches)
    const d = Math.hypot(hx - sx, hy - sy), R = 13;
    if (d > R) { hx = sx + (hx - sx) * R / d; hy = sy + (hy - sy) * R / d; }
    p.rHx += (hx - p.rHx) * k; p.rHy += (hy - p.rHy) * k;
    p.rEx += ((sx + hx) / 2 + 1 - 0.7 * L - p.rEx) * k; p.rEy += ((sy + hy) / 2 + 2.5 - p.rEy) * k;
  },

  pose(kind, t) {
    if (kind !== 'mage') return null;
    const S = this.S, E = this.E, T = this.T, up = this.up, ev = this.ev, at = (i, w) => this.at(i, w), C = this.P.mage;
    const p = Object.assign({}, MAGE_BASE, { sit: 1, rEx: -3, rEy: -13, rHx: 2, rHy: -12, lEx: 5, lEy: -15, lHx: 9, lHy: -15,
      bx: 6, by: -14, bo: 1, br: -30, bf: 0, drop: 0, lean: 1, tip: 10, look: 0, glow: 0.32 + 0.06 * Math.sin(t * 1.7), palm: 0, sb: 0 });
    p.drop += Math.floor((Math.floor(t * 10) / 10 + 6.9) * 10) % 30 < 15 ? 0 : 1;
    // writing in the book: her near hand moving along the page in little runs
    const write = Math.max(1 - up(t, S[0] - 0.4, 0.3), ev(t, T.cupDown + 0.5, S[12] + 0.1, 0.3, 0.2));
    const wr = (t * 1.6) % 1;
    p.rHx += write * (2 + 4 * wr); p.rHy += write * (-2 + 0.7 * Math.abs(Math.sin(t * 19))); p.rEx += 1.5 * write;
    if (t > 0.8 && t < 1.5) p.bf = (t - 0.8) / 0.7;                                    // (a page turned)
    // looking up: telling him about Pip; asking him; at the soup; and when he says he heard
    const lookUp = Math.max(ev(t, S[0] - 0.3, E[6] + 0.4, 0.3, 0.5), ev(t, T.stand - 0.2, E[10] + 0.6, 0.3, 0.5), ev(t, S[12] + 0.15, this.out + 3, 0.2, 0.3));
    p.tip = 10 - 12 * lookUp; p.look = lookUp > 0.5 ? 1 : 0;
    // "The little one is Pip.": her pen held up like a pointer, then a little circle in the air
    const pip = ev(t, at(0, 'little') - 0.1, at(0, 'The one') - 0.1, 0.2, 0.25);
    p.rHx += 3 * pip; p.rHy -= 9 * pip + 1.5 * pip * Math.sin((t - S[0]) * 9); p.rEy -= 3 * pip;
    // "doesn't get a name.": chin up, looking away
    const snub = ev(t, at(0, 'doesn'), E[0] - 0.2, 0.2, 0.4); p.tip -= 3 * snub; p.lean -= 1 * snub;
    // She's been keeping track of Pip in the book.
    const hug = ev(t, at(2, 'still') - 0.1, E[2] - 0.1, 0.25, 0.4);
    p.bx -= 3 * hug; p.by -= 3 * hug; p.br += 18 * hug; p.lHx -= 3 * hug; p.lHy -= 3 * hug;
    // "How long...": leaning in across the fire; "And you just walk up and hit things?": her free hand chops the air
    const ask = ev(t, S[3] - 0.1, E[5] + 0.2, 0.35, 0.5); p.lean += 1.6 * ask;
    const chop = ev(t, at(5, 'hit') - 0.12, at(5, 'hit') + 0.35, 0.08, 0.2);
    p.lHx += 4 * chop; p.lHy -= 6 * chop - 4 * chop * up(t, at(5, 'hit'), 0.1); p.lEy -= 2 * chop;
    // the soup: the cup picked up off the ground as he comes, held under the ladle, a sip, then lowered to her lap
    // and held there while she lies about it; put down when he has gone back
    const a = T.arr, pick = ev(t, a - 1.0, a + 0.15, 0.4, 0.35), hold = ev(t, a + 0.15, a + 1.7, 0.35, 0.3);
    const sip = ev(t, a + 1.8, S[8] - 0.1, 0.4, 0.35), lap = ev(t, S[8] - 0.15, T.cupDown, 0.4, 0.35), down = ev(t, T.cupDown - 0.05, T.cupDown + 0.5, 0.25, 0.3);
    if (pick > 0) { this.mageReach(p, pick, C, CNP.cup[0], CNP.cup[1] - 1); p.lean += 2 * pick; p.tip += 4 * pick; }
    if (hold > 0 && this.bowl) { this.mageReach(p, hold, C, this.bowl.x, this.bowl.y + 3); p.lean += 1.5 * hold; }
    if (sip > 0) { this.mageReach(p, sip, C, C.x - 4, C.y - 21); p.tip += 2 * sip; }
    if (lap > 0) this.mageReach(p, lap, C, C.x - 9, C.y - 14);
    if (down > 0) { this.mageReach(p, down, C, CNP.cup[0], CNP.cup[1] - 1); p.lean += 2 * down; p.tip += 4 * down; }
    this.cupHeld = t > a - 0.45 && t < T.cupDown + 0.25;
    // "Mm!": a little start at the taste; "Yes! Good.": nodding too fast
    p.drop += 1.2 * ev(t, S[8] - 0.05, S[8] + 0.2, 0.06, 0.25);
    const nod = ev(t, S[10] - 0.05, at(10, 'very') - 0.1, 0.1, 0.2); p.tip += 4 * nod * Math.max(0, Math.sin((t - S[10]) * 16));
    // "Note.": writing again, head down, the pen going; "No you didn't.": the book shut and hugged
    const hide = ev(t, S[13] - 0.1, this.out + 3, 0.25, 0.3);
    p.bo -= 0.8 * hide; p.bx -= 3 * hide; p.by -= 4 * hide; p.br += 22 * hide; p.lean -= 1 * hide;
    p.drop += hide > 0.3 && Math.floor(t * 6) % 2 ? 1 : 0;
    return p;
  },

  // ---------------------------------------------------------------- the hero
  heroAt(t) {
    const S = this.S, T = this.T, up = this.up, ev = this.ev, at = (i, w) => this.at(i, w), H = this.HERO, { pz, stn } = GC;
    const o = { walking: false, x: CNP.heroSeat[0], y: CNP.heroSeat[1], ang: Math.PI / 4, lad: 44, pot: 0, ladle: 'hero', glance: false, pour: 0 };
    const SEAT = stn(7, -1, 0.8, 0, [7, -3], [8, 3]), STAND = stn(12, 0, 1, 0, [2, -3], [-2, 3]);
    const flat = (st, hR, hL, lean) => gcFlat(pz({ st, crouch: st ? 0 : 2, leanF: lean, twist: 0, hR, hL, bYaw: 0, bPitch: 0 }), { face: 1, lunge: st ? 0 : 1 });
    const TASTE = { f: 27, s: 3, u: 93 }, POUR = { f: 36, s: 4, u: 110 };          // (poured with his arm well out: she is sitting)
    // stirring on his log: stopping to answer her, then tasting from the ladle (pleased with it)
    const seatPose = (t, stir, w) => {
      const p = flat(SEAT, H.stir, H.knee, 0.26);
      p.hRs += 5 * stir * Math.sin(w); p.hRu += 3.5 * stir * Math.cos(w);
      p.leanF += 0.02 * stir * Math.cos(w); p.twist += 0.05 * stir * Math.sin(w);
      const br = Math.sin(t * TAU / 3.4); p.stt += br * 0.3; p.hLu += br * 0.8;
      return p;
    };
    if (t < T.stand) {
      const still = Math.max(ev(t, S[4] - 0.3, E(4) + 0.2, 0.3, 0.4), up(t, S[6] - 0.3, 0.4));
      const stir = 1 - still, w = t * TAU / 1.9;
      let p = seatPose(t, stir, w);
      o.lad = 44 + 13 * stir * Math.sin(w);
      // the taste: the ladle up to his mouth, a pause, and a small nod
      const taste = ev(t, T.taste, T.stand - 0.25, 0.45, 0.35);
      p = poseMix(p, flat(SEAT, TASTE, H.knee, 0.18), taste);
      o.lad = lerp(o.lad, -128, taste);
      const nod = ev(t, T.taste + 0.85, T.taste + 1.25, 0.1, 0.2); p.leanF += 0.08 * nod * Math.sin((t - T.taste - 0.85) * 18);
      o.glance = ev(t, S[1] - 0.1, E(1), 0.1, 0.1) > 0.5 || ev(t, S[4] - 0.2, E(4) - 0.2, 0.1, 0.1) > 0.5 || ev(t, S[6] - 0.2, E(6), 0.1, 0.1) > 0.5;
      o.p = p; return o;
    }
    // up off the log with the pot, turning to her
    if (t < T.walk1) {
      const k = smooth((t - T.stand) / 0.85);
      const p = poseMix(flat(SEAT, H.up, H.knee, 0.2), flat(STAND, H.carry, H.potL, 0.06), k);
      p.leanF += 0.3 * Math.sin(Math.PI * k);
      o.x = lerp(CNP.heroSeat[0], CNP.heroUp[0], k); o.y = lerp(CNP.heroSeat[1], CNP.heroUp[1], k);
      o.pot = smooth((k - 0.45) / 0.5); o.ang = lerp(Math.PI / 4, 0, up(t, T.stand + 0.6, 0.4)); o.lad = lerp(-60, 70, k);
      o.p = p; return o;
    }
    o.pot = 1; o.lad = 70;
    // round the front of the fire to her, the ladle into her cup, and back again
    if (t < T.back) {
      const w = this.walk(t, T.walk1, CNP.toHer, CS.V);
      o.x = w.x; o.y = w.y; o.walking = w.spd > 1; o.ang = 0;
      let p = this.heroWalkPose(w, flat);
      const a = T.arr, dip = ev(t, a + 0.1, a + 0.6, 0.3, 0.25), pour = ev(t, a + 0.6, a + 1.55, 0.35, 0.4);
      if (!o.walking) { p = poseMix(p, flat(STAND, H.dip, H.potL, 0.1), dip); p = poseMix(p, flat(STAND, POUR, H.potL, 0.14), pour); }
      o.lad += 25 * dip - 30 * pour + 45 * ev(t, a + 1.0, a + 1.45, 0.15, 0.2);
      o.pour = ev(t, a + 1.05, a + 1.45, 0.08, 0.1);
      // "Good?": leaning in a little, waiting on her
      const wait = ev(t, S[9] - 0.1, E(10) - 0.2, 0.3, 0.3); p.leanF += 0.1 * wait;
      o.p = p; return o;
    }
    const back = CNP.toHer.slice().reverse(), w = this.walk(t, T.back + 0.35, back, CS.V);
    if (t < T.sit) {
      o.x = w.x; o.y = w.y; o.walking = w.spd > 1; o.ang = lerp(0, Math.PI, up(t, T.back, 0.3));
      o.p = this.heroWalkPose(w, flat);
      o.ang = w.done ? lerp(Math.PI, Math.PI / 4, up(t, T.backArr, 0.3)) : o.ang;
      return o;
    }
    // down onto the log, the pot back on its coals, and stirring again
    const k = smooth((t - T.sit) / 0.85);
    o.x = lerp(CNP.heroUp[0], CNP.heroSeat[0], k); o.y = lerp(CNP.heroUp[1], CNP.heroSeat[1], k); o.ang = Math.PI / 4;
    o.pot = 1 - smooth((k - 0.2) / 0.6);
    const stir = up(t, T.sit + 0.9, 0.5), wv = t * TAU / 1.9;
    let p = poseMix(flat(STAND, H.carry, H.potL, 0.06), seatPose(t, stir, wv), k);
    p.leanF += 0.3 * Math.sin(Math.PI * k);
    o.lad = lerp(70, 44 + 13 * stir * Math.sin(wv), k);
    // "I heard that.": a look across at her, still stirring
    o.glance = ev(t, S[12] - 0.25, E(15), 0.1, 0.1) > 0.5;
    o.p = p; return o;

    function E(i) { return CampNight.E[i]; }
  },

  camera(t) {
    const T = this.T, open = smooth(t / 3.5);
    // in close on the two of them, wider while he walks round; at the end, the rest camp's own framing
    const walk = this.ev(t, T.stand, T.sit + 0.6, 1.0, 1.0);
    return { x: 321 + 4 * walk, y: 230 + 3 * walk, z: lerp(2.2, 2.75, open) - 0.3 * walk };
  },

  // the fire, the two of them, the pot, her cup
  render(g, t) {
    if (!Camp.bg) Camp.build();
    this.t = t;
    const F = CAMP.fire, I = Camp.flick(t), L = CAMP.lantern;
    g.drawImage(Camp.bg, -CAMP.M, -CAMP.M);
    Camp.light(g, t, I);
    const sp = {};
    sp.hero = this.sprite('hero', t);
    this.P.mage = this.place('mage', t); sp.mage = this.sprite('mage', t);
    const H = this.P.hero.h;
    this.cupFull = t > this.T.arr + 1.4;
    const sit = ['hero', 'mage'].map(k => ({ k, at: this.P[k], st: sp[k] })).filter(s => s.st && s.st.w).sort((a, b) => a.at.y - b.at.y);
    for (const s of sit) {
      const dx = s.at.x - F.x, sway = 1 + 0.07 * Math.sin(t * 7.3) * Math.sin(t * 3.1);
      sprShadow(g, s.st, s.at.x, s.at.y, Math.sign(dx || 1) * 0.95 * sway, 0.16, 0.5);
    }
    Lens.chunky(q => { Camp.drawStars(q, t); Camp.drawLantern(q, t); Camp.drawCandle(q, t); this.drawGround(q, t, I); Camp.drawFire(q, t, I); });
    for (const s of sit) {
      const nearL = s.k === 'hero' && this.seats.hero.hands && this.seats.hero.hands.nearL;
      if (s.k === 'hero' && H.pot > 0 && !nearL) Lens.chunky(q => this.drawCarried(q, t, I));
      campSprite(g, s.st, s.at.x, s.at.y, I);
      if (s.k === 'hero' && H.pot > 0 && nearL) Lens.chunky(q => this.drawCarried(q, t, I));
      if (s.k === 'mage') Lens.chunky(q => this.drawHeld(q, 'mage', t));
    }
    Lens.chunky(q => this.drawPour(q, t));
    this.drawReaction(this.stageReaction(t, sit));
    const flies = [];
    for (let i = 0; i < 12; i++) {
      const cx = [214, 230, 434, 420, 200, 446, 250, 400, 380, 270, 226, 440][i], cy = [200, 222, 204, 226, 230, 236, 206, 210, 196, 200, 250, 254][i];
      const x = cx + Math.sin(t * (0.21 + 0.03 * i) + i * 2.1) * 14 + Math.sin(t * 0.53 + i) * 4, y = cy + Math.sin(t * (0.17 + 0.02 * i) + i) * 7;
      const lit = Math.max(0, Math.sin(t * (0.9 + 0.13 * i) + i * 1.7));
      if (lit > 0.15) flies.push({ x: Math.round(x), y: Math.round(y), a: lit });
    }
    Lens.chunky(q => { for (const f of flies) { q.fillStyle = f.a > 0.6 ? '#f4ffb0' : '#b8d070'; q.fillRect(f.x, f.y, 1, 1); } });
    g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true;
    const blob = (x, y, r, col, a) => { g.globalAlpha = a; g.drawImage(Light.grad(col), x - r, y - r, r * 2, r * 2); };
    blob(F.x, F.y - 12, 42, [255, 140, 60], 0.32 * I); blob(F.x, F.y - 6, 14, [255, 210, 140], 0.32 * I);
    blob(L.x, L.y + 2, 12, [255, 200, 120], 0.35); blob(L.x, L.y + 2, 4, [255, 230, 180], 0.3);
    blob(CAMP.candle.x, CAMP.candle.y - 3, 6, [255, 200, 120], 0.3);
    blob(CNP.mage[0] - 6, CNP.mage[1] - 10, 8, [160, 200, 255], 0.07 + 0.03 * Math.sin(t * 1.7));
    blob(408, 128, 20, [150, 160, 220], 0.12);
    for (const f of flies) blob(f.x, f.y, 5, [200, 255, 120], 0.22 * f.a);
    g.restore();
    Lens.chunky(q => {
      for (let k = 0; k < 110; k++) {
        const x = Math.round(150 + hash2(k, 1, 31) * 340), base = 300, h = 8 + Math.round(hash2(k, 2, 31) * 14), lean = (hash2(k, 3, 31) - 0.5) * 0.8 + 0.12 * Math.sin(t * 0.8 + k);
        q.fillStyle = hash2(k, 4, 31) < 0.5 ? '#0a0e10' : '#10161a';
        for (let j = 0; j < h; j++) q.fillRect(Math.round(x + lean * j), base - j, j < h - 3 ? 2 : 1, 1);
      }
    });
  },

  drawGround(q, t, I) {
    const [x, y] = CNP.pot, fk = Math.floor(t * 4), H = this.P.hero.h;
    for (let i = -7; i <= 7; i++) for (let j = 0; j <= 1; j++) {
      if (Math.abs(i) > 7 - j * 2) continue;
      const h = hash2(i, j + fk * 3, 63);
      q.fillStyle = h < 0.14 ? '#ffb040' : h < 0.45 ? '#d8401c' : h < 0.8 ? '#8a1c16' : '#3a0c10'; q.fillRect(x + i, y + j, 1, 1);
    }
    if (H.pot <= 0) csPot(q, x, y, t, I);
    if (!this.cupHeld) csCup(q, CNP.cup[0], CNP.cup[1] - 2, this.cupFull);
  },
  drawCarried(q, t, I) {
    const S = this.seats.hero, H = this.P.hero.h; if (!S.hands) return;
    const hx = H.x + S.hands.L.x, hy = H.y + S.hands.L.y, k = H.pot;
    const x = Math.round(lerp(CNP.pot[0], hx, k)), y = Math.round(lerp(CNP.pot[1], hy + 9, k));
    csPot(q, x, y, t, I, true);
    if (k > 0.3) { q.fillStyle = '#2a2428'; for (let i = 1; i < 6; i++) { q.fillRect(Math.round(lerp(x - 4, hx, i / 6)), Math.round(lerp(y - 7, hy, i / 6)), 1, 1); q.fillRect(Math.round(lerp(x + 4, hx, i / 6)), Math.round(lerp(y - 7, hy, i / 6)), 1, 1); } }
  },
  drawHeld(q, kind, t) {
    const S = this.seats.mage, C = this.P.mage; if (!S || !S.p || !this.cupHeld) return;
    const h = mageRig(S.p).hand;
    csCup(q, C.x + C.dir * h.x, C.y + h.y - 1, this.cupFull);
  },
});
