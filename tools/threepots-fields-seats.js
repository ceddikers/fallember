'use strict';
// Three Fields • a seat at the table. The character is tied to a real
// Fields deck. Opponent art follows the same area rules as their cards.
const TPFieldSeats=(()=>{
  const U=TPUI,F=TPFields,B=TPFeel;
  const {round,floor,min,max,cos,sin,PI}=Math;
  const {rect,line,oval,polygon,dot}=TPFieldPixel,{inset}=TPFieldTable;
  const cream='#ffefd1',gold='#ffcb77',green='#93edb6',ink='#190f14';
  const text=(s,x,y,color=cream)=>uiText(s,round(x),round(y),{align:'center',color});
  const premade={...F.rosters,...F.featured};
  const rivals=[
    ['dealer','Crossroads','xDealer',.60,.31,'A balanced mix of all four suits.'],
    ['smith','Steel rush','xGrinder',.46,.32,'Blades wound. Rush finishes the job.'],
    ['gate','Stone circle','xRoped',.54,.34,'Stones hold the line against Blades.'],
    ['scholar','Second wind','xSurveyor',.55,.29,'Cups strengthen wounded allies.'],
    ['spar','Wild leaves','xFell',.49,.36,'Leaves move between pots for fresh Arrivals.'],
    ['charm','Lucky draw','xTamer',.52,.31,'Extra draws keep the hand full.'],
    ['judge','Last Call','xMagistrate',.55,.23,'Sacrifices turn Farewells into fuel.']
  ].filter(([id])=>!TP.host || (TP.host.at==='town' ?
    (TP.host.here||['dealer']).includes(id) : id==='dealer'))
    .map(([id,deck,originalArt,x,y,tip])=>({id,deck,originalArt,x,y,tip}));
  const surprise={name:'RANDOM',deck:'Any opponent',tip:'Let the house choose your opponent.'};
  const chairs=[...rivals,surprise], turns=['Random','You','Opponent'];
  function load() {
    for (const f of rivals) {
      f.art=TPFieldUnlocks.portrait(f.originalArt,f.id);
      f.name=TPFieldUnlocks.name(f.id);
    }
    CardFace.fetch(rivals.map(f=>f.art));
  }
  const wrap=(i,n)=>(i+n)%n;

  // Keep the original custom deck readable in older builds. Saving a
  // premade deck creates a separate case instead of overwriting another one.
  const key='tp.fields.deck.2',more='tp.fields.cases.1';
  function library(ids){
    const read=k=>{try{return JSON.parse(localStorage.getItem(k));}catch{return null;}};
    const campaign=!!TP.host;
    const fit=d=>campaign?TPFieldUnlocks.playerDeck(d,ids):d;
    const lists=Object.fromEntries(Object.entries(premade).map(([k,d])=>[k,fit(d)]));
    const expand=old=>{
      if(F.valid(old))return fit(old);
      if(!Array.isArray(old)||old.length!==12||new Set(old).size!==12||!old.every(id=>ids.includes(id)))return;
      const score=list=>list.filter(id=>old.includes(id)).length;
      const closest=Object.values(lists).sort((a,b)=>score(b)-score(a))[0];
      return [...old,...closest.filter(id=>!old.includes(id))].slice(0,F.SIZE);
    };
    const slots=[];
    // Campaign decks belong to the same save slot as the collection.
    // Browser cases remain intact for standalone play.
    if(campaign) {
      const saved=TP.save.fields?.decks;
      if(Array.isArray(saved))slots.push(...saved.filter(d=>F.valid(d)));
    } else {
      const own=read(key),rest=read(more),legacy=expand(read('tp.fields.deck.1'));
      if(F.valid(own))slots.push(own);
      else if(legacy)lists['Custom + 8']=legacy;
      if(Array.isArray(rest))slots.push(...rest.filter(d=>F.valid(d)));
    }
    const imported=expand(TP.save.deck);
    if(imported && TP.save.deck.some(id=>!TP.parts.START_DECK.includes(id)))
      lists['Imported']=imported;
    const label=i=>i?'Custom '+(i+1):'Custom';
    slots.forEach((list,i)=>lists[label(i)]=fit(list));
    function save(name,draft){
      if(!F.valid(draft)||!draft.every(id=>ids.includes(id)))return;
      let i=slots.findIndex((_,j)=>label(j)===name);
      if(i<0){
        const same=slots.findIndex(d=>d.every(id=>draft.includes(id)));
        if(same>=0)return label(same);
        i=slots.length;
      }
      const next=slots.slice();next[i]=draft;
      try{
        if(campaign){
          TP.save.fields={...TP.save.fields,decks:next};
          TP.parts.keep();
        }else localStorage.setItem(i?more:key,JSON.stringify(i?next.slice(1):draft));
      }
      catch{return;}
      slots[i]=lists[label(i)]=draft;
      return label(i);
    }
    return {lists,save};
  }
  function art(f,x,y,w,h){
    const g=UI.g,im=CardFace.pic(f.art).art||CardFace.lit(f.art);
    if(!im)return;
    const z=max(w/im.width,h/im.height),sw=w/z,sh=h/z;
    const left=clamp(im.width*f.x-sw*.5,0,im.width-sw);
    const top=clamp(im.height*f.y-sh*.39,0,im.height-sh);
    g.save();g.imageSmoothingEnabled=true;
    g.drawImage(im,left,top,sw,sh,x,y,w,h);
    const shade=g.createLinearGradient(0,y,0,y+h);
    shade.addColorStop(0,'#05050b32');shade.addColorStop(.37,'#0a050900');
    shade.addColorStop(.72,'#15080d50');shade.addColorStop(1,'#0c070bf9');
    rect(x,y,w,h,shade);g.restore();
  }
  function badge(x,y,r,col){
    polygon([[x-r,y],[x,y-r],[x+r,y],[x,y+r]],ink);
    polygon([[x-r+1,y],[x,y-r+1],[x+r-1,y],[x,y+r-1]],col);
    dot(x,y-1,cream);
  }
  function frame(f,x,y,w,h,on){
    const cx=x+floor(w/2),base=y+h-20;
    inset(x,y,w,h,on?'#ffde89':'#ad7539',on?'#b26523':'#442221',7);
    inset(x+3,y+3,w-6,h-6,on?'#eab955':'#805436',ink,5);
    if(f.art)art(f,x+6,y+6,w-12,h-12);
    else{
      const g=UI.g,z=min((h-44)/56,(w-24)/86);
      for(const d of [-1,1,0]){
        g.save();g.translate(cx+round(d*z*16),y+round(h*.43)+3*Math.abs(d));
        g.rotate(d*.26);g.scale(z,z);
        CardFace.put(g,CardFace.back(44,56,1),-22,-28);g.restore();
      }
    }
    for(const d of [-1,1]){
      const l=d<0?x+4:x+w-5;
      const k=on?cream:'#d5994a';
      line(l,y+6,l-d*16,y+6,k,2);line(l,y+6,l,y+18,k,2);
      badge(l,y+6,4,k);
    }
    const tag=on?'#863219':'#34181b';
    polygon([[x+4,base-17],[x+w-4,base-17],[x+w-9,base],[x+4,base]],tag);
    rect(x+5,base-17,w-10,1,on?gold:'#ac6740');
    const full=f.name, short=full.replace(/^THE /,'');
    const title=bigText(full,1,cream,{outline:ink});
    if(title.tw<w-16)drawT(UI.g,title,cx-floor(title.tw/2),base-15);
    else text(uiTextW(full)<w-15?full:short,cx,base-5);
    rect(x+5,base,w-10,15,'#130e12');text(f.deck,cx,base+11,on?gold:'#e0c395');
    if(on)rect(x+7,y+h-4,w-14,2,'#ffae48');
  }
  function open({shelf,selected,editor,exit,rules,start,button,feltBox,giltHeading,fixed=false,heading,cupFoe}){
    let foe=0, cursor=0, seat=0, mine=selected, timed=Proto.t, tab=0, page=0;
    if(cupFoe)foe=rivals.findIndex(f=>f.id===cupFoe);
    let manual=false, carried=null, returning=null;
    let lastHover=-1;
    const lists=shelf.lists, saved=Object.keys(lists).filter(k=>!premade[k]);
    const pools=[Object.keys(premade),saved];
    const emblem={'Crossroads':'xBell','Wild leaves':'xHunter','Steel rush':'xLancer',
      'Stone circle':'s6','Second wind':'c3','Lucky draw':'xOcto','Last Call':'xReaper'};
    for(const k of Object.keys(emblem)) emblem[k]=TPFieldUnlocks.portrait(emblem[k]);
    CardFace.fetch(Object.values(emblem));
    const state=()=>({foe:rivals[foe],mine,manual,seat:turns[seat],deck:lists[mine]});
    const tabFor=()=>{tab=premade[mine]?0:1;page=floor(pools[tab].indexOf(mine)/8);};
    function show(){
      tabFor();timed=Proto.t;carried=returning=null;
      CardFace.fetch(lists[mine]);U.Pointer.off();
    }
    function pick(i){
      foe=i===rivals.length?floor(Math.random()*rivals.length):i;
      cursor=foe;
      B.say('tpSeatPick');
    }
    function select(k){
      mine=k;tabFor();CardFace.fetch(lists[k]);B.say('tpMark',true);
    }
    function edit(fresh=false){
      const source=fresh?'New Deck':mine;
      editor(source,fresh?[]:lists[mine],draft=>{
        const name=shelf.save(source,draft);
        if(!name)return false;
        if(!saved.includes(name))saved.push(name);
        mine=name;return true;
      });
    }
    function game(watch){start(state(),watch);}
    // A deck stays selected until another one actually lands on an action.
    // The live button bounds are also the landing zones, without touch padding
    // that could start a game just outside the button.
    function actionAt(deck,x,y){
      if(!deck || !U.Stage.wide || W!==deck.width || H!==deck.height)return;
      return deck.actions.find(a=>x>=a.x && x<a.x+a.w && y>=a.y && y<a.y+a.h);
    }
    function deckDrag(name,id,cx,cy,actions){
      return {
        start(){
          returning=null;
          carried={name,id,cx,cy,actions,width:W,height:H,t:Proto.t};
          B.say('tpAlbumLift');
        },
        drop(x,y){
          const deck=carried,action=actionAt(deck,x,y);
          carried=null;
          if(!action){
            if(deck && !B.calm && deck.x!=null)returning={...deck,t:Proto.t};
            return;
          }
          select(name);
          action.go();
        }
      };
    }
    function drawDeck(){
      const deck=carried||returning;
      if(!deck)return;
      const span=returning ? .15 : .1;
      const u=B.calm?1:clamp((Proto.t-deck.t)/span,0,1);
      if(returning && u===1){returning=null;return;}
      const {name,id,cx,cy}=deck,g=UI.g,w=max(108,uiTextW(name.toUpperCase())+47);
      if(carried){
        deck.x=clamp(Mouse.x,w/2+6,W-w/2-6);
        deck.y=clamp(Mouse.y-(U.Stage.touch?46:30),25,H-25);
      }
      const k=returning?1-smooth(u):1-(1-u)**3;
      g.save();
      g.globalAlpha*=returning?k:1;
      g.translate(round(cx+(deck.x-cx)*k),round(cy+(deck.y-cy)*k));
      if(!B.calm)g.rotate(.07*(1-k));
      const x=-floor(w/2);
      inset(x+4,-11,w,34,'#120a0b','#170f13',4);
      for(const d of [4,2])inset(x,-17+d,w,34,ink,'#d8ad71',4);
      inset(x,-17,w,34,gold,'#381e1b',4);
      inset(x+3,-14,28,28,'#9d6433',ink,3);
      art({art:id,x:.5,y:.32},x+5,-12,24,24);
      const mid=x+31+(w-31)/2;
      text(name.toUpperCase(),mid,1);
      line(x+37,7,x+w-7,7,'#946033');badge(mid,7,3,gold);
      g.restore();
    }
    function choose(go){
      const compact=H<340, w=min(W-16,742),h=min(H,452),x=round((W-w)/2),y=round((H-h)/2);
      const cx=round(W/2),top=y+(compact?38:52),bottom=y+h-(compact?36:46);
      const gap=compact?5:8,step=floor((w+gap)/4),rh=floor((bottom-top+gap)/2);
      giltHeading('CHOOSE YOUR OPPONENT',cx,y+(compact?5:11),w-146);
      button('exit','MENU',x,y+9,67,22,exit);
      button('rules','RULES',x+w-67,y+9,67,22,rules);
      const spots=chairs.map((_,i)=>[x+i%4*step,top+floor(i/4)*rh,step-gap,rh-gap]);
      const hot=spots.findIndex(r=>U.over(...r));
      if(hot!==lastHover && hot>=0)cursor=hot;
      lastHover=hot;
      chairs.forEach((f,i)=>{
        const [X,Y,b,h]=spots[i], on=i===cursor;
        const rise=B.calm?0:round(11*(1-smooth(clamp((Proto.t-timed-i*.023)/.22,0,1))))-(on?2:0);
        frame(f,X,Y+rise,b,h,on);
        U.tap(X,Y,b,h,'foe'+i,()=>{pick(i);go();},{pad:0});
      });
      const cy=round((bottom+y+h)/2);
      const hint=chairs[cursor].tip;
      for(const d of [-1,1])badge(cx+d*(floor(uiTextW(hint)/2)+13),cy,4,gold);
      text(hint,cx,cy+3,gold);
    }
    function turn(dir){seat=wrap(seat+dir,turns.length);B.say('tpMark',true);}
    function ready(back){
      const compact=H<340,w=min(W-18,740),h=min(H,425),x=round((W-w)/2),y=round((H-h)/2);
      const top=y+(compact?37:49),bottom=y+h-(compact?39:52),rh=bottom-top;
      const lw=floor(w*.33), mid=round(x+lw/2),rx=x+lw+9,rw=w-lw-9;
      const f=rivals[foe],cx=round(W/2),right=x+w;
      const foot=bottom+5, fh=compact?27:32,span=floor(rw*.25);
      const actions=[
        {id:'edit',word:'EDIT DECK',x:rx,w:span,y:foot,h:fh,go:()=>edit()},
        {id:'watch',word:'WATCH',x:rx+span+2,w:span-2,y:foot,h:fh,go:()=>game(true)},
        {id:'start',word:'PLAY',x:rx+2*span+3,w:rw-2*span-3,y:foot,h:fh,go:()=>game(false)}
      ];
      if(cupFoe){
        actions.splice(1,1);
        actions[0].w=2*span;
      }
      giltHeading(heading||'GET READY',cx,y+(compact?5:10),w-202);
      button('back',fixed?'BACK':'OPPONENTS',x,y+9,93,22,back);
      button('rules','RULES',right-65,y+9,65,22,rules);
      const ph=rh-(compact?56:69);
      frame(f,x,top,lw,ph,true);
      uiWrapLines(f.tip,lw-12).forEach((s,i)=>text(s,mid,top+ph+14+i*11,gold));
      const modeY=bottom-(compact?23:30);
      button('drawMode',manual?'DRAW BY HAND':'AUTO DEAL',x+3,modeY,lw-6,compact?21:25,()=>{
        manual=!manual;B.say('tpMark',manual);
      },{small:true,pad:0});
      for(const dir of [-1,1])TPHist.arrow(mid+dir*floor(lw*.38),modeY+(compact?10:12),4*dir,gold);
      feltBox(rx,top,rw,rh);
      const l=rx+15,r=right-15,tw=floor((r-l)/2);
      const by=top+14, th=compact?21:25;
      ['PREMADE','MY DECKS'+(saved.length?'  '+saved.length:'')].forEach((s,i)=>{
        const X=l+i*tw;
        const over=U.over(X,by,tw,th);
        inset(X,by,tw-2,th,tab===i?gold:'#935e35',tab===i?'#804222':over?'#4e281e':ink,4);
        text(s,X+tw/2,by+floor(th/2)+3,tab===i?cream:'#dbc39c');
        U.tap(X,by,tw-2,th,i?'custom':'premade',()=>{
          if(tab!==i){
            tab=i;page=0;
            if(pools[i].length){mine=pools[i][0];CardFace.fetch(lists[mine]);}
            B.say('tpAlbumPage');
          }
        },{pad:0});
      });
      const entries=[...pools[tab],null],pages=Math.ceil(entries.length/8);
      const rowY=by+th+5, rowH=floor((bottom-15-rowY-(pages>1?23:0))/4);
      if(tab && !saved.length){
        text('Save a new deck or edit a premade one.',rx+rw/2,rowY+rowH*2,gold);
      }
      entries.slice(page*8,page*8+8).forEach((name,i)=>{
        const X=l+i%2*tw,Y=rowY+floor(i/2)*rowH,w=tw-3,h=rowH-4;
        const active=(carried?.name||mine)===name,hit=U.over(X,Y,w,h),list=lists[name],s=min(44,h-6);
        if(!name){
          inset(X,Y,w,h,hit?gold:'#846840',hit?'#523023':'#24191b',4);
          const mid=X+round(w/2)-26,y=Y+floor(h/2);
          rect(mid-5,y-1,11,3,gold);rect(mid-1,y-5,3,11,gold);
          text('NEW DECK',mid+34,y+3,hit?cream:gold);
          U.tap(X,Y,w,h,'newDeck',()=>edit(true),{pad:0});return;
        }
        inset(X,Y,w,h,active?gold:hit?'#e9ad4e':'#79603b',active?'#583023':hit?'#264536':'#0e231e',4);
        const id=emblem[name]||list[list.length-1];
        const a=Y+round((h-s)/2);
        inset(X+3,a-1,s+2,s+2,active?gold:'#8c6234',ink,3);
        art({art:id,x:.5,y:.32},X+5,a+1,s-2,s-2);
        const tx=X+s+9,cy=Y+floor(h/2);
        uiText(name.toUpperCase(),tx,cy+(h<38?3:-2),{color:active?gold:cream});
        if(h>=38){
          let p=tx;
          for(const suit of ['blade','cup','leaf','stone']){
            const count=list.filter(id=>F.cards[id].suits.includes(suit)).length;
            if(!count)continue;
            U.mark(suit,p,cy+4,1,U.SUITCOL[suit]);
            uiText(String(count),p+10,cy+11,{color:'#e3ceab'});p+=25;
          }
        }
        if(active){
          rect(X+4,Y+h-2,w-8,1,gold);
          const a=X+w-13;
          line(a-4,cy,a-1,cy+3,green,2);line(a-1,cy+3,a+5,cy-4,green,2);
        }
        if(carried?.name===name)rect(X+3,Y+3,w-6,h-6,'#130a0f87');
        U.tap(X,Y,w,h,'deck'+i,()=>select(name),{pad:0,drag:deckDrag(name,id,X+w/2,cy,actions)});
      });
      if(pages>1){
        const X=round(rx+rw/2);
        text((page+1)+' / '+pages,X,bottom-19);
        for(const d of [-1,1]){
          const b=X+d*47;
          TPHist.arrow(b,bottom-22,d*5,gold);
          U.tap(b-15,bottom-33,30,21,d<0?'prev':'next',()=>{page=wrap(page+d,pages);B.say('tpAlbumPage');});
        }
      }
      button('first','FIRST TURN   /   '+turns[seat].toUpperCase(),x,foot,lw,fh,()=>turn(1),{small:true});
      const target=actionAt(carried,Mouse.x,Mouse.y);
      for(const a of actions){
        const hot=carried ? target?.id===a.id : a.id==='start';
        button(a.id,a.word,a.x,foot,a.w,fh,a.go,{hot,sub:a.id==='start'?(carried?.name||mine):null});
        if(carried){
          const center=a.x+floor(a.w/2);
          rect(a.x+8,foot-2,a.w-9,1,hot?green:'#b58547');
          badge(center,foot-2,hot?5:3,hot?green:gold);
        }
      }
      drawDeck();
    }
    function key(code,onReady,go,back){
      if(code==='Escape'){if(onReady)back();else exit();return;}
      if(code==='Enter'){
        if(onReady)game(false);else{pick(cursor);go();}
        return;
      }
      const d={ArrowRight:1,ArrowLeft:-1,ArrowUp:onReady?-2:-4,ArrowDown:onReady?2:4}[code];
      if(!onReady){
        if(d)cursor = wrap(cursor+d,chairs.length);
      }else{
        if(code==='KeyE')edit();
        if(code==='KeyF')turn(1);
        if(code==='KeyW'&&!cupFoe)game(true);
        if(d){
          const keys=Object.keys(lists);
          select(keys[wrap(keys.indexOf(mine)+d,keys.length)]);
        }
      }
    }
    load();tabFor();
    return {choose,ready,key,show,state,pick,edit,refresh:load};
  }
  return {open,library,art};
})();
