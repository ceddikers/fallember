'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const round = (x, p = 1) => +x.toFixed(p);
const count = (rows, k) => rows.reduce((sum, r) => sum + r[k], 0);
const table = (head, rows) => {
  const line = cells => '| ' + cells.map(s => String(s ?? '–').replaceAll('|', '/')).join(' | ') + ' |';
  return [line(head), line(head.map(() => '---')), ...rows.map(line)].join('\n') + '\n';
};
const status = ({status, support}) => Object.entries({...status, ...support})
  .map(([k,v]) => k + (v ? ' ' + v : '')).join(', ');
const rate = r => Object.entries({...r.status, ...r.support})
  .map(([k,v]) => k + ' ' + round(v * 100 / r.n) + '%').join(', ');
const resource = (r, k) => ({
  hero: r.heat + ' Heat', mage: r.echoes ?? null, duelist: r.marks + ' Marks (' + r.gold + ' gold)',
  archer: r.steady + ' Steady', healer: r.chime + ' Resonance'
})[k];

function skills(raw, dir) {
  raw.sort((x,y) => x.index - y.index);
  const notes = {window: {}};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname, '../../move-guide-notes.js'), 'utf8'), notes);
  const names = new Set(raw.map(r => r.id));
  for (const id of Object.keys(notes.window.GuideNotes)) assert(names.has(id), 'Untested move ' + id);
  assert.equal(raw.length, names.size);
  const xs = raw.map(r => {
    const {character, skill, id, type, unlock, rings, one, ready, boss, bossReady, medium, full, growth} = r;
    const {focus, resonance, recovery, stagger, push, healing, ward, charge, netFocus} = one;
    const clean = one.dmg, allWait = recovery + Math.max(0, rings - 1);
    const basic = raw.find(x => x.owner === r.owner && x.type === 'Basic').one.dmg;
    const note = notes.window.GuideNotes[id];
    const effects = (note?.filter(Boolean).join(' ') || r.desc).trim();
    const lv = L => growth[L]?.[0] ?? null;
    const out = {character, skill, id, type, unlock, focus, resonance, rings, recovery,
      clean, prepared: ready.dmg, three: r.three.total, preparedThree: r.group.total,
      damage65: Math.round(medium.dmg), prepared65: Math.round(full.dmg),
      perFocus: focus ? Math.round(clean / focus) : null, perWait: Math.round(clean / allWait),
      stagger, bossPush: boss.push, healing, charge, status65: rate(medium), effects,
      damage40: Math.round(r.low.dmg), damage85: Math.round(r.high.dmg), noInput: r.miss.dmg,
      charge65: round(medium.charge), preparedCharge: ready.charge, netFocus, netFocus65: round(medium.netFocus, 2),
      resource: resource(one, r.owner) || 'empty', resource65: resource(medium, r.owner),
      push, push65: round(medium.push, 3), preparedPush: ready.push, preparedBossPush: bossReady.push,
      stagger65: round(medium.stagger), threePerWait: Math.round(r.three.total / allWait),
      bonusBasicsPerFocus: focus ? round((clean / basic - allWait) / focus, 2) : null,
      normalStatus: status(one), bossStatus: status(boss), preparedStatus: status(ready),
      preparedBossStatus: status(bossReady), preparedStatus65: rate(full),
      preparedBurnBleedTick: ready.status.burn || ready.status.bleed ? ready.dot : 0,
      healing65: Math.round(medium.healing), preparedHealing: ready.healing,
      ward, preparedWard: ready.ward, ward65: Math.round(medium.ward),
      preparedWard65: Math.round(full.ward), preparedHealing65: Math.round(full.healing),
      plus20STR: r.plusStr.dmg - clean, plus20MAG: r.plusMag.dmg - clean, plate100Loss: clean - r.plated.dmg,
      supportPlus20MAG: r.plusMag.healing + r.plusMag.ward - healing - ward,
      level1: lv(1), level6: lv(6), level7: lv(7), level12: lv(12), level17: lv(17), level25: lv(25),
      level28: lv(28), level30: lv(30), level40: lv(40), cleanSeconds: one.elapsed,
      n65: medium.n, n40: r.low.n, n85: r.high.n, tests: r.tests, forecasts: r.forecasts};
    for (const [key,v] of Object.entries(out))
      assert(v === null || typeof v === 'string' || Number.isFinite(v), id + ' invalid ' + key);
    return out;
  });
  const total = count(xs, 'tests'), checks = count(xs, 'forecasts');
  const lines = ['# Skill tables', '', '[Analysis and method](README.md) · [All measurements by skill](skills.json)', '',
    total.toLocaleString('en-US') + ' actions. ' + checks.toLocaleString('en-US') + ' applicable Clean damage previews agreed with combat.',
    '', '## Reading the tables', '',
    'All values use level 50 and starting gear unless a level appears. Direct damage excludes future ticks. Clean and 65 use one target without setup. Ready uses Clean with setup. Three totals direct damage across three targets without setup. Three Ready adds setup. HP is immediate party healing including revivals. Ward is absorption offered. A dash indicates no measurement or the absence of an effect.',
    '', 'Costs use F for Focus, R for Resonance and U for ultimate rings. Wait is the acting hero’s recovery, in normal turns. D/F is direct Clean damage per Focus spent. D/W is that damage per wait, counting one extra normal turn per partner. Stag is stagger on one enemy before Break. Ring is the actor’s default ultimate gauge after the move, starting empty or immediately after payment. Net F is the average change in Focus at 65%.',
    '', 'In the effects tables, numbers after a status give the remaining duration on the primary target or the longest duration recorded across allies, with the status counted once per command. At 65%, percentages show the share ending with the status. The push columns give the fraction of a normal wait added against ordinary and generic boss targets. Prepared tests use the same timing seeds as unprepared tests. Read the effect text for allied recipients, conditions and duration units.',
    '', 'In the scaling tables, +STR and +MAG show the change in damage from adding 20 of the named stat to all contributors. +HP/W shows the corresponding change in actual healing plus wards for +20 MAG. Plate loss is the reduction in damage at 100 Plate. L7 to L40 show damage at fixed 20 DEF and RES. Level-gated moves appear only once eligible. Other requirements are forced on, so a value at a low level does not imply natural availability.',
    '', '## Index', '', '[Ash](#ash) · [Sophie](#sophie) · [Simon](#simon) · [Tess](#tess) · [Celestia](#celestia) · [Pairs and team](#pairs-and-team)'];
  const cost = x => x.rings ? x.rings + 'U' : x.resonance ? x.resonance + 'R' : x.focus ? x.focus + 'F' : '0';
  const pushes = (a,b) => a || b ? a + ' / ' + b : null;
  const groups = ['Ash','Sophie','Simon','Tess','Celestia','Pairs and team'];
  for (const title of groups) {
    const group = xs.filter(x => title === groups.at(-1) ? x.rings >= 2 : x.character === title);
    lines.push('', '## ' + title, '', '### Damage, costs and recovery', '',
      table(['Move','Unlock','Cost','Wait','Clean','Ready','Three','Three Ready','D/F','D/W','Stag','Ring'],
        group.map(x => [x.skill,x.unlock,cost(x),x.recovery,x.clean,x.prepared,x.three,x.preparedThree,x.perFocus,x.perWait,x.stagger,x.charge])),
      '### Timing and charge', '',
      table(['Move','No input','40','65','85','Clean','65 Ready','Stag 65','Ring 65','Net F 65','After Clean'],
        group.map(x => [x.skill,x.noInput,x.damage40,x.damage65,x.damage85,x.clean,x.prepared65,x.stagger65,x.charge65,x.netFocus65,x.resource])),
      '### Effects and delay', '',
      table(['Move','Ordinary','Boss','65','Ordinary Ready','Boss Ready','65 Ready','Push ordinary / boss','Push Ready ordinary / boss'],
        group.map(x => [x.skill,x.normalStatus || null,x.bossStatus || null,x.status65 || null,x.preparedStatus || null,x.preparedBossStatus || null,x.preparedStatus65 || null,pushes(x.push,x.bossPush),pushes(x.preparedPush,x.preparedBossPush)])),
      '### Progression and stat scaling', '',
      table(['Move','L7','L12','L17','L25','L28','L30','L40','L50','+STR','+MAG','+HP/W','Plate loss'],
        group.map(x => [x.skill,x.level7,x.level12,x.level17,x.level25,x.level28,x.level30,x.level40,x.clean,x.plus20STR,x.plus20MAG,x.supportPlus20MAG,x.plate100Loss])),
      '### Conditions and uses', '',
      table(['Move',title === groups.at(-1) ? 'Owners' : 'Type','Mechanics from the move guide or current move card'],
        group.map(x => [x.skill, x.rings >= 2 ? x.character : x.type, x.effects])));
  }
  const support = xs.filter(x => x.healing + x.preparedHealing + x.ward + x.preparedWard > 0);
  lines.push('## Healing and wards', '',
    table(['Move','Cost','HP','HP Ready','HP 65','Ward','Ward Ready','Ward 65','L7 HP/W','L17 HP/W','L30 HP/W','L40 HP/W'],
      support.map(x => [x.skill,cost(x),x.healing,x.preparedHealing,x.healing65,x.ward,x.preparedWard,x.ward65,
        ...[7,17,30,40].map(L => raw.find(r => r.id === x.id).growth[L]?.slice(1).join('/') ?? null)])),
    '## Shared moves versus separate starting ultimates', '',
    'Ratios divide direct damage by the sum of the corresponding default ultimate casts with no setup. All of Us spends the rings of Ash, Sophie and Simon in these rows. The first three columns show single-target performance. The last column uses three enemies. Partner healing, defensive utility, sequencing, charge refunds and the cost of waiting for simultaneous readiness are excluded from the ratios.', '',
    table(['Move','Single','Two or three solos','Ratio','Three, ratio'], raw.filter(r => r.rings >= 2).map(r => {
      const owners = r.rings === 3 ? ['hero','mage','duelist'] : [r.owner,r.partner];
      const solos = owners.map(k => raw.find(x => x.owner === k && x.id === x.baseUlt));
      const one = solos.reduce((s,x) => s + x.one.dmg,0), three = solos.reduce((s,x) => s + x.three.total,0);
      return [r.skill,r.one.dmg,one,round(r.one.dmg / one,2),round(r.three.total / three,2)];
    })),
    'The bench changes All of Us. Tess joins fourth and Celestia fifth.', '',
    table(['Participants','Single','Three'], raw.find(r => r.type === 'Team').crew));
  fs.writeFileSync(path.join(dir, 'skills.json'), '[\n' + xs.map(x => JSON.stringify(x)).join(',\n') + '\n]\n');
  fs.writeFileSync(path.join(dir, 'tables.md'), lines.join('\n'));
  console.log(xs.length + ' commands, ' + total + ' actions, ' + checks + ' forecast checks');
}
module.exports = {skills};
