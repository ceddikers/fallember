'use strict';
// The opening hand is reserved by the rules on shuffle. Reveal it in order,
// keep the opponent's cards hidden and only commit the mulligan once.
const TPFieldOpening=(()=>{
  const U=TPUI,C=TPFieldCards,B=TPFeel,F=TPFields;
  const {round,min,max,floor,abs,sin,cos,PI}=Math;
  const {rect,oval,line,polygon}=TPFieldPixel,{inset}=TPFieldTable;
  const cream='#fff0cf',gold='#ffd17b',dark='#150e13';
  const text=(s,x,y,color=cream)=>uiText(s,round(x),round(y),{align:'center',color});
  const phase=(t,a,b)=>clamp((t-a)/b,0,1);
  const ease=u=>1-(1-u)**3;
  const mix=(a,b,k)=>a+(b-a)*k;
  function sparkle(x,y,age,reach,n=14){
    if(B.calm||age<0||age>.32)return;
    const g=UI.g,u=age/.32;
    g.save();g.globalAlpha*=1-u*u;
    for(let i=0;i<n;i++){
      const a=i*PI*2/n+.13,r=reach*(.57+i%5*.15)*ease(u);
      const X=round(x+r*cos(a)),Y=round(y+sin(a)*r+u*u*8);
      const c=i%3?gold:cream;
      if(i%4===1 && u<.63){
        rect(X-3,Y,7,1,c);rect(X,Y-3,1,7,c);
      }else line(X,Y,X+cos(a)*(1-u)*5,Y+sin(a)*(1-u)*5,c,2);
    }
    g.restore();
  }
  const clash=1.92,stride=.18,flight=.46;
  function layout(){
    const cx=round(W/2),pitch=min(164,floor((W-18)/5));
    const z=min(1,(pitch-7)/155,(H-134)/231);
    const cy=round(H*.508),foot=min(H-39,round(cy+z*98+52));
    const slots=Array.from({length:5},(_,i)=>({
      x:cx+(i-2)*pitch,y:cy+round((i-2)**2*2*z),z,r:B.calm?0:(i-2)*.022
    }));
    return {cx,pitch,z,cy,foot,slots};
  }
  function deckTop(drawn){
    const p=TPDeck.at(0),n=min(16,F.SIZE-drawn);
    return {x:p.x,y:p.y-(n-1)*min(1.25,p.s*1.7),z:p.s};
  }
  function glow(x,y,r,ink){
    const g=UI.g,c=g.createRadialGradient(x,y,0,x,y,r);
    c.addColorStop(0,ink);c.addColorStop(1,'#08070800');
    g.fillStyle=c;g.fillRect(x-r,y-r,2*r,2*r);
  }
  function back(p,id){
    const g=UI.g;
    g.save();g.translate(p.x,p.y);g.rotate(p.r||0);g.scale(p.z,p.z);
    CardFace.put(g,CardFace.back(44,56,id),-22,-28);g.restore();
  }
  function face(card,p,lit=false){
    const g=UI.g;
    g.save();g.translate(round(p.x),round(p.y));g.rotate(p.r);g.scale(p.z,p.z);
    if(lit)inset(-71,-99,142,199,lit==='trade'?'#ff733b':gold,'#7b5327',7);
    C.big(card,-68,-96,{still:true});g.restore();
  }
  function catchCorners(slot,age){
    if(B.calm||age<0||age>.28)return;
    const g=UI.g,f=phase(age,0,.28),lock=ease(phase(age,0,.1));
    g.save();g.translate(round(slot.x),round(slot.y));g.rotate(slot.r);g.scale(slot.z,slot.z);
    g.globalAlpha*=1-phase(f,.55,.45);
    for(const m of [-1,1])for(const n of [-1,1]){
      const x=m*(69+7*(1-lock)),y=n*(96+9*(1-lock));
      for(const [r,c] of [[6,dark],[4,'#bf7a33'],[2,cream]]){
        line(x,y,x-13*m,y,c,r);line(x,y,x,y-12*n,c,r);
      }
      rect(x-2,y-2,5,5,gold);rect(x-1,y-1,2,2,cream);
    }
    g.restore();
  }
  function seal(p,k){
    const g=UI.g,x=round(p.x),y=round(p.y-94*p.z);
    g.save();g.translate(x,y);g.rotate(-.12*(1-k));
    const size=k+.17*sin(k*PI);
    g.scale(size,size);
    for(const [r,c] of [[17,dark],[16,'#b46b2e'],[15,gold],[14,'#661923'],[12,'#be3224']])oval(0,0,r,r,c);
    for(const d of [-1,1]){
      line(-6,6*d+1,6,-6*d+1,dark,4);line(-6,6*d,6,-6*d,cream,3);
    }
    g.restore();
    const Y=round(p.y+96*p.z);
    polygon([[x-33,Y-2],[x+35,Y-2],[x+30,Y+15],[x-38,Y+15]],dark);
    polygon([[x-32,Y-1],[x+33,Y-1],[x+29,Y+13],[x-36,Y+13]],'#9b281c');
    rect(x-35,Y+12,64,1,'#ff8a48');text('REDRAW',x-1,Y+9);
  }
  // A card turns edge-on once, changing from the small stack print to the
  // full rules face. Only the card as a whole moves.
  function fly(card,from,to,progress,id){
    const g=UI.g,u=clamp(progress,0,1),k=smooth(u),arc=sin(u*PI);
    const x=mix(from.x,to.x,k),y=mix(from.y,to.y,k)-arc*min(57,H*.15);
    const r=mix(0,to.r,k)-arc*.26,turn=smooth(phase(u,.18,.59));
    const w=mix(from.z*44,to.z*136,k)+arc*13;
    // A short tail of brass flecks traces the leading corner of the card.
    g.save();g.globalAlpha*=arc*.89;
    for(let i=0;i<8;i++){
      const v=max(0,u-i*.027),q=smooth(v);
      const X=round(mix(from.x,to.x,q)+(i%4-1.5)*6);
      const Y=round(mix(from.y,to.y,q)-sin(v*PI)*min(57,H*.15)+i%3*5);
      rect(X,Y,i%3?2:3,2,i%2?gold:cream);
    }
    g.restore();
    g.save();g.translate(x,y);
    glow(0,0,w*.85,'#ffc65369');
    g.rotate(r);g.scale(max(.018,abs(cos(turn*PI))),1);
    if(turn<.5)back({x:0,y:0,z:w/44},id);
    else face(card,{x:0,y:0,z:w/136,r:0});
    g.restore();
  }
  function settle(card,src,dest,u){
    const g=UI.g,k=smooth(u),arc=sin(u*PI);
    const x=mix(src.x,dest.x,k),y=mix(src.y,dest.y,k)-13*arc;
    const w=mix(src.z*136,dest.z*44,k),blend=smooth(phase(u,.48,.31));
    g.save();g.translate(x,y);g.rotate(src.r*(1-k)-arc*.055);
    if(blend<1){
      g.save();g.globalAlpha*=1-blend;
      face(card,{x:0,y:0,z:w/136,r:0});g.restore();
    }
    if(blend>0){
      g.globalAlpha*=blend;
      C.small(card,-w/2,-28*w/44,w/44,false,{enlarged:true});
    }
    g.restore();
  }
  function lightPots(A,t){
    for(let i=0;i<3;i++){
      const age=t-.22-i*.09;
      if(age<0||age>.34)continue;
      const g=UI.g,k=age/.34,{x,y}=A.pot(i),w=A.L.pw*.44;
      g.save();g.globalAlpha*=1-k*k;
      glow(x,y,w,'#ffb53272');
      oval(round(x),round(y),round(w*(.68+.34*ease(k))),round(w*.47*ease(k)),gold,1);
      for(const d of [-1,1])sparkle(x+d*w*.8,y,age,24,12);
      g.restore();
    }
  }
  function begin(A,choice,ui){
    const {button,giltHeading}=ui;
    const {hand,deck}=A.s.players[0],manual=choice.manual;
    const introAt=Proto.t,picked=[],marked=[],draws=[],trades=[];
    const pan=i=>({pan:(i-2)*.13});
    let mode='intro',transition=0,dealAt=0,held=null,read=null,cue=0;
    let carried=null,home=null;
    const canDraw=()=>mode==='draw'&&!held&&draws.length<hand.length;
    function take(all=false,origin=null){
      if(!canDraw())return;
      const first=draws.length,end=all?hand.length:first+1;
      for(let i=first;i<end;i++){
        const time=Proto.t+(i-first)*(B.calm?0:stride);
        draws.push({time,duration:B.calm?0:(origin ? .29 : flight),origin,sounded:!!origin});
      }
    }
    function deal(){
      mode='draw';dealAt=Proto.t;
      if(!manual)take(true);
    }
    function hurry(){
      if(mode!=='draw')return;
      dealAt=Proto.t-2;
      for(const d of draws){d.landed=d.sounded=true;d.time=dealAt;}
      B.say('tpCatch');mode='pick';
    }
    if(B.calm)deal();else B.say('tpFieldClash',{part:'slide'});
    const drag={
      start(){
        if(!canDraw())return;
        const p=deckTop(draws.length);
        held={dx:U.Press.x-p.x,dy:U.Press.y-p.y};B.say('tpPull');
      },
      drop(x,y){
        if(!held)return;
        const p=deckTop(draws.length),q={x:x-held.dx,y:y-held.dy,z:p.z};
        held=null;
        if(!inside(x,y))return;
        if(q.x<p.x-12 || Math.hypot(q.x-p.x,q.y-p.y)>30)take(false,q);
      }
    };
    function toggle(i){
      if(mode!=='pick')return;
      if(picked.includes(i))picked.splice(picked.indexOf(i),1);
      else if(picked.length<2)picked.push(i);
      else {snd('deny');return;}
      marked[i]=Proto.t;
      B.say('tpFieldTrade',{on:picked.includes(i),...pan(i)});
    }
    function inside(x,y){
      return U.Stage.wide && x>=0 && x<W && y>=0 && y<H;
    }
    // A drag proposes a change to one seal. Only the confirmation button
    // actually exchanges cards. Returning to the original spot cancels it.
    function aim(x,y){
      const {i,from,downY}=carried;
      const {cx,foot}=layout(),p=deckTop(hand.length),selected=picked.includes(i);
      const valid=inside(x,y)&&carried.w===W&&carried.h===H;
      const dy=y-downY,nearDeck=abs(x-p.x)<=22*p.z+14 && y>=p.y-28*p.z-10;
      const width=clamp(floor(p.x-22*p.z-cx)-12,61,118);
      const controls=y>=foot-6 && y<=foot+36;
      const keep=controls && x>=cx-width-12 && x<cx;
      const redraw=controls && x>=cx && x<=cx+width+12;
      const dx=x-carried.downX,dist=Math.hypot(dx,dy);
      const canMark=valid && !selected && picked.length<2 && dist>=16;
      const mark=canMark && !keep && (nearDeck || redraw ||
        dy>45*from.z && y>=from.y+88*from.z && !(x<80&&y>H-40));
      const clear=valid && selected && (keep || dy<-50*from.z && !nearDeck);
      // Leave the rim of the destination visible beneath the carried print.
      const u=smooth(phase(dist,4,85*from.z)),z=from.z*(1-.35*u);
      return {valid,width,mark,clear,pose:{
        x:clamp(x+(from.x-carried.downX)*z/from.z,70*z,W-70*z),
        y:clamp(y+(from.y-downY)*z/from.z-16*u,116*z,foot-96*z-20),
        z,r:B.calm?0:from.r-.073*u
      }};
    }
    const tradeDrag=i=>({
      start(){
        if(mode!=='pick'||!U.Press)return;
        read=null;home=null;C.tooltip(null);
        carried={i,from:layout().slots[i],downX:U.Press.x,downY:U.Press.y,w:W,h:H};
        B.say('tpAlbumLift');
      },
      drop(x,y){
        if(carried?.i!==i)return;
        const dest=aim(x,y);
        carried=null;
        if(!dest.valid||mode!=='pick')return;
        if(dest.mark||dest.clear)toggle(i);
        if(!B.calm)home={i,p:dest.pose,t:Proto.t};
      }
    });
    function handoff(){
      mode='done';
      A.open(picked,A.handLayout().slots());
    }
    function commit(){
      mode='commit';transition=Proto.t;
      if(B.calm)handoff();
      else B.say('tpFieldCommit');
    }
    function finish(indices){
      if(mode!=='pick'||carried)return;
      C.tooltip(null);home=null;
      if(!indices.length){picked.length=0;commit();return;}
      // The rules pop in selection order, then shuffle the returns into
      // the deck. Never remove a card from the draw pile for a preview.
      indices.forEach((i,j)=>trades.push({i,card:deck[deck.length-1-j],delay:j*.092}));
      if(B.calm){commit();return;}
      mode='return';transition=Proto.t;
    }
    function key(code){
      if(carried)return;
      const advance=code==='Enter'||code==='Space';
      if(mode==='intro'){if(advance)deal();return;}
      if(mode==='draw'){
        if(advance&&draws.length===hand.length)hurry();
        else if(advance)take(code==='Enter');
      }else if(mode==='pick'){
        if(/^Digit[1-5]$/.test(code))toggle(+code.at(-1)-1);
        if(code==='Enter')finish(picked);
      }
    }
    function step(){
      const t=Proto.t;
      if(mode==='intro'){
        if(!cue&&t-introAt>=.40){B.say('tpFieldClash',{part:'strike'});cue++;}
        if(cue===1&&t-introAt>=.91){B.say('tpFieldClash',{part:'land'});cue++;}
        if(t-introAt>=clash)deal();
      }
      if(mode==='draw'){
        draws.forEach((d,i)=>{
          if(t<d.time)return;
          if(!d.sounded){if(!B.calm)B.say('tpPull',pan(i));d.sounded=true;}
          if(!d.landed&&t>=d.time+d.duration){if(!B.calm || i===draws.length-1)B.say('tpCatch',pan(i));d.landed=true;}
        });
        if(draws.length===hand.length && draws.every(d=>d.landed))mode='pick';
      }
      if(mode==='return'){
        for(const q of trades){
          const age=t-transition-q.delay;
          if(!q.sent && age>=0){q.sent=true;B.say('tpReturn',pan(q.i));}
          if(!q.pulled && age>=.39){q.pulled=true;B.say('tpPull');}
          if(!q.landed && age>=.8){q.landed=true;B.say('tpCatch',pan(q.i));}
        }
        if(t-transition>=1.10+trades.at(-1).delay)commit();
      }
      if(mode==='commit' && t-transition>=.74)handoff();
    }
    function veil(shade){
      const g=UI.g;
      g.save();g.globalAlpha*=shade;
      rect(0,0,W,H,'#0b060bd1');
      glow(W/2,H*.51,W*.57,'#0a523f96');
      g.restore();
    }
    function draw(){
      const t=Proto.t,dt=t-transition,age=t-dealAt;
      const pick=mode==='pick',returning=mode==='return',settling=mode==='commit';
      const drawn=draws.filter(d=>t>=d.time).length+(held?1:0);
      const away=returning?trades.filter(q=>dt-q.delay>=.29&&dt-q.delay<.39).length:0;
      const foe=delay=>mode==='intro'?0:B.calm?5:clamp(floor((age-delay)/stride)+1,0,5);
      const sent=foe(.07),caught=foe(.30);
      A.openingTable(drawn-away,sent,caught);
      const skip=fn=>button('skip','SKIP',W-77,H-32,68,23,fn,{small:true});
      if(mode==='intro'){
        if(t-introAt>1.64)veil(smooth(phase(t-introAt,1.64,.28)));
        TPFieldEntrance.draw(A,choice,t-introAt,ui);
        skip(deal);return;
      }
      for(let i=caught;i<sent;i++){
        const k=phase(age,.07+i*stride,.23),arc=sin(k*PI);
        back({x:A.pileX+(27+i*10)*smooth(k),y:12+arc*11,z:.32+.09*arc,r:arc*.33},A.backOf(1));
      }
      const {cx,pitch,z,cy,foot,slots}=layout(),g=UI.g;
      const pile=deckTop(drawn-away),backId=A.backOf(0);
      const target=carried&&aim(Mouse.x,Mouse.y);
      if(home && t-home.t>=.16)home=null;
      const shade=settling?1-smooth(phase(dt,0,.41)):1;
      // The board is the stage. Keep the lower corner and both piles
      // visible as the focus shifts between deck, five prints and table.
      veil(shade);
      if(!settling){
        const high=cy-136*z;
        const y=round(max(8,high*.5-24));
        giltHeading(pick?'MULLIGAN':returning?'REDRAW':'OPENING HAND',cx,y,min(420,W-100));
        text(A.s.first?'You go second  /  2 mana and a coin':'You go first  /  1 mana  /  No first draw',cx,y+36,gold);
      }
      const last=draws.at(-1);
      const shine=target&&picked.length<2&&!picked.includes(carried.i)?1:
        pick&&last&&!B.calm?1-smooth(phase(t,last.time+last.duration,.23)):pick?0:shade;
      if(shine){
        g.save();g.globalAlpha*=shine;
        glow(pile.x,pile.y,pile.z*63,target?.mark?'#fc663bcc':'#ffc4636b');
        if(target?.mark)inset(round(pile.x-22*pile.z)-3,round(pile.y-28*pile.z)-3,
          round(44*pile.z)+6,round(56*pile.z)+6,gold,'#942812',5);
        TPDeck.draw(0);g.restore();
      }
      if(settling)lightPots(A,dt);
      const dest=settling&&A.handLayout().slots();
      let hover=null;
      const flights=[];
      if(read&&read.press!==U.Press)read=null;
      for(const [i,slot] of slots.entries()){
        const left=slot.x-68*z,top=slot.y-96*z,sel=picked.includes(i);
        const hit=[slot.x-pitch*.49,top-12,pitch*.98,192*z+27];
        const on=pick&&!carried&&U.over(...hit);
        if(on)hover=i;
        const d=draws[i],q=trades.find(v=>i===v.i);
        const lifted=carried?.i===i||home?.i===i;
        if(!d?.landed||q&&returning||lifted){
          const high=lifted||canDraw()&&i===draws.length;
          inset(round(left),round(top),round(136*z),round(192*z),high?'#d69c50':'#574530',
            lifted?'#10251f':'#090e10a6',7);
          for(const m of [-1,1])for(const n of [-1,1]){
            const X=slot.x+round(68*z)*m,Y=slot.y+round(96*z)*n;
            line(X-m*10,Y,X,Y-n*10,high?gold:'#917548',2);
          }
          if(!q){
            oval(slot.x,slot.y,13,13,high?gold:'#896237',1);
            text(String(i+1),slot.x,slot.y+3,high?cream:'#ad895a');
          }
        }
        if(!d||t<d.time)continue;
        if(!d.landed){
          flights.push(()=>fly(hand[i],d.origin||pile,slot,d.duration?phase(t,d.time,d.duration):1,backId));
        }else if(settling){
          settle(q?q.card:hand[i],slot,dest[i],phase(dt,i*.034,.336));
        }else if(q){
          const a=dt-q.delay;
          if(a<0)face(hand[i],{...slot,y:slot.y-7},'trade');
          else if(a<.29)flights.push(()=>fly(hand[i],pile,{...slot,y:slot.y-7},1-a/.29,backId));
          else if(a<.39)sparkle(pile.x,pile.y,a-.29,24);
          else if(a<.80)flights.push(()=>fly(q.card,pile,slot,phase(a,.39,.41),backId));
          else {face(q.card,slot);catchCorners(slot,a-.8);sparkle(slot.x,top+192*z,a-.8,38);}
        }else{
          const amount=B.calm?1:ease(phase(t,marked[i]??-5,.125));
          const lift=B.calm||returning?0:round(7*(sel?amount:1-amount)+(on?4:0));
          const p={...slot,y:slot.y-lift};
          if(lifted){
            const a=target?target.pose:home.p,k=target?0:ease(phase(t,home.t,.16));
            const pos={x:mix(a.x,p.x,k),y:mix(a.y,p.y,k),z:mix(a.z,p.z,k),r:mix(a.r,p.r,k)};
            const red=target?.mark || sel&&!target?.clear;
            flights.push(()=>{
              glow(pos.x,pos.y,150*pos.z,red?'#ef532bc9':target?.clear?'#58ef9dab':'#ffc46083');
              face(hand[i],pos,red?'trade':true);
              if(red)seal(pos,1);
            });
          }else{
            if(sel||on)glow(p.x,p.y,165*z,sel?'#ef532b9d':'#ffc46083');
            face(hand[i],p,sel?'trade':on);
            sparkle(p.x,p.y+94*z,t-d.time-d.duration,25,11);
            if(sel){seal(p,amount);sparkle(p.x,p.y-94*z,t-marked[i],32,13);}
          }
          if(pick){
            const press=U.Press;
            if(U.Stage.touch&&press?.h?.id==='open'+i&&!press.moved&&t-press.t>.35)read={press,i};
            U.tap(...hit,'open'+i,()=>{
              if(read?.i===i){read=null;return;}
              toggle(i);
            },{pad:0,drag:tradeDrag(i)});
          }
        }
      }
      if((pick&&!carried)||canDraw())button('back','BACK',10,H-33,63,23,ui.lobby,{small:true,pad:0});
      if(target){
        // These are drop areas, not confirmation buttons. Show exactly what
        // will happen to this card and keep the previous seals intact.
        C.tooltip(null);
        const full=picked.length===2&&!picked.includes(carried.i);
        const {width}=target;
        for(const d of [-1,1]){
          const x=cx+(width/2+6)*d,hot=d<0?target.clear:target.mark,col=d<0?'#8be8b3':'#ff9d72';
          inset(x-width/2,foot,width,28,hot?col:'#916338',hot?(d<0?'#164836':'#792b21'):dark,5);
          text(d<0?'KEEP':full?'2 / 2':'REDRAW',x,foot+17,hot?cream:'#d0b691');
        }
      }else if(pick){
        text('Choose up to 2 cards to replace.',cx,foot-11);
        button('keep','KEEP ALL',cx-127,foot,122,29,()=>finish([]),{hot:!picked.length});
        button('redraw',picked.length?'REDRAW '+picked.length:'REDRAW',cx+4,foot,122,29,()=>finish(picked),{hot:!!picked.length,off:!picked.length});
        if(hover==null)C.tooltip(null);
        else C.tooltip(hand[hover],slots[hover].x-68*z,slots[hover].y-96*z,z);
      }else if(mode==='draw'){
        if(canDraw()){
          const dx=pile.z*22,dy=pile.z*28;
          const box=[pile.x-dx-7,pile.y-dy-7,dx*2+14,dy*2+29];
          U.tap(...box,'draw',()=>take(),{pad:0,drag});
          text('Tap your deck or drag a card from the stack.',cx,foot-11);
          button('drawAll','DRAW ALL',cx-72,foot,144,29,()=>take(true),{hot:true});
        }else if(!held)button('fast','SKIP DEAL',cx-48,foot,96,24,hurry,{small:true});
      }
      flights.forEach(fn=>fn());
      if(held)back({x:Mouse.x-held.dx,y:Mouse.y-held.dy,z:pile.z,r:-.1},backId);
    }
    return {key,step,draw,get locked(){return mode==='return'||mode==='commit';}};
  }
  return {begin};
})();
