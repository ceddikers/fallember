'use strict';
// THE MOON REAPER, on the road (docs/plan/67-the-moon-reaper.md). An optional boss on the Storm Ridge (act 5), at night, for all five.
// A farm girl with a scythe taller than she is. The farms are gone, so she plants her wheat on people and cuts that.
// The fight: js/foes/reaper-moves.js (the rule), reaper.js (the body), reaper-fx.js (effects, sounds).
// Beating her: Sheaf of Moonwheat (keepsake), +1 Heartstone, and the first time, New Moon (the healer's relic lantern).
// Beating her without her ever reaping a ripe fighter: +1 Heartstone more.
// She remembers: Bank.story.moonmaid = { how: 'won' | 'lost' | 'walked', won, lost, clean } (clean: wins with nothing ripe reaped).
// Her voice: quiet and polite. Talks about people the way a farmer talks about a field. Never cruel, never in a hurry.

// ---------------------------------------------------------------- the sheaf, for everyone
Object.assign(FIGHT_MODS, {
  sheaf: 0,           // Sheaf of Moonwheat: each attack a fighter lands a CLEAN hit with adds one (u.sheafN, up to SHEAF_MAX; once an attack, or Ash's three cuts would fill it in a turn); the next heal on them heals this much more for each, and uses them up
  moonClear: 0,       // New Moon: every this many heals of hers, one bad status comes off whoever was healed
});
Object.assign(BOONS, {
  kMoonSheaf: { party: true, keep: true, set: true, tier: 2, name: 'Sheaf of Moonwheat', text: 'Each attack with a CLEAN hit makes the next heal on that fighter 15% bigger, up to 45%.', mod: { sheaf: 0.15 } },
});
const SHEAF_MAX = 3;
// how many a fighter has, beside their name with the other statuses (main.js unitStatuses asks)
function sheafStatuses(F, u, add) { if (F.mods.sheaf && u.side === 'hero' && !u.down && u.sheafN) add('moonwheat', u.sheafN); }
if (typeof GLOSSARY !== 'undefined') {
  const g = { id: 'moonwheat', name: 'Moonwheat', icon: 'moonwheat', short: 'The next heal on them is 15% bigger for each one, then they are used up.', full: 'Comes from the Sheaf of Moonwheat. Each attack a fighter lands a CLEAN hit with gives them one, up to 3. The next heal on them is 15% bigger for each one they have, then they are used up.' };
  GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g;
}
if (typeof STATUS_ART !== 'undefined') STATUS_ART.moonwheat = { pal: { h: '#fff4c0', Y: '#ffd860', y: '#b88828', r: '#e03048' }, rows: ['h..h..h', 'YY.Y.YY', '.YyYyY.', '..yYy..', '..rrr..', '..yYy..', '.y.y.y.'] };
if (typeof BOON_ICONS !== 'undefined') {
  // a sheaf of wheat, tied with her red ribbon
  BOON_ICONS.kMoonSheaf = ['...y...y...y...', '..yGy.yGy.yGy..', '..yGy.yGy.yGy..', '...yGyyGyyGy...', '...yGGyGyGGy...', '....yGGGGGy....', '.....ygGgy.....', '.....rrrrr.....', '....rrrRrrr....', '.....ygGgy..r..', '....yg.G.gy.r..', '....y..G..y....', '...yg..G..gy...', '...y...g...y...', '...............'].map(r => r.padEnd(15, '.').slice(0, 15));
  if (typeof boonIconCache !== 'undefined') delete boonIconCache.kMoonSheaf;
}
{
  const em0 = fightEmit;
  fightEmit = function (F, type, data) {
    if (type !== 'land' || !data || !data.act) return em0(F, type, data);
    const a = data.act, hb = data.blow && data.blow.def && data.blow.def.partner && a.partner ? a.partner : a.actor;
    if (hb && hb.side === 'hero') {
      // who was healed, and by how much: the sheaf adds to it before it is shown
      const got = (data.heals || []).slice(); if (data.heal && a.target && a.target.side === 'hero') got.push(data);
      if (F.mods && F.mods.sheaf) for (const q of got) {
        const u = q === data ? a.target : q.unit; if (!u || !u.sheafN || !(q.heal > 0)) continue;
        const n = Math.min(u.hpMax - u.hp, Math.round(q.heal * F.mods.sheaf * u.sheafN)); u.sheafN = 0; u.hp += n; q.heal += n; if (n > 0) fightBoon(F, u, 'sheaf');
      }
      if (got.length && !data.item && gaM(hb, 'moonClear') && fightCount(F, hb, 'moonClear', gaM(hb, 'moonClear'))) for (const q of got) { const u = q === data ? a.target : q.unit; if (u && !u.down) fightCleanse(u, true); }
      if (F.mods && F.mods.sheaf && data.grade === 'clean' && data.dmg > 0 && !(a.sheafBy && a.sheafBy.includes(hb.id))) { (a.sheafBy = a.sheafBy || []).push(hb.id); hb.sheafN = Math.min(SHEAF_MAX, (hb.sheafN || 0) + 1); }
    }
    return em0(F, type, data);
  };
}

