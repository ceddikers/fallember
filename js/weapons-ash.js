'use strict';
// THE STEPPE'S WEAPONS (plan 27 section 7, "Gear: ten weapons"; 2026-12-10, the user: "new weapons and their designs
// should be created too for all the characters using plans"). Two for each fighter: one made from acts 1 and 2's parts
// (rarity 3 or 4), one from Dragon's Coal (rarity 5, the dragon's core). Each a new outline, never a recolour.
// Here: the gear, the looks, and the new parts the looks need (wrapping weapons.js's drawers). Their effects in the
// fight come after the user has seen the shapes (plan 27 step 14: "Weapon shapes on a sheet").
// Nothing here touches the page at load: tools/check.js may load it.

if (typeof ITEMS !== 'undefined' && !ITEMS.dragonCoal) ITEMS.dragonCoal = { name: "Dragon's Coal", rar: 5, kind: 'core' };

const ASH_WEAPONS = {
  // ---- the hero
  herdersEdge: { name: "Herder's Edge", slot: 'weapon', rar: 3, stat: { str: 20, mag: 6 },
    fx: { burnLonger: 1 }, text: 'Burn he puts on an enemy lasts 1 turn longer.', fx5: { burnLonger: 2 }, text5: 'Burn he puts on an enemy lasts 2 turns longer.',
    needs: [['herdersCord', 1], ['burntCloth', 3], ['coalTooth', 2]], embers: 220 },
  hollowbrand: { name: 'Hollowbrand', slot: 'weapon', rar: 5, stat: { str: 36, mag: 18, crit: 4 },
    fx: { kindleBurn: 1 }, text: 'While he is Kindled, each of his cuts puts Burn on the enemy.', fx5: { kindleBurn: 2 }, text5: 'While he is Kindled, each of his cuts puts 2 Burn on the enemy.',
    needs: [['dragonCoal', 1], ['firstSpark', 2], ['milkFang', 2]], embers: 420 },
  // ---- the mage
  glassFolio: { name: 'Glass Folio', slot: 'weapon', who: 'mage', rar: 3, stat: { mag: 22, crit: 4 },
    fx: { stormMark: 0.25 }, text: 'Her storm spells leave a mark. Her next spell on that enemy does 25% more.', fx5: { stormMark: 0.4 }, text5: 'Her storm spells leave a mark. Her next spell on that enemy does 40% more.',
    needs: [['stormBarb', 1], ['glassEye', 1], ['kiteSkin', 2]], embers: 220 },
  ashAtlas: { name: 'The Ash Atlas', slot: 'weapon', who: 'mage', rar: 5, stat: { mag: 38, res: 10 },
    fx: { freeSkill: 1 }, text: 'Her first spell each fight costs no Focus.', fx5: { freeSkill: 1, startFocus: 1 }, text5: 'Her first spell each fight costs no Focus, and she starts with 1 more Focus.',
    needs: [['dragonCoal', 1], ['maskShard', 2], ['herdersCord', 1]], embers: 420 },
  // ---- the duelist
  wirepoint: { name: 'Wirepoint', slot: 'weapon', who: 'duelist', rar: 3, stat: { str: 20, spd: 2, crit: 4 },
    fx: { parrySpark: 1.5 }, text: 'His clean blocks send a spark back at the attacker, for 150% of what the hit would have done.', fx5: { parrySpark: 2.2 }, text5: 'His clean blocks send a spark back at the attacker, for 220% of what the hit would have done.',
    needs: [['copperWire', 3], ['wireTail', 2], ['stormBarb', 1]], embers: 220 },
  coalNeedle: { name: 'Coal Needle', slot: 'weapon', who: 'duelist', rar: 5, stat: { str: 34, crit: 10 },
    fx: { markBurn: 1 }, text: 'When he spends Marks, the enemy also gets 1 Burn.', fx5: { markBurn: 2 }, text5: 'When he spends Marks, the enemy also gets 2 Burn.',
    needs: [['dragonCoal', 1], ['coalTooth', 2], ['emberEye', 1]], embers: 420 },
  // ---- the archer
  ramhornBow: { name: 'Ramhorn Bow', slot: 'weapon', who: 'archer', rar: 3, stat: { str: 21, def: 4 },
    fx: { chargeStag: 1.3 }, text: 'A full charge fills the stagger bar 30% more.', fx5: { chargeStag: 1.5 }, text5: 'A full charge fills the stagger bar 50% more.',
    needs: [['splitHorn', 2], ['chargedWool', 3], ['thunderCore', 1]], embers: 220 },
  pinionBow: { name: 'Pinion Bow', slot: 'weapon', who: 'archer', rar: 5, stat: { str: 36, crit: 8 },
    fx: { secondMark: 1 }, text: 'She can hold her shot a little longer for a second mark, and a second hit.', fx5: { secondMark: 1.5 }, text5: 'She can hold her shot longer for a second mark, and a stronger second hit.',
    needs: [['dragonCoal', 1], ['stormBarb', 2], ['kiteSkin', 2]], embers: 420 },
  // ---- the healer
  stormLamp: { name: 'Storm Lamp', slot: 'weapon', who: 'healer', rar: 3, stat: { mag: 20, res: 6 },
    fx: { songGround: 1 }, text: 'Her songs take 1 Static off each of the party.', fx5: { songGround: 2 }, text5: 'Her songs take 2 Static off each of the party.',
    needs: [['copperWire', 2], ['glassEye', 1], ['wireTail', 3]], embers: 220 },
  hearthLantern: { name: 'Hearth Lantern', slot: 'weapon', who: 'healer', rar: 5, stat: { mag: 36, hp: 80 },
    fx: { healRegen: 2 }, text: 'Her heals leave Regen for 2 turns.', fx5: { healRegen: 3 }, text5: 'Her heals leave Regen for 3 turns.',
    needs: [['dragonCoal', 1], ['softScale', 3], ['firstSpark', 1]], embers: 420 },
};
if (typeof GEAR !== 'undefined') {
  Object.assign(GEAR, ASH_WEAPONS);
  if (typeof ITEMS !== 'undefined') for (const id in ASH_WEAPONS) ITEMS['bp_' + id] = { name: 'Blueprint: ' + ASH_WEAPONS[id].name, rar: ASH_WEAPONS[id].rar, kind: 'print', gear: id };
}

