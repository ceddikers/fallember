'use strict';
// THREE POTS, the two decks on the table (2026-12-24). The user: "please add drawing, start with 5 and draw?" So your deck lies beside your hand and theirs beside theirs. At the start of a turn a
// card comes off the top: it is lifted, turns over in front of you and drops into your hand. What cards do to a deck is seen there too: a card flies in and the deck is shuffled, or one is pulled out.
//
// The rules have all been worked out before anything here is shown (S.drew and S.sunk in threepots.js say what was drawn and what went in). So a card that was drawn is kept back (wait) until its
// moment, a card that has left your hand still lies there until it is seen to leave (left), and the number on a deck (N) counts along with what has been seen.
//   catch_()  after every step of the rules: what is new, kept back from now on
//   deal()    a game begins       turn()  a turn begins       stage()  what a card did       home()  the Quickscale runs back into its deck
//   hand(w)   the cards a side is seen to hold       draw(w)  the pile       at(w)  where it lies
// Nobody is ever shown what lies on top of a deck, or which card your opponent drew.
const TPDeck = (() => {
  const U = TPUI, F = TPFeel, { Stage, CW, CH, card, over, tap, num, GOOD } = U, { DRAW, priceOf } = TP.parts, { DEFS } = TP, calm = F.calm;
  const FLY = 0.38, MIX = 0.46, out = u => 1 - Math.pow(1 - clamp(u, 0, 1), 3), inn = u => { u = clamp(u, 0, 1); return u * u * u; };
  let N = [0, 0], wait = new Set(), left = [[], []], mix = [-9, -9], hop = [-9, -9], seen = [0, 0], pin = false, openT = -9, was = false;
  const M = () => Proto.cur?.deckView || TP.match, G = () => M() && M().G, on = () => { const g = G(); return !!(g && g.decks); }, small = 14 / CW;
  // Three Fields supplies a deckView. Classic keeps its own choreography.
  const fields = () => !!Proto.cur?.deckView;
  const peel = [-9, -9];
  const paperStep = z => fields() && z < .4 ? .22 : Math.min(z * 1.7, 1.25);

  function clear() { N = [0, 0]; wait = new Set(); left = [[], []]; mix = [-9, -9]; hop = [-9, -9]; seen = [0, 0]; pin = was = false; openT = -9; peel.fill(-9); }
  // where a deck lies: its middle, and how large its cards are
  function at(w) { const m = M(), L = m.L; if (w) return { x: m.pileX || W - 20, y: m.theirY || 12, s: small }; const d = L && L.deck; return d ? { x: d.x + d.w / 2, y: d.y + d.h / 2, s: d.z } : { x: W - 40, y: H - 30, s: 0.7 }; }
  const hand = w => { const g = G(); return on() ? left[w].concat(wait.size ? g.hands[w].filter(c => !wait.has(c.uid)) : g.hands[w]) : g.hands[w]; };

  // ---------------------------------------------------------------- what has happened since it was last asked
  // fresh: a new move begins, and the rules begin their lists again
  function catch_(fresh) {
    if (fresh) seen = [0, 0]; const g = G(), r = { drew: [], sunk: [] }; if (!on()) return r; const A = g.drew || [], B = g.sunk || []; r.drew = A.slice(seen[0]); r.sunk = B.slice(seen[1]); seen = [A.length, B.length];
    for (const q of r.sunk) if (q.hand) left[q.w].push({ id: q.id, v: q.v, uid: q.uid }); for (const q of r.drew) wait.add(q.uid); return r;
  }

  // ---------------------------------------------------------------- one card out of a deck, or into it
  // A crisp edge release on the right, then a softer double contact on felt.
  // Play the whole opening as a single riffle, with one tick per pair of cards.
  if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
    tpPaperPull(S,t,{deal,foe,index}) {
      const pan=foe?-.28:.32;
      if (deal) {
        S.burst(t,{dur:.023,f:3300-167*index,f1:1340,gain:.083,air:0,pan});
        S.swish(t,{dur:.085,f0:1330,fp:3800,f1:820,gain:.045,peak:.4,pan:.13,air:.12});
        return;
      }
      const v=foe?.58:1;
      S.burst(t,{dur:.03,f:2210,f1:1100,q:1.5,gain:.112*v,air:0,pan});
      S.scrape(t+.008,{dur:.102,f0:960,f1:3820,flutter:84,gain:.066*v,q:1.1,air:.15,pan});
      S.swish(t+.054,{dur:.151,f0:930,fp:4130,f1:1460,gain:.086*v,peak:.54,pan:.18,air:.2});
    },
    tpPaperRest(S,t,foe) {
      const v=foe?.45:1, pan=foe?-.16:.03;
      S.burst(t,{dur:.046,f:1045,f1:380,q:1.12,gain:.119*v,pan,air:.08});
      S.thump(t,{dur:.07,f0:268,f1:107,gain:.077*v,pan,air:.07});
      S.burst(t+.014,{dur:.033,f:2510,f1:1420,gain:.055*v,pan,air:0});
    }
  });

  function fieldTake(w,uid,f,d,deal) {
    const T=calm?.08:deal?(w?.19:.30):w?.23:.42;
    if (calm) {
      // No turning, lifting or flashes. Reveal exactly when the count changes.
      F.later(d+T,()=>{
        N[f]=Math.max(0,N[f]-1);
        wait.delete(uid);
        if (!deal || !wait.size) F.say('tpPaperRest',deal?0:w);
      });
      return d+T;
    }
    F.later(d,()=>{
      const m=M(), P=at(f), hand=m.G.hands[w];
      const index=hand.findIndex(c=>c.uid===uid);
      // The last card starts at felt height. A full pile starts at its top edge.
      P.y-=Math.max(0,Math.min(16,N[f])-1)*paperStep(P.s);
      N[f]=Math.max(0,N[f]-1);
      peel[f]=Proto.t;
      if (!deal || !w) F.say('tpPaperPull',{deal,foe:w,index});
      if (w) {
        // The Dealer's arriving card is always a back, including on the
        // very last frame. Aim for its eventual slot even during the deal.
        const step=Math.min(10,60/Math.max(1,hand.length-1));
        const end=P.x+27+step*index;
        F.ghost({id:'b1',v:0,uid},P,end,12,0,T,
          {s1:small,up:1.4,big:.09,spin:.093,face:{back:m.backOf(1)}});
        F.later(T,()=>{wait.delete(uid);if(!deal)F.say('tpPaperRest',w);});
        return;
      }
      wait.delete(uid);
      F.seat(uid,P.x,P.y,P.s);
      F.fly(uid,{
        d:T,flip:true,up:0,
        path(b,u,from,x,y,z) {
          // Fan out from the same corner and roll face up at the top of the arc.
          // A solitary draw takes an extra beat above its slot, then drops in.
          const reach=out(u/(deal?1:.72)), arc=Math.sin(Math.PI*u);
          const lower=inn((u-.68)/.32);
          const lift=deal?0:out(u/.58)*(1-lower);
          b.x=lerp(from.x,x,reach);
          b.y=lerp(from.y,y,reach)-(deal?14:8)*arc-20*lift*z;
          b.s=lerp(from.s,z,reach)*(1+.139*lift);
          b.r=arc*((deal?.18:.22)-u*.27);
          b.h=0;
          b.sh=arc*9+lift*6;
          b.turn=clamp((u-.09)/(deal?.46:.37),0,1);
        },
        land(b) {
          b.q=0;
          if (deal && index!==hand.length-1) return;
          F.say('tpPaperRest',w);
          // Two little flecks from the corners. Keep the illustration clear.
          if (!deal) for (const side of [-1,1]) {
            F.spray(b.x+side*CW*b.s/2,b.y+CH*b.s*.24,
              {n:3,a0:side<0?-2.32:-.82,spread:.84,v:68,g:154,life:.16,s:1.3,w:3,
               col:['#fff3c5','#f3bb76','#964f2e']});
          }
        }
      });
    });
    return d+T;
  }

  // Card uid goes from deck f to the hand of w, d seconds from now. o: deal (the first hand: quick), up (it is stronger by so much for it). Returns when it is in the hand
  function take(w, uid, f, d, o = {}) {
    if (fields()) return fieldTake(w,uid,f,d,!!o.deal);
    const T = calm ? 0.14 : o.deal ? (w ? 0.24 : 0.36) : w ? 0.36 : f !== w ? 0.74 : 0.58;
    F.later(d, () => {
      const m = M(), P = at(f); N[f] = Math.max(0, N[f] - 1); if (o.deal) { if (!w) F.say('tpDeal'); } else F.say('tpDraw', w);
      if (w) { F.ghost({ id: 'b1', v: 0, uid }, P, m.theirX || 60, m.theirY || 12, 0, T, { s1: small, up: o.deal ? 4 : f !== w ? 70 : 9, big: f !== w ? 1.4 : 0.35, face: { back: m.backOf(f === w ? 1 : 0) } }); F.later(T, () => { wait.delete(uid); if (!o.deal) F.say('tpDeal'); }); return; }
      wait.delete(uid); F.seat(uid, P.x, P.y - 3, P.s);
      // (lifted off, turned over where you can read it, and only then dropped into its place)
      F.fly(uid, { d: T, up: 10, big: 0.2, flip: true, hit: 0.1, land: () => { if (o.deal) return; F.say('tpDeal'); F.light(uid); if (o.up) { const b = F.of(uid); F.hop(uid); F.say('tpUp', 1); if (b) m.pops.push({ x: b.x + 3, y: b.y + 8, s: '+' + o.up, col: GOOD, t0: Proto.t, uid }); } }, path(b, u, f1, cx, cy, z) {
        if (o.deal) { const k = out(u); b.x = lerp(P.x, cx, k); b.y = lerp(P.y, cy, k) - Math.sin(k * Math.PI) * 12; b.s = lerp(P.s, z, k); b.r = 0.3 * (1 - k); b.sh = 9 * Math.sin(k * Math.PI); b.turn = clamp((u - 0.12) / 0.5, 0, 1); b.h = 0; return; }
        const k = out(u / 0.56), e = inn((u - 0.64) / 0.36), far = f !== w ? 14 : 0; b.x = lerp(P.x, cx, k); b.y = lerp(lerp(P.y, cy - 30 * z - far, k), cy, e) - Math.sin(k * Math.PI) * 10; b.s = lerp(lerp(P.s, z * 1.24, k), z, e); b.r = 0.34 * (1 - k) - 0.05 * Math.sin(e * Math.PI); b.sh = 15 * k * (1 - e); b.h = 0; b.turn = clamp((u - 0.08) / 0.34, 0, 1); } });
    });
    return d + T;
  }
  // The card c, seen where b is (asked when the time comes, if it is a function), goes into the deck of w. o: back (it was hidden all along). Returns when it is in
  function put(w, c, b, d, o = {}) {
    const T = calm ? 0.12 : FLY; F.later(d, () => { const P = at(w), m = M(), q = typeof b === 'function' ? b() : b, bk = m.backOf(w); if (q) F.ghost(c, q, P.x, P.y, 0, T, { s1: P.s, up: w ? 14 : 26, big: 0.12, spin: o.spin == null ? 0.2 : o.spin, face: { back: bk }, flip: !o.back }); F.say('tpThrow'); });
    F.later(d + T, () => { N[w]++; hop[w] = Proto.t; F.say('tpHome'); }); return d + T;
  }
  // the deck is shuffled: it parts, and the two halves run into each other
  function shuffle(w, d) { const T = calm ? 0 : MIX; F.later(d, () => { mix[w] = Proto.t; F.say('tpShuffle'); }); return d + T; }

  // ---------------------------------------------------------------- the moments
  // the first hands, d seconds from now (null: not yet. Both decks are whole). Whoever plays first draws for their turn after that: turn()
  // The Fields mulligan already showed the player taking each card.
  function seated() {
    clear();
    N=G().decks.map(cards=>cards.length);
  }
  function deal(d) {
    const g = G(); clear(); if (!on()) return 0; N = [0, 1].map(w => g.decks[w].length + g.hands[w].length); const first = catch_(true).drew.map(q => q.uid); let end = d || 0;
    if (fields() && !calm && d!=null) peel.fill(Proto.t+d-.126);
    const stride=calm?.02:fields()?.066:.085;
    for (const w of [0, 1]) { g.hands[w].forEach(c => wait.add(c.uid)); if (d != null) g.hands[w].filter(c => !first.includes(c.uid)).forEach((c, i) => { end = Math.max(end, take(w, c.uid, w, d + i * stride + (w ? 0.04 : 0), { deal: true })); }); } return end;
  }
  // A turn begins. Returns when its card is in the hand. (A Shellback on the table grows by it, and that is seen as the card arrives)
  function turn(d) {
    const g = G(), m = M(); if (!on()) return 0; const D = (g.drew || []).filter(q => q.turn && wait.has(q.uid)); let end = 0;
    for (const q of D) { const s = Math.max(d, end), e = end = take(q.w, q.uid, q.from, s); for (const [x, p] of moulters(q.w)) { m.due[x.uid] = (m.due[x.uid] || 0) - 1; m.unhide(x.uid, m.hide); F.later(e, () => grow(x.uid, p, q.w)); } } return end;
  }
  const moulters = w => { const L = [], g = G(); g.pots.forEach((P, p) => { if (P.open && !P.sealed) for (const c of P.sides[w]) { const K = TP.FX[c.id]; if (K && K.k === 'molt' && !c.pin) L.push([c, p]); } }); return L; };
  function grow(uid, p, w) { const m = M(), b = F.of(uid); m.due[uid]++; if (!m.due[uid]) delete m.due[uid]; m.unhide(uid, m.hide); m.totT[p][w] = Proto.t; F.light(uid, '#9af0b4'); F.hop(uid); F.say('tpUp', 0); if (b) { m.pops.push({ x: b.x + 3, y: b.y + 8, s: '+1', col: GOOD, t0: Proto.t, uid }); TPSmall.moult && TPSmall.moult(uid); } }
  // What the card just played did with a deck. r: what catch_ found. o: { pl, me, at (when it may begin), lead (how long its own work takes to reach the deck) }. Returns { first: when the first card is in the hand, end }
  function stage(r, o) {
    const m = M(), { pl, me } = o; let t = o.at + (o.lead || 0), end = 0, first = 0; if (!me) return { first, end };
    // (its hand goes in, card by card, and comes out again: the Laundress)
    const H = r.sunk.filter(q => q.hand); H.forEach((q, i) => { const s = t + i * 0.06; F.later(s, () => { left[q.w] = left[q.w].filter(c => c.uid !== q.uid); }); end = Math.max(end, put(q.w, { id: q.id, v: q.v, uid: q.uid }, () => (q.w ? { x: m.theirX, y: m.theirY, s: small } : F.of(q.uid)), s, { back: !!q.w })); }); if (H.length) t = end = shuffle(H[0].w, end + 0.04) + 0.02;
    // (another of itself, peeled off the one that lies there: the Swarm)
    for (const q of r.sunk) if (q.copy) end = Math.max(end, shuffle(q.w, put(q.w, { id: q.id, v: q.v, uid: q.uid }, () => { const b = F.of(q.of); return b && { x: b.x, y: b.y, s: b.s }; }, t + 0.06, { spin: -0.3 }) + 0.04));
    r.drew.filter(q => !q.turn).forEach((q, i) => { const e = take(q.w, q.uid, q.from, t + i * (calm ? 0.06 : 0.24), { up: me && me.id === 'xWash' ? 1 : 0 }); first = first || e; end = Math.max(end, e); }); return { first, end };
  }
  // every card in the deck is stronger by n: seen on the pile
  function bless(w, n, d) { F.later(d, () => { const P = at(w); hop[w] = Proto.t; M().pops.push({ x: P.x + 2, y: P.y - (w ? -14 : 12), s: '+' + n, col: GOOD, t0: Proto.t }); F.say('tpUp', 2); F.spray(P.x, P.y + CH * P.s * 0.4, { n: 10, a0: -Math.PI / 2, spread: 1.6, v: 80, g: -40, w: CW * P.s, col: ['#fff6d8', '#ffd67a', '#b8862e'], life: 0.5 }); }); return d + 0.3; }
  // The Quickscale runs off the table into its deck and two cards come out of it. q: what TP.parts.home() gave back. gone(): it has left the table. Returns when it is over
  function home(q, r, d, gone) {
    let t = put(q.w, q.as, () => { const b = F.of(q.uid); gone(); return b && { x: b.x, y: b.y, s: b.s }; }, d); t = shuffle(q.w, t + 0.02); let end = t; r.drew.filter(x => !x.turn).forEach((x, i) => { end = Math.max(end, take(x.w, x.uid, x.from, t + i * 0.24, { up: 1 })); }); return end;
  }

  // ---------------------------------------------------------------- the piles
  // n cards, one on another: each shows a thin edge of paper under the next, so you can see how many are left
  function stack(x, y, z, n, back, u, flick) {
    const g = UI.g, w = CW * z, h = CH * z, e = paperStep(z); g.save(); g.translate(x, y); g.fillStyle = 'rgba(4,2,6,0.5)'; g.beginPath(); g.roundRect(-w / 2 + 1.5, -h / 2 + 2, w + 1, h + 1, 2); g.fill();
    // (shuffled: every other card swings out to its own side and back in, the lowest first)
    const one = (i, top) => { const v = u < 1 ? clamp((u - i / n * 0.3) / 0.7, 0, 1) : 1, s = v < 1 ? Math.sin(v * Math.PI) : 0, d = i % 2 ? 1 : -1; g.save(); g.translate(d * s * w * 0.52, -i * e - s * 3); g.rotate(d * s * 0.16); if (top || s) { const [bw, bh] = w < 20 ? [18, 24] : [CW, CH]; g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.translate(-w / 2, -h / 2); g.scale(w / bw, h / bh); CardFace.put(g, CardFace.back(bw, bh, back), 0, 0); g.restore(); } if (!top && !s) { g.fillStyle = i % 2 ? '#b9a88c' : '#e4d6ba'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 1.6); g.fill(); g.fillStyle = 'rgba(20,8,10,0.45)'; g.fillRect(-w / 2, h / 2 - 0.4, w, 0.4); } g.restore(); };
    for (let i=0;i<n;i++) {
      const depth=n-i-1;
      if (flick && depth<3) {
        // The next back follows the outgoing card by a few pixels. Its two
        // neighbours part by progressively less, revealing the paper edges.
        const shift=flick*(depth===0?1:depth===1?-.6:.27);
        g.save();
        g.translate(w*.069*shift,-h*.028*Math.abs(shift));
        g.rotate(shift*.064);
        one(i,depth===0);
        g.restore();
      } else one(i,depth===0);
    }
    g.restore();
    return (n-1)*e;
  }
  const words = w => { const n = fields() ? N[w] : G().decks[w].length; return `${w ? "Your opponent's deck" : 'Your deck'}: ${n ? `${n} card${n === 1 ? '' : 's'}` : 'no cards left'}. ${w ? 'Your opponent draws' : 'You draw'} ${DRAW.turn === 1 ? 'a card' : `${DRAW.turn} cards`} at the start of every turn.`; };
  function draw(w, xo = 0, yo = 0) {
    if (!on()) return; const m = M(), P = at(w), t = Proto.t, g = UI.g, n = Math.min(N[w], 16), x = P.x + xo, y = P.y + yo, w1 = CW * P.s, h1 = CH * P.s, u = clamp((t - mix[w]) / MIX, 0, 1), a = t - hop[w], k = calm ? 0 : a >= 0 && a < 0.22 ? Math.sin(a / 0.22 * Math.PI) : 0, ov = over(x - w1 / 2 - 2, y - h1 / 2 - 8, w1 + 4, h1 + 12);
    if (!n) { TPLook.dent(U.snap(x - w1 / 2), U.snap(y - h1 / 2), w1, h1); }
    const age=(t-peel[w])/.126;
    const flick=age>=0 && age<1?(w?1:-1)*Math.sin(Math.PI*age)*(1-age*age):0;
    const up = n ? stack(x, y - (ov && !w ? 1.5 : 0), P.s * (1 + 0.07 * k), n, m.backOf(w), u, flick) : 0;
    if (w) { uiText(String(N[w]), x + w1 / 2 + 3, y + 3.5, { color: N[w] ? '#e8dcc4' : HY.dim }); if (ov) U.TIP = words(1); return; }
    // (how many: on a little plate over its foot)
    if (u >= 1 || !n) { const s = String(N[0]), pw = Math.max(15, uiTextW(s) + 13), py = y + h1 / 2 - 7; slabby(x - pw / 2, py, pw, 13, ov); num(g, s, x + 0.5, py + 1.5, 1, N[0] ? (k ? '#ffffff' : '#ffe6a8') : HY.dim, { align: 'center' }); }
    if(fields() && m.s.opening)return;
    if (ov && !U.Drag && !U.Peek) { U.TIP = words(0); if (!was) openT = t; } const list = (ov && !Stage.touch || pin) && !U.Drag && !U.Peek && !m.ended() && m.introT == null; if (list && !(ov && was) && !pin) openT = t; was = ov;
    if (pin) tap(0, 0, W, H, 'deckveil', () => { pin = false; }, { pad: 0 }); tap(x - w1 / 2 - 2, y - h1 / 2 - 8, w1 + 4, h1 + 14, 'deck', () => { if (Stage.touch) { pin = !pin; openT = t; F.say('tpOver'); } }, { pad: 3 });
    if (list && G().decks[0].length && t - openT > (pin ? 0 : 0.25)) m.tags.push(() => leftIn(x, y - h1 / 2 - up - 10, t - openT - (pin ? 0 : 0.25)));
  }
  function slabby(x, y, w, h, hot) { const g = UI.g; g.fillStyle = 'rgba(4,2,6,0.6)'; g.beginPath(); g.roundRect(x + 1, y + 1.5, w, h, 3); g.fill(); g.fillStyle = hot ? HOT[1] : '#a8722e'; g.beginPath(); g.roundRect(x, y, w, h, 3); g.fill(); g.fillStyle = '#1a0e10'; g.beginPath(); g.roundRect(x + 1, y + 1, w - 2, h - 2, 2.2); g.fill(); }
  // What is still in your deck, by what it costs. (Never in the order it lies in: nobody knows that)
  function leftIn(x, y, a) {
    const g = UI.g, D = G().decks[0].concat(G().hands[0].filter(c => wait.has(c.uid))).slice().sort((p, q) => p.field ? p.field.cost - q.field.cost || p.field.name.localeCompare(q.field.name) : priceOf(p.id) - priceOf(q.id) || (DEFS[p.id].name < DEFS[q.id].name ? -1 : 1) || p.v - q.v), n = D.length, per = Math.min(n, Stage.wide ? 6 : 5), z = Stage.wide ? 0.8 : 0.72, gap = 5, cw = CW * z + gap, ch = CH * z + gap + 2, w = Math.max(per * cw - gap + 18, uiTextW('LEFT IN YOUR DECK') + 26), h = Math.ceil(n / per) * ch + 24, k = back(a, 0.18, 1.2), X = Math.round(clamp(x - w / 2, 5, W - w - 5)), Y = Math.round(Math.max(5, y - h - 5 + (1 - k) * 8));
    g.save(); g.globalAlpha = ease(a, 0.1); g.fillStyle = 'rgba(5,4,10,0.7)'; g.fillRect(X + 4, Y + 5, w, h); g.fillStyle = HOT[2]; g.fillRect(X - 1.5, Y - 1.5, w + 3, h + 3); g.beginPath(); const px = clamp(x, X + 12, X + w - 12); g.moveTo(px - 7, Y + h + 1); g.lineTo(px, Y + h + 8); g.lineTo(px + 7, Y + h + 1); g.fill(); g.fillStyle = '#171012'; g.fillRect(X, Y, w, h); g.fillStyle = '#3a1c10'; g.fillRect(X, Y, w, 15); uiText('LEFT IN YOUR DECK', X + 9, Y + 11, { color: HOT[1] });
    D.forEach((c, i) => { const r = Math.floor(i / per), row = Math.min(per, n - r * per); card(g, c, X + (w - row * cw + gap) / 2 + (i % per) * cw, Y + 21 + r * ch, { z }); }); g.restore();
  }

  return { on, clear, catch_, seated, deal, turn, stage, home, bless, put, shuffle, take, hand, draw, at, get N() { return N; }, waits: uid => wait.has(uid), get busy() { return wait.size > 0; } };
})();
window.TPDeck = TPDeck;