// ---------------------------------------------------------------- New Moon, for the healer
if (typeof NEW_WEAPONS !== 'undefined') {
  GEAR.newMoon = NEW_WEAPONS.newMoon = { name: 'New Moon', slot: 'weapon', who: 'healer', rar: 4, relic: true, own: 'THE MOON REAPER', stat: { mag: 26, hp: 30 },
    fx: { moonClear: 3 }, text: 'Every 3rd heal from Celestia removes 1 harmful effect.',
    fx5: { moonClear: 2 }, text5: 'Every 2nd heal from Celestia removes 1 harmful effect.', embers: 200 };
  ITEMS.relic_newMoon = { name: 'Relic: New Moon', rar: 4, kind: 'relic', gear: 'newMoon' };
}
// its picture in the bags and shops: the sickle, and the lamp off the end of it
if (typeof IT_ART !== 'undefined') { IT_ART.sicklelamp = '...lllll.../..lwwwwwl../.lws...lwl./.Bs.....lw./.Bb......w./.Bb.....C../.Bb....oyo./.Bb....ywy./.Bb....oyo./.Bb.....C../.Bb......../.B.........'; IT_SPECIAL.newMoon = 'sicklelamp'; }
// its shape: a dark staff with a sickle for a head, the lamp hung off the point on a red ribbon
if (typeof WEAPON_LOOKS !== 'undefined') WEAPON_LOOKS.newMoon = { wood: ['#180c14', '#3a1c28', '#64303c', '#9c5a5c'], brass: ['#3c5c94', '#84b0f4', '#cfe2ff', '#ffffff'], lamp: ['#b88828', '#ffd860', '#fff4c0', '#ffffff'], cage: 'mrpSickle', crook: 'none', bells: 0, tassel: ['#4a0c18', '#98182c', '#d83848', '#ff9090'] };
if (typeof lookLantern === 'function') {
  const mrpLantern0 = lookLantern;
  lookLantern = function (G, R, p) {
    mrpLantern0(G, R, p); const L = Looks.of('healer'); if (!L || L.cage !== 'mrpSickle') return;
    const I = Looks.ramp(L.brass), lit = Looks.ramp(L.lamp), C = Looks.ramp(L.tassel), g = clamp(p.glow, 0, 1), c = G.lamp, t = G.top, sd = c.x >= t.x ? 1 : -1;
    // the sickle: up off the staff, over, and down past the lamp to a point
    const P = []; for (let i = 0; i <= 14; i++) { const a = Math.PI - i * Math.PI * 1.12 / 14; P.push({ x: t.x + sd * (5.6 + Math.cos(a) * 6), y: t.y - 0.4 - Math.sin(a) * 6.4 }); }
    prPart(); prChain(P, P.map((_, i) => 0.3 + 1.5 * Math.pow(Math.sin(Math.PI * (0.18 + 0.82 * i / 14)), 0.9)), I, 0.6); for (let i = 3; i < 11; i++) prDot({ x: P[i].x, y: P[i].y - 1 }, I.h);
    prPart(); prEll(t, 1.5, 1.2, C, 0.5);
    // the lamp: one fat grain of light on the ribbon
    const top = { x: c.x, y: P[9].y + 1 };
    prPart(); prNoRim(); prLine(top, { x: c.x, y: c.y - 2 }, C.l);
    prPart(); prNoRim(); prEll(c, 1.9 + 0.5 * g, 2.5 + 0.6 * g, g > 0.2 ? lit : R.dim); prDot({ x: c.x - 0.5, y: c.y - 1 }, lit.h);
    prPart(); prCap({ x: c.x, y: c.y + 2.8 }, { x: c.x - 1, y: c.y + 6 }, 0.8, 0.3, C);
  };
}

