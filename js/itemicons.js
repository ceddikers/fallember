'use strict';
// Item pictures and who each thing is for (2026-12-13). The user: "it's a bit.. hard to tell what item is what honestly. can
// we make it more clear what item is what type/for who/etc." A list used to be a name after one to five gems: "Talon Rapier"
// is the hero's, "Crest Sabre" the duelist's, and nothing said so. Now every item has a small picture in front of its name:
//   a weapon is its fighter's own kind (sword, grimoire, rapier, bow, lantern) on a tile of their colour; armor and charms,
//   which anyone can equip, are on a plain tile; a blueprint is the same picture in white on blue; a relic is on gold;
//   a material is drawn as what it is, in the colours of the monster it comes from.
// The gems (how rare) come after the name, so names line up. itemLabel draws all of it; itemFor says the same in words.
// New gear needs nothing here. A new material gets its shape from its name (MAT_SHAPE) and its colours from its monster.

const IT_ART = {
  rivalsword: '..........yy/.........ywy/........ywwo/.......ywwo./......ywwo../.o...ywwo.../.oo.ywwo..../..ooywo...../...owo....../..bo.ooo..../.Bb....oo.../oB..........',          // (the rival's: broad, gold, a white heart, a curled guard: js/rivalsword.js)
  sword: '.........ww/........wls/.......wls./......wls../.....wls.../.o..wls..../.oowls...../..ooo....../..Coo....../.C..o....../C..........',
  book: 'CCCCCCCCC../CcccccccCw./CccyyyccCl./CcyoooycCw./CcyoCoycCl./CcyoooycCw./CccyyyccCl./CcccccccCw./CCCCCCCCCl./DDDDDDDDDD./.wlwlwlwl..',
  rapier: '..........w/.........wl/........wl./.......wl../......wl.../.yy..wl..../y..ywl...../y...y....../.yoo.y...../.C.yy....../C..........',
  bow: '..CCCC...../..w..cC..../..w...cC.../..w....C.../..w....cC../llllllllwww/..w....cC../..w....C.../..w...cC.../..w..cC..../..CCCC.....',
  lantern: '....oo...../...o..o..../....oo...../..oooooo.../..oyccyo.../..occcco.../..ocwwco.../..occcco.../..oyccyo.../..oooooo.../...o..o....',
  gun: '.........../.sssssssss./slllllllllw/.ssssssss../..sddds..../.bbsds...../bbb.s....../bb........./bb.........',
  coat: '..CC...CC../.CcCCCCCcC./CccCcccCccC/CcCCcccCCcC/CC.CcccC.CC/C..CcccC..C/...CyyyC.../...CcccC.../..CccDccC../..CccDccC../..CCC.CCC..',
  charm: '.y.......y./y.........y/y.........y/.y.......y./..y.....y../...yyyyy.../....CCC..../...CcccC.../...CcwcC.../...CcccC.../....CCC....',
  hide: '.CC.....CC./CccCCCCCccC/.CcccccccC./..CcccccC../..CcDcDcC../..CcccccC../..CcDcDcC../.CcccccccC./CccCCCCCccC/.CC..C..CC./.....C.....',
  cloth: '.CCCCCCCCC./.CwccccccC./.CcccccccC./.CcDDDDDcC./.CcccccccC./.CcDDDDDcC./.CcccccCcC./.CccccC.CC./.CcccC...C./.CCCC......',
  tusk: '........CC./.......CcC./......CcC../.....CwcC../....CwcC.../...CwccC.../..CwccC..../.CwccDC..../CcccDC...../CccDC....../.CCC.......',
  feather: '........CC./......CCcC./.....CccwC./....CccwcC./...CccwcC../...CcwccC../..CcwccC.../..CwccC..../..wCCC...../.w........./w..........',
  stone: '...CCCC..../..CcccCC.../.CccwccCC../.CcwccccDC./CcccccccDC./CccccccDDC./CcccccDDDC./.CDDDDDDC../..CCCCCC...',
  scale: '..CCCCCCC../.CcwcccccC./CcwcccccccC/CcwccccccDC/CccccccccDC/.CccccccDC./.CDcccccDC./..CDcccDC../...CDcDC.../....CDC..../.....C.....',
  plate: 'CCCCCCCCCCC/CwwwwwwwwwC/CwDcccccDcC/CwcccccccDC/CwcccccccDC/CwcccccccDC/CwDcccccDDC/CDDDDDDDDDC/CCCCCCCCCCC',
  coil: '...CCCCC.../..Cc...cC../.Cc..CC.cC./.C..Cc.C.C./.C..C..C.C./.Cc.cC..cC./..Cc..cCC../...CCCCC.../....c....../.....cCC.../........C..',
  heart: '..CC...CC../.CccC.CccC./CcwccCccccC/CcwcccccccC/CccccccccDC/.CccccccDC./..CccccDC../...CccDC.../....CDC..../.....C.....',
  gem: '....CCC..../...CcwcC.../..CcwccDC../.CcwccccDC./CCCCCCCCCCC/.CcccccDDC./..CcccDDC../...CccDC.../....CDC..../.....C.....',
  orb: '...CCCCC.../..CcccccC../.CcwwccccC./CcwwccccccC/CcwcccccccC/CccccccccDC/CccccccccDC/.CccccccDC./..CcccDDC../...CCCCC...',
  eye: '...CCCCC.../..CwwwwwC../.CwwcccwwC./CwwccDccwwC/CwwcDDDcwwC/CwwccDccwwC/.CwwcccwwC./..CwwwwwC../...CCCCC...',
  flame: '.....C...../....CC...../....CcC..../...CccC.C../..CcccCCC../..CcccccC../.CccywccC../.CcywwccC../.CcywwycC../..CcyycC.../...CCCC....',
  flake: '.....c...../.c..ccc..c./..c..c..c../...c.c.c.../.c..ccc..c./cccccwccccc/.c..ccc..c./...c.c.c.../..c..c..c../.c..ccc..c./.....c.....',
  bolt: '......ccc../.....ccc.../....ccc..../...cccc..../..cccccccc./.....ccww../....cww..../...cww...../..cw......./.cw........',
  mote: '.....w...../.....c...../..c..c..c../...cwwwc.../...wwwww.../wccwwwwwccw/...wwwww.../...cwwwc.../..c..c..c../.....c...../.....w.....',
  coin: '...CCCCC.../..CwwcccC../.CwcccccDC./CwccDDDccDC/CwccD.DccDC/CcccDDDccDC/.CcccccDDC./..CccDDDC../...CCCCC...',
  pot: '..CCCCCCC../...CcccC.../..CcccccC../.CcwccccDC./CcwccccccDC/CcwccccccDC/CccccccccDC/.CccccccDC./..CCCCCCC..',
  dial: '....yyy..../....oDo..../..oooyooo../.oCcwwwcCo./oCcccycccCo/oDcccyccwDo/yDcccyyycDy/oDcccccccDo/.oDcccccDo./..oDDDDDo../...ooyoo...',
  mantle: '...CC.CC.../..CccDccC../.CcwcycccC./CcccyoycccC/CccDDyDDccC/.CcDcccDcC./.CcDcccDcC./.CcDcccDcC./CcDDcccDDcC/CccDDcDDccC/yyyoyyyoyyy',
  bell: '.....C...../....CCC..../...CcwcC.../...CwccC.../..CcwcccC../..CwccccC../..CwcccDC../.CcwcccDDC./CCCCCCCCCCC/....CDC....',
  brush: '.........cc/........ccC/.......ooC./......bo.../.....bb..../....bb...../...bb....../..bb......./.BB......../BB.........',
  mask: '..CCCCCCC../.CwccccccC./.CcccccccC./.CDDDcDDDC./.CcDccDccC./.CcccDcccC./.CccDDcccC./..CcccccC../...CDDC..../....CC.....',
  crest: 'yyyyyyyyyyy/yCCCCCCCCCy/yCcwcccccCy/yCwcyyyccCy/yCccyyyccCy/.yCccyccCy./.yCccccDCy./..yCccDCy../...yCDCy.../....yyy....',
};
// [C: its edge, c: its face, D: its shade]
const IT_WHO = { hero: ['#d8483a', '#ff8a6a', '#8a2420', '#4a1614'], mage: ['#d86a94', '#ffb0cc', '#8a3a5a', '#4a1c32'], duelist: ['#9a62f0', '#d4b8ff', '#5a2cb0', '#2c1858'], archer: ['#5aa83a', '#b0e07a', '#2e6a24', '#183a16'], healer: ['#d89a30', '#ffe08c', '#8a5a1a', '#46300e'] };
const IT_FROM = {
  tusker: ['#7a4a2a', '#b8834e', '#5a3420'], duskwing: ['#6a3a7a', '#b07ac0', '#44244e'], golem: ['#5a6a86', '#a0b4cc', '#3c4860'], shellbeast: ['#1f7a80', '#6accc4', '#14505a'], quickscale: ['#8a9ab4', '#e4ecf8', '#5c6a84'],
  smith: ['#a04a1c', '#e88a3c', '#6a2c12'], pilgrim: ['#5c5a66', '#a09ca8', '#3c3a46'], stormdancer: ['#a03a8a', '#f08ac8', '#6a2060'], drake: ['#9a2a20', '#e8664a', '#641812'], tamer: ['#8a6a4a', '#d8c09a', '#5a4430'], ashmother: ['#5a5560', '#a8a0ac', '#3a3640'],
  ashpainter: ['#a0641c', '#e8b04a', '#6a3e10'], cloudeel: ['#2c5aa8', '#7ab4f0', '#1c3a70'], thknight: ['#6a5a50', '#b09a88', '#463a34'], hoard: ['#a87a1a', '#ffd25a', '#70500e'], lancer: ['#3a7a4a', '#8ad09a', '#24502e'], jackal: ['#a0501c', '#e8944a', '#6a3010'],
  beetle: ['#4a3a44', '#9a7a84', '#2e2229'], kite: ['#2a8aa0', '#8ae4f0', '#1a5a6a'], ram: ['#a08a3a', '#f0e090', '#6a5a20'], whelp: ['#b03a30', '#ff9a80', '#742018'], rodbearer: ['#a8602c', '#f0a868', '#703c18'], ashwalker: ['#8a5a44', '#d09a7c', '#5c3a2c'],
};
const IT_OWN = { emberShard: ['gem', '#c8401c', '#ff9a4a', '#7a2010'], frostBloom: ['flake', '#2a9aa8', '#b8f4ff', '#2a6a80'], stormGlass: ['bolt', '#8a50f0', '#c8a0ff', '#5a2cb0'], lightMote: ['mote', '#d8a030', '#ffe08c', '#8a5a1a'], bossTrophy: ['crest', '#1f7a80', '#6accc4', '#14505a'],
  heartstone: ['heart', '#b0203a', '#ff6a7a', '#701024'], firstFlame: ['flame', '#d8401c', '#ff9a3a', '#8a2010'], dragonCoal: ['flame', '#3a2430', '#8a3a3a', '#241420'], runeCore: ['orb', '#3a6ad0', '#8ac0ff', '#24449a'], thunderCore: ['orb', '#a08a3a', '#fff0a0', '#6a5a20'], firstSpark: ['flame', '#b03a30', '#ff9a6a', '#742018'],
  redCrest: ['feather', '#a82430', '#ff6a6a', '#701420'], swordSplinter: ['sword'], hollowPoint: ['tusk'] };