// ---------------------------------------------------------------- their looks
if (typeof WEAPON_LOOKS !== 'undefined') Object.assign(WEAPON_LOOKS, {
  // Herder's Edge: long and single-edged, the back straight, the edge swelling toward the tip; a small hook turned back
  // near the tip, like a herder's crook; a cord wound round the grip with its end hanging
  herdersEdge: { blade: { half: [[0, 1.0, 1.0], [0.05, 1.5, 1.0], [0.5, 2.0, 1.0], [0.8, 2.4, 1.0], [0.92, 1.8, 1.0], [1, 0.2, 1.0]], core: [0.1, 0.7] },
    steel: ['#141010', '#4a3e36', '#a8988a', '#f4ece0'], guard: ['#2a1c12', '#5a4028', '#9a7448'], grip: '#3a2a1a', soul: ['#7a2a10', '#d86a2a', '#ffc890'], x: ['hook', 'cord'] },
  // Hollowbrand: wide and heavy, square-shouldered, a coal set in the flat near the guard and lit from inside, cracks
  // running out from it along the blade
  hollowbrand: { blade: { half: [[0, 1.4], [0.05, 2.8], [0.7, 2.9], [0.86, 2.6], [0.95, 1.6], [1, 0.4]], core: [0.08, 0.9] },
    steel: ['#0a0606', '#2a1a16', '#6a4a3e', '#e8c8a8'], guard: ['#1a0c08', '#4a2014', '#a04a24'], grip: '#1a0c08', soul: ['#a02a08', '#ff7a1a', '#fff0b0'], glow: '#ff7a2a', aura: 'embers', x: ['coal'] },
  // Glass Folio: a thin cover of lightning glass, clear-ish, branching cracks of light frozen inside it; copper corners
  glassFolio: { cover: ['#1a2030', '#3a5068', '#8aa8c8', '#e0f0ff'], trim: ['#4a2a14', '#9a5a2a', '#e09a5a', '#ffe0b0'], corners: 'caps', emblem: 'none',
    crystal: ['#4a5aaa', '#a8b8ff', '#f0f4ff', '#ffffff'], page: ['#6a7a90', '#a8b8cc', '#dce8f4', '#ffffff'], shape: 'slab', x: ['fulgurite'] },
  // The Ash Atlas: tall and thin, ash-grey, a map burnt into the cover (a road of dark lines and a red dot where the
  // dragon is), tied with a cord
  ashAtlas: { cover: ['#1a1614', '#3a3230', '#6a5e58', '#a09488'], trim: ['#2a1a12', '#5a3a24', '#8a6040', '#c8946a'], corners: 'none', emblem: 'none',
    crystal: ['#8a1a10', '#ff5a2a', '#ffc080', '#ffffff'], page: ['#7a6a5a', '#b0a08c', '#d8ccb8', '#f4ecdc'], shape: 'tall', w: 0.82, h: 1.24, x: ['map', 'tabs'] },
  // Wirepoint: a thin straight blade with copper wire wound up it in a spiral, the guard a ring of wire
  wirepoint: { len: 27, w: 0.9, blade: 'straight', guard: 'ring', steel: ['#1a1a20', '#5a5e68', '#b8c0cc', '#ffffff'], guardC: ['#3a1a0a', '#8a4a1a', '#e08a3a', '#ffd8a0'],
    core: ['#3a4aa0', '#8aa8ff', '#e0ecff', '#ffffff'], x: ['wire'] },
  // Coal Needle: a black needle with a red-hot edge, a little smoke off the tip, the guard a cup of cracked black iron
  coalNeedle: { len: 28, w: 0.85, blade: 'needle', guard: 'cup', steel: ['#060404', '#1a1210', '#3a2a24', '#6a4a3a'], guardC: ['#0a0808', '#2a2220', '#5a4a44', '#9a8478'],
    core: ['#7a1a08', '#e8501a', '#ffb050', '#fff0c0'], glow: '#ff6a2a', aura: 'embers', x: ['hotEdge'] },
  // Ramhorn Bow: two curled ram's horns for limbs, ridged, the tips curling right round; a wool wrap at the grip
  ramhornBow: { wood: ['#2a2018', '#6a5a46', '#b0a080', '#e8dcc0'], tips: ['#2a2018', '#6a5a46', '#b0a080', '#e8dcc0'], grip: ['#5a5a6a', '#9a9aaa', '#d8d8e4', '#ffffff'],
    len: 12, bend: 3.0, x: ['horns'] },
  // Pinion Bow: dark and long, one great flight feather laid along the back of each limb, its tip past the bow's
  pinionBow: { wood: ['#0e0c14', '#2a2434', '#4a4058', '#7a6e8a'], tips: ['#3a3a4a', '#8a8ca0', '#d8dce8', '#ffffff'], grip: ['#1a3a4a', '#3a7a8a', '#8ad8e8', '#e0ffff'],
    len: 14, bend: 2.2, glow: '#9ad8ff', x: ['pinion'] },
  // Storm Lamp: the lamp in a tall cage of copper wire, a glass bulb inside, a fork for a crook
  stormLamp: { wood: ['#2a2018', '#5a4632', '#8a7050', '#b89a70'], brass: ['#3a1a0a', '#8a4a1a', '#e08a3a', '#ffd8a0'], lamp: ['#4a4aa0', '#9aa8ff', '#e8f0ff', '#ffffff'],
    cage: 'wire', crook: 'fork', bells: 0 },
  // Hearth Lantern: a round iron pot of coals hung on a short chain, grille holes glowing, a yoke for a crook
  hearthLantern: { wood: ['#1a1210', '#3a2a22', '#5e4a3a', '#8a7058'], brass: ['#0e0a08', '#2e2420', '#5a4a40', '#8a786a'], lamp: ['#a02a08', '#ff7a1a', '#ffd070', '#fff4d0'],
    cage: 'hearth', crook: 'yoke', bells: 0, glow: '#ff8a3a' },
});

