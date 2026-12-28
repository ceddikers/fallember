'use strict';
// THREE POTS, mana (2026-12-24, the user: "build the mana system add it stylishly to the ui too", then "make the visuals for mana look better overall").
// The rules are in threepots.js (MANA); this is how it looks. The stones themselves are cut by tools/gem-art.py and come in one picture (threepots-stones.js).
//
// A mana is a cut violet drop      Violet is no suit's colour and a drop is no suit's shape, so wherever it is seen it means mana. (docs/ui-kit.md: never blue.)
// Each side has a brass tray       It is of the same brass as the table's edge. Each stone has its own setting, so you see what was spent as well as what is left. Yours lies over your hand with ember along
//                                  its foot; your opponent's hangs over the table by their name, a little smaller, with green. (The user: "id prefer if each side had their own mana shown", 2026-12-24)
// A tray sleeps between turns      Its stones are dim, and there are as many as that side will have when its next turn comes. So on your turn you see what they can answer with, and on theirs what you will have.
// A number in a stone is mana      The large one at the head of the tray says how much you have; the same one on a card says what it costs.
// Light comes into them            As your turn begins they fill from below, one after another. The one you did not have last turn drops into a new setting.
// Paying is seen                   The stones a card costs rise out of the tray while you hold it. As you let it go they fly into its price, which breaks.
const TPGems = (() => {
  const U = TPUI, { Stage, SHADE, num, CW, CH } = U, Feel = TPFeel, calm = Feel.calm, A = TPStones.at, PAD = TPStones.PAD, REST = [0, 8, 11, 7, 9];
  const V = ['#fff0ff', '#eaa8ff', '#bd5cf2', '#8430bd', '#471468', '#22082f'], BITS = ['#ffeaff', '#e49cff', '#9a3cd8'];

  // ---------------------------------------------------------------- the stones
  // Each is brought down to the size it is shown at once, by halves, and kept. (A card in motion sets Stage.k to 64 so as not to be held to whole dots: that
  // says nothing about how fine the screen is.)
  // (the picture is unpacked once and kept as a canvas, so no stone made later has to wait for it)
  let sheet = null, K = 2, kept = new Map(); { const im = new Image(); im.src = TPStones.src; im.decode().catch(() => {}).then(() => { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; if (!c.width) return; c.getContext('2d').drawImage(im, 0, 0); sheet = c; }); }
  const SIZES = [9, 13, 18, 24, 32]; function pic(name, w0) {
    const w = SIZES.find(s => s >= w0) || 40;          // (a few sizes only, or one that grows would be made anew for every step of it)
    if (Stage.k < 40 && Stage.k !== K) { K = Stage.k; kept.clear(); } const key = name + ' ' + w; let c = kept.get(key); if (c) return c; if (!sheet) return null;
    const [sx, sy, sw, sh, uw, uh] = A[name], z = w / uw, k = Math.min(TPStones.DOTS, K * 2), tw = Math.max(2, Math.round((uw + PAD * 2) * z * k)), th = Math.max(2, Math.round((uh + PAD * 2) * z * k)); let from = sheet, x = sx, y = sy, a = sw, b = sh;
    while (a > tw * 2) { const m = document.createElement('canvas'); m.width = Math.ceil(a / 2); m.height = Math.ceil(b / 2); const g = m.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(from, x, y, a, b, 0, 0, m.width, m.height); from = m; x = y = 0; a = m.width; b = m.height; }
    c = document.createElement('canvas'); c.width = tw; c.height = th; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(from, x, y, a, b, 0, 0, tw, th); kept.set(key, c); return c;
  }
  // (before the picture is in, which is a moment at most: a plain drop)
  function plain(g, name, x, y, w, h) { const r = w / 2, cy = h - r, q = Math.acos(Math.min(1, r / cy)); g.beginPath(); g.moveTo(x + r, y); g.arc(x + r, y + cy, r, -Math.PI / 2 + q, Math.PI * 1.5 - q); g.closePath(); g.fillStyle = name === 'cup' || name === 'dead' ? '#24142c' : name === 'bad' ? '#5a1814' : V[3]; g.fill(); }
  // a stone with its corner at x, y, as large as w by h. a: how much of it shows
  function gem(g, name, x, y, w, h, a = 1) {
    const c = pic(name, w), was = g.globalAlpha; g.globalAlpha = was * a; if (!c) { plain(g, name, x, y, w, h); g.globalAlpha = was; return; }
    const px = PAD * w / A[name][4], py = PAD * h / A[name][5], s = g.imageSmoothingEnabled; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, x - px, y - py, w + px * 2, h + py * 2); g.globalAlpha = was; g.imageSmoothingEnabled = s;
  }
  // light round something: made once, drawn at any size
  let halo = null; function glow(g, x, y, r, a) { if (a <= 0.01) return; if (!halo) { halo = document.createElement('canvas'); halo.width = halo.height = 96; const h = halo.getContext('2d'), G = h.createRadialGradient(48, 48, 0, 48, 48, 48); for (const [p, q] of [[0, 1], [0.25, 0.62], [0.55, 0.22], [1, 0]]) G.addColorStop(p, `rgba(${Math.round(232 - 70 * p)},${Math.round(150 - 90 * p)},255,${q})`); h.fillStyle = G; h.fillRect(0, 0, 96, 96); }
    const was = g.globalAlpha, op = g.globalCompositeOperation; g.globalAlpha = was * Math.min(1, a); g.globalCompositeOperation = 'lighter'; g.drawImage(halo, x - r, y - r, r * 2, r * 2); g.globalAlpha = was; g.globalCompositeOperation = op; }
  // four thin rays, for the moment a stone takes light
  function glint(g, x, y, r, a) { g.save(); g.globalAlpha *= a; g.fillStyle = '#fff4ff'; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4 - Math.PI / 2, d = i % 2 ? r * 0.11 : i % 4 ? r * 0.62 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(q) * d, y + Math.sin(q) * d); } g.fill(); g.restore(); }
  // the same stone with the light gone u of the way round, or at rest (0: at rest)
  const turned = (i, u) => 'lit' + (u > 0 && u < 1 ? (REST[i % 5] + Math.floor(u * TPStones.turns)) % TPStones.turns : REST[i % 5]);

  // ---------------------------------------------------------------- what a card costs
  // A gleam passes over the prices you can pay for as your turn begins, and over the one you point at
  let gleamT = -9; const facet = u => 'tag' + (u > 0 && u < 1 ? Math.floor(u * TPStones.hots) : 0);
  function price(g, n, x, y, w, z, o = {}) { const h = w * A.tag0[5] / A.tag0[4], name = o.poor ? 'dead' : facet(o.u || 0); if (o.hot > 0.01) glow(g, x + w / 2, y + h - w / 2, w * 1.1, 0.75 * o.hot); gem(g, name, x, y, w, h);
    if (o.dim) gem(g, 'dead', x, y, w, h, o.dim); const X = x + w / 2 + 0.3 * z, Y = y + h - w / 2 - 5.9 * z, col = o.col || (o.poor ? '#ff9a8c' : '#ffffff'); if (z === 1 || z === 2) num(g, n, X, Y, z, col, { align: 'center' }); else { g.save(); g.translate(TPUI.snap(X), TPUI.snap(Y)); g.scale(z / 3, z / 3); g.imageSmoothingEnabled = (z / 3 * Stage.k) % 1 > 0.01; g.imageSmoothingQuality = 'high'; num(g, n, 0, 0, 3, col, { align: 'center' }); g.restore(); } }
  // on a small card, whose own corner is 0, 0 (poor: you have not got that much. hot, 0 to 1: pointed at or held)
  const PX = -6.5, PY = CH - 16, PW = 17, small = (g, n, poor, hot = 0, uid = 0) => { const t = Proto.t; price(g, n, PX, PY, PW, 1, { poor, hot: poor ? 0 : hot, u: poor || calm ? 0 : hot > 0.5 ? (t * 1.3) % 1.6 : (t - gleamT - (uid % 7) * 0.05) / 0.55 }); };
  // on a large one
  const large = (g, n, x, y) => price(g, n, x - 2, y, 31, 2, { u: calm ? 0 : (Proto.t % 4.2) / 0.8 });
  // on the deck screen: how many cards you have at one price, as a column of the same glass, and that price under it
  function bar(g, x, y, w, h, hot) {
    const G = g.createLinearGradient(x, 0, x + w, 0); for (const [p, c] of hot ? [[0, '#c26cf4'], [0.22, '#f4c4ff'], [0.4, '#b04cf0'], [1, '#6a22a4']] : [[0, '#8a3cc4'], [0.22, '#cf86f6'], [0.4, '#7c2cb8'], [1, '#451470']]) G.addColorStop(p, c); g.fillStyle = G; g.fillRect(x, y, w, h);
    const D = g.createLinearGradient(0, y, 0, y + h); D.addColorStop(0, 'rgba(255,232,255,0.55)'); D.addColorStop(Math.min(0.9, 5 / Math.max(6, h)), 'rgba(255,200,255,0.05)'); D.addColorStop(1, 'rgba(22,4,34,0.62)'); g.fillStyle = D; g.fillRect(x, y, w, h); g.fillStyle = '#fff0ff'; g.fillRect(x, y, w, 0.8);
  }
  const label = (g, n, cx, y, on) => { gem(g, on ? 'tag0' : 'dead', cx - 7, y - 3, 14, 17); if (on) for (const [i, j] of [[-0.6, 0], [0.6, 0], [0, 0.7], [0, -0.6]]) uiText(String(n), cx + 0.5 + i, y + 10 + j, { color: '#2a0a3c', align: 'center' }); uiText(String(n), cx + 0.5, y + 10, { color: on ? '#ffffff' : '#8d7d94', align: 'center' }); };
  // in a line of words: a stone and its number. Returns how wide it is
  const inline = (g, n, x, y, right) => { const w = uiTextW(String(n)) + 12; if (right) x -= w; gem(g, 'lit0', x, y - 10, 8.5, 11.5); uiText(String(n), x + 12, y, { color: '#f3c8ff' }); return w; };

  // ---------------------------------------------------------------- the trays
  // T[side]: { t0 (when it came), L (its stones), rest (how many it will have next: it sleeps from restAt on), slept (how many lay dim in it before this turn), gone }
  // A stone: { on (when it lights), off (when it went), fresh (one more than last turn), drop (it falls in, in the middle of a turn), how ('pay', 'end') }
  let T = [null, null], act = 0, denyT = -9, denyN = 0, shots = [], broke = [], lift = null; const LIT = 0.055, FALL = 0.13, FILL = 0.15;
  let fields = false;
  const toss = .16;
  // Fields permits a play as soon as the deal ends. Finish the last light
  // before then and never queue seven chimes to all play on one slow frame.
  if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
    tpFieldCoin(S,t) {
      S.burst(t,{dur:.022,f:1680,q:1.8,gain:.105,air:.12});
      S.ring(t,{f:746,dur:.19,gain:.036,parts:[1,2.14,3.58],vary:.008});
      S.swish(t,{dur:toss,f0:880,fp:2800,f1:520,q:1.7,gain:.053,peak:.44,pan:.29});
    },
    tpFieldSpend(S,t,count) {
      const depth = Math.min(7,count);
      S.burst(t,{dur:.018,f:3150,q:2.1,gain:.08,air:.11});
      S.swish(t,{dur:.15,f0:3600,fp:1920,f1:960,q:1.3,gain:.054+.006*depth,peak:.45,pan:.22});
      S.ring(t,{f:1190-depth*44,dur:.136,gain:.028,parts:[1,2.28],vary:.01});
    },
    tpFieldSocket(S,t) {
      S.burst(t,{dur:.018,f:4150,q:1.5,gain:.074,air:.09});
      S.ring(t,{f:1533,dur:.17,gain:.024,parts:[1,1.97,3.61],vary:.018});
    }
  });
  const has = (q, t) => t >= q.on && t < q.off, left = pl => (T[pl] ? T[pl].L.filter(q => q.off === Infinity).length : 0);
  function clear() { fields = false; T = [null, null]; act = 0; lift = null; shots = []; broke = []; denyT = -9; }
  // a turn begins, d seconds from now. n: how much mana. fresh: how many of those they did not have the last time. next: what the other side will have when its turn comes (0: it has no more turns). Returns when the last one is lit
  function turn(pl, n, fresh, d = 0, next = 0) {
    fields = Proto.name === 'tpFields';
    const t = Proto.t, step = calm ? 0 : fields ? .025 : LIT, o = 1 - pl;
    const lead = fields ? (calm ? 0 : .09) : .16, drop = fields ? (calm ? 0 : .025) : .09;
    const drain = left(o) ? (fields ? (calm ? 0 : .18) : .3) : 0;
    end(d);
    const was = T[pl]; act = pl; lift = null;
    const R = T[pl] = { t0: was ? was.t0 : t + d, L: [], slept: was && was.rest != null ? was.rest : 0, wide: was ? was.wide : 0, wideT: was ? was.wideT : 0 };
    for (let i = 0; i < n; i++) {
      const isNew = i >= n - fresh, on = t + d + lead + i * step + (isNew ? drop : 0);
      const q = { on, off: Infinity, fresh: isNew, drop: isNew && i >= R.slept };
      R.L.push(q);
      if (!fields) Feel.later(on - t, () => Feel.say(isNew ? 'tpManaNew' : 'tpMana', i));
      else if (i === n-1 || (!calm && i%3 === 0 && i+1 < n-1)) {
        Feel.later(on-t, () => {
          if (T[pl] === R && has(q,Proto.t) && Proto.t-on < .07)
            Feel.say(isNew ? 'tpManaNew' : 'tpMana', i);
        });
      }
    }
    const Q = T[o] || (T[o] = { t0: t + d, L: [], slept: 0, wide: 0, wideT: 0 }); Q.rest = next; Q.restAt = t + d + drain;
    const e = fields ? d + lead + n*step + (fresh ? drop : 0) + .07 : d + .16 + n*step + (fresh ? .25 : .1);
    if (!pl) gleamT = t + e - .1;
    return e;
  }
  // more, in the middle of a turn (the Bell Boy)
  function gain(n, d = 0) {
    const R = T[act]; if (!R) return;
    const t = Proto.t;
    if (fields && n === 1) {
      // The coin fills a spent socket first. It can be played after a
      // seven-mana turn has already begun, without making an eighth socket.
      const pl = act, start = t + d, on = start + (calm ? 0 : toss);
      const i = R.L.findIndex(q => q.off <= t), index = i < 0 ? R.L.length : i;
      R.L[index] = {on, off:Infinity, fresh:true, coin:true};
      R.coinAt = start;
      if (!calm) Feel.say('tpFieldCoin');
      Feel.later(on-t, () => {
        if (T[pl] === R && has(R.L[index],Proto.t)) Feel.say('tpManaNew', index);
      });
      if (!pl) gleamT = on;
      return;
    }
    for (let i = 0; i < n; i++) {
      const on = t + d + i * .11;
      R.L.push({on,off:Infinity,fresh:true,drop:true});
      Feel.later(on-t, () => Feel.say('tpManaNew',R.L.length-n+i));
    }
  }
  // n of them leave, the last first, for the price of card uid
  function pay(n, uid) {
    const R = T[act]; if (!R || !n) return;
    const t=Proto.t;
    let k=0;
    for (let i=R.L.length-1; i>=0 && k<n; i--) {
      const q=R.L[i];
      if (q.off !== Infinity) continue;
      q.off=t+(calm ? 0 : k*(fields ? .01 : .028));
      q.how='pay'; q.uid=uid;
      if (fields) q.rank=k;
      k++;
    }
    if (k) {
      Feel.say(fields ? 'tpFieldSpend' : 'tpPay',n);
      if (!fields || !calm) broke.push({uid,n,left:k,t0:t,hit:-9});
    }
    lift=null;
  }
  // what is left at the end of a turn runs out of them. (over: the game is, and both trays go)
  function end(d = 0, over) {
    const t=Proto.t;
    let k=0;
    for (const R of T) if (R) {
      for (const q of R.L) if (q.off === Infinity) {
        q.off=t+d*.4+k++*(fields ? (calm ? 0 : .011) : .02);
        q.how='end';
      }
      if (over) R.gone=t+.5;
    }
    if (k) Feel.later(d*.4, () => Feel.say('tpManaOut'));
  }
  // not enough: the settings you lack flash
  function deny(n) { denyT = Proto.t; denyN = n; }
  // the tray itself: brass, lit from above, with a dark bed
  function tray(g, x, y, w, h, foot, awake) {
    const L = 5, lean = (a, b, c, d, f) => { const q = L * d / h; g.beginPath(); g.moveTo(a + q, b); g.lineTo(a + c + q, b); g.lineTo(a + c, b + d); g.lineTo(a, b + d); g.closePath(); g.fillStyle = f; g.fill(); }, lin = (...s) => { const G = g.createLinearGradient(0, y, 0, y + h); s.forEach(([p, c]) => G.addColorStop(p, c)); return G; };
    slab(g, x + 3, y + 3, w, h, L, SHADE); lean(x - 0.8, y - 0.8, w + 1.6, h + 1.6, '#1a0b10'); lean(x, y, w, h, lin([0, '#ffe8b4'], [0.12, '#e2ac58'], [0.5, '#a87432'], [0.88, '#6a4218'], [1, '#8a5a24'])); if (awake < 1) lean(x, y, w, h, `rgba(26,11,16,${0.42 * (1 - awake)})`); lean(x + 1.5, y + 1.6, w - 3, h - 3.2, '#1a0b10'); lean(x + 2.1, y + 2.2, w - 4.2, h - 4.4, lin([0, '#0c0510'], [0.45, '#1d0f24'], [1, '#38193f']));
    const a = g.globalAlpha; g.globalAlpha = a * (0.3 + 0.7 * awake); lean(x + 2.1, y + h - 3.1, w - 4.2, 0.9, foot); g.globalAlpha = a;
  }
  // A glint spans whole logical pixels, keeping the edge crisp as a tray moves.
  function flash(g,x,y,r,K) {
    if (r < 1) return;
    const {line,dot} = TPFieldPixel;
    glow(g,x,y,r*1.7,.47);
    for (const s of [-1,1]) {
      line(x,y,x+s*r,y,K[3]);
      line(x,y,x,y+s*r*.68,K[3]);
      line(x,y,x+s*r*.61,y,K[4]);
      line(x,y,x,y+s*r*.43,K[4]);
      if (r>7) dot(x+s*2,y-s*2,K[3]);
    }
  }
  // The brass leaves the +1 button as the tray slides into that space.
  // On the upper rail the coin turns toward the table instead of offscreen.
  function coin(g,u,x0,x1,y,mine) {
    if (u<0 || u>=1) return;
    const {oval,line,rect} = TPFieldPixel, gold=TPBrush.C.gold;
    const arc=Math.sin(u*Math.PI), side=mine ? -1 : 1, r=mine ? 7 : 5;
    const X=Math.round(x0+(x1-x0)*u-15*arc), Y=Math.round(y+side*arc*(mine ? 22 : 14));
    const w=Math.max(1, Math.round(r*Math.abs(Math.cos(u*2*Math.PI))));
    // A short tail follows the spinning coin into its actual socket.
    for(let j=3;j>0;j--){
      const f=Math.max(0,u-j*.061),h=Math.sin(f*Math.PI);
      const x=x0+(x1-x0)*f-15*h,yy=y+side*h*(mine?22:14);
      line(x,yy,X,Y,gold[4-j],j);
      if(j===3)rect(x-1,yy-1,2,2,gold[4]);
    }
    if(u>.64)flash(g,x1,y,8*(u-.64)/.36,gold);
    oval(X,Y,w+1,r+1,gold[0]);
    oval(X,Y,w,r,gold[1]);
    oval(X,Y-1,w,r-1,gold[3]);
    if (w>2) {
      oval(X,Y-1,w-1,r-2,gold[2]);
      rect(X-1,Y-r+2,2,2*r-5,gold[1]);
      line(X,Y-r+2,X,Y+r-4,gold[4]);
    }
    if (w>4) line(X-2,Y-1,X+2,Y-1,gold[4]);
    flash(g,X-w+1,Y-r+1,6*arc,gold);
  }
  // A single inlay lights along the brass. Each socket catches the light
  // in turn, with a longer, warmer stop on the new stone.
  function wakeTray(g,R,t,x0,x1,y) {
    if (!R.L.length) return;
    const {line}=TPFieldPixel, K=TPBrush.C.violet;
    const start=R.L[0].on-.07, stop=R.L[R.L.length-1].on;
    if (t<start || t>stop+.1) return;
    const u=clamp((t-start)/(stop-start),0,1), fade=1-clamp((t-stop)/.1,0,1);
    const x=x0+(x1-x0)*u;
    g.save();g.globalAlpha*=fade;
    line(Math.max(x0,x-23),y,x,y,K[2],2);
    line(Math.max(x0,x-12),y,x,y,K[4]);
    flash(g,x,y,5*fade,K);
    g.restore();
  }
  // Side pl's, drawn with its right end at x1 (or its left end at x0). small: the one over the table. want: how many the card you hold or point at costs. Returns how wide it is
  function row(pl, o) {
    const R = T[pl]; if (!R) return 0; const g = UI.g, t = Proto.t, { want = 0, held, small: sm } = o, h = sm ? 17 : o.h < 16 ? 19 : 22, HEAD = sm ? 22 : 26, y = Math.round(o.y + (o.h - h) / 2), gw = sm ? 9 : o.h < 16 ? 12 : 13, gh = gw * A.lit0[5] / A.lit0[4], cw = gw * A.cup[4] / A.lit0[4], ch = gh * A.cup[5] / A.lit0[5], mine = pl === 0, deny1 = mine && t - denyT < 0.8, no = deny1 ? denyN : 0;
    const asleep = R.rest != null && t >= R.restAt, all = asleep ? R.rest || R.L.length || 4 : Math.max(R.L.length, R.rest == null ? 0 : 1), miss = asleep ? 0 : Math.max(0, (held ? want : no) - left(pl)), show = all + miss, to = HEAD + show * Math.min(gw + 1.4, (sm ? 84 : 120) / Math.max(1, show)) + 7;
    const slide=fields && mine && !calm && R.coinAt!=null ? 64*(1-ease(t-R.coinAt,toss)) : 0;
    R.wide = calm || !R.wide || t < R.t0 + 0.05 ? to : R.wide + (to - R.wide) * (1 - Math.exp(-clamp(t - R.wideT, 0, 0.05) * 20)); R.wideT = t; const w = R.wide, out = R.gone ? clamp((t - R.gone) / 0.25, 0, 1) : 0, st = (w - HEAD - 7) / Math.max(show,1), k = calm ? 1 - Math.round(out) : back(t - R.t0, 0.26, 1.4) - out * out, x0 = o.x0 != null, dk = !(fields && calm) && mine && t - denyT < 0.4 ? uiDeny(t - denyT) : 0, x = (x0 ? o.x0 : o.x1 - w) + (1 - k) * (x0 ? -34 : 34) + dk - slide; if (t < R.t0) return to; if (out >= 1) return 0;
    const n = asleep ? R.rest : R.L.filter(q => has(q, t)).length, last = R.L.reduce((m, q) => Math.max(m, q.on <= t ? q.on : -9), -9), xg = x + HEAD + 1, yg = y + (h - gh) / 2 - 0.3, have = asleep ? n : left(pl), spend = have - want, pulse = calm ? 0.6 : 0.5 + 0.5 * Math.sin(t * 8), at = i => xg + i * st + (st - gw) / 2, wave = mine ? (t - gleamT) % 5.4 : (t + 2) % 5.4, z0 = gw / 12.5, was = g.globalAlpha;
    const awake = asleep ? 1 - ease(t - R.restAt, 0.3) : R.slept && R.L.length ? ease(t - R.L[0].on + 0.1, 0.25) : 1; if (out) g.globalAlpha = was * (1 - out); tray(g, x, y, w, h, mine ? HOT[2] : '#5aa47a', awake); if (mine) lift = null; const up = [];
    const cup = (X, a, p = 1) => gem(g, 'cup', X + gw / 2 - cw * p / 2, yg + gh / 2 - ch * p / 2 + 0.1, cw * p, ch * p, a), dim = (i, a) => gem(g, turned(i, 0), at(i), yg, gw, gh, 0.36 * a);
    if (asleep) for (let i = 0; i < all; i++) { const a = t - R.restAt - i * (fields ? .015 : .03), one = i >= R.L.length && R.L.length > 0; cup(at(i), one ? clamp(a / 0.12, 0, 1) : 1, one && !calm ? 1 + 0.5 * (1 - ease(a, 0.16)) : 1); if (i < R.rest) dim(i, calm ? 1 : ease(a, fields ? .16 : .3)); }
    else {
      // (the light they throw on the bed, then their settings)
      for (let i = 0; i < all; i++) { const q = R.L[i]; if (q && has(q, t)) glow(g, at(i) + gw / 2, yg + gh * 0.62, gw * 0.95, 0.42 + 0.06 * Math.sin(t * 1.7 + i * 1.3)); }
      R.L.forEach((q, i) => { const X = at(i), a = t - (q.on - FALL), z = q.drop && !calm ? clamp((a + 0.12) / 0.12, 0, 1) : 1, p = q.drop ? 1 + 0.5 * (1 - ease(a + 0.12, 0.12)) : 1; if (z) cup(X, z, p); if (i < R.slept && a < 0.4) dim(i, clamp(1 - (a - FALL) / 0.15, 0, 1)); if (!(fields && calm) && q.fresh && t > q.on && t < q.on + 0.22) { g.save(); g.globalCompositeOperation = 'lighter'; cup(X, 1 - (t - q.on) / 0.22); g.restore(); } });
      if (fields && !calm && act===pl && R.coinAt==null)
        wakeTray(g,R,t,xg-3,xg+R.L.length*st-6,y+h-3);
      for (let i = 0; i < miss; i++) { const X = at(all + i); gem(g, 'bad', X + gw / 2 - cw / 2, yg + gh / 2 - ch / 2 + 0.1, cw, ch, 0.8 + 0.2 * pulse); g.save(); g.globalCompositeOperation = 'lighter'; gem(g, 'bad', X + gw / 2 - cw / 2, yg + gh / 2 - ch / 2 + 0.1, cw, ch, 0.25 + 0.6 * pulse); g.restore(); }
      let seen = 0; R.L.forEach((q, i) => {
        const X = at(i), cx = X + gw / 2, cy = yg + gh * 0.6, a = t - q.on, b = t - q.off, name = turned(i, calm ? 0 : (wave - i * 0.07) / 0.55);
        if (has(q, t)) {
          const idx = seen++, lent = want && idx >= spend && !miss && mine; if (lent) { up.push([X, i]); return; }
          const s = calm || a > 0.26 ? 1 : 1 + (q.fresh ? 0.34 : 0.2) * (1 - ease(a, 0.26)), f = q.drop && a < 0.12 && !calm ? 0.8 + 0.2 * a / 0.12 : 1; if (s === 1 && f === 1) gem(g, name, X, yg, gw, gh); else { g.save(); g.translate(cx, yg + gh); g.scale(s * (2 - f), s * f); gem(g, name, -gw / 2, -gh, gw, gh); g.restore(); }
          if (fields && !calm && a < .19) {
            const k = 1 - a/.19;
            flash(g,cx-1,cy-3,(q.fresh ? 11 : 6)*z0*k,q.fresh ? TPBrush.C.gold : TPBrush.C.violet);
          } else if (!fields && a < 0.3 && !calm) { const u = 1 - a / 0.3; g.save(); g.globalCompositeOperation = 'lighter'; gem(g, name, X, yg, gw, gh, 0.8 * u); g.restore(); glow(g, cx, cy, gw * (q.fresh ? 1.9 : 1.2), 0.8 * u); glint(g, cx - 1.5, cy - 4, ((q.fresh ? 18 : 9) * u + 2) * z0, u); }
          if (q.fresh && !q.rung && (!fields || (!calm && a < .1))) { q.rung = 1; Feel.spray(cx, yg + gh, { n: fields ? 5 : 7, a0: fields && !mine ? Math.PI/2 : -Math.PI/2, spread: 2.4, v: 85 * z0, g: 230, w: gw, col: ['#ffe9b8', '#e2ac58', '#eaa8ff'], life: fields ? .22 : .35, s: 1.2 }); }
        } else if (a < 0 && !calm) {          // (on its way in: one more falls into place, the others fill from below)
          if (q.coin) coin(g,1+a/toss,mine ? o.x1-29 : x+HEAD,cx+slide,cy,mine);
          else if (q.drop) { const u = clamp((a + FALL) / FALL, 0, 1); if (u > 0) { const d = (1 - u * u) * 26 * z0 * (fields && !mine ? -1 : 1); g.save(); g.globalCompositeOperation = 'lighter'; for (let j = 3; j > 0; j--) gem(g, name, X + j * 0.6, yg - d - j * 3.2, gw - j * 1.2, gh, 0.16 * u); g.restore(); gem(g, name, X, yg - d, gw, gh, Math.min(1, u * 3)); } }
          else { const u = clamp((a + FILL) / FILL, 0, 1), top = yg + gh * (1 - u); if (u > 0) { g.save(); g.beginPath(); g.rect(X - 1, top, gw + 2, gh * u + 1); g.clip(); gem(g, name, X, yg, gw, gh); g.restore(); g.fillStyle = 'rgba(255,236,255,0.9)'; const r = Math.sin(Math.PI * clamp(u, 0.12, 0.92)) * gw * 0.42; g.fillRect(cx - r, top - 0.4, r * 2, 0.8); } }
        } else if (b >= 0) {
          if (!q.shot && fields) {
            q.shot = 1;
            if (q.how === 'pay' && !calm) {
              const side = (q.rank%2 ? 1 : -1)*(9+3*q.rank);
              shots.push({x:cx,y:yg+gh/2+(mine ? -3 : 3),w:gw,uid:q.uid,t0:q.off,T:.15,side,name});
            }
          } else if (!q.shot) { q.shot = 1; if (q.how === 'pay') { const y0 = yg - (calm ? 0 : 3.5); Feel.spray(cx, y0 + gh, { n: 4, a0: Math.PI / 2, spread: 2.6, v: 60, g: 120, col: BITS, life: 0.3, s: 1.1 }); shots.push({ x: cx, y: y0 + gh / 2, w: gw, uid: q.uid, t0: q.off, T: calm ? 0.01 : 0.21 + (i % 3) * 0.03, side: (i % 2 ? 1 : -1) * (12 + 6 * (i % 3)), name }); } else Feel.spray(cx, yg + 3, { n: 3, a0: -Math.PI / 2, spread: 0.9, v: 34, g: -40, col: ['#d9b8e6', '#8d5aa6', '#432452'], life: 0.6, s: 1.1 }); }
          if (!(fields && calm) && q.how === 'pay' && b < 0.16) glow(g, cx, cy, gw * 1.1, 0.7 * (1 - b / 0.16)); if (q.how === 'end' && b < (fields ? .12 : .24) && !calm) { const u = b / (fields ? .12 : .24), top = yg + gh * (0.1 + 0.9 * u); g.save(); g.beginPath(); g.rect(X - 1, top, gw + 2, gh); g.clip(); gem(g, name, X, yg, gw, gh, 1 - u * 0.5); g.restore(); }
        }
      });
      // (the ones it would cost, out of their settings and over the rest)
      if (up.length) { const d = calm ? 3 : 3.2 + 1.1 * pulse; for (const [X, i] of up) { glow(g, X + gw / 2, yg - d + gh * 0.6, gw * 1.25, 0.6 + 0.3 * pulse); gem(g, turned(i, calm ? 0 : (t * 0.9 + i * 0.13) % 1.5), X, yg - d, gw, gh); g.save(); g.globalCompositeOperation = 'lighter'; gem(g, turned(i, 0), X, yg - d, gw, gh, 0.12 + 0.2 * pulse); g.restore(); } if (held && o.uid != null) lift = { uid: o.uid, at: up.map(([X]) => [X + gw / 2, yg - d + gh * 0.5]) }; }
    }
    // (and how much there is, in the large one at its head)
    { const bump = calm ? 0 : Math.max(0, 1 - (t - last) / 0.16), lack = held && miss || deny1, h1 = sm ? 18.5 : 23, hw = h1 * (1 + 0.1 * bump), q = A.tag0[5] / A.tag0[4], hx = x + 1 + (h1 - hw) / 2, hy = y + h + 1.5 - h1 * q - (hw - h1) * q / 2; price(g, n, hx, hy, hw, sm ? 1 : 1.5, { poor: !n && !have, hot: n && !asleep ? 0.35 + 0.65 * bump : 0, col: lack ? '#ffb4a4' : !n ? '#b9a6c2' : asleep ? '#d8c4e2' : '#ffffff', u: calm || asleep ? 0 : (wave + 0.12) / 0.55, dim: asleep && n ? 0.5 * (1 - awake) : 0 }); }
    g.globalAlpha = was; if (U.over(x, y, w, h)) U.TIP = o.tip; return to + slide;
  }

  // ---------------------------------------------------------------- from the tray to the card: over everything
  // where a card's price is, on a card that may be in the air
  const priceAt = b => { const c = Math.cos(b.r || 0), s = Math.sin(b.r || 0), X = (PX + PW / 2 - CW / 2) * b.s, Y = (PY + 12 - CH / 2) * b.s; return [b.x + X * c - Y * s, b.y - b.h + X * s + Y * c]; };
  const curve = (q, X, Y) => v => { const e = v * v * (1.7 - 0.7 * v), n = Math.sin(v * Math.PI) * q.side, dx = X - q.x, dy = Y - q.y, d = Math.hypot(dx, dy) || 1; return [q.x + dx * e - dy / d * n, q.y + dy * e + dx / d * n]; };
  // a tail that narrows to nothing: outside violet, inside nearly white
  function tail(g, at, u, r, a) { const P = []; for (let i = 0; i <= 9; i++) { const v = Math.max(0, u - i * 0.045); P.push(at(v)); } g.save(); g.globalCompositeOperation = 'lighter'; for (const [z, col, al] of [[1, '#7a24c8', 0.7], [0.62, '#cf74ff', 0.8], [0.28, '#fff0ff', 1]]) { const L = [], M = []; P.forEach(([x, y], i) => { const [px, py] = P[Math.max(0, i - 1)], [qx, qy] = P[Math.min(9, i + 1)], d = Math.hypot(px - qx, py - qy) || 1, w = r * z * (1 - i / 9), nx = (py - qy) / d * w, ny = -(px - qx) / d * w; L.push([x + nx, y + ny]); M.unshift([x - nx, y - ny]); }); g.globalAlpha = a * al; g.fillStyle = col; g.beginPath(); L.concat(M).forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.fill(); } g.restore(); }
  // Catch the whole payment at the corner of the card, so there is only
  // one impact even when seven stones arrived together.
  function splitPrice(g,X,Y,age) {
    if (age >= .19) return false;
    const u=age/.19, K=TPBrush.C.violet;
    const {streak}=TPFieldPixel;
    flash(g,X,Y,16*(1-u),K);
    for (let i=0; i<6; i++) {
      const a=i*Math.PI/3+.35, d=15*ease(age,.19);
      const x=Math.cos(a), y=Math.sin(a);
      streak(X+x*d,Y+y*d+u*u*5,X+x*(d+5),Y+y*(d+5)+u*u*5,2*(1-u),K);
    }
    return true;
  }
  // While a card is held, let only one or two tiny facets point the way.
  // On release the actual stones fly down these lines.
  function thread(g,at,u) {
    const k=Math.sin(u*Math.PI), [x,y]=at(u);
    g.save(); g.globalAlpha*=.75*k;
    TPFieldPixel.streak(...at(Math.max(0,u-.069)),x,y,1.35,TPBrush.C.violet);
    flash(g,x,y,3*k,TPBrush.C.violet);
    g.restore();
  }
  function draw(coveredUid) {
    const g = UI.g, t = Proto.t;
    // (while you hold it: a thin stream of light, from the stones it would cost to its price)
    if (lift && !calm) {
      const b=Feel.of(lift.uid);
      if (b) {
        const [X,Y]=priceAt(b);
        lift.at.forEach(([x,y],i)=>{
          const n=lift.at.length, q={x,y,side:14+(i-(n-1)/2)*2.5};
          if (fields) {
            const u=(t*2+i*0.55)%Math.max(1.3,n*.55);
            if (u>0 && u<1) thread(g,curve(q,X,Y),u);
          } else {
            const u=(t*1.15+i/n)%1.25;
            if (u>.02 && u<1) tail(g,curve(q,X,Y),u,1.9,.85*Math.min(1,Math.sin(u*Math.PI)*1.6));
          }
        });
      }
    }
    // (the price waits on the card until the last one is in, and breaks)
    broke = broke.filter(B => { const b = Feel.of(B.uid); if (!b || t - B.t0 > 1.2) return false; const [X, Y] = priceAt(b), h = t - B.hit;
      // The raised Three Fields card covers this corner. Keep paying into it
      // without exposing a clipped price badge underneath the portrait.
      if (B.left > 0 && B.uid === coveredUid) return true;
      if (B.left > 0) { const s = b.s * (1 + 0.28 * Math.max(0, 1 - h / 0.1)); g.save(); g.translate(X, Y); g.rotate(b.r || 0); g.scale(s, s); price(g, B.n, -PW / 2, -12, PW, 1, { hot: 0.6 + 0.4 * Math.max(0, 1 - h / 0.1), u: 0.4 }); g.restore(); return true; }
      if (fields) return splitPrice(g,X,Y,h);
      if (h > 0.32) return false; const u = h / 0.32; glow(g, X, Y, 26 * b.s * (0.7 + 0.5 * u), 1 - u); glint(g, X, Y, 24 * (1 - u * 0.6), 1 - u); if (!calm) for (let i = 0; i < 6; i++) { const q = i * 1.047 + 0.4, d = 20 * b.s * ease(h, 0.32), r = 4.2 * (1 - u); g.save(); g.translate(X + Math.cos(q) * d, Y + Math.sin(q) * d + 10 * u * u); g.rotate(q * 2 + u * 5); g.globalAlpha = 1 - u * u; g.fillStyle = V[i % 3]; g.beginPath(); g.moveTo(-r, r * 0.5); g.lineTo(r * 0.2, -r); g.lineTo(r, r * 0.6); g.fill(); g.restore(); } return true; });
    shots = shots.filter(q => {
      const b = Feel.of(q.uid), B = broke.find(e => e.uid === q.uid && e.left > 0); if (!b) return false; const u = (t - q.t0) / q.T, [X, Y] = priceAt(b); if (u < 0) { gem(g, q.name, q.x - q.w / 2, q.y - q.w * 0.67, q.w, q.w * 1.346); return true; }
      if (u >= 1) {
        if (B) {
          B.left--; B.hit=t;
          if (fields && !B.left && t-B.t0<.31) Feel.say('tpFieldSocket');
        }
        if (!fields) Feel.spray(X,Y,{n:3,a0:0,spread:6.3,v:95,g:40,col:BITS,life:.3,s:1.3});
        return false;
      }
      const at = curve(q, X, Y), [x, y] = at(u), [x0, y0] = at(Math.max(0, u - 0.04)), w = q.w * (1 - 0.45 * u), hh = w * 1.346;
      if (fields) {
        TPFieldPixel.streak(...at(Math.max(0,u-.19)),x,y,w*.27,TPBrush.C.violet);
        glow(g,x,y,w*1.1,.45);
      } else {
        tail(g,at,u,w*.36,.9);
        glow(g,x,y,w*1.1,.8);
      }
      g.save(); g.translate(x, y); g.rotate(Math.atan2(y - y0, x - x0) * Math.min(1, u * 4) - Math.PI / 2 * Math.min(1, u * 4)); gem(g, q.name, -w / 2, -hh * 0.6, w, hh); g.restore(); return true; });
  }
  return { gem, small, large, inline, bar, label, row, turn, gain, pay, end, deny, draw, clear, glow, get now() { return left(act); }, get on() { return !!T[0] && !T[0].gone; } };
})();