const MAT_SHAPE = [[/heart/i, 'heart'], [/eye/i, 'eye'], [/feather|plume/i, 'feather'], [/hide|pelt|leather|skin|wool|ear$/i, 'hide'], [/cloth|silk|rag|banner/i, 'cloth'], [/mask/i, 'mask'], [/tusk|horn|talon|fang|tooth|spike|barb|bone|ivory|edge/i, 'tusk'], [/scale/i, 'scale'], [/plate|band/i, 'plate'],
  [/rope|cord|wire|chain|whisker|tail/i, 'coil'], [/bead|pearl|core/i, 'orb'], [/bolt/i, 'bolt'], [/bell/i, 'bell'], [/pot|cup|vial/i, 'pot'], [/coin/i, 'coin'], [/brush/i, 'brush'], [/glass|shard/i, 'gem'], [/stone|chip/i, 'stone']];
const IT_GEAR = { hero: 'sword', mage: 'book', duelist: 'rapier', archer: 'bow', healer: 'lantern' }, IT_SPECIAL = { tempoDial: 'dial', partingMantle: 'mantle', dawnChime: 'bell', rivalSword: 'rivalsword', sixer: 'gun', longBrush: 'brush', oathbell: 'bell', clayMask: 'mask', ivoryBell: 'bell', jackalEye: 'eye' };