// ---------------------------------------------------------------- the new parts they need
// The hero's sword: a hook near the tip, a cord on the grip, a coal in the flat (on top of lookSwordX, same frame)
if (typeof lookSwordX === 'function') {
  const sx0 = lookSwordX;
  lookSwordX = function (H, T, P) {
    sx0(H, T, P);
    const X = P.lookX; if (!X) return;
    const dx = T.x - H.x, dy = T.y - H.y, L = Math.hypot(dx, dy) || 1; if (L <= 9) return;
    const ux = dx / L, uy = dy / L, at = (d, w = 0) => ({ x: H.x + ux * d - uy * w, y: H.y + uy * d + ux * w }), g0 = 1.8, q = k => g0 + Math.max(1.5, L - g0) * k;
    const K = P.lookR, S = K.s, G = K.g, C = K.c;
    for (const f of X) {
      prPart();
      if (f === 'hook') { prCap(at(q(0.84), -1.0), at(q(0.8), -3.4), 0.9, 0.7, S); prCap(at(q(0.8), -3.4), at(q(0.74), -3.0), 0.7, 0.3, S); prDot(at(q(0.8), -3.6), S.h); }
      else if (f === 'cord') { for (const k of [-0.4, -1.2, -2.0]) prLine(at(k, -1.2), at(k + 0.5, 1.2), G.l, true); const e = at(-2.6, 1); prCap(e, { x: e.x - 0.6, y: e.y + 3.4 }, 0.5, 0.4, G); prDot({ x: e.x - 0.8, y: e.y + 3.8 }, G.h); }
      else if (f === 'coal') {
        prEll(at(q(0.18)), 1.8, 1.8, C, 0.5); prDot(at(q(0.18)), C.h);
        for (const [k, w] of [[0.3, 1.2], [0.42, -0.8], [0.56, 0.9]]) prLine(at(q(0.22)), at(q(k), w), C.m, true);
      }
    }
  };
}
// The duelist's rapier: copper wire wound up the blade; a red-hot edge (on top of lookRapier)
if (typeof lookRapier === 'function') {
  const lr0 = lookRapier;
  lookRapier = function (at, L) {
    lr0(at, L);
    const X = L.x || [], len = L.len || 27, Co = L.core ? Looks.ramp(L.core) : null, W = Looks.ramp(L.guardC);
    for (const f of X) {
      prPart();
      if (f === 'wire') for (let k = 3; k < len - 3; k += 1.6) { prDot(at(k, ((k * 1.3) % 2 < 1 ? 1 : -1) * 0.9), (k * 1.3) % 2 < 1 ? W.l : W.d); }
      else if (f === 'hotEdge' && Co) { prLine(at(2), at(len - 0.5, 0.6), Co.m, true); prLine(at(len * 0.6, 0.6), at(len - 0.5, 0.6), Co.h, true); prDot(at(len + 0.6, -0.4), Co.l); }
    }
  };
}
// The mage's grimoire: lightning frozen in the glass; a map burnt into the cover (on top of lookBookX)
if (typeof lookBookX === 'function') {
  const bx0 = lookBookX;
  lookBookX = function (at, R, L, w, h, lit, open) {
    bx0(at, R, L, w, h, lit, open);
    const C = R.crystal, T = R.gold;
    for (const f of L.x || []) {
      prPart();
      if (f === 'fulgurite') { const a0 = open ? 0.6 : -0.8; prLine(at(a0, -h + 0.6), at(a0 + 1.2, -0.6), lit ? C.h : C.l, true); prLine(at(a0 + 1.2, -0.6), at(a0 + 0.2, 0.8), lit ? C.h : C.l, true); prLine(at(a0 + 0.2, 0.8), at(a0 + 1.4, h - 0.6), C.m, true); prLine(at(a0 + 1.2, -0.6), at(a0 + 2.4, 0.2), C.m, true); }
      else if (f === 'map' && !open) { prLine(at(-1.6, h - 0.8), at(-0.4, 0.6), T.d, true); prLine(at(-0.4, 0.6), at(0.6, -0.6), T.d, true); prLine(at(0.6, -0.6), at(1.2, -h + 1.2), T.d, true); prDot(at(1.2, -h + 1.0), lit ? C.h : C.m); prDot(at(-1.0, 0.4), T.m); prDot(at(0.8, 1.2), T.m); }
    }
  };
}
// The archer's bow: ram's horns for limbs (ridges and a curl past each tip); a great feather along each limb
if (typeof lookBow === 'function') {
  const lb0 = lookBow;
  lookBow = function (G, B, R, p) {
    const L = Looks.of('archer') || {}, X = L.x || [];
    const add = (a, ...vs) => vs.reduce((o, [v, k]) => ({ x: o.x + v.x * k, y: o.y + v.y * k }), a), mid = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }), u = B.u, g = G.handL;
    if (X.includes('pinion')) { const T = Looks.ramp(L.tips); for (const [m, tip, sd] of [[B.midA, B.tipA, -1], [B.midB, B.tipB, 1]]) { const d = { x: B.n.x * sd, y: B.n.y * sd }; prPart(); prCap(add(mid(g, m, 0.4), [u, -1.2]), add(tip, [u, -2.4], [d, 2.4]), 1.6, 0.4, T, 0.6); prLine(add(mid(g, m, 0.5), [u, -1.2]), add(tip, [u, -2.2], [d, 2.0]), T.h, true); } }
    lb0(G, B, R, p);
    if (X.includes('horns')) {
      const T = Looks.ramp(L.tips);
      for (const [m, tip, sd] of [[B.midA, B.tipA, -1], [B.midB, B.tipB, 1]]) {
        const d = { x: B.n.x * sd, y: B.n.y * sd };
        for (const k of [0.3, 0.6, 0.85]) prDot(mid(g, m, k), T.d);
        for (const k of [0.3, 0.65]) prDot(mid(m, tip, k), T.d);
        prPart(); const c1 = add(tip, [d, 1.0], [u, -1.6]), c2 = add(tip, [d, -0.4], [u, -2.6]);
        prCap(tip, c1, 1.1, 0.9, T, 0.6); prCap(c1, c2, 0.9, 0.5, T, 0.6); prDot(c2, T.h);
      }
    }
  };
}
// The healer's lantern: a tall cage of copper wire; a round pot of coals; a yoke crook (on top of lookLantern)
if (typeof lookLantern === 'function') {
  const ll0 = lookLantern;
  lookLantern = function (G, R, p) {
    ll0(G, R, p);
    const L = Looks.of('healer'); if (!L) return;
    const B = Looks.ramp(L.brass), lit = Looks.ramp(L.lamp), W = Looks.ramp(L.wood), g = clamp(p.glow, 0, 1), LR = g > 0.25 ? lit : R.dim, Lp = G.lamp, top = G.top;
    if (L.crook === 'yoke') { prPart(); prCap({ x: top.x - 2.4, y: top.y - 1.2 }, { x: top.x + 3.0, y: top.y - 1.8 }, 0.8, 0.8, W, 0.6); prDot({ x: top.x + 3.0, y: top.y - 1.8 }, W.h); }
    if (L.cage === 'wire') {
      prPart(); prEll({ x: Lp.x, y: Lp.y - 3.4 }, 1.4, 0.7, B); prEll({ x: Lp.x, y: Lp.y + 3.4 }, 1.6, 0.7, B);
      prPart(); prEll(Lp, 1.3, 2.4, LR, 0.4);
      for (let i = -3; i <= 3; i += 1.5) { prDot({ x: Lp.x - 2, y: Lp.y + i }, i % 3 ? B.d : B.l); prDot({ x: Lp.x + 2, y: Lp.y + i + 0.7 }, i % 3 ? B.l : B.d); }
      prDot(Lp, g > 0.7 ? LR.h : LR.l);
    } else if (L.cage === 'hearth') {
      prPart(); prEll({ x: Lp.x, y: Lp.y + 0.4 }, 2.8, 2.4, B, 0.4);
      prPart(); prEll({ x: Lp.x, y: Lp.y - 1.6 }, 2.2, 0.8, LR, 0.4);
      for (const [a, b] of [[-1.4, 0.6], [0, 1.4], [1.4, 0.6]]) prDot({ x: Lp.x + a, y: Lp.y + b }, g > 0.25 ? LR.l : B.l);
      prDot({ x: Lp.x, y: Lp.y - 1.8 }, g > 0.7 ? LR.h : LR.m);
    }
  };
}
