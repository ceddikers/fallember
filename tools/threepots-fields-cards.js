'use strict';
// The native card face takes a view of a Fields unit. No Fields cards enter the Classic collection.
const TPFieldCards = (() => {
  const F = TPFields, U = TPUI, { cards, has } = F;
  let loaded = false;
  function load() {
    if (loaded) return;
    const sheet = new Image();
    loaded = true;
    sheet.onerror = () => { loaded = false; };
    sheet.onload = () => {
      const w = sheet.width / 2, h = sheet.height / 2;
      ['fKnife','fScribe','fFerry','fCrab'].forEach((id,i) => {
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        c.getContext('2d').drawImage(sheet, i % 2 * w, (i >> 1) * h, w, h, 0, 0, w, h);
        CardFace.portrait(id, c);
      });
    };
    sheet.src = CARD_PICS.dir + 'fields-quartet.png';
  }

  const glossary = {
    Arrival: 'Does something the first time this enters each pot.',
    Crossing: 'Does something when this moves.',
    Farewell: 'Does something when this dies.',
    Sacrifice: 'Destroy an ally in the same pot.',
    Shatter: 'Spend Shield to damage an enemy.',
    Guard: 'Enemies must attack a Guard first.',
    Rush: 'Can attack enemy cards immediately.',
    Shield: 'Block the next hit.',
    Slay: 'Kill an enemy and survive for a bonus.',
    Ravage: '+2 ATK against damaged enemies.',
    Chain: 'Attacks hit an extra random enemy.',
    Inspire: 'Give your other allies here extra ATK this turn.',
    Bridge: 'Move HP from this pot to another.',
    Discover: 'Choose one of three tactics. Scout lets you pick your next draw from the top two cards.'
  };
  const suitRules = {
    blade: 'On Arrival, deal 1 to the unhurt foe with the most HP.',
    cup: 'On first entry here, give another wounded ally +1/+1. Lowest HP first.',
    stone: "Blade can't cut this card.",
    leaf: 'Can move to another pot.'
  };
  const keyword = new RegExp('\\b(' + Object.keys(glossary).join('|') + ')\\b','g');
  const highlights = [[keyword, HOT[1]]];
  const flags = { endure:'endured', restore:'restored', welcome:'welcomed', flank:'flanked',
    breakShield:'shattered', cover:'covered', ferry:'ferried',
    kiln:'fired', ambush:'evaded', veil:'veiled' };
  const spent = (c,k) => !!c[flags[k]] || (F.arrivalTraits.has(k) && c.visited===7) ||
    (k === 'shield' && c.shield === false);
  const view = c => {
    const d = cards[c.id];
    return { id:c.id, uid:c.key == null ? 0 : c.key + 1, field:d, v:c.atk == null ? d.attack : F.power(c),
      hp:c.hp ?? d.hp, max:c.max ?? d.hp };
  };
  function words(c) {
    const d = cards[c.id], tags = [], effects = [], arrival = [];
    for (const k of d.ruleKeys) {
      if (F.arrivalTraits.has(k)) {
        arrival.push(F.effects[k].slice('Arrival: '.length));
      } else if (['guard','shield','rush'].includes(k)) {
        if (!spent(c,k)) tags.push(F.effects[k].slice(0,-1));
      } else effects.push(k);
    }
    if (c.shield && !has(c,'shield')) tags.push('Shield');
    if (c.chasing && !has(c,'rush')) tags.push('Rush');
    const lines = [];
    function append(rule,used) {
      // Keep a trailing number or short word with its phrase without
      // adding a line or moving the nameplate.
      const rows=uiWrapLines(rule,U.BW-16), last=rows.length-1;
      if (last>0 && uiTextW(rows[last])<38) {
        const lead=rows[last-1].split(' ');
        while (lead.length>2) {
          const tail=lead[lead.length-1]+' '+rows[last];
          if (uiTextW(tail)>uiTextW(lead.slice(0,-1).join(' '))) break;
          lead.pop();
          rows[last]=tail;
        }
        rows[last-1]=lead.join(' ');
      }
      for (const text of rows)
        lines.push({text, color:used ? U.STILL : CREAM, marks:used ? null : highlights});
    }
    if (arrival.length) append('Arrival: '+arrival.join(' '),spent(c,d.ruleKeys[0]));
    if (tags.length) lines.push({text:tags.join(' / '), color:HOT[1]});
    for (const k of effects) append(F.effects[k],spent(c,k));
    return lines;
  }
  function big(c,x,y,o={}) {
    U.bigCard(view(c), x, y, {still:true, lines:words(c), ...o});
  }
  function notesFor(c,w) {
    const d = cards[c.id], notes = [];
    function add(suit,name,text,keyword) {
      const lines=uiWrapLines(text,w-18);
      notes.push({suit,name,text,keyword,lines,h:20+lines.length*10});
    }
    for (const suit of d.suits) add(suit,TP.parts.SUIT[suit].name,suitRules[suit],false);
    const rules = words(c).map(line=>line.text).join(' ');
    for (const name of new Set(rules.match(keyword))) add(d.suit,name,glossary[name],true);
    return notes;
  }
  // The same stepped brass edge surrounds the hanging stat strip and the
  // glossary. Leave the tavern visible everywhere else around the portrait.
  function brass(x,y,w,h) {
    const g=UI.g;
    function cut(X,Y,W,H,color) {
      g.fillStyle=color;
      g.fillRect(X+3,Y,W-6,H);
      g.fillRect(X+1,Y+1,W-2,H-2);
      g.fillRect(X,Y+3,W,H-6);
    }
    cut(x+1,y+2,w,h,'rgba(6,3,6,.75)');
    cut(x,y,w,h,'#120b0f');
    cut(x+1,y+1,w-2,h-2,'#87502f');
    cut(x+2,y+2,w-4,h-4,'#1c1215');
    g.fillStyle='#d49046';g.fillRect(x+4,y+1,w-8,1);
    for(const X of [x+4,x+w-13]){
      g.fillStyle='#ffdc90';g.fillRect(X,y+1,9,1);
      g.fillStyle='#b67741';g.fillRect(X,y+h-2,9,1);
    }
  }
  // Seven-pixel silhouettes keep the suit stamps distinct from keywords.
  const stamps={
    Arrival:   '...#.../...#.../.#.#.#./..###../...#.../#.....#/#######',
    Crossing:  '....#../.....#./#######/......./#######/.#...../..#....',
    Farewell:  '..###../.#...#./#.....#/#.#.#.#/#.....#/.##.##./..#.#..',
    Sacrifice: '...#.../...#.../..###../..###../.#####./.#.###./..###..',
    Shatter:   '...#.##/..#.#../...#.../###.###/..#..../.#..#../#...#..',
    Guard:     '#..#..#/#######/.#####./.##.##./.#...#./.#...#./#######',
    Rush:      '##..#../.##..#./..##..#/..##..#/.##..#./##..#../.......',
    Shield:    '..###../##...##/#..#..#/#..#..#/.#.#.#./..###../...#...',
    Slay:      '#.....#/.#...#./..#.#../...#.../#.#.#.#/.#...#./#.#.#.#',
    Ravage:    '..#.#.#/..#.#.#/.#.#.#./.#.#.#./.#.#.#./#.#.#../#.#.#..',
    Chain:     '....##./...#..#/..#.#.#/.#.#.#./#.#.#../#..#.../.##....',
    Inspire:   '...#.../..###../.#.#.#./...#.../..###../.#.#.#./...#...',
    Bridge:    '#.....#/##...##/#.###.#/#.....#/#######/#.....#/#.....#',
    Discover:  '...#.../.#.#.#./..###../#######/..###../.#.#.#./...#...'
  };
  function definition(note,x,y,w) {
    const g=UI.g, ink=note.keyword?'#ffce7f':U.SUITCOL[note.suit];
    const end=x+23+uiTextW(note.name);
    g.fillStyle='#644027';g.fillRect(end+5,y+7,x+w-14-end,1);
    if(note.keyword){
      const rows=stamps[note.name].split('/');
      for(let j=0;j<rows.length;j++){
        g.fillStyle=j<2?'#fff0b9':j<5?ink:'#d78439';
        for(let i=0;i<7;i++)if(rows[j][i]==='#')g.fillRect(x+10+i,y+4+j,1,1);
      }
    } else {
      const suit=TP.parts.SUIT[note.suit];
      g.fillStyle=suit.dark;g.fillRect(x+7,y+2,12,11);
      g.fillStyle=suit.col;g.fillRect(x+7,y+1,12,11);
      U.mark(note.suit,x+9,y+3,1,suit.ink);
    }
    uiText(note.name,x+23,y+10,{color:ink});
    note.lines.forEach((line,i)=>uiText(line,x+9,y+21+i*10,{color:CREAM}));
  }
  // Anchor the stack to the scaled card frame, including during the fade.
  let last = null, since = 0;
  function tooltip(c,left,y,z=1) {
    const key = c && c.id + '/' + c.key;
    if (last !== key || U.Drag) { last = key; since = Proto.t; }
    const age = Proto.t - since - .75*(Proto.animationRate??1);
    if (age < 0 || !c) return;
    // The leftmost draw choice can have almost no room on its left.
    const gap=Math.ceil(14*z)+3, right=Math.round(left-gap);
    const flip=right<164, after=Math.round(left+U.BW*z+gap);
    const w=Math.min(178,(flip?W-after:right)-5);
    let x=flip?after:right-w;
    const notes = notesFor(c,w);
    const height = notes.reduce((n,q)=>n+q.h,7);
    const g = UI.g, k = TPFeel.calm ? 1 : clamp(age/.14,0,1);
    let top = Math.round(clamp(y,5,H-height-6));
    // If a hovered unit is under the stack, prefer keeping the edge aligned
    // with the preview. On a crowded short screen step left of the unit.
    if (Mouse.x>=x-3 && Mouse.x<=x+w+3 && Mouse.y>=top-3 && Mouse.y<=top+height+3) {
      if (Mouse.y-height>=39) top=Math.round(Mouse.y-height-34);
      else if (Mouse.y+height<=H-40) top=Math.round(Mouse.y+34);
      else x=Math.max(5,Math.round(Mouse.x-w-32));
    }
    g.save(); g.globalAlpha *= k;
    brass(x,top,w,height);
    top+=5;
    for (const note of notes) {
      definition(note,x,top,w);
      top += note.h;
    }
    g.restore();
  }
  function stats(v,mid,y,width) {
    const mana=v.field.cost+' MANA',atk=v.v+' ATK',hp=v.hp+'/'+v.max+' HP';
    const textWidth=uiTextW(mana)+uiTextW(atk)+uiTextW(hp);
    const gap=Math.min(15,Math.floor((width-14-textWidth)/2));
    const total=textWidth+2*gap;
    let x=mid-Math.floor(total/2);
    brass(x-7,y,total+14,17);
    for(const [i,stat] of [mana,atk,hp].entries()){
      if(i){
        const sep=x-Math.ceil(gap/2);
        UI.g.fillStyle='#82512d';UI.g.fillRect(sep,y+5,1,7);
        UI.g.fillStyle='#e8af65';UI.g.fillRect(sep-1,y+8,3,1);
      }
      uiTextTint(stat,x,y+11,{color:'#dfc9ae'},[
        [/\d+(?= MANA)/g,'#dfbaff'],
        [/\d+(?= ATK)/g,U.fieldStat(v.v,v.field.attack)],
        [/\d+(?=\/)/g,U.fieldStat(v.hp,v.field.hp,true)],
        [/\d+(?= HP)/g,U.fieldStat(v.max,v.field.hp,true)]
      ]);
      x+=uiTextW(stat)+gap;
    }
  }
  function inspect(c,side,top,bottom,context,hover,pinned=false) {
    if (!c) { tooltip(null); return; }
    if (hover) U.HOVER = view(c);
    const {x,w} = side, mid = Math.round(x+w/2), v = view(c);
    const info = [];
    if (c.boost) info.push('+'+c.boost+' ATK this turn');
    if (c.shield === false && has(c,'shield')) info.push('Shield spent');
    if (c.played && !c.shield && !c.fired && has(c,'kiln')) info.push('Needs Shield');
    if (context) info.push(context);
    const text = uiWrapLines(info.join(' / '),w-6);
    // Keep the preview anchored when moving between plain and crested cards.
    const h = bottom-top, crest = pinned?44:34;
    const z = Math.min(1,(w-4)/150,(h-26-text.length*10)/(U.BH+crest));
    const spare = h-26-(U.BH+crest)*z;
    const y = top+Math.ceil(crest*z)+Math.floor(Math.min(spare*.32,spare-text.length*10));
    const g = UI.g;
    g.save(); g.translate(mid, y); g.scale(z,z);
    big(c, -U.BW/2, 0, {still:pinned});
    g.restore();
    const foot=Math.round(y+U.BH*z)+6;
    stats(v,mid,foot,w-6);
    text.forEach((s,i)=>uiText(s,mid,foot+27+i*10,{align:'center',color:HOT[1]}));
    const preview = U.over(x+5,y,w-10,U.BH*z);
    if (preview) U.HOVER = v;
    U.tap(x+5,y,w-10,U.BH*z,'fieldArt',()=>{ U.Peek={c:v,t:Proto.t,bare:true,stay:true}; });
    tooltip(hover || preview ? c : null,mid-U.BW*z/2,y,z);
  }
  function small(c,x,y,z,on,opts={}) {
    const o = {z,...opts}, v = view(c);
    if (TP.DEFS[c.id]) U.live(UI.g,v,x,y,o,on,'fields-'+c.id);
    else U.card(UI.g,v,x,y,o);
  }
  return {load,view,small,big,inspect,tooltip,words,spent,glossary,suitRules,notesFor};
})();

