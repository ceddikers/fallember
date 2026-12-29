'use strict';
// Loaded only on index.html#move-guide. The game supplies the roster, the portraits,
// the level curve, the action results and every frame of the preview.
(() => {
  const $ = id => document.getElementById(id), el = (tag, cls, str) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (str != null) n.textContent = str;
    return n;
  };
  const gm = GuideModel, player = MovePlayer, opts = { ...gm.defaults, prepared: true }, overrides = {};
  const roster = {
    hero: ['Ash', 'Heat', 'blazingRush', 'determined'],
    mage: ['Sophie', 'Echoes', 'thinIce', 'happy'],
    duelist: ['Simon', 'Marks', 'partyOfOne', 'smirk'],
    archer: ['Tess', 'Steady', 'longShot', 'grin'],
    healer: ['Celestia', 'Resonance', 'openTheDoor', 'neutral']
  };
  const sections = ['Basic attack', 'Skills', 'Ultimates', 'Arena calls', 'Lore'];
  const cap = s => s[0].toUpperCase() + s.slice(1), n = v => v.toLocaleString('en-US', { maximumFractionDigits: 4 });
  const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const icons = {
    sword: 'M6 18 20 4m-6 1 7-2-2 7L9 18l-3-3zM3 13l8 8M6 18l-3 3',
    book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    star:'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z',
    search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
    filter:'M3 6h18M6 12h12M9 18h6',
    settings:'M3 7h5m4 0h9M3 17h10m4 0h4M12 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0m5 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    compare:'M3 4h7v16H3zM14 4h7v16h-7z',
    left:'m14 5-7 7 7 7',right:'m10 5 7 7-7 7',down:'m5 9 7 7 7-7',close:'m5 5 14 14M5 19 19 5',
    play:'M6 4v16l14-8z',pause:'M6 5h3v14H6zM15 5h3v14h-3z',
    again:'M4 10a8 8 0 1 1 1 6M4 4v6h6', loop:'M4 11V8a2 2 0 0 1 2-2h13l-3-3m0 6 3-3m1 7v3a2 2 0 0 1-2 2H5l3 3m0-6-3 3',
    mute:'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5',sound:'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q6 6 0 12',
    full:'M3 9V4h6m6 0h6v5M3 15v5h6m6 0h6v-5',
    plus:'M5 12h14M12 5v14',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
    target:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    flame:'M12 22C2 21 2 13 7 8c0 4 2 4 2 4C8 6 14 5 13 2c6 4 8 10 6 15-1 3-4 5-7 5zm0 0q-5-3 1-9 0 3 2 4 1 3-3 5',
    slow:'M6 3h12M6 21h12M7 3c0 5 2 7 5 9-3 2-5 4-5 9m10-18c0 5-2 7-5 9 3 2 5 4 5 9',
    shield:'M12 2 4 5v6q0 7 8 11 8-4 8-11V5zM9 11h6m-3-3v6',
    bolt:'m14 2-10 12h7l-1 8 10-13h-7z',
    swap:'M3 7h18l-4-4M21 17H3l4 4',list:'M4 6h1m4 0h12M4 12h1m4 0h12M4 18h1m4 0h12'
  };
  const ic = (s, size = 18) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="${['play','pause'].includes(s) ? 'currentColor' : 'none'}"><path d="${icons[s]}"/></svg>`;
  const iconBtn = (id, i, label) => `<button id="${id}" title="${label}" aria-label="${label}">${ic(i)}</button>`;
  const catalog = [], byId = Object.create(null), last = {};
  for (const [kind, [name, resource, first]] of Object.entries(roster)) {
    last[kind] = first;
    const kit = KITS[kind], arts = ARTS[kind];
    const groups = [[kit.basic, kit.bareBasic], arts.skills, arts.ults.filter(i => !MOVES[i].call && !i.startsWith('call')),
      arts.ults.filter(i => MOVES[i].call || i.startsWith('call')), kind === 'archer' ? Object.keys(MOVES).filter(i => MOVES[i].lore) : []];
    const lv = id => LEARN[kind]?.[id]?.lv || 1;
    groups.forEach((ids, group) => {
      for (const id of [...new Set(ids)].filter(Boolean).sort((a, b) => lv(a) - lv(b))) {
        const m = MOVES[id], [desc, support, enemy, setup] = GuideNotes[id] || [m.hint || '', '', '', m.note || ''];
        const learn = LEARN[kind]?.[id], level = lv(id);
        const unlock = id === kit.bareBasic ? 'Unmasked' : learn?.says || (m.lore ? setup.split('.')[0] : level > 1 ? 'Level ' + level : 'Starting kit');
        const type = ['Basic attack','Skill','Ultimate','Arena call','Lore'][group];
        const cost = m.ult ? (id === 'daybreak' ? 'Ring + Resonance' : 'Full ring') : m.resCost ? m.resCost + ' Resonance' : m.cost ? m.cost + ' Focus' : 'Free';
        const target = ({ hearthguard:'Party + foes', mend:'Ally + party', stoneWard:'Party', tailwind:'One ally', stoneskin:'One ally', shellWard:'Party', mistVeil:'Self', keptLight:'One ally', mendLight:'One ally', vigil:'Fallen allies', blessing:'One ally', benediction:'Party', sanctuary:'Party', vespers:'Party', wildfire:'One + group', chainSpark:'Bounces', openTheDoor:'Foes + party', daybreak:'Foes + party', stormLattice:'One + arc', firebreak:'Foe + ally' })[id] || (m.all ? 'All foes' : 'One foe');
        const element = [...new Set([m.el, ...(m.blows || []).map(b => b.el), HERO_FIN[id]?.def.el].filter(Boolean))].map(cap).join(', ') || 'Neutral';
        const trigger = {hero: id === 'heartfire' ? '10 Heat and a Burning foe' : '10 Heat (5 embers)', mage: m.uses && m.uses !== 'all' ? cap(m.uses) + ' Echo' : 'Fire, Frost and Storm Echoes', duelist:'5 ordinary Marks', archer:'4 Steady and a Studied foe' + (id === 'ventShot' ? ' with 3 Burn stacks' : ''), healer:'6 Resonance'}[kind];
        const entry = { id, m, name:m.name, owner:name, kind, group, type, unlock, level, target, cost, element, desc, support, enemy, setup, trigger, resource };
        entry.search = [name,m.name,desc,support,enemy,setup,unlock,cost,target,element,type,kind === 'hero' ? 'Burn' : ''].join(' ').toLowerCase();
        byId[id] = entry; catalog.push(entry);
      }
    });
  }
  const param = new URLSearchParams(location.search);
  let current = byId[param.get('move')] || byId.blazingRush;
  let other = byId[param.get('with')] || (current.kind === 'mage' ? byId.blazingRush : byId.thinIce);
  let comparing = false, loop = true, muted = true;
  const canvas = $('game');
  document.title = 'Fallember move guide';
  document.body.classList.add('guide');
  const root = el('div','guide-app');document.body.append(root);
  root.innerHTML = `
    <header class="mast"><div class="mast-inner wrap">
      <div class="logo"><svg width="32" height="39" viewBox="0 0 32 39" aria-hidden="true"><path fill="#cb5f37" d="M13 1Q26 9 22 20Q26 18 27 13C36 25 27 38 16 38 5 37-2 28 4 16Q6 22 9 20C6 12 17 10 13 1Z"/><path fill="#ffbf62" d="M16 37Q2 31 15 16Q13 24 20 23L21 19Q29 30 16 37"/><path fill="#fff0bb" d="M16 37Q10 34 16 26Q23 34 16 37"/></svg><span>Fallember</span><em>Move guide</em></div>
      <div class="mast-buttons"><button id="settings" class="plain">${ic('settings')}<span>Battle settings</span><b id="badge">Lv. 50</b></button><button id="compare" class="gold"></button></div>
    </div></header>
    <nav class="heroes" aria-label="Characters"><div class="wrap" id="heroes"></div></nav>
    <div id="workspace" class="wrap"><div id="shade"></div>
      <aside class="library" id="library">
        <div class="lib-header"><div><strong id="libtitle"></strong><b id="count"></b>${iconBtn('closeLib','close','Close move list')}</div>
          <label class="search">${ic('search')}<input id="query" aria-label="Find moves or effects" placeholder="Find a move or effect" type="search" autocomplete="off"></label>
          <div class="filter"><select id="filter" aria-label="Filter moves by effect or type"><option value="">All moves</option><option value="debuff">Enemy effects</option><option value="buff">Buffs and healing</option><option>Burn</option><option>Slow</option><option>Delay</option><option>Poison</option><option>Paralysis</option><option>Doom</option><option>Confusion</option><option value="end">Level 33 and up</option><option value="ult">Ultimates and calls</option></select>${ic('down',15)}</div>
        </div><div id="moveList"></div>
      </aside>
      <main id="reader">
        <div class="mobile-bar"><button id="showLib">${ic('list')} Browse moves</button></div>
        <article id="detail">
          <div class="title-area"><div><div id="kicker" class="eyebrow"></div><h1 id="moveName"></h1></div><div class="arrows">${iconBtn('prev','left','Previous move')}${iconBtn('next','right','Next move')}</div></div>
          <p id="description"></p>
          <div class="overview">
            <div><section class="video" id="video" aria-label="Move animation">
              <div id="stage"></div><div id="playError" role="alert" hidden></div>
              <div class="transport">${iconBtn('pause','pause','Pause')}${iconBtn('replay','again','Replay')}<progress id="seek" max="1" value="0" aria-label="Move progress"></progress>
              <select id="speed" aria-label="Animation speed"><option value=".25">0.25×</option><option value=".5">0.5×</option><option value="1" selected>1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select>
              ${iconBtn('loop','loop','Loop animation')}${iconBtn('sound','mute','Enable sound effects')}${iconBtn('expand','full','Full screen')}</div></section>
              <div class="switches"><div class="seg" id="mode"><button data-ready="0">Standard</button><button data-ready="1">Prepared</button></div><div class="seg" id="targets"><button data-target="1">1 foe</button><button data-target="3">3 foes</button></div></div>
              <div class="scenario" id="scenario"></div>
            </div>
            <section class="readout" id="readout"></section>
          </div>
          <div id="status"></div>
          <section class="data-block" id="damage"></section>
          <section class="data-block" id="extra"></section>
        </article>
        <article id="duo" hidden></article>
      </main>
    </div>
    <dialog id="edit"><form id="editForm"><div class="dialog-title"><h2>Battle settings</h2>${iconBtn('closeEdit','close','Close settings')}</div>
      <p>Use the same level and defenses for every hero. You can preview later moves at any level.</p>
      <div id="fields"></div><h3>Hero stats</h3><p>Leave a field blank to use the starting gear for this level.</p>
      <div id="statFields"></div>
      <div class="dialog-buttons"><button id="reset" type="button">Restore defaults</button><button class="gold" type="submit">Apply settings</button></div>
    </form></dialog>`;
  $('stage').append(canvas);canvas.setAttribute('aria-label','Combat animation');
  $('closeEdit').type = 'button';
  for (const [k, [name, meter]] of Object.entries(roster)) {
    const b = el('button','character');
    b.dataset.kind = k;
    b.innerHTML = `<span class="face"></span><span class="who"><strong>${name}</strong><small>${meter}</small></span>`;
    b.onclick = () => { clearSearch(); select(byId[last[k]], true); };
    $('heroes').append(b);
  }
  function portraits(retries = 50) {
    let waiting = false;
    for (const b of $('heroes').children) {
      const k = b.dataset.kind, pic = TalkBust.get(k, roster[k][3]);
      if (pic) b.firstChild.replaceChildren(pic);
      else waiting = true;
    }
    if (waiting && retries) setTimeout(() => portraits(retries-1), 120);
  }
  portraits();

  function options(t, extra) { return { ...opts, ...overrides[t.kind], ...extra }; }
  function measure(t, extra, miss) { return gm.measure(t.id, t.kind, options(t, extra), miss); }
  function stats(t) { return { ...gm.stats(t.kind, opts.level).st, ...overrides[t.kind] }; }
  const focus = (t, r) => t.m.cost && !t.m.ult ? n(Math.round(r.total / t.m.cost * 10) / 10) : '—';
  const signed = v => (v > 0 ? '+' : '') + n(v);
  const attr = (b, yes) => b.setAttribute('aria-pressed', String(yes));
  function visibleMoves() {
    const q = $('query').value.toLowerCase().trim(), f = $('filter').value;
    return catalog.filter(t => t.kind === current.kind && t.search.includes(q) && (
      !f || (f === 'buff' ? t.support : f === 'debuff' ? t.enemy || t.kind === 'hero'
        : f === 'end' ? t.level >= 33 : f === 'ult' ? t.m.ult : f === 'Slow' ? t.enemy.includes('Slow')
        : t.search.includes(f.toLowerCase()))));
  }
  function clearSearch() { $('query').value = ''; $('filter').value = ''; }
  function listing(reset) {
    const list = $('moveList'), pos = reset ? 0 : list.scrollTop, choices = visibleMoves();
    $('libtitle').textContent = current.owner + '’s moves';
    $('count').textContent = choices.length;
    for (const b of $('heroes').children) attr(b, b.dataset.kind === current.kind);
    list.replaceChildren();
    let prevGroup;
    for (const t of choices) {
      if (t.group !== prevGroup) list.append(el('h3', 'section-title', sections[t.group]));
      prevGroup = t.group;
      const b = el('button', 'pick');
      const price = t.m.ult ? 'Ring' : t.m.resCost ? t.m.resCost + ' R' : t.m.cost ? t.m.cost + ' F' : 'Free';
      b.dataset.move = t.id;
      b.title = t.name + ' · ' + t.cost + ' · ' + t.unlock;
      b.setAttribute('aria-current', String(t === current));
      b.innerHTML = `<span>${esc(t.name)}</span><small>${price}</small>`;
      b.onclick = () => select(t);
      list.append(b);
    }
    if (!choices.length) {
      list.append(el('p', 'empty', 'No matches for ' + current.owner + '. Try a different hero or clear the filters.'));
      const reset = el('button','reset','Clear filters');
      reset.onclick = () => { clearSearch(); listing(true); };
      list.append(reset);
    }
    list.scrollTop = pos;
    $('next').disabled = $('prev').disabled = !choices.length;
  }
  function arrow(step) {
    const a = visibleMoves(), i = a.indexOf(current);
    if (a.length) select(a[(i < 0 ? step > 0 ? 0 : a.length - 1 : i + step + a.length) % a.length]);
  }
  $('query').oninput = $('filter').onchange = () => listing(true);
  $('query').onkeydown = e => { if (e.key === 'Enter' && visibleMoves().length) select(visibleMoves()[0]); };
  $('prev').onclick = () => arrow(-1);
  $('next').onclick = () => arrow(1);
  function drawer(show) {
    document.body.classList.toggle('lib-open', show);
    if (show) $('closeLib').focus();
  }
  $('showLib').onclick = () => drawer(true);
  $('closeLib').onclick = $('shade').onclick = () => drawer(false);
  function meter(t, r) {
    switch (t.kind) {
      case 'hero': return r.heat + ' Heat';
      case 'mage': return r.echoes.length ? r.echoes.map(cap).join(' + ') : 'No Echoes';
      case 'duelist': return r.marks + ' Marks' + (r.gold ? ' (' + r.gold + ' gold)' : '');
      case 'archer': return r.steady + ' Steady';
      case 'healer': return r.chime + ' Resonance';
    }
  }
  const passive = 'Each damaging Good or Clean hit, including the finisher, can add a Burn stack to the main target. This roll is separate from guaranteed Burn and uses Heat before the hit. The foe must survive and be susceptible.';
  function enemyText(t) { return t.enemy || (t.kind === 'hero' ? 'Burn can trigger through Ash’s passive.' : 'No enemy status.'); }
  function statusResult(t, r) {
    const names = { vuln:'Vulnerable', frozen:'Freeze', paralyze:'Paralysis', confused:'Confusion' };
    const tags = r.statuses.map(({ id, turns, stacks }) => {
      const name = names[id] || cap(id);
      if (t.id === 'heartfire' && id === 'burn') return 'Burn already active';
      return name + (stacks > 1 ? ' ×' + stacks : '') + ' · ' + turns + (turns === 1 ? ' turn' : ' turns');
    });
    if (r.slow) tags.push('Slow · ' + r.slow + ' turns');
    else if (t.id === 'thinIce') tags.push('No Slow without a Water Echo');
    if (r.bleed) tags.push('Bleed · ' + n(r.bleed) + ' HP');
    if (t.kind === 'hero' && r.hits.length && !r.statuses.some(s => s.id === 'burn')) tags.push('Chance of Burn');
    return tags.join(' / ');
  }
  function hypothesis(t, ready) {
    return ready ? t.trigger : t.m.resCost ? t.m.resCost + ' Resonance to cover the cost' : 'No setup';
  }
  const environment = () => `Lv. ${opts.level} · DEF ${opts.def} · RES ${opts.res} · Plate ${opts.plate} · K ${opts.K}`;
  function effects(t, r) {
    const card = (cls, icon, title, body) => `<div class="effect ${cls}"><h3>${ic(icon)}${title}</h3><p>${esc(body)}</p></div>`;
    const pieces = [
      card('enemy',t.enemy.includes('Slow') ? 'slow' : 'target','Enemy effects',enemyText(t)),
      card('support','shield','Self & party',t.support || 'No additional buff or healing.'),
      card('condition','bolt','Timing & setup',t.setup || 'No additional requirements.')
    ];
    if (t.kind === 'hero') pieces.splice(1, 0, card('burn','flame','Burn · Ash’s passive',
      (r.hits.length ? 'Base chance by hit is ' + r.hits.map(h => n(h.burn*100) + '%').join(' → ') + '. ' : '') + passive));
    return pieces.join('');
  }

  // Separate the underlying move coefficients from the multipliers at impact.
  function raw(t, r) {
    if (!r.hits.length) return 'No direct hit on the main foe';
    const part = hits => ['str','mag'].map(k => {
      const x = hits.reduce((s,h) => s + h[k], 0);
      return x ? n(x) + ' ' + k.toUpperCase() : '';
    }).filter(Boolean).join(' + ');
    const regular = part(r.hits.filter(h => !h.fin)), bonus = part(r.hits.filter(h => h.fin));
    return [DMG_K, t.m.power || 1, r.basic].filter(v => v !== 1).map(n).join(' × ') +
      ' × (' + [regular, bonus && '[' + bonus + ']'].filter(Boolean).join(' + ') + ')';
  }
  const assumptions = 'Clean timing on neutral foes with no random crits, damage spread, incidental Burn or Break. Guaranteed crits count. Damage excludes future ticks. The animation allows passive Burn. Healing includes revives and is capped by missing HP.';
  function burnInfo(t) {
    const s = stats(t), tick = Math.max(1, Math.round(DMG_K * FX.burn.tick * Math.max(s.str, s.mag)));
    return `<div class="burn-info"><h3>${ic('flame')} Burn chance per hit</h3>
      <p>Base chance = (10% + 3% × Heat) × (STR coefficient + MAG coefficient). The coefficient sum is limited to 0.5–3 and chance is capped at 100%. The game adjusts each roll using recent results. Kindled guarantees Burn on Clean hits.</p>
      <p>Each stack deals <b>${n(tick)} HP</b> at the start of the foe’s turn here, based on 0.75 × the higher of STR and MAG. Up to 3 stacks last 3 turns. New stacks refresh the timer.</p></div>`;
  }
  function damage(t, r) {
    const ash = t.kind === 'hero', s = stats(t);
    const hits = r.hits.map((h,i) => `<tr><td>${h.fin ? 'Finisher' : i + 1}</td><td>${h.el ? cap(h.el) : 'Neutral'}</td>
      <td>${n(h.str)}</td><td>${n(h.mag)}</td><td>${n(h.phys)}</td><td>${n(h.magic)}</td><td>${n(100*h.cut)}%</td>
      ${ash ? `<td>${n(100*h.burn)}%</td>` : ''}<td><b>${n(h.dmg)}</b></td></tr>`).join('');
    $('damage').innerHTML = `<h2>Damage formula</h2>
      <p>${t.owner} · ${s.str} STR · ${s.mag} MAG &nbsp; / &nbsp; ${environment()}</p>
      ${hits ? `<div class="formula">${raw(t,r)}</div>
        <p>Base damage on the main foe before timing, defenses and special effects. Brackets mark the extra Clean finisher. The first factor is the game’s ×${DMG_K} damage scale.${t.m.power && t.m.power !== 1 ? ' Move power is ×' + n(t.m.power) + '.' : ''}${r.basic !== 1 ? ' Basic attacks use ×' + n(r.basic) + '.' : ''}</p>
        <div class="scroll"><table><thead><tr><th>Hit</th><th>Element</th><th>STR coeff.</th><th>MAG coeff.</th><th>Phys. ×</th><th>Magic ×</th><th>Plate cut</th>${ash ? '<th>Base Burn</th>' : ''}<th>Damage</th></tr></thead><tbody>${hits}</tbody></table></div>
        <details><summary>How each hit is calculated</summary><p>The physical and magic multipliers already include the base scale, move power, timing and any active bonuses. Displayed values are rounded to four decimals.</p>
          <code>P = STR × STR coeff. × Phys. × K / (K + DEF)<br>M = MAG × MAG coeff. × Magic × K / (K + RES)<br>Hit = max(1, round(max(0, P − Plate × (1 − cut)) + M))</code>
          <p>Add the rounded hits for the main target. Other foes are calculated separately.</p></details>` :
        '<p>This action has no direct damage on the main target. See the effects above for its benefits and timing.</p>'}
      ${ash ? burnInfo(t) : ''}`;
  }
  function samples(t) {
    return [
      ['Standard', measure(t, { prepared:false, targets:1 })],
      ['Prepared', measure(t, { prepared:true, targets:1 })],
      ['3 foes · standard', measure(t, { prepared:false, targets:3 })],
      ['3 foes · prepared', measure(t, { prepared:true, targets:3 })],
      ['Miss all · standard', measure(t, { prepared:false, targets:1 }, true)]
    ];
  }
  function extra(t) {
    const rows = samples(t).map(([mode,r]) => `<tr><td>${mode}</td><td>${n(r.dmg)}</td><td>${n(r.total)}</td><td>${focus(t,r)}</td><td>${n(r.stagger)}</td><td>${n(r.healing)}</td><td>${n(r.ward)}</td><td>${signed(r.net)}</td><td>${meter(t,r)}</td></tr>`).join('');
    const upgrades = Object.values(UPGRADES).filter(x => x.on?.includes(t.id)).map(x =>
      '<p><b>' + esc(x.name) + '</b> · ' + esc(x.text.replaceAll('{hero}', t.owner)) + '</p>').join('');
    $('extra').innerHTML = `<h2>Battle results</h2><p>One foe unless marked. Stagger is measured on the main foe. F stands for Focus.</p>
      <div class="scroll"><table><thead><tr><th>Setup</th><th>Main</th><th>Total</th><th>Dmg / F</th><th>Stagger</th><th>Heal</th><th>Ward</th><th>Net F</th><th>After</th></tr></thead><tbody>${rows}</tbody></table></div>
      <p>${assumptions}</p>${upgrades ? '<h3>Optional upgrades · excluded from results</h3>' + upgrades : ''}`;
  }
  function summary(t,r) {
    const s = stats(t), hp = r.healing > 0, utility = !r.total && (hp || r.ward);
    const label = utility ? hp ? 'Party HP restored' : 'Party ward' : 'Direct damage';
    const val = utility ? hp ? r.healing : r.ward : r.total;
    const data = [['Cost',t.cost], ['Target',t.target], ['Element',t.element],
      ['Recovery',n(r.delay) + '×'],['Stagger',n(r.stagger)],['Damage / Focus',focus(t,r)],
      ...(opts.targets === 3 ? [['Main foe',n(r.dmg)]] : []),
      ...(r.healing && !utility ? [['Party healing',n(r.healing)]] : []),
      ...(r.ward && hp ? [['Party ward',n(r.ward)]] : []),
      ['After move', meter(t,r)]];
    $('readout').innerHTML = `<div class="result"><div><div class="eyebrow">${label}</div><strong>${n(val)}</strong></div><span>${ic('star',15)} All Clean</span></div>
      <dl>${data.map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      <button id="editStats">${ic('settings',16)} Lv. ${opts.level} &nbsp;·&nbsp; ${s.str} STR &nbsp;·&nbsp; ${s.mag} MAG</button>`;
    $('editStats').onclick = settings;
  }
  function play() { player.play(current.id, current.kind, options(current)); }
  function drawDetail() {
    const t = current, r = measure(t);
    $('kicker').textContent = [t.owner, t.type, t.unlock].join('   /   ');
    $('moveName').textContent = t.name;
    $('description').textContent = t.desc;
    for (const b of $('mode').children) attr(b, +b.dataset.ready === +opts.prepared);
    for (const b of $('targets').children) attr(b, +b.dataset.target === opts.targets);
    $('scenario').textContent = 'Starts with ' + (opts.prepared || t.m.resCost ? hypothesis(t,opts.prepared) : 'no setup') + '.';
    const result = statusResult(t,r);
    if (result) $('scenario').append(el('strong','outcome',result));
    summary(t,r);
    $('status').innerHTML = effects(t,r);
    damage(t,r);
    extra(t);
    play();
  }

  function comparison() {
    const pair = [current,other], runs = pair.map(t => measure(t)), cases = pair.map(samples);
    function row(key, values, cls='') {
      return `<div class="pair-row ${cls}"><div>${key}</div>${values.map(v => '<div>' + esc(v) + '</div>').join('')}</div>`;
    }
    const data = (k, fn, cls) => row(k,pair.map((t,i) => fn(t, runs[i], i)),cls);
    const pickers = pair.map((t,i) => `<div class="column">
      <label for="pick${i}">${t.owner}</label>
      <select id="pick${i}" aria-label="${i ? 'Right' : 'Left'} move">${Object.entries(roster).map(([k,[name]]) =>
        `<optgroup label="${name}">${catalog.filter(x=>x.kind === k).map(x=>`<option value="${x.id}" ${x===t?'selected':''}>${esc(x.name)}</option>`).join('')}</optgroup>`).join('')}</select>
      <button class="watch" id="watch${i}">${ic('play',13)} Watch move</button></div>`).join('');
    $('duo').innerHTML = `<div class="eyebrow">Battle lab</div><h1>Compare moves</h1>
      <p>Choose any two moves below. The move list changes the left side.</p>
      <div class="compare-options"><div id="compareMode" class="seg">${$('mode').innerHTML}</div>
        <div id="compareTargets" class="seg">${$('targets').innerHTML}</div></div>
      <p>${environment()} · Clean inputs</p>
      <div class="pair-head"><div>${iconBtn('swap','swap','Swap moves')}</div>${pickers}</div>
      ${data('Total damage',(_,r)=>n(r.total),'highlight')}
      ${data('Main foe',(_,r)=>n(r.dmg))}
      ${data('Cost',t=>t.cost)}
      ${data('Damage / Focus',focus)}
      ${data('Recovery',(_,r)=>n(r.delay)+'×')}
      ${data('Stagger',(_,r)=>n(r.stagger))}
      ${data('Heal / ward',(_,r)=>n(r.healing)+' / '+n(r.ward))}
      ${data('Net Focus',(_,r)=>signed(r.net))}
      ${data('After move',meter)}
      ${data('Starting state',t=>hypothesis(t,opts.prepared))}
      ${data('Main foe status',(t,r)=>statusResult(t,r) || '—')}
      <h3>Move details</h3>
      ${data('Description',t=>t.desc)}
      ${data('Type & unlock',t=>t.type + ' · ' + t.unlock)}
      ${data('Target',t=>t.target)}
      ${data('Element',t=>t.element)}
      ${data('Enemy effects',enemyText)}
      ${data('Self & party',t=>t.support || '—')}
      ${data('Timing',t=>t.setup || '—')}
      ${pair.some(t=>t.kind==='hero') ? data('Passive Burn',(t,r)=>t.kind==='hero' ?
        passive + (r.hits.length ? ' Base per hit: ' + r.hits.map(h=>n(h.burn*100)+'%').join(', ') + '.' : '') : '—') : ''}
      ${data('STR / MAG',t=>stats(t).str+' / '+stats(t).mag)}
      ${data('Base formula',raw)}
      ${data('Main hits',(_,r)=>r.hits.map(h=>n(h.dmg)).join(' + ') || '—')}
      <h3>Total damage by setup</h3>
      ${cases[0].map(([label],j)=>row(label,cases.map(c=>n(c[j][1].total)))).join('')}
      <p>Base formulas use the main foe. Brackets mark a Clean finisher. ${assumptions}</p>`;
    pair.forEach((t,i) => {
      $('pick'+i).onchange = e => {
        const pick = byId[e.target.value];
        if (!i) { clearSearch(); select(pick, true); }
        else { other = pick; comparison(); }
      };
      $('watch'+i).onclick = () => {
        if (i) other = current;
        comparing = false; clearSearch(); select(t,true);
      };
    });
    $('swap').onclick = () => {
      const left = current;
      current = other; other = left; clearSearch(); select(current,true);
    };
    for (const b of $('compareMode').children) {
      attr(b,+b.dataset.ready === +opts.prepared);
      b.onclick = () => { opts.prepared = !!+b.dataset.ready; comparison(); };
    }
    for (const b of $('compareTargets').children) {
      attr(b,+b.dataset.target === opts.targets);
      b.onclick = () => { opts.targets = +b.dataset.target; comparison(); };
    }
  }
  function select(t, reset = false) {
    current = t;
    last[t.kind] = t.id;
    drawer(false);
    listing(reset);
    const b = $('moveList').querySelector('[aria-current="true"]');
    if (b) b.scrollIntoView({ block:'nearest' });
    $('reader').scrollTop = 0;
    $('duo').hidden = !comparing;
    $('detail').hidden = comparing;
    $('compare').innerHTML = comparing ? ic('left') + ' Back to move' : ic('compare') + ' Compare';
    if (comparing) {
      if (player.playing) player.toggle();
      comparison();
    } else drawDetail();
  }
  $('compare').onclick = () => {
    comparing = !comparing;
    if (comparing && other === current) other = current.kind === 'hero' ? byId.thinIce : byId.blazingRush;
    select(current);
  };
  for (const b of $('mode').children) b.onclick = () => { opts.prepared = !!+b.dataset.ready; drawDetail(); };
  for (const b of $('targets').children) b.onclick = () => { opts.targets = +b.dataset.target; drawDetail(); };

  const fields = { level:['Level',1,50], def:['DEF',0,9999], res:['RES',0,9999], plate:['Plate',0,9999], K:['K',1,9999] };
  function fill(data, hero) {
    $('fields').innerHTML = Object.entries(fields).map(([k,[label,min,max]]) =>
      `<label>${label}<input type="number" id="opt-${k}" min="${min}" max="${max}" required value="${data[k]}"></label>`).join('');
    $('statFields').innerHTML = Object.entries(roster).map(([k,[name]]) =>
      `<div><span>${name}</span>${['str','mag'].map(key=>`<label>${key.toUpperCase()}<input type="number" min="0" max="9999" id="${k}-${key}" value="${hero[k]?.[key] ?? ''}"></label>`).join('')}</div>`).join('');
    $('opt-level').oninput = () => {
      const level = +$('opt-level').value;
      if (!$('opt-level').checkValidity()) return;
      for (const k of gm.kinds) for (const key of ['str','mag']) $(k+'-'+key).placeholder = gm.stats(k,level).st[key];
    };
    $('opt-level').oninput();
  }
  let wasPlaying = false;
  function settings() {
    fill(opts,overrides);
    wasPlaying = player.playing;
    if (wasPlaying) player.toggle();
    $('edit').showModal();
  }
  $('settings').onclick = settings;
  $('edit').onclose = () => { if (wasPlaying && !player.playing && !comparing) player.toggle(); };
  $('closeEdit').onclick = () => $('edit').close();
  $('reset').onclick = () => fill(gm.defaults,{});
  $('editForm').onsubmit = e => {
    e.preventDefault();
    for (const k in fields) opts[k] = +$('opt-'+k).value;
    for (const k of gm.kinds) {
      overrides[k] = {};
      for (const key of ['str','mag']) {
        const x = $(k+'-'+key).value;
        if (x !== '') overrides[k][key] = +x;
      }
    }
    $('badge').textContent = 'Lv. '+opts.level;
    $('edit').close();
    if (comparing) comparison(); else drawDetail();
  };
  function updateButton(id,icon,title) {
    const b = $(id);
    if (b.title === title) return;
    b.title = title;
    b.setAttribute('aria-label',title);
    b.innerHTML = ic(icon);
  }
  player.init(canvas, ({playing, ended, progress, error}) => {
    $('seek').value = progress;
    updateButton('pause',playing ? 'pause' : ended ? 'again' : 'play', playing ? 'Pause' : ended ? 'Replay move' : 'Play');
    $('playError').hidden = !error;
    if (error) $('playError').textContent = error;
  });
  $('pause').onclick = canvas.onclick = () => player.toggle();
  $('replay').onclick = play;
  $('speed').onchange = e => player.setSpeed(+e.target.value);
  attr($('loop'), loop);
  $('loop').onclick = () => { loop = !loop; player.setLoop(loop); attr($('loop'),loop); };
  $('sound').onclick = () => {
    muted = !muted;
    player.setMuted(muted);
    updateButton('sound',muted ? 'mute' : 'sound',muted ? 'Enable sound effects' : 'Mute sound effects');
  };
  $('expand').hidden = !document.fullscreenEnabled;
  $('expand').onclick = () => document.fullscreenElement ? document.exitFullscreen() : $('video').requestFullscreen();
  window.addEventListener('keydown', e => {
    if (e.altKey || e.metaKey || e.ctrlKey || $('edit').open) return;
    if (e.key === 'Escape' && document.body.classList.contains('lib-open')) return drawer(false);
    if (e.target.matches('input,select,button') || comparing) return;
    if (e.key === ' ') { e.preventDefault(); player.toggle(); }
    if (e.key === 'ArrowRight') arrow(1);
    if (e.key === 'ArrowLeft') arrow(-1);
  });
  select(current, true);
  window.MoveGuide = { ready:true, catalog };
})();