// ---------------------------------------------------------------- what she remembers
const mrpPast = () => (typeof Bank !== 'undefined' && Bank.story && Bank.story.moonmaid) || null;
function mrpKeep(how, clean) { const P = mrpPast() || {}; Bank.story.moonmaid = { how, won: (P.won || 0) + (how === 'won' ? 1 : 0), lost: (P.lost || 0) + (how === 'lost' ? 1 : 0), clean: (P.clean || 0) + (how === 'won' && clean ? 1 : 0) }; }
// whether she reaped anybody ripe: kept on the run as the fight ends
if (typeof Run !== 'undefined' && Run.afterFight) {
  const af = Run.afterFight;
  Run.afterFight = function (F, kind) { const u = F && F.units && F.units.find(q => q.kind === 'reaper'); if (u && this.s) this.s.mrpClean = !u.mrpRipe; return af.apply(this, arguments); };
}

const MOONMAID_CHANCE = 0.5;          // (her own dice: half of all runs have her)
const mrpFar = s => { const n = s.map && s.at && s.map.nodes[s.at]; return !!n && n.row >= 3; };
const mrpStones = s => 1 + (s.mrpClean ? 1 : 0) + (s.mrpStaff ? 0 : 1);
function mrpSpoils(s) {
  s.mrpStaff = !Run.have().newMoon;
  const got = { heartstone: mrpStones(s) }; if (s.mrpStaff) got.relic_newMoon = 1;
  Run.stow(got, 0); RE.keep(s, 'kMoonSheaf'); mrpKeep('won', s.mrpClean);
  const R = RunUI.reward; if (R) { R.title = 'THE MOON REAPER DEFEATED'; R.drops = (R.drops || []).concat(itemList(got)); }
}
const mrpHer = 'SELKA';

