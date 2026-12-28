'use strict';
// Local-only live comparison player. Every item starts from a clean fixture.
// Fast input sends the same key as a player, never a faster story clock.
window.addEventListener('load', () => {
  const $ = id => document.getElementById(id);
  const C = CampTalk, E = RoadEv, P = Cutscene;
  const names = { hero:'Ash', duelist:'Simon', duelistBare:'Simon', archer:'Tess', healer:'Celestia',
    mage:'Sophie', sister:'His sister', sixshot:'Six-Shot', rival:'Rival', sable:'Sable' };
  const nice = s => String(s || '').replace(/^a([45])(?=[A-Z])/, 'Area $1 · ').replace(/^hr(?=[A-Z])/, 'Hours · ')
    .replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[_-]/g,' ').replace(/\b\w/g, c => c.toUpperCase());
  const visit = how => ({
    won:'After a win', lost:'After a loss', walked:'After walking away', left:'After leaving',
    paid:'After paying', free:'After a free pass', stood:'After posing', past:'Return visit',
    cups:'After winning the cup challenge', cupsLost:'After losing the cup challenge',
    fed:'After sharing food', bored:'After getting bored', thrown:'After the fall', raced:'After the race',
    letter:'After the letter', soup:'After the soup', lesson:'After the lesson', mended:'After the repair', hand:'After a hand of cards'
  })[how] || nice(how);
  const titleFor = id => ({
    badportrait:'Turn It Round',backrow:'A Seat at Supper',sidegate:'The Abbey Gate',halfprice:'Three Hours',
    a6Fleet:'Area 6 · The Button',a6Blanket:'Area 6 · One Blanket',a6Sandbar:'Area 6 · Six O’Clock',
    a6Still:'Area 6 · Five Minutes',a6Beach:'Area 6 · No Shoes',a6Chips:'Area 6 · Half Each',
    a6Gate:'Area 6 · One to Follow',a6Pass:'Area 6 · The Ridge',a6Camp:'Area 6 · The Last Camp',
    a6Knock:'Area 6 · He Knocks',a6Cuff:'Area 6 · The Blue Sleeve',a6Apple:'Area 6 · For the Walk',
    a6Path:'Area 6 · Wrong Pocket',a6Light:'Area 6 · One More Turn',a6Jump:'Area 6 · Hold On',
    a6Home:'Area 6 · Did She Eat?',a6Check:'Area 6 · Check',a6Bench:'After the Ending · The Five on the Bench',
    duelistMeet:'Meeting Simon',archerMeet:'Meeting Tess',healerMeet:'Meeting Celestia',
    mageMeet:'Meeting Sophie',hillcart:'The Runaway Cart',pineneedles:'Pine Needles',lateanswer:'A Late Answer',
    actPair:'A Night Together',actNight:'The Night Before',shrineMeet:'Sophie at the Shrine',shrineAfter:'Leaving the Shrine',
    lessonsDone:'After the Lesson',intro:'Opening',pairMeet:'Meeting Tess and Celestia',rivalMeet:'Meeting the Rival',crossroads:'The Crossroads'})[id] || nice(id.replace(/^act(\d+)/,'Act $1'));
  const who = k => names[k] || nice(k);
  const titleCase = s => nice(String(s).toLowerCase());
  const lineOf = l => Array.isArray(l) ? {who:l[0], mood:l[1], text:l[2], friends:l[3], ...l[4]} : {...l};
  const words = l => nameIn(l?.text || l?.say || '');
  const catalog = [], byKey = new Map();
  let results = [], current, game, fast = false, playing = false, lastTime = 0, elapsed = 0, due = 0;
  let story, run, initial, endAt = null, failure = false;
  function fail(e) {
    playing = false; failure = true;
    $('error').textContent = String(e.message || e);
    $('status').textContent = 'Playback stopped';
    console.error(e);
  }
  function add(group, key, title, description, lines, settings) {
    const info = lines.map(lineOf);
    const speakers = info.map(l => l.name || who(l.who));
    const listeners = info.flatMap(l => Object.keys(l.friends || {}).map(who));
    const cast = [...new Set([...speakers,...listeners].filter(Boolean))];
    const detail = description || cast.slice(0,6).join(' · ') || 'Scene';
    const search = [key, title, detail, ...cast, ...info.map(l => l.who),
      ['fence','gunman'].includes(settings.id) ? 'six-shot sixshot six shooter' : '', ...info.map(l => l.text || l.say)].join(' ').toLowerCase();
    const item = {group,key,title,detail,search,...settings};
    byKey.set(key, item); catalog.push(item);
  }
  function reset() {
    Bank.story = JSON.parse(story);
    Run.s = {...initial, ...JSON.parse(run)};
    const s = Run.s;
    s.party = ['mage','duelist','archer','healer'].map(kind => ({kind,hp:90,hpMax:100}));
    s.gold = 500; s.act = s.arrived = 4; s.actCamp = false;
    App.wall += 2; App.uiT = App.wall; App.live = true; App.blurred = App.actHeld = false;
    App.screen = 'run'; ActArrive.on = false;
    Object.assign(RunUI,{travel:null,mode:'rest',event:null,sel:0,msg:null,t0:App.wall});
    Object.assign(C,{on:false,kind:null,sc:null,bond:null,bondTail:null,play:null,beats:null,reply:null});
    Object.assign(E,{phase:null,skit:null,game:null,out:null,log:[],queuedAdvance:false});
    Object.assign(P,{P:null,anim:null,pictures:false,nextTap:0,then:null});
    Cam.ox = Cam.oy = 0; Cam.zoom = 1;
    Fx.clear();
    return s;
  }
  // A selection of highlights. Each key supplies its own party and history.
  const passKeys = [
    'story/intro/0/0', 'story/shrineMeet/0/0', 'story/duelistMeet/0/0',
    'story/pairMeet/0/0', 'story/pairClear/0/0', 'stage/crossroads/0',
    'road/sable/0/won', 'story/strangerAbbey/0/0', 'story/strangerThanks/0/0',
    'story/rivalMeet/0/0', 'story/rivalWon/0/0', 'camp/act4/bowl', 'camp/actNight',
    'story/rivalBridge/bowl', 'camp/act7', 'camp/act8', 'story/area3Truth/chair', 'story/area3Home/0/0',
    'story/a4Ask/0/0', 'story/a4Up/0/0', 'story/a4Dinner/0/0', 'story/a4Sea/0/0',
    'story/a5Star/0/0', 'story/hrDark/0/0', 'story/a5Cough/0/0', 'story/a5Ashore/0/0',
    'story/a5Dusting/chess', 'story/a5Hum/known', 'story/hrSize/wreck', 'story/hrTurn/stove',
    'story/a6Fleet/known', 'camp/nightSignal', 'road/lastScoop/entry', 'road/lastScoop/0/after',
    'camp/secondBow', 'story/a6Beach/0/0', 'story/a6Gate/0/0', 'story/a6Pass/0/0',
    'camp/practiceGrip', 'camp/crookedKnot', 'story/a6Camp/signal', 'story/a6Knock/post',
    'story/a6Cuff/key', 'story/a6Apple/knot', 'story/a6Path/hill', 'story/a6Light/0/0',
    'story/a6Jump/grip', 'story/a6Home/chair', 'story/a6Check/0/0', 'story/a6Bench/sketch',
  ];
  const playlists = {
    pass: ['Story pass · Areas 1–6',passKeys],
    short: ['Lighthouse & last camp · Direct', [
      'story/a5Ashore/0/0','story/a5Dusting/0/0','story/a5Hum/0/0','story/hrSize/wreck','story/hrTurn/stove',
      'story/a6Pass/0/0','story/a6Camp/0/0','story/a6Knock/post',
    ]],
    extra: ['Lighthouse & last camp · With talks', [
      'story/a5Cough/0/0','story/a5Ashore/0/0','story/a5Dusting/chess',
      // Include each tower and dune conversation once. A single map may
      // offer fewer stops. Use one outcome per road event, in story order.
      'road/washedUp/entry','road/washedUp/1/after','road/twoCups/entry','road/twoCups/0/after',
      'road/notLit/entry','road/notLit/0/after','story/a5Hum/log',
      'road/theSteps/entry','road/theSteps/1/after','camp/core','camp/landing',
      'road/puffinPost/entry','road/puffinPost/0/after','camp/buttons','camp/count',
      'road/spareRoom/entry','road/spareRoom/0/after','camp/sleeve',
      'road/stormGlass/entry','road/stormGlass/2/after','camp/window',
      'road/theShelf/entry','road/theShelf/0/after','story/hrSize/wreck','story/hrTurn/stove',
      'story/a6Fleet/coat','camp/nightSignal','story/a6Pass/0/0','camp/mapHome',
      'road/rollDown/entry','road/rollDown/1/after','camp/practiceGrip',
      'road/appleTin/entry','road/appleTin/0/after','camp/crookedKnot','story/a6Camp/all','story/a6Knock/post',
    ]],
  };
  function build() {
    const s = reset();
    const eventFor = id => Object.values(EVENTS).find(e=>e.scene===id);
    for (const [id,a] of Object.entries(ANIM_SCENES)) {
      const event = eventFor(id);
      const variants = id === 'rivalScore' ? [Rv2Score,Rv2Again] : id === 'rivalBowl' ? [Rv2Bowl,Rv2After] : [a];
      variants.forEach((scene,v) => {
        P.anim = scene;
        scene.start(s,event||null,()=>{});
        const actor = P.anim;
        const choices = event?.choices?.length ? event.choices : [null];
        choices.forEach((ch,i) => {
          const suffix = v ? ' · Return' : '';
          add('Animated story','story/'+id+'/'+v+'/'+i,titleFor(id)+suffix,
            ch?.label || (ch && 'Choice '+(i+1)),actor.LINES || [],{kind:'story',id,scene,event,i});
        });
      });
    }
    // Repeat visits depend on the previous outcome, not on the player's real save.
    const stories = {
      crossroads:'sableBeat', painter:'painter', fence:'gunman', flats:'outrider', court:'magistrate', square:'juggler',
      room:'climber', gate:'haru', table:'dealer', toll:'collector', clearnight:'nightman',
      lightsout:'saintMet', twonight:'twoTogether', nobody:'nobody', thread:'tailor',
      fairfoul:'fairfoul', modeller:'modeller', lodger:'lodger', odile:'odile', otto:'otto', rival4:'rival4'
    };
    const returns = {
      crossroads:['won'], gate:['won','lost','letter','walked'], room:['won','lost','soup','walked'],
      court:['won','lost','walked'], square:['won','lost','lesson','walked'],
      rival4:['won','lost','sat'], fairfoul:['won','lost','left'], lodger:['won','lost','left'], odile:['won','lost','left'], otto:['won','lost','left'], modeller:['won','lost','left'],
      thread:['won','lost','mended','walked'], table:['won','lost','hand','walked']
    };
    // Keep alternate casts and save histories selectable without playing another scene first.
    for (const [id,tag,label,party,flags] of [
      ['rivalLost','sophie','Only Sophie',['mage']],
      ['rivalLost','alone','Alone',[]],
      ['nestGround','alone','Alone',[]],
      ['fiveBack','alone','Alone',[]],
      ['fiveBack','pair','Returning with Sophie',['mage']],
      ['rivalBridge','bowl','After supper with the rival',null,{rival2Bowl:true}],
      ['rivalRest','bowl','After supper with the rival',null,{rival2Bowl:true}],
      ['area3Truth','storm','Heard the voice, missed camp',null,{nestWord:true}],
      ['a4Ask','simon','Simon without Tess',['duelist']],
      ['a4Ask','fire','After hearing the theater story',null,{campActPair:true}],
      ['a4Up','tess','Only Tess',['archer']],
      ['a4Up','solo','Just the siblings',[]],
      ['a4Early','tess','Tess comes along',['archer']],
      ['a4Early','simon','Simon comes along',['duelist']],
      ['a4Early','celestia','Celestia comes along',['healer']],
      ['a4Doors','pair','Tess and Celestia',['archer','healer']],
      ['a4Laid','solo','Just the siblings',[]],
      ['a4Chairs','solo','Without the guestbook',[]],
      ['a4Back','stone','After the stone',null,{a4Stone:true}],
      ['a4Sea','stone','After the stone',null,{a4Stone:true}],
      ['a5Quay','known','Walked with the rival',null,{a4Rival:true}],
      ['a5Push','solo','No companions',[]],
      ['a5Stars','solo','Without Captain Harold',[]],
      ['a5Star','sophie','Sophie on watch',['mage']],
      ['a5Star','simon','Simon on watch',['duelist']],
      ['a5Star','celestia','Celestia on watch',['healer']],
      ['a5Star','solo','Just the siblings',[]],
      ['a5Lamps','simon','Simon calls for help',['duelist']],
      ['a5Lamps','solo','Ash tells the sailors',[]],
      ['a5Cough','solo','Ash takes the watch',[]],
      ['a5Trade','solo','No companions',[]],
      ['a5Dance','simon','Without Tess',['duelist']],
      ['hrDark','simon','Simon lends a coat',['duelist']],
      ['hrDark','solo','Just the siblings',[]],
      ['hrMeet','later','After Odile and Otto',null,{odile:{won:true},otto:{won:true}}],
      ['a5Ashore','solo','No companions',[]],
      ['a5Hum','log','After the logbook and the oarsman',null,{picks:{notLit:1},'cut.a5Cough':true,a5Watch:{listener:'healer'}}],
      ['hrSize','wreck','After the wreck',null,{'cut.a5Ashore':true}],
      ['hrTurn','stove','After hearing how the lamp was lost',null,{'cut.a5Hum':true,a5Watch:{lostLamp:true}}],
      ['a6Fleet','coat','After the spare room',null,{a5Yellow:true,'cut.a5Cough':true,'cut.a5Hum':true,a5Watch:{listener:'healer',pair:true,lostLamp:true}}],
      ['a6Camp','all','With the lamp, the sketch and the red apple',null,{picks:{appleTin:1},c4Heard:['nightSignal','practiceGrip','crookedKnot'],campConversations:{2:'badportrait'}}],
      ['a5Dusting','chess','With the bottle',null,{a4Chess:true}],
      ['a5Hum','known','After the oarsman',null,{'cut.a5Cough':true}],
      ['a6Fleet','known','Met the oarsman and heard about the lamp',null,{'cut.a5Cough':true,'cut.a5Hum':true}],
      ['a6Fleet','other','The first listener is away',['archer','healer'],{'cut.a5Cough':true,a5Watch:{listener:'mage',pair:false}}],
      ['a6Camp','signal','After the lamp lesson',null,{c4Heard:['nightSignal']}],
      ['a6Bench','sketch','With the drawing from camp',null,{a6Sketch:true}],
      ['a6Home','chair','After the eighth camp',null,{campAct8:true,a5AshoreSimon:true}],
      ['a6Home','needle','After saving a seat',null,{a5AshoreSimon:true}],
      ['a6Jump','grip','After practising together',null,{c4Heard:['practiceGrip']}],
      ['a6Apple','knot','After the scarf promise',null,{c4Heard:['crookedKnot']}],
      ['area3Truth','chair','After the eighth camp',null,{campAct8:true}],
      ['a6Fleet','solo','No companions',[]],
      ['a6Blanket','solo','No companions',[]],
      ['a6Sandbar','solo','No companions',[]],
      ['a6Still','solo','No companions',[]],
      ['a6Chips','solo','The rival judges',[]],
      ['a6Gate','pair','Simon and Sophie',['mage','duelist']],
      ['a6Gate','solo','No companions',[]],
      ['a6Pass','solo','No companions',[]],
      ['a6Camp','boots','After the potato portrait',null,{campConversations:{2:'badportrait'}}],
      ['a6Camp','solo','No companions',[]],
      ['a6Knock','post','Came through the gate',null,{'cut.a6Gate':true}],
      ['a6Knock','solo','No companions',[]],
      ['a6Cuff','solo','No companions',[]],
      ['a6Cuff','key','After promising Yew',null,{'cut.a6Gate':true}],
      ['a6Path','hill','After the last camp',null,{'cut.a6Camp':true}],
      ['a6Path','simon','Simon waits with Ash',['duelist']],
      ['a6Path','solo','No companions',[]],
      ['a6Light','solo','No companions',[]],
      ['a6Jump','solo','No companions',[]],
      ['a6Home','solo','No companions',[]],
      ['area3Truth','nest','After talking it over at camp',null,{nestWord:true,campAct5:true}],
      ['area3Truth','alone','Alone',[]],
      ['area3Home','sophie','Only Sophie',['mage']],
    ]) {
      const s = reset(), scene = ANIM_SCENES[id];
      if (party) { s.party = s.party.filter(p=>party.includes(p.kind)); s.bench = []; }
      Object.assign(Bank.story,flags);
      scene.start(s,null,()=>{});
      add('Animated story','story/'+id+'/'+tag,titleFor(id),label,scene.LINES,{kind:'story',id,scene,party,flags});
    }
    for (const [id,make] of Object.entries(ROAD_SCENES)) {
      const e = Object.values(ROAD_EVENTS).find(e=>e.scene===id);
      const p = make(), flag = stories[id];
      const histories = returns[id] || (Object.hasOwn(p,'AGAIN') ? Object.keys(p.AGAIN) : []);
      const seen = new Set();
      for (const how of [null,...(flag ? histories : [])]) {
        const s = reset();
        const past = how && {how:how==='thrown'?'won':how,[how]:1,won: +(how==='won'||how==='thrown'),
          lost:+(how==='lost'),cards:[],runs:id==='thread' && ['won','lost'].includes(how) ? [{n:3,w:+(how==='won')}] : [],best:3,card:'ace',who:['hero',...s.party.map(p=>p.kind)],party:['hero','mage','duelist','archer','healer']};
        if (past) Bank.story[flag] = id==='crossroads'?1:{...past};
        s.act = s.arrived = e?.act || 4;
        p.start(s,()=>{});
        const text = p.LINES.map(l=>l.text).join('|');
        if (seen.has(text)) continue;
        seen.add(text);
        const rows = p.ROWS || p.CHOICES;
        rows.forEach((ch,i) => {
          const opts = how ? [{}] :
            id==='fence' && ch.go==='cups' ? [5,4,0].map(hits=>({hits,desc:hits+' hits'})) :
            id==='square' && ch.go==='lesson' ? p.END.map(([catches])=>({catches,desc:catches+(catches===1?' catch':' catches')})) :
            id==='gate' && ch.go==='letter' ? GT_WHO.map((k,second)=>({second,desc:who(k)})) :
            id==='table' && ch.go==='hand' ? Object.keys(p.END).map(card=>({card,desc:nice(card)})) :
            id==='table' && ch.go==='cards' ? Object.keys(p.PLAYED).map(result=>({result,desc:nice(result)})) :
            id==='room' && ch.go==='walk' ? [{second:0,desc:"Climbers’ rule"},{second:1,desc:'Keep walking'}] : [{}];
          for (const opt of opts) {
            const label = ch.label || e?.choices?.[i]?.label || 'Choice '+(i+1);
            const branch = opt.hits ?? opt.catches ?? opt.second ?? opt.card ?? opt.result;
            const title = e?.title ? titleCase(e.title) : nice(id);
            const desc = (how ? visit(how)+' · ' : '')+label+(opt.desc?' · '+opt.desc:'');
            add(how?'Return visits':'Animated roadside','stage/'+id+'/'+i+(branch==null?'':'/'+branch)+(how?'/return/'+how:''),
              title,desc,p.LINES,{kind:'stage',id,make,act:s.act,i,past,flag,...opt});
          }
        });
      }
    }
    for (const [key,sc,title,act] of [['night',CampNight,'First Night',1],['fire',CampScene,'Around the Fire',4]]) {
      sc.setup();
      add('Camp','fire/'+key,title,'Animated camp scene',sc.LINES || [],{kind:'fire',sc,act});
    }
    const talks = [...CAMP_CONVERSATIONS,...Object.entries(CAMP4_TALKS).flatMap(([a,L])=>L.map(t=>({...t,act:+a||10}))),{id:'actPair',lines:PAIR_NIGHT},{id:'actNight',lines:NIGHT_BEFORE,act:6}];
    for (const [act,talk] of Object.entries(CAMP_SCENES)) if (talk) talks.push({id:'act'+act,lines:talk.lines,act:+act});
    for (const {id,lines,act} of talks) {
      const title = /^[a-z]-/.test(id) ? words(lineOf(lines[0])).split(/(?<=[.!?]) /)[0] : titleFor(id);
      add('Camp','camp/'+id,title.length > 52 ? title.slice(0,49).trimEnd()+'…' : title,null,lines,{kind:'camp',lines,id,act});
    }
    for (const [id,tag,label,flags] of [
      ['actPair','no-lantern','Without the lantern conversation',{}],
      ['act4','bowl','After supper with the rival',{rival2Bowl:true}],
      ['act4','voice','Supper after hearing the sword',{rival2Bowl:true,emberSaid:{'f-up':true}}],
      ['act5','notebook','After the notebook',{campAct4:true,rival2Bowl:true}],
      ['act5','voice','After hearing the voice before',{emberSaid:{'f-elbow':true}}],
      ['act5','both','Both memories',{campAct4:true,rival2Bowl:true,emberSaid:{'f-up':true}}],
    ]) {
      reset();
      Object.assign(Bank.story,flags);
      const lines = id==='actPair' ? PAIR_NIGHT.filter(l=>!l.when) : CAMP_SCENES[Number(id.slice(3))].lines.map(l=>({...l}));
      add('Camp','camp/'+id+'/'+tag,titleFor(id),label,lines,{kind:'camp',lines,id,flags});
    }
    reset();
    for (const [pair,talks] of Object.entries(BOND_TALKS)) {
      const answers = talks[1].find(l=>l.ask).ask;
      talks.forEach((lines,n) => {
        const options = n === 0 ? [null] : answers;
        options.forEach((a,i) => {
          const label = (n+1)+' · '+(a ? (n===1?'Answer “':'After “')+a.label+'”' : 'First conversation');
          add('Bonds','bond/'+pair+'/'+n+'/'+i,pair.split('+').map(who).join(' & '),label,
            n===2 ? lines.map(l=>({...l,text:l.recall?.[i] || l.text})) : lines.concat(a?.lines || []),{kind:'bond',pair,n,i});
        });
        if (lines.some(l=>l.afterTruth)) {
          const late=lines.map(l=>({...l,text:l.afterTruth||l.text}));
          add('Bonds','bond/'+pair+'/'+n+'/late',pair.split('+').map(who).join(' & '),'After the truth',late,
            {kind:'bond',pair,n,i:0,act:10,flags:{'cut.area3Truth':true}});
        }
      });
    }
    for (const [id,e] of Object.entries(ROAD_EVENTS)) {
      reset();
      Run.s.act = e.act || 2;
      const opening = e.scene ? [] : (e.talk || []);
      const addRoad = (lines,tag,desc) => {
        if (!lines?.length) return;
        const group = tag === 'entry' || tag.startsWith('return/') ? 'Roadside skits' : 'Roadside outcomes';
        add(group,'road/'+id+'/'+tag,titleCase(e.title),desc,lines,{kind:'road',id,e,lines,opening,act:e.act||2});
      };
      addRoad(opening,'entry',null);
      if (!e.scene && Object.getOwnPropertyDescriptor(e,'talk')?.get) {
        const histories = id==='notLit' ? ['note'] : ['won','lost','left'];
        const seen = new Set([JSON.stringify(opening)]);
        for (const how of histories) {
          reset();
          if (how==='note') Bank.story.a5Note = true;
          else Bank.story[id] = {how,[how]:1};
          const lines = e.talk, key = JSON.stringify(lines);
          if (!seen.has(key)) addRoad(lines,'return/'+how,how==='note'?'After finding the note':visit(how));
          seen.add(key);
        }
      }
      e.choices.forEach((ch,i) => {
        for (const [key,sub] of [['after',''],['win',' · Success'],['lose',' · Failure'],['won',' · Victory'],['lost',' · Defeat']]) {
          const outcome = key==='after'?ch:ch[key];
          if (!outcome) continue;
          const read = (flags={},repeat=false) => {
            const s = reset(); s.act = e.act || 2;
            if (repeat) Bank.story[id] = {how:key,[key]:2};
            Object.assign(s,flags);
            return outcome.after;
          };
          const lines = read(), label = (ch.label||'Choice '+(i+1))+sub;
          addRoad(lines,i+'/'+key,label);
          if (!Object.getOwnPropertyDescriptor(outcome,'after')?.get || !['won','lost'].includes(key)) continue;
          const loot = {gunman:['gunBow'],moonmaid:['mrpClean','mrpStaff'],drumman:['thdQuiet','thdSword']}[id];
          const variants = [];
          if (id==='sable' && key==='won') variants.push(['again','Already owns Seamcutter',{sableBlade:false}]);
          if (key==='won' && loot) {
            variants.push(['reward','Weapon reward',{[loot.at(-1)]:true}]);
            if (loot.length===2) variants.push(['bonus','Bonus',{[loot[0]]:true}],['both','Bonus and weapon',{[loot[0]]:true,[loot[1]]:true}]);
          }
          if (['lastchair','moonmaid','drumman','gunman'].includes(id)) variants.push(['again','Rematch',{},true]);
          const seen = new Set([JSON.stringify(lines)]);
          for (const [tag,detail,flags,again] of variants) {
            const alt = read(flags,again), signature = JSON.stringify(alt);
            if (!seen.has(signature)) addRoad(alt,i+'/'+key+'/'+tag,label+' · '+detail);
            seen.add(signature);
          }
        }
      });
    }
    reset();
    for (const [id,pages] of Object.entries(CUTSCENES)) {
      if (!id.startsWith('bond:')) add('Illustrated scenes','picture/'+id,titleFor(id),null,
        pages.flatMap(p=>p.lines||[]),{kind:'picture',id});
    }
    for (const [value,[title,keys]] of Object.entries(playlists)) {
      for (const key of keys) if (!byKey.has(key)) throw Error('Missing playlist scene '+key);
      $('filter').add(new Option(title+' ('+keys.length+')',value));
    }
    for (const group of new Set(catalog.map(x=>x.group))) {
      $('filter').add(new Option(group+' ('+catalog.filter(x=>x.group===group).length+')',group));
    }
  }
  function start(item) {
    const s = reset();
    if (item.party) { s.party = s.party.filter(p=>item.party.includes(p.kind)); s.bench = []; }
    Object.assign(Bank.story,item.flags);
    if (item.act) s.act = s.arrived = item.act;
    else if (/^a[456]/.test(item.id)) s.act = s.arrived = {a4:10,a5:13,a6:16}[item.id.slice(0,2)];
    // A new selection has no previous gameplay frame. Give the real camp
    // dissolve a clean source instead of a snapshot of the previous item.
    Object.assign(Camp,{dissolve:null,play:null,supper:null,lesson:null});
    if (item.kind==='camp' || item.kind==='bond') {
      Cam.ox = Cam.oy = 0; Cam.zoom = 1;
      Camp.draw(App.ctx, App.wall);
    }
    game = {done:false, picks:0, actor:null};
    const finish = () => { game.done = true; };
    switch (item.kind) {
      case 'story':
        App.screen = 'cutscene'; P.anim = item.scene; P.id = item.id;
        item.scene.start(s,item.event||null,finish); game.actor = P.anim;
        break;
      case 'stage':
        RunUI.mode = 'event'; if (item.past) Bank.story[item.flag] = item.id==='crossroads'?1:{...item.past};
        game.actor = item.make(); game.actor.start(s,finish);
        break;
      case 'picture':
        // A new selection has no outgoing scene. Otherwise the game's wipe
        // replays the previous item's last line over the opening caption.
        App.screen = 'cutscene';
        P.pictures = true; P.play(item.id,finish);
        break;
      case 'fire':
        item.sc.setup();
        Object.assign(C,{on:true,kind:'scene',sc:item.sc,t0:App.wall});
        break;
      case 'camp':
        C.say(item.lines.map(lineOf),null,item.id);
        break;
      case 'bond':
        Bank.story.bonds = {lv:{},moves:[],answers:{[item.pair]:item.i}};
        bondTalk(s,{pair:item.pair,n:item.n}); C.askSel = item.i;
        break;
      case 'road':
        RunUI.mode = 'event'; RunUI.event = {title:item.e.title,choices:[],road:true};
        E.E = item.e; E.id = item.id;
        if (item.lines !== item.opening && item.opening.length) {
          E.play(item.opening,'choose'); E.phase = 'choose';
        }
        E.play(item.lines,'done');
        break;
    }
  }
  function stageInput(p,tap) {
    if (p.phase === 'choose') {
      const choice = game.picks ? (current.second ?? 0) : current.i;
      p.sel = choice;
      if (App.wall - p.chooseT > (fast ? .48 : 1.55)) {
        p.pick(choice);
        if (p.phase !== 'choose') game.picks++;
      }
    } else if (p.phase==='game' && current.id==='square') {
      // Keep the selected ending stable in both modes, including missed catches.
      p.G.auto = p.G.caught < (current.catches ?? 0);
    } else if (p.phase === 'cups') {
      const G = p.game, t = p.clock(), q = G.shots[G.n];
      if (G.st === 'wait' && t > G.at + .25) p.draw1();
      if (G.st === 'draw' && q && t >= q.a + q.D - (G.n < (current.hits ?? 5) ? 0 : .3)) p.letGo(t);
    } else if (p.phase === 'away' && current.id==='table') {
      p.cardsOver({first:current.result==='first',res:current.result||'none'});
    } else if (p.phase === 'pick') {
      if (App.wall > (game.pickAt||0)) {
        p.sel = p.got.length; if (p.got.length===3) p.key('ArrowDown');
        p.key('Space'); game.pickAt = App.wall + .38;
      }
    } else if (['bet','book'].includes(p.phase)) {
      if (current.card && p.phase==='bet') p.bsel = p.hand.order.indexOf(current.card);
      if (App.wall - (p.phase==='book'?p.bookT:p.betT) > (fast ? .8 : 2.2)) p.key('Space');
    } else if (tap) p.key('Space');
  }
  function advance(dt) {
    if (game.done) return;
    App.wall += dt; App.uiT = App.wall; elapsed += dt;
    const tap = fast && elapsed >= due;
    if (tap) due += .125;
    const p = game.actor;
    const ready = (owner,text) => tap || (!fast && App.wall - owner.lt0 > text.length/owner.CPS + 1.1 + text.length*.018);
    if (p) stageInput(p,tap);
    else if (P.P) {
      if (ready(P,words(P.line()))) P.key('Space');
      if (!P.P) game.done = true;
    } else if (C.on) {
      const l = C.lines?.[C.i];
      talkTick();
      // End on the last film frame, before drawScene paints the rest menu.
      if (C.kind==='scene' && C.clock()>=C.sc.len) C.end();
      else if (C.on && (C.kind === 'scene' ? tap : l===C.lines[C.i] && ready(C,words(l)))) C.key('Space');
      if (!C.on && !P.P) game.done = true;
    } else if (E.phase==='talk') {
      E.reactionTick();
      if (E.phase==='talk' && ready(E,E.text(E.lines[E.i]))) E.key('Space');
      if (E.phase!=='talk') game.done = true;
    } else game.done = true;
    if (game.done) return;
    UI.keyHits = []; uikitFrameStart();
    try {
      if (p) {
        Cam.ox = Cam.oy = 0; Cam.zoom = 1;
        p.draw(App.ctx);
        if (!p.phase) game.done = true;
      } else renderRun();
    } finally { uikitFrameEnd(); }
    if (elapsed > 360) throw Error('The scene has stopped advancing. Select the next scene to continue.');
    const raw = p ? p.lineAt?.(p.clock())?.L : P.P ? P.line() :
      C.on ? (C.kind==='scene'?C.sc.lineAt(C.clock())?.L:C.lines[C.i]) : E.phase==='talk'?E.lines[E.i]:null;
    if (raw !== game.line) {
      game.line = raw;
      $('caption').textContent = raw ? [raw.name || raw.tag || who(raw.who),words(raw)].filter(Boolean).join(' — ') : '';
    }
    $('clock').textContent = Math.floor(elapsed/60)+':'+(elapsed%60).toFixed(1).padStart(4,'0');
  }
  function list() {
    const q = $('search').value.toLowerCase().trim().replace(/six[ -]?shooter/,'six-shot');
    const group = $('filter').value;
    const source = playlists[group] ? playlists[group][1].map(k=>byKey.get(k)) : catalog;
    results = source.filter(r=>(!group || playlists[group] || r.group===group) && q.split(/\s+/).every(w=>r.search.includes(w)));
    $('top').disabled = !results.length;
    $('count').textContent = results.length+' of '+catalog.length+' scenes and branches';
    const fragment = document.createDocumentFragment();
    for (const r of results) {
      const button = document.createElement('button'), sub = document.createElement('span');
      button.textContent = r.title; sub.textContent = r.detail;
      button.append(sub); button.onclick = () => select(r,true);
      button.setAttribute('aria-current',r===current);
      r.button = button; fragment.append(button);
    }
    $('list').replaceChildren(fragment);
  }
  function show() {
    $('status').textContent = failure ? 'Playback stopped' : playing ? '' : game?.done ? 'Finished' : 'Paused';
    $('play').textContent = playing ? 'Pause' : game?.done ? 'Replay' : 'Play';
    $('normal').setAttribute('aria-pressed',!fast); $('rapid').setAttribute('aria-pressed',fast);
  }
  function select(item,runNow=true,spam=fast) {
    if (!item) return;
    current?.button?.setAttribute('aria-current','false');
    current = item; fast = spam; playing = runNow;
    elapsed = lastTime = 0; due = .125; endAt = null; failure = false;
    $('error').textContent = $('caption').textContent = '';
    $('title').textContent = item.title;
    $('group').textContent = item.group+'  /  '+item.detail;
    current.button?.setAttribute('aria-current','true');
    if (current.button?.isConnected) {
      const b = current.button.getBoundingClientRect(), l = $('list').getBoundingClientRect();
      if (b.top < l.top || b.bottom > l.bottom) $('list').scrollTop += b.top-l.top-26;
    }
    const hash = '#'+item.key+(fast?'!spam':'');
    try { history.replaceState(null,'',hash); } catch { location.hash = hash; }
    try {
      start(item); advance(.001);
      if (!playing && !fast && (item.kind==='road'||item.kind==='picture')) advance(item.kind==='road' ? 1.42 : .52);
    } catch (e) { fail(e); }
    show();
  }
  function move(d,automatic=false) {
    const i = results.indexOf(current);
    if (automatic && (i<0 || i+1>=results.length)) { playing=false; show(); return; }
    select(results[i<0?0:(i+d+results.length)%results.length], true, automatic && $('after').value==='both' ? false : fast);
  }
  function finish() {
    switch ($('after').value) {
      case 'repeat': return select(current);
      case 'stop': playing=false; show(); return;
      case 'both': if (!fast) return select(current,true,true);
    }
    move(1,true);
  }
  function toggle() {
    if (game.done || failure) return select(current);
    playing = !playing; lastTime = 0; show();
  }
  function step(){
    playing = false;
    try { advance(1/30); } catch(e){ fail(e); }
    show();
  }
  function tick(now) {
    window.reviewFrame(tick);
    if (!playing || document.hidden) { lastTime=0; return; }
    if (game.done) {
      if (!endAt) endAt = now+650;
      if (now>=endAt) finish();
      return;
    }
    const dt = lastTime ? Math.min(.08,(now-lastTime)/1000 * Number($('rate').value)) : .016;
    lastTime = now;
    try { advance(dt); } catch(e) { fail(e); show(); }
  }
  function key(e) {
    if (e.target.matches('input,select') || e.repeat) return;
    const id = {Space:'play',ArrowLeft:'previous',ArrowRight:'next',KeyR:'replay',KeyF:'full',Period:'step',KeyS:fast?'normal':'rapid'}[e.code];
    if(id){e.preventDefault();$(id).click();}
  }
  try {
    const hash = location.hash.slice(1);
    Store.canWrite = false; Settings.sound = Settings.music = Settings.autoText = false;
    // The player has its own shortcuts. Suppress in-game key prompts only on this page.
    uiKeys = r2Keys = () => {};
    Cards.start = () => true;
    window.removeEventListener('resize',resize);
    App.canvas.width = VW; App.canvas.height = VH;
    view.s = 1; view.ox = view.oy = 0;
    for(const k of ['Mage','Duelist','Archer','Healer','Rival']) Bank.story['met'+k] = true;
    Run.start(4242); App.wall = 10;
    story = JSON.stringify(Bank.story);
    initial = {...Run.s}; run = JSON.stringify(initial);
    build();
    const route = document.documentElement.dataset.storyPass || (document.documentElement.hasAttribute('data-story-pass') && 'pass');
    const pass = playlists[route] && (!hash || playlists[route][1].includes(hash.replace(/!spam$/,'')));
    if (pass) { $('filter').value = route; $('after').value = 'next'; }
    list();
    $('search').oninput = $('filter').onchange = list;
    for (const id of ['filter','after','rate']) $(id).addEventListener('change', e => e.target.blur());
    $('top').onclick = () => select(results[0],true,$('after').value==='both'?false:fast);
    $('normal').onclick = () => select(current,true,false);
    $('rapid').onclick = () => select(current,true,true);
    $('previous').onclick = () => move(-1); $('next').onclick = () => move(1);
    $('replay').onclick = () => select(current); $('step').onclick = step;
    $('play').onclick = $('screen').onclick = toggle;
    $('full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : $('screen').requestFullscreen();
    $('link').onclick = async () => {
      try { await navigator.clipboard.writeText(location.href); $('link').textContent='Copied'; setTimeout(()=>$('link').textContent='Copy scene link',1400); }
      catch { window.prompt('Copy this scene link',location.href); }
    };
    window.sceneReview = {catalog,key,select,advance,get game(){return game},get current(){return current},get elapsed(){return elapsed}};
    select(byKey.get(hash.replace(/!spam$/,'')) || (pass ? results[0] : byKey.get('road/cart/entry')) || catalog[0],false,hash.endsWith('!spam'));
    window.reviewFrame(tick);
  } catch(e) { fail(e); }
});
