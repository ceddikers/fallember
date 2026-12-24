'use strict';
// WHAT AREA 5'S OPTIONAL BOSSES GIVE AS BOONS (docs/plan/76-area-5.md section 9.5; 2026-12-24). One to pick each time they are beaten: three from each of
// Fair and Foul (js/weatherhouse.js), the Model Maker (js/modelshop.js) and the Lodger (js/cellar.js). Their relics are in js/area5-gear.js. The rules run in node too.
Object.assign(FIGHT_MODS, {
  fairDay: 0,       // Set Fair: this much more from everyone while nobody on the field has a bad effect
  foulDay: 0,       // Here Comes the Rain: an enemy with a bad effect on it deals this much less
  sameBeam: 0,      // On the Same Beam: once a fight, whoever drops below this share of HP trades shares with whoever has the most
  inBottle: 0,      // In a Bottle: elites start with this much less HP
  keepDry: 0,       // Keep Dry: the first hit on each fighter, this much less
  smallParts: 0,    // Small Parts: an enemy below half HP deals this much less
  whiteQueen: 0,    // The White Queen: once a fight, whoever takes an enemy below half goes again
  pawnEnd: 0,       // To the End of the Board: on this turn of a fighter's, their ultimate fills
  mateInOne: 0,     // Mate in One: this much more to an enemy below MATE_AT of its HP
});
const MATE_AT = 0.2;
const A5_SECRET_BOONS = { fairfoul: ['fairDay', 'foulDay', 'sameBeam'], modeller: ['inBottle', 'keepDry', 'smallParts'], lodger: ['whiteQueen', 'pawnEnd', 'mateInOne'] };
if (typeof BOONS !== 'undefined') {
  const B = (own, name, text, mod) => ({ party: true, tier: 2, set: true, own, name, text, mod });
  Object.assign(BOONS, {
    fairDay:    B('FAIR AND FOUL', 'Set Fair', 'While nobody on the field has a bad effect, everyone deals 15% more damage.', { fairDay: 0.15 }),
    foulDay:    B('FAIR AND FOUL', 'Here Comes the Rain', 'Enemies with a bad effect on them deal 15% less damage.', { foulDay: 0.15 }),
    sameBeam:   B('FAIR AND FOUL', 'On the Same Beam', 'Once each fight, when a fighter drops below 30% HP, they trade HP with whoever has the most.', { sameBeam: 0.3 }),
    inBottle:   B('THE MODEL MAKER', 'In a Bottle', 'Elites start each fight with 25% less HP.', { inBottle: 0.25 }),
    keepDry:    B('THE MODEL MAKER', 'Keep Dry', 'The first hit each fighter takes in a fight deals 45% less damage.', { keepDry: 0.45 }),
    smallParts: B('THE MODEL MAKER', 'Small Parts', 'Enemies below half HP deal 20% less damage.', { smallParts: 0.2 }),
    whiteQueen: B('THE LODGER', 'The White Queen', 'Once each fight, whoever takes an enemy below half HP gets another turn right after.', { whiteQueen: 1 }),
    pawnEnd:    B('THE LODGER', 'To the End of the Board', "At the start of a fighter's 6th turn in a fight, their ultimate is ready.", { pawnEnd: 6 }),
    mateInOne:  B('THE LODGER', 'Mate in One', 'Attacks deal 60% more damage to enemies with less than 20% HP left.', { mateInOne: 0.6 }),
  });
}
if (typeof BOON_ICONS !== 'undefined') {
  const I = {
    // half a sun over a tidy cloud
    fairDay: ['.......y.......', '..y....y....y..', '...y.......y...', '.....fgggf.....', '....fgyyygf....', 'yy..gyyyyyg..yy', '....gyyyyyg....', '...wgyyyyygw...', '..wwwgyyygwww..', '.wwwwwwwwwwwww.', '.wwwwwwwwwwwws.', '..sssssssssss..', '...............', '...............', '...............'],
    // a cloud with rain under it
    foulDay: ['...............', '.....sss.......', '...ssssssss....', '..ssssssssss...', '.sssssSssssss..', '.sSSSSSSSSSSs..', '..SdddddddddS..', '...............', '..i..i...i..i..', '..I..I...I..I..', '...............', '....i...i...i..', '....I...I...I..', '..i...i...i....', '..I...I...I....'],
    // one beam, a warm end and a cold one
    sameBeam: ['...............', '..rr......II...', '.rrrr....IIII..', '.rrrr....IIII..', '..rr......II...', '.rrrr....IIII..', '.rrrr....IIII..', '.rrrr....IIII..', 'cbbbbbbbbbbbbc.', 'BBBBBBgBBBBBBB.', '......gg.......', '.....gggg......', '....gggggg.....', '...BBBBBBBB....', '...............'],
    // something much too big for the bottle it's in
    inBottle: ['...............', '...............', '..........mm...', '.mmmmmmm..mmBB.', 'miiiiiiimmmmbb.', 'mi.r...rimmmbb.', 'm..rrrrr.mmmbb.', 'm.rrwrwr.immbb.', 'm..rrrrr.mmmbb.', 'mI.r.r.rImmmbb.', '.mIIIIIIm.mmBB.', '..mmmmmm..mm...', '.bb....bb......', '.BBBBBBBB......', '...............'],
    // a cork, well in
    keepDry: ['.....bbbbb.....', '....cbbbbbB....', '....cbbBbbB....', '....cbbbbbB....', '..mmmmmmmmmmm..', '...miiiiiIm....', '...mi....Im....', '...mi....Im....', '..mi......Im...', '.mi...ff...Im..', '.mi..fyyf..Im..', '.mi..fyyf..Im..', '.mi...ff...Im..', '.mIIIIIIIIIIm..', '..mmmmmmmmmm...'],
    // tweezers, and what's in them
    smallParts: ['.ss.........ss.', '..ss.......ss..', '..sss.....sss..', '...ss.....ss...', '...sss...sss...', '....ss...ss....', '....sss.sss....', '.....ss.ss.....', '.....ss.ss.....', '......s.s......', '......sgs......', '.....ggGgg.....', '.....gG.Gg.....', '.....ggGgg.....', '......ggg......'],
    whiteQueen: ['.y.....y.....y.', '.w.....w.....w.', '.ww...www...ww.', '.wwn..www..nww.', '..wwnwwwwwnww..', '..wwwwwwwwwwn..', '...wwwwwwwwn...', '....nnnnnnn....', '....wwwwwwn....', '.....wwwwn.....', '.....wwwwn.....', '....wwwwwwn....', '...nnnnnnnnn...', '..wwwwwwwwwwn..', '..nnnnnnnnnnn..'],
    pawnEnd: ['...y...y...y...', '....y..y..y....', '......www......', '.....wwwwn.....', '.....wwwwn.....', '......wwn......', '.....wwwwn.....', '......wwn......', '......wwn......', '.....wwwwn.....', '....wwwwwwn....', '....nnnnnnn....', 'mmmnnnmmmnnnmmm', 'mmmnnnmmmnnnmmm', 'MMMNNNMMMNNNMMM'],
    // a king on his side
    mateInOne: ['...............', '...............', '...............', '..r.........r..', '...r.......r...', '...............', 'v...........vv.', 'vV.vvv.....vvV.', 'vvvvvvvvvvvvvV.', 'vvvvvvvvvvvvvV.', 'vV.vvV.....vvV.', 'V...........VV.', 'nnnmmmnnnmmmnnn', 'nnnmmmnnnmmmnnn', 'NNNMMMNNNMMMNNN'],
  };
  for (const id in I) { BOON_ICONS[id] = I[id].map(r => r.padEnd(15, '.').slice(0, 15)); if (typeof boonIconCache !== 'undefined') delete boonIconCache[id]; }
}
{
  const M = F => F.mods || {}, live = (F, s) => F.living(s).filter(u => !u.off), sick = u => !!u.fx && Object.keys(u.fx).some(id => u.fx[id] && FX[id] && FX[id].bad);
  const mf0 = makeFight; makeFight = function (def) {
    const F = mf0.apply(this, arguments), k = M(F).inBottle; if (k) for (const u of F.units) if (u.side === 'enemy' && KITS[u.kind].elite && !KITS[u.kind].boss) { u.hpMax = Math.max(1, Math.round(u.hpMax * (1 - k))); u.hp = Math.min(u.hp, u.hpMax); u.a5Bottled = true; }
    if (k && F.units.some(u => u.a5Bottled)) fightBoon(F, null, 'inBottle'); return F;
  };
  const tb0 = twBoost; twBoost = function (F, a, b, beat) {
    let k = tb0(F, a, b, beat); const u = a.actor, T = b.struckU || a.target, m = M(F), d = b.def; if (beat || !(d.str || d.mag)) return k;
    if (u.side === 'enemy') return k;
    if (m.fairDay && !live(F, 'hero').some(sick)) k *= 1 + m.fairDay;
    if (m.mateInOne && T && T.side === 'enemy' && T.hp < T.hpMax * MATE_AT) { k *= 1 + m.mateInOne; fightBoonOnce(F, a, u, 'mateInOne'); }
    return k;
  };
  const cg0 = cqGuarded; cqGuarded = function (F, a, b, dmg, g) {
    const u = a.actor, T = a.target, m = M(F); if (dmg > 0 && u.side === 'enemy' && T && T.side === 'hero') { let k = 1; if (m.foulDay && sick(u)) k *= 1 - m.foulDay; if (m.smallParts && u.hp < u.hpMax / 2) k *= 1 - m.smallParts; if (m.keepDry && !T.a5Dry) k *= 1 - m.keepDry; if (k < 1) dmg = Math.max(1, Math.round(dmg * k)); }
    return cg0.call(this, F, a, b, dmg, g);
  };
  const fh0 = fightHurt; fightHurt = function (F, u, dmg) {
    const h0 = u.hp, m = M(F), r = fh0.apply(this, arguments); if (F.over || !(dmg > 0)) return r;
    if (u.side === 'hero') {
      if (m.keepDry && !u.a5Dry && F.act && F.act.actor.side === 'enemy') { u.a5Dry = true; fightBoon(F, u, 'keepDry'); }
      if (m.sameBeam && !F.a5Beam && u.hp > 0 && !u.down && u.hp < u.hpMax * m.sameBeam && h0 >= u.hpMax * m.sameBeam) {
        const q = live(F, 'hero').filter(h => h !== u && !h.down).sort((a, b) => b.hp / b.hpMax - a.hp / a.hpMax)[0], s = u.hp / u.hpMax, z = q ? q.hp / q.hpMax : 0;
        if (q && z > s + 0.1) { F.a5Beam = true; const n = Math.max(1, Math.round(u.hpMax * z)) - u.hp; u.hp += n; q.hp = Math.max(1, Math.round(q.hpMax * s)); fightEmit(F, 'heal', { unit: u, heal: n }); fightBoon(F, u, 'sameBeam'); fightBoon(F, q, 'sameBeam'); }
      }
    } else if (m.whiteQueen && !F.a5Queen && h0 >= u.hpMax / 2 && u.hp < u.hpMax / 2 && F.act && F.act.actor.side === 'hero' && !F.act.counter) F.a5Queen = F.act;
    return r;
  };
  const ae0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, u = a.actor, out = ae0.apply(this, arguments);
    if (F.a5Queen === a) { F.a5Queen = true; if (!u.down && !F.over && F.living('enemy').length) { u.next = F.now + 0.0005; fightBoon(F, u, 'whiteQueen'); } } return out;
  };
  const nt0 = fightNextTurn; fightNextTurn = function (F) {
    const r = nt0.apply(this, arguments), u = F.turn, n = M(F).pawnEnd; if (n && u && u.side === 'hero' && !u.down && u.turnN === n && !u.a5Pawn && F.odOn && u.od < OD_MAX) { u.a5Pawn = true; u.od = OD_MAX; fightEmit(F, 'odFull', { unit: u }); fightBoon(F, u, 'pawnEnd'); } return r;
  };
}