const IT_PAL = { tempoDial: ['#357ab7', '#72d9f1', '#193065'], partingMantle: ['#804677', '#df8dba', '#4f285b'], dawnChime: ['#d94832', '#ffd05e', '#9c302f'], rallyCoat: ['#236568', '#70d8c0', '#163e54'] };          // a piece with its own colours: [edge, face, shade] (js/gear-trophies.js)
const gearOfItem = id => (GEAR[id] ? GEAR[id] : ITEMS[id] && ITEMS[id].gear ? GEAR[ITEMS[id].gear] : null);
// whose a piece is: a fighter's kind, or null for anyone
const gearWho = G => (G.slot === 'weapon' ? G.who || 'hero' : G.who || null);
// what an item is and who it is for: { kind: 'Grimoire', who: 'mage' | null, text, col }
function itemFor(id) {
  const G = gearOfItem(id), I = ITEMS[id];
  if (!G) { const t = !I ? '' : I.kind === 'part' ? 'Material' : I.kind === 'essence' ? 'Essence' : I.kind === 'trophy' ? 'Boss trophy' : 'Material'; return { kind: t, who: null, text: t, col: HY.dim }; }
  const who = gearWho(G), kind = slotName(G), pre = I && I.kind === 'print' ? 'Blueprint: ' : I && I.kind === 'relic' ? 'Relic: ' : '';
  return { kind, who, text: pre + (who ? KITS[who].name + "'s " + kind.toLowerCase() : kind + ' for anyone'), col: who ? IT_WHO[who][1] : '#c8c0d4' };
}
// the order lists of gear keep: each fighter's weapons together
const whoAt = id => Math.max(0, PARTY_KINDS.indexOf(gearWho(GEAR[id])));
// The tile carries rarity. Its small, centered notches can also be counted
// without distinguishing the warm colors. Names and right-hand tags stay clear.
const itemTierInk = rar => rar === 1 ? '#af9f91' : RARITY[rar].col;
// Give the inventory miniature the same metals, leather, glass and trim as
// the in-hand rig. Keep dedicated silhouettes for special pieces.
function weaponMiniature(id, C, art) {
  const L = typeof WEAPON_LOOKS !== 'undefined' && WEAPON_LOOKS[id];
  if (!L || IT_SPECIAL[id]) return;
  const main = L.steel || L.cover || L.wood, trim = L.guardC || L.trim || L.brass || L.tips || L.guard;
  if (Array.isArray(main)) {
    [C.D, C.C, C.c, C.l] = main;
    C.s = main[2]; C.w = main[3] || '#fff4d8';
    if (art === 'sword' || art === 'rapier') { C.l = main[2]; C.s = main[1]; }
  }
  if (Array.isArray(trim)) { C.o = trim[2]; C.y = trim[3] || trim[2]; }
  if (L.lamp) { C.c = L.lamp[1]; C.w = L.lamp[3]; C.y = L.lamp[2]; }
  const rows = IT_ART[art].split('/').map(r => r.split(''));
  const dot = (x, y, color) => { if (rows[y] && x >= 0 && x < rows[y].length) rows[y][x] = color; };
  if (art === 'sword' || art === 'rapier') {
    const X = L.x || [];
    if (L.maul || X.includes('nobSlab') || L.blade === 'slab') {
      for (let i = 0; i < 4; i++) for (let j = -2; j <= 2; j++) dot(8-i+j, 1+i+j, j < 0 ? 'l' : 's');
    }
    if (L.guard === 'bar' || L.guard === 'swept' || X.includes('wings')) {
      for (let i = 0; i < 6; i++) dot(i+1, i+5, i%2 ? 'o' : 'y');
    }
    if (X.includes('hook') || X.includes('a4hook') || X.includes('cqHook')) { dot(9,0,'l'); dot(8,0,'l'); dot(8,1,'s'); }
    if (X.includes('spikes') || X.includes('a4ribs') || X.includes('a4nails')) for (let i = 2; i < 6; i += 2) { dot(8-i,i,'l'); dot(11-i,i,'c'); }
    if (X.includes('a5scope')) for (let i=0;i<4;i++) dot(7+i,i,'y');
    if (L.ribbon) { dot(1,8,'r'); dot(0,8,'r'); dot(0,7,'r'); }
    if (L.blade === 'tri') for(let i=4;i<7;i++) dot(9-i,i,'l');
  } else if (art === 'book') {
    if (L.corners !== 'none') for (const x of [0,8]) for(const y of [0,8]) dot(x,y,'y');
    if (L.shape === 'shard' || L.shape === 'star') for (let i=1;i<8;i++) { dot(i,4,'o'); dot(4,i,'y'); }
    if (L.x?.includes('strap')) for(let i=0;i<10;i++) dot(i,4,i===8?'y':'C');
  } else if (art === 'bow') {
    C.l = L.tips?.[3] || C.l;
    if (L.len > 13) for(const y of [0,10]) { dot(6,y,'o'); dot(7,y,'y'); }
    if (L.x?.length) for(const y of [2,8]) dot(8,y,'y');
  } else if (art === 'lantern') {
    if (['round','heart','bell','star'].includes(L.cage)) for(const x of [2,7]) for(const y of [3,9]) dot(x,y,'.');
    if (L.bells) for (const x of [1,8]) dot(x,9,'y');
    if (L.cage === 'house') for (const x of [1,8]) { dot(x,4,'o'); dot(x,9,'o'); }
    if (L.cage === 'tin') { dot(4,3,'y'); dot(5,3,'y'); dot(4,9,'y'); dot(5,9,'y'); }
  }
  return rows.map(r=>r.join(''));
}
const itCache = {};
// the picture on its own (tile false) or on its tile, n times its size: a canvas
function itemArt(id, tile, n = 1) {
  const key = id + (tile ? '+' : '') + n; if (itCache[key]) return itCache[key];
  const G = gearOfItem(id), I = ITEMS[id], rar = G ? G.rar : I ? I.rar : 1, who = G && gearWho(G), print = I && I.kind === 'print', relic = (G && G.relic) || (I && I.kind === 'relic');
  let art, P;
  if (G) {
    const gid = GEAR[id] ? id : I.gear; art = IT_SPECIAL[gid] || (G.slot === 'weapon' ? IT_GEAR[who] : G.slot === 'armor' ? 'coat' : 'charm');
    P = IT_PAL[gid] || (G.slot === 'weapon' ? IT_WHO[who] : [['#6a5a50', '#a8927e', '#46382f'], ['#8a5428', '#d08a4a', '#5c3416'], ['#a07a28', '#ecc860', '#6c5016'], ['#7a86a8', '#e0e8fa', '#505a78'], ['#a02430', '#ff6a70', '#6a121c']][rar - 1]);
  } else {
    const O = IT_OWN[id] || []; art = O[0] || (MAT_SHAPE.find(q => q[0].test(I.name)) || [0, 'stone'])[1]; P = O[1] ? O.slice(1) : IT_FROM[I.from] || ['#6a5a50', '#b8a08a', '#46382f'];
  }
  const C = { w: '#ffffff', l: '#d4dcea', s: '#8e9ab4', d: '#4e5870', y: '#ffe08c', o: '#d89a30', b: '#9a6238', B: '#5a3420', u: '#7cc0ee', U: '#2f78b0', r: '#e8584c', g: '#7af0a0', C: P[0], c: P[1], D: P[2] };
  const R = (G && G.slot === 'weapon' && weaponMiniature(GEAR[id] ? id : I.gear, C, art)) || IT_ART[art].split('/'), h = R.length, w = Math.max(...R.map(r => r.length)), S = 15, [c, g] = mk(S * n, S * n), px = (x, y, k) => { g.fillStyle = k; g.fillRect(x * n, y * n, n, n); };
  if (tile) {
    const bg = print ? '#1c3c78' : relic ? '#6a4c14' : who ? IT_WHO[who][3] : '#2a2430', rim = print ? '#8ab8ff' : itemTierInk(rar);
    g.fillStyle = INK; g.fillRect(0, 0, S * n, S * n); g.fillStyle = rim; g.fillRect(n, 0, (S - 2) * n, S * n); g.fillRect(0, n, S * n, (S - 2) * n); g.fillStyle = bg; g.fillRect(n, n, (S - 2) * n, (S - 2) * n);
  }
  const x0 = Math.round((S - w) / 2), y0 = Math.round((S - h) / 2), on = (i, j) => R[j] && R[j][i] && R[j][i] !== '.';
  if (!print) for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) if (!on(i, j) && (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)) && (!tile || (x0 + i > 0 && x0 + i < S - 1 && y0 + j > 0 && y0 + j < S - 1))) px(x0 + i, y0 + j, INK);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (on(i, j)) px(x0 + i, y0 + j, print ? (/[wlycso]/.test(R[j][i]) ? '#ffffff' : '#8ab8ff') : C[R[j][i]]);
  if (tile) {
    const left = 8 - rar;
    for (let i = 1; i < 14; i++) { px(i, 13, INK); px(i, 14, INK); }
    for (let i = 0; i < rar; i++) {
      px(left + 2 * i, 13, itemTierInk(rar));
      px(left + 2 * i, 14, itemTierInk(rar));
    }
  }
  return (itCache[key] = c);
}
// An item's icon, rarity marks and name. y: the name's baseline. o: { tile, col, text, lv, gems: false, edge, dim }.
// Returns how wide it came out.
const IT_W = 18;
function itemLabel(id, x, y, o = {}) {
  const G = gearOfItem(id), I = ITEMS[id], rar = G ? G.rar : I.rar, name = o.text || (GEAR[id] ? G.name : I.name) + gearSuffix(o.lv), g = UI.g;
  if (o.dim) { g.save(); g.globalAlpha *= 0.45; } g.drawImage(itemArt(id, o.tile), Math.round(x) - 1, Math.round(y) - 11); if (o.dim) g.restore();
  // Untiled materials have room for a short rarity stripe under the icon.
  if (!o.tile && o.gems !== false && !o.dim) {
    for (let j = 0; j < rar; j++) uiPx(Math.round(x) + 7 - rar + j * 2, y + 3, itemTierInk(rar));
  }
  const suffix = o.text ? '' : gearSuffix(o.lv);
  let label = name;
  if (o.maxWidth && uiTextW(name) > o.maxWidth - IT_W) {
    let stem = suffix ? name.slice(0, -suffix.length) : name;
    while (stem && uiTextW(stem + '..' + suffix) > o.maxWidth - IT_W) stem = stem.slice(0, -1);
    label = stem.trimEnd() + '..' + suffix;
  }
  return IT_W + (uiText(label, x + IT_W, y, { color: o.col || HY.cream, edge: o.edge }) || uiTextW(label));
}