ROAD_EVENTS.moonmaid = {
  title: 'THE LAST HARVEST', act: 5,
  when: s => RE.all5(s) && mrpFar(s) && makeRng((s.seed * 6547 + 59) >>> 0)() < MOONMAID_CHANCE,
  get talk() {
    const P = mrpPast();
    if (P && (P.won || P.lost)) return [
      { say: 'The girl with the scythe is out on the hill again. She waves with her free hand.' },
      { name: mrpHer, text: P.how === 'lost' ? 'Oh, good evening. You grew back.' : "Good evening. I sharpened it this time. I think that's where I went wrong." },
      { who: 'archer', mood: 'tired', text: "You're still planting wheat on people? What's wrong with the soil here?" },
      { name: mrpHer, mood: 'quiet', text: "Dig down a finger's width and you hit rock. I tried the whole hillside." },
    ];
    return [
      { say: "A girl is out on the hill in the dark, swinging a scythe at bare ground. It's longer than she is tall." },
      { who: 'mage', mood: 'worried', text: "Excuse me, are you cutting something? I can't see it." },
      { name: 'THE GIRL', mood: 'quiet', friends: { mage: 'bow' }, text: "Just practising. This used to be wheat as far as you could see." },
      { name: mrpHer, text: "I'm Selka. I worked my way along this road every harvest. Thirty farms, if you count the little ones." },
      { who: 'hero', mood: 'worried', text: "We haven't seen a single farm." },
      { name: mrpHer, friends: { mage: 'bow' }, cueWord: "gone", text: "No, they've been gone a long time. I had to find somewhere else to sow. Did you know wheat will grow on people?" },
      { name: mrpHer, text: "I could show you, if you'd let me. Just a handful of seed each. It hardly hurts." },
      { who: 'archer', mood: 'surprised', text: "Then what's the scythe for?" },
      { name: mrpHer, friends: { archer: 'look' }, cueWord: "when", text: "Oh, this is for when you're ripe. You can cut it back yourself before then, if you're quick." },
    ];
  },
  choices: [
    { label: 'Let her try', sub: 'Fight the Moon Reaper. Her hits plant wheat on your party. Cut it back with CLEAN hits before she reaps it',
      fight: { name: 'Selka, the Moon Reaper', kinds: ['reaper'], kind: 'elite', field: 'hillsnight' },
      won: { fx: mrpSpoils,
        get after() {
          const s = Run.s, L = [];
          if (s && s.mrpClean) L.push({ name: mrpHer, text: "You cut it all back before I could get a single ripe ear." },
            { who: 'mage', mood: 'worried', text: "Should we have left you some? I thought we were supposed to cut it." },
            { name: mrpHer, text: "You did just fine. I used to pay extra for hands that quick. Here, have another stone." });
          else L.push({ name: mrpHer, text: "That's enough for one night. Give me a hand up, would you?" },
            { who: 'archer', mood: 'hurt', friends: { hero: 'look' }, cueWord: 'hold', text: "Hang on. Would somebody hold my bow? There's something growing inside my boot." },
            { name: mrpHer, text: "Pull it out by the roots or it'll come right back." });
          if (s && s.mrpStaff) L.push({ name: mrpHer, text: "That lantern of yours would fit on my mother's sickle. She used to hang hers here when we worked after dark. Would you take it?" },
            { who: 'healer', mood: 'surprised', text: "I can't take your mother's sickle." },
            { name: mrpHer, text: "I'd like to see it out in the fields again. All I do is oil it and put it away." });
          L.push({ name: mrpHer, text: "Nearly forgot your wages. A sheaf apiece, same as the farms used to pay." });
          L.push({ say: s && s.mrpClean
            ? 'She ties the last ribbon on your sheaf and hums all the way down the hill.'
            : 'She counts the stalks she did get, twice, ties them up with ribbon and hums all the way down the hill.' });
          return L;
        },
        gain: s => 'Sheaf of Moonwheat  ·  ' + (s.mrpStaff ? 'New Moon  ·  ' : '') + `+${mrpStones(s)} Heartstone` + (mrpStones(s) > 1 ? 's' : '') },
      lost: {
        get after() {
          mrpKeep('lost');
          return [
            { name: mrpHer, text: "There. All in before the frost. Thank you, you've been a lovely field." },
            { who: 'hero', mood: 'hurt', text: 'You said it hardly hurt.' },
            { name: mrpHer, friends: { hero: 'tilt' }, cueWord: 'wheat', text: "I've never asked the wheat." },
            { say: 'She leaves a loaf of bread beside each of you. It is very good bread.' },
          ];
        }, gain: 'Nothing gained. Everyone is left badly hurt' } },
    { label: "Say you're not ready", fx: s => mrpKeep('walked'),
      after: [
        { who: 'hero', mood: 'neutral', text: "We'll pass, thanks. It's a long walk and my friends will have to carry me if this goes wrong." },
        { name: mrpHer, text: "All right. Let me have a look at you before you go, though." },
        { say: 'She walks along with you for a mile, looking each of you over.' },
        { name: mrpHer, friends: { duelist: 'look' }, cueWord: 'mask', text: 'The one in the mask is nearly there. The one with the bow needs rain.' },
        { who: 'archer', mood: 'surprised', text: 'I need what?' },
        { say: 'At the bottom of the hill she tips her water flask over Tess, says good night and goes back to work.' },
      ],
      gain: 'Nothing gained, nothing lost' },
  ],
};
if (typeof DEST_EXTRA !== 'undefined') { DEST_EXTRA[5] = DEST_EXTRA[5] || []; if (!DEST_EXTRA[5].includes('reaper')) DEST_EXTRA[5].push('reaper'); }
if (typeof ROAD_GIVES !== 'undefined') { ROAD_GIVES.reaper = ['relic_newMoon', 'heartstone']; ROAD_BOSS.reaper = true; if (!ROAD_GIVES.drummer) { ROAD_GIVES.drummer = ['relic_thunderhead', 'heartstone']; ROAD_BOSS.drummer = true; } }

// ---------------------------------------------------------------- on the map, once she has been fought (js/secretbosses.js)
var SECRET_JOIN = SECRET_JOIN || [];          // (js/secretbosses.js loads after this file and runs these)
SECRET_JOIN.push(() => {
  SECRET.moonmaid = { kind: 'reaper', acts: [5], row: 3, name: 'THE MOON REAPER', tag: 'MOON REAPER', col: '#84b0f4', her: true };
  // a full moon, and the scythe across it
  SEC_DRAW.moonmaid = P => {
    P.disc(9.5, 9.5, 8.4, '#141020'); P.disc(9.5, 9.5, 7.2, '#b88828'); P.disc(9.1, 9.1, 6.4, '#ffd860'); P.disc(8, 7.8, 3.6, '#fff4c0');
    P.line(15, 2, 6, 18, '#141020', 3); P.line(15, 2, 6, 18, '#983040', 1);
    for (let k = 0; k <= 9; k++) { const a = (-50 - k * 13) * Math.PI / 180; P.disc(8.6 + Math.cos(a) * 8, 10 + Math.sin(a) * 8.4, 0.6 + 1.3 * Math.sin(Math.PI * Math.min(1, 0.25 + k / 12)), '#9cc0f8'); P.px(Math.round(8.6 + Math.cos(a) * 8), Math.round(10 + Math.sin(a) * 8.4), '#ffffff'); }
  };
});
