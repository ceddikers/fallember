'use strict';
// Only the card body travels. All animated colour is painted separately on the felt.
const TPFieldSummons = (() => {
  const B=TPBrush,F=TPFeel,fx=TPFieldFX;
  const {C,seg,glow,dim}=B;
  const {dot,line,oval,arc,fork,streak,glint}=TPFieldPixel;
  const {PI,sin,cos,min,max,abs,floor}=Math, sides=[-1,1];
  const spells={...TPFieldSpells,...TPFieldTide,...TPFieldImpact,...TPFieldRitual};
  // Sound and motion are keyed to the same moment in each illustration.
  // Durations include leaving the hand and landing in the selected slot.
  const cue=(K,material,duration,force,...beats)=>({K,material,duration,force,beats});
  const great={
    xReaper:   cue(C.red,   'eclipse', 1.39,3.4,.43,.71),
    xHaru:     cue(C.coral, 'petal', 1.19,1.6,.45),
    xKnight:   cue(C.storm, 'storm', 1.31,4.3,.41,.59),
    xSix:      cue(C.fire,  'shot', 1.42,2.3,.25,.339,.428,.517,.606,.695),
    xSable:    cue(C.violet,'night', 1.19,1.9,.39,.55),
    xGlass:    cue(C.jade,  'glass', 1.25,1.7,.57),
    xTailor:   cue(C.coral, 'thread', 1.17,1.3,.47),
    xRod:      cue(C.violet,'storm', 1.22,2.8,.42,.56),
    xTicket:   cue(C.coral, 'paper', 1.16,1.4,.38,.50),
    xClerk:    cue(C.gold,  'clock', 1.24,2.4,.48),
    xHost:     cue(C.gold,  'steam', 1.25,1.1,.38,.50),
    xJuggler:  cue(C.violet,'torch', 1.34,1.1,.32,.48,.64),
    xAdmirals: cue(C.sky,   'salvo', 1.34,3.8,.39,.52),
    xAnchor:   cue(C.water, 'surf', 1.29,4.1,.43),
    xWash:     cue(C.ice,   'bubble', 1.23,1.1,.29,.53,.63),
    xEight:    cue(C.sky,   'surf', 1.28,1.5,.40,.63),
    xTwo:      cue(C.coral, 'twins', 1.35,1.7,.40,.59),
    s6:        cue(C.fire,  'magma', 1.34,4.0,.40,.50),
    s5:        cue(C.jade,  'boulder', 1.25,3.4,.39,.48),
    c4:        cue(C.straw, 'grain', 1.21,2.2,.44),
    xGlutton:  cue(C.fire,  'furnace', 1.36,3.3,.33,.55),
    xHoard:    cue(C.gold,  'coin', 1.34,2.6,.40,.48),
    xAsOne:    cue(C.violet,'quill', 1.30,2.3,.47),
    xSaint:    cue(C.gold,  'sun', 1.33,1.5,.49),
    xStranger: cue(C.straw, 'petal', 1.26,1.1,.30,.43,.55),
    xNobody:   cue(C.jade,  'night', 1.30,1.2,.39,.68),
    xLancer:   cue(C.red,   'steel', 1.24,3.1,.40,.53),
    xBearer:   cue(C.ice,   'frost',  1.32,3.0,.34,.45,.69)
  };
  const suits={blade:C.fire,cup:C.gold,leaf:C.wind,stone:C.steel};
  const originals=new Set(['fKnife','fScribe','fFerry','fCrab']);
  function plan(c,moving) {
    const d=TPFields.cards[c.id],first=!moving&&!c.played;
    const hero=first && great[c.id];
    const accent=first && (d.cost===4 || originals.has(c.id));
    const weight=hero ? (d.cost-5)/2 : 0;
    return {id:c.id,first,hero,accent,weight,suit:d.suit,K:hero?hero.K:suits[d.suit],
      duration:moving?.36:hero?hero.duration:accent?.32:.23,
      d:hero?.40:accent?.58:.35};
  }
  // The throw starts on the actual held card (or the dealer's back). After
  // the toss, time is in the same units as beats, particles and prop motion.
  // Coordinates are local to the chosen slot. +X points into the free lane,
  // +Y toward the other seat. The card face stays rigid throughout.
  const opening=.15;
  function flight(e,b,u,f,x,y,z) {
    const t=seg(u,opening,1), toward=e.w?1:-1;
    // Bank back into the board from the right-hand rail.
    const side=e.slot===2 || (e.p===2 && e.slot===1)?-1:1;
    const ramp=(a,d)=>smooth(seg(t,a,d));
    const jump=(a,d)=>4*seg(t,a,d)*(1-seg(t,a,d));
    const hit=(a,d)=>sin(PI*seg(t,a,a+d));
    const {beats}=e.hero;
    let X=0,Y=0,S=1,R=0, toss=.22, arch=0, bank=0, mask, open=1;
    // Some prints disappear into the felt. A second, moving cutout exposes
    // the entire card in place. There is no crossfade between two portraits.
    function uncover(shape,a,d) {
      mask=shape;open=ramp(a,d);
    }
    switch(e.id) {
      case 'xReaper': { // A red cut splits the shadow under the sinking moon.
        uncover('slash',.34,.59);
        const pull=ramp(.43,.76)-ramp(.76,1);
        X=9*pull;Y=32*pull;R=-.12*pull;S+=.32*pull;
        break;
      }
      case 'xKnight': { // Free fall, sword contact, then a much lower rebound.
        const fall=1-seg(t,.16,.41)**3, bounce=jump(.41,.59);
        Y=134*fall+19*bounce+5*jump(.59,.72);
        S+=.52*fall+.15*bounce+.06*jump(.72,1);
        R=-.09*fall+.046*bounce; toss=.275;
        break;
      }
      case 'xHaru': { // Draw through the gate in one oblique stroke.
        const dash=1-ramp(.32,.49), brake=hit(.49,.18);
        X=(102-23*seg(t,0,.32))*dash-6*brake;
        Y=58*dash+11*(1-ramp(.5,1));
        R=.24*dash-.09*brake;S+=.2*dash+.2*hit(.29,.27);
        break;
      }
      case 'xSix': { // Skid into the slot; knock back off each barrel.
        toss=.17;bank=-.22;
        const slide=1-ramp(0,.24);
        X=62*slide;Y=11*slide;R=.2*slide;
        for(const [i,beat] of beats.entries()) {
          const kick=hit(beat,.083),m=i%2?1:-1;
          X+=m*4*kick;Y+=5*kick;R+=m*.072*kick;
        }
        S+=.17*(1-ramp(.7,1));
        break;
      }
      case 'xSable': { // Bank above the flock, dive, then hook back.
        const v=seg(t,0,.8), turn=v*PI;
        X=67*(1-v)+33*sin(turn*2);Y=19*(1-v)+96*sin(turn)**2;
        R=.42*sin(turn*2);S+=.4*sin(turn)**2+.08*hit(.8,.2);
        break;
      }
      case 'xGlass':
        uncover('facet',.18,.57);
        Y=17*jump(.24,.89);S+=.27*jump(.22,.89);
        break;
      case 'xTailor':
        uncover('stitch',.11,.47);
        X=15*hit(.47,.4);Y=8*hit(.47,.53);R=-.16*hit(.47,.4);
        break;
      case 'xRod': { // Snap upwards between the two discharges.
        const charge=ramp(.17,.42)-ramp(.56,.99);
        Y=65*charge;X=4*(hit(.42,.065)-hit(.485,.075));
        S+=.37*charge;R=-.06*hit(.56,.29);toss=.16;
        break;
      }
      case 'xTicket': { // Slide under the punch, feed through in two clicks.
        const rail=(1-seg(t,.01,.38))**2;
        X=79*rail+19*(1-ramp(.38,.5))+8*(1-ramp(.5,.62));
        Y=9*hit(.38,.12)+5*hit(.5,.12);S+=.08*(1-ramp(.55,1));
        R=-.1*rail; toss=.19;
        break;
      }
      case 'xClerk': { // Clockwise wind, spring-release on the key turn.
        const dial=PI*(1.25*ramp(0,.48)-.27*ramp(.48,.8));
        const r=1-ramp(.47,.87);
        X=(32+31*cos(dial))*r;Y=(45+30*sin(dial))*r;
        R=(.38-.87*ramp(.05,.48))*r;S+=.21*r;
        break;
      }
      case 'xHost':
        arch=30;toss=.31;
        Y=13*jump(.34,.5)+27*jump(.5,.91);
        R=.1*hit(.34,.16)-.12*hit(.5,.41);S+=Y*.009;
        break;
      case 'xJuggler': {
        const a=jump(0,.32),d=jump(.32,.48),c=jump(.48,.64);
        X=78*(1-ramp(0,.32))+29*ramp(.32,.48)-29*ramp(.48,.64);
        Y=92*a+47*d+33*c+10*jump(.64,.88);R=-.46*a+.34*d-.24*c;
        S+=Y*.003;toss=.15;
        break;
      }
      case 'xAdmirals': {
        const surf=1-ramp(.03,.66),guns=hit(.39,.13)-hit(.52,.19);
        X=82*surf+9*guns;Y=18*surf+53*jump(.08,.55);
        R=.15*surf+.11*guns;S+=.25*surf+.12*hit(.48,.39);
        break;
      }
      case 'xAnchor': { // Swing on a taut chain; drop straight through the wake.
        const swing=1-ramp(.03,.36),fall=1-seg(t,.24,.43)**2;
        X=51*swing;Y=96*fall+23*swing;R=-.32*swing;
        S+=.33*fall+.12*hit(.43,.22);toss=.26;
        break;
      }
      case 'xWash': {
        const bubble=jump(.06,.63);
        Y=79*bubble+13*jump(.63,.84);X=37*bubble+11*sin(t*PI*4)*bubble;
        R=-.19*sin(t*PI*4)*bubble;S+=.25*bubble;toss=.17;
        break;
      }
      case 'xEight': {
        const glide=1-.44*ramp(.09,.4)-.35*ramp(.43,.63)-.21*ramp(.63,1);
        X=105*glide;Y=16*glide+11*hit(.14,.26)+8*hit(.4,.23);
        R=-.12*sin(5*t*PI)*glide;S+=.15*glide;
        break;
      }
      case 'xTwo':
        uncover('wings',.28,.59);Y=37*jump(.31,1);S+=.21*jump(.31,1);
        break;
      case 's6': {
        const step=1-ramp(0,.4), stomp=1-ramp(.4,.5);
        X=54*step+18*stomp;Y=43*step+16*jump(.4,.5);
        R=-.15*step+.15*jump(.4,.5);S+=.37*step+.1*hit(.5,.28);
        break;
      }
      case 's5':
        uncover('slab',.22,.48);Y=18*jump(.36,.66);S+=.24*jump(.36,.66);
        break;
      case 'c4': { // Follow the rim as the mill rolls in.
        const v=seg(t,0,.74),wheel=sin(v*PI);
        X=87*(1-v)**2;Y=39*wheel;R=-.43*sin(2*PI*v);
        S+=.24*wheel;bank=.19;
        break;
      }
      case 'xGlutton':
        uncover('jaws',.29,.55);S+=.41*jump(.33,.84);Y=16*jump(.33,.84);
        break;
      case 'xHoard': {
        const rise=ramp(.22,.4)-ramp(.48,.91);
        Y=29*rise;X=9*rise;S+=.42*rise;R=-.14*rise;
        arch=44;bank=-.4;toss=.34;
        break;
      }
      case 'xAsOne': { // The wings catch the falling print, then glide home.
        const catchAir=jump(.28,1);
        X=22*catchAir;Y=89*(1-ramp(0,.28))+69*catchAir;
        S+=.39*catchAir;R=.17*sin(PI*2*t)*catchAir;
        break;
      }
      case 'xSaint':
        uncover('sun',.1,.49);Y=52*jump(.19,1);S+=.3*jump(.19,1);
        break;
      case 'xStranger': { // Pendulum of the hanging lamp.
        const wind=1-ramp(.12,.96);
        X=(32+29*cos(PI*3*t))*wind;Y=(63+12*cos(PI*6*t))*wind;
        R=.31*cos(PI*3*t)*wind;S+=.23*wind;
        break;
      }
      case 'xNobody':
        uncover('veil',.39,.68);Y=6*hit(.55,.45);R=.06*hit(.57,.35);
        break;
      case 'xLancer': {
        const charge=1-ramp(.27,.4), recoil=jump(.4,.53);
        X=(17+18*ramp(.05,.27))*charge;Y=(85+39*ramp(.05,.27))*charge+24*recoil;
        S+=.31*charge+.15*recoil;R=-.21*charge+.09*recoil;
        break;
      }
      case 'xBearer':
        uncover('ice',.27,.69);Y=19*jump(.34,.69);S+=.18*jump(.34,.69);
        break;
    }
    // During a cutout throw the face contracts to a spark at the destination.
    // Spawn it at full size behind the closed aperture before the first cut.
    const a=seg(u,0,mask?opening:toss), k=a*(2-a);
    const entering=mask && a<1;
    b.x=lerp(f.x,x+side*X*z,k);
    b.y=lerp(f.y,y+toward*Y*z,k)+toward*arch*z*sin(a*PI);
    b.s=lerp(f.s,(entering?.09:S)*z,k);
    b.r=lerp(f.r,-side*toward*R,k)+side*bank*sin(PI*a);
    b.h=0;
    b.turn=f.flip?seg(a,.06,.88):1;
    e.entry={x,y,z,u,f,side,toward,mask:entering?null:mask,open};
  }
  function land(e,b) {
    b.q=0;
    F.say('tpLand',min(1,TPFields.cards[e.id].attack/6+.2*e.weight));
    if(F.calm || !e.first) return;
    if(e.hero) {
      const {force,material}=e.hero;
      F.shake(.64+force*.61+e.weight*.45);
      F.buzz(9+floor(force*4));
      F.say('tpSettle',material);
    } else if (originals.has(e.id)) F.say('tpLastCall',e.id);
    else if (e.accent) F.say('tpTouch',e.suit);
  }
  function phase(e,t) { return seg(t,-e.duration*(1-opening),0); }
  function sound(e,t) {
    if(F.calm || !e.hero || t>=0)return;
    const u=phase(e,t),{beats,force}=e.hero;
    if(!e.unfolded && u>=.025 && u<beats[0]){
      e.unfolded=true;
      F.say('tpUnfold',{id:e.id,span:(beats[0]-.025)*e.duration*(1-opening)});
    }
    // Play each attack once. At low frame rates skip obsolete contacts
    // rather than playing several missed ones on top of each other.
    let next=e.nextBeat||0;
    if(next>=beats.length || u<beats[next])return;
    while(next+1<beats.length && u>=beats[next+1])next++;
    e.nextBeat=next+1;
    F.say('tpReveal',{id:e.id,beat:next,span:e.duration*(1-opening)});
    if(force>=1.5)F.shake(force*(next?.64:.88));
  }

  // Dim the surrounding felt while keeping the active lane illuminated.
  function shade(L,cx,y,z,hero,light){
    const g=UI.g, r=142*z, dark=hero.material==='night'||hero.material==='eclipse';
    g.save();
    g.translate(cx,y);g.scale(1,.71);
    const pool=g.createRadialGradient(0,0,36*z,0,0,r);
    pool.addColorStop(0,'rgba(11,5,20,.1)');
    pool.addColorStop(.48,'rgba(14,7,19,.5)');
    pool.addColorStop(1,dark?'#070310':'#0e0812');
    g.globalAlpha*=light*(dark?.64:.32);
    g.fillStyle=pool;
    g.fillRect(L.tx-cx,(L.ty-y)/.71,L.tw,L.th/.71);
    g.restore();
  }

  // The clip on the native card and its luminous rim on the pixel layer
  // use the very same vertices, including on a scaled table.
  function aperture(shape,k) {
    switch(shape){
      case 'slash': {
        const w=61*k;
        return [[-37-w,42],[37-w,-42],[37+w,-42],[-37+w,42]];
      }
      case 'veil': {
        const w=35*k;
        return [[-w,-39],[w,-39],[w*.9,1],[w,39],[-w,39],[-w*.9,1]];
      }
      case 'facet':
        return [[0,-78*k],[61*k,0],[0,78*k],[-61*k,0]];
      case 'sun':
        return Array.from({length:32},(_,i)=>[46*k*cos(PI*i/16),46*k*sin(PI*i/16)]);
      case 'wings': {
        const d=53*k;
        return [[-34,-.78*d],[0,-d],[34,-.78*d],[34,.78*d],[0,d],[-34,.78*d]];
      }
      case 'jaws': {
        const d=39*k;
        return [[-33,-d],[33,-d],[33,d],[-33,d]];
      }
      case 'stitch': {
        const x=-33+67*k;
        return [[-34,-39],[x,-39],[x+3,-2],[x,39],[-34,39]];
      }
      case 'ice': {
        const rim=[[-33,39],[33,39]];
        for(let i=0;i<=12;i++)rim.push([33-5.5*i,38-81*k+sin(PI*k)*(i%2?5:-6-(i*5%9))]);
        return rim;
      }
      case 'slab':
        return [[-33,39],[33,39],[33,38-77*k],[-33,38-77*k]];
    }
  }
  function print(e,b,draw) {
    const a=e.entry;
    if(!a?.mask || a.open===1)return draw();
    if(!a.open)return;
    const g=UI.g;
    g.save();
    g.beginPath();
    for(const [x,y] of aperture(a.mask,a.open))g.lineTo(b.x+x*b.s,b.y+y*b.s);
    g.closePath();g.clip();
    draw();
    g.restore();
  }

  function seam(e,b,u) {
    const {mask,open:k}=e.entry,K=e.K;
    if(k===1)return;
    const g=UI.g, shine=sin(PI*k), size=b.s;
    g.save();g.translate(b.x,b.y);g.scale(size,size);
    if(!k) {
      const v=smooth(seg(u,0,.12));
      glow(0,0,32,K[1],.8*v);
      if(mask==='slash'||mask==='veil') {
        const x=mask==='slash'?27:0;
        streak(-x*v,32*v,x*v,-32*v,2.6*v,K);
        glint(x*v,-32*v,6*v,K);
      } else if(mask==='ice'||mask==='slab'){
        oval(0,26,31*v,6*v,K[0]);oval(0,26,32*v,6*v,K[3],1);
      } else glint(0,0,v*(7+3*sin(19*u)),K);
    } else {
      g.globalAlpha*=1-smooth(seg(k,.76,1));
      const pts=aperture(mask,k);
      for(let i=0;i<pts.length;i++){
        const [x,y]=pts[i],[X,Y]=pts[(i+1)%pts.length];
        if(abs(x+X)>59 || abs(y+Y)>70)continue;
        const T=mask==='wings'&&i>2?C.ice:K;
        line(x,y,X,Y,T[1],6*shine);
        line(x,y,X,Y,T[3],3*shine);
        line(x,y,X,Y,T[4]);
        if(i%2===0)glint(x,y,6*shine,T);
      }
    }
    g.restore();
  }

  // Draw a short trace from the actual earlier positions, independent of
  // frame rate. Keep the wake on the felt, underneath the moving card.
  function trail(e,b) {
    const {z,u,f,x,y}=e.entry, K=e.K;
    const old={...e},p={},g=UI.g;
    let X=b.x,Y=b.y;
    g.save();
    for(let i=1;i<=5;i++){
      flight(old,p,max(opening,u-.021*i),f,x,y,z);
      const dx=p.x-X,dy=p.y-Y,d=Math.hypot(dx,dy);
      if(d>.6*z){
        const w=(6-i)*.2*min(1,d/(5*z));
        const ox=dy/d*z*16,oy=-dx/d*z*16;
        dim(w,()=>{
          for(const m of sides){
            const a=m*ox,c=m*oy;
            line(p.x+a,p.y+c,X+a,Y+c,K[1],4*w);
            line(p.x+a,p.y+c,X+a,Y+c,K[3],2*w);
            if(i===4)glint(X+a,Y+c,8*w,K);
          }
        });
      }
      X=p.x;Y=p.y;
    }
    g.restore();
  }

  function reveal(e,L,t){
    if(!e.hero || t>=0 || F.calm)return;
    const u=phase(e,t),b=F.of(e.key),a=e.entry;
    if(!u || !b || !a)return;
    // The slot is the stable origin. Props can anticipate a landing, meet
    // the actual print in midair, or continue moving after it comes to rest.
    const {x,y,z,side,toward:dir}=a;
    const stage={side,dir,x:(b.x-x)/z,y:(b.y-b.h-y)/z,s:b.s/z,r:b.r};
    const light=smooth(seg(u,0,.12))*(1-smooth(seg(u,.8,.99)));
    const g=UI.g;
    g.save();
    g.beginPath();g.rect(L.tx+2,L.ty+2,L.tw-4,L.th-4);g.clip();
    shade(L,x+32*side*z,y+52*dir*z,z,e.hero,light);
    if(!a.mask)trail(e,b);
    g.save();g.translate(x,y);g.scale(z,z);
    dim(light,()=>{
      B.body(32*side,52*dir,124,'#090718',.71,.91);
      spells[e.id](u,stage);
    });
    g.restore();
    if(a.mask)seam(e,b,u);
    g.restore();
  }
  // A short, low follow-through. Carry the impulse across the slot so the
  // ink clears just as the game begins resolving the card's first action.
  function settle(e,t,u) {
    const {material:m,K}=e.hero,dir=e.w?1:-1,k=1-u;
    const side=e.entry?.side??1, reach=easeOut(seg(u,0,.83));
    const X=21*side,Y=23*dir;
    if(m==='surf'||m==='bubble'||m==='salvo') {
      const a=dir>0?0:PI;
      arc(0,Y,28+23*reach,8+9*reach,a-.4,a+PI+.3,4*k,K);
      fx.scatter(t,.33,K,X,Y,{n:13,dx:side,dy:dir,spread:1.8,grav:270,speed:120,shape:'mote',seed:7});
    } else if(m==='storm') {
      fork(0,Y,X*1.48,-Y,u,K,7,4);
      fork(X*1.48,-Y,X*2.2,Y*.38,u,K,6,7);
      fx.sparks(t,X,Y,K,side,dir,8,135,19);
    } else if(m==='frost'||m==='glass') {
      for(let j=0;j<9;j++){
        const v=sin(PI*seg(u,.033*j,.63+.043*j));
        const a=(j-3)*.34;
        streak(0,Y,side*47*cos(a)*v,Y+dir*(9+26*sin(a))*v,3*v,K);
      }
      fx.sparks(t,0,Y,K,side,dir,8,124,21);
    } else if(m==='paper'||m==='petal'||m==='quill'||m==='grain') {
      fx.scatter(t,.4,K,0,Y,{dx:side*.8,dy:dir,speed:127,grav:53,spread:1.9,n:22,w:32,h:9,shape:'petal',seed:9});
    } else if(m==='eclipse'||m==='night'||m==='thread'||m==='steel') {
      const a=(side>0?0:PI)+4*reach;
      arc(0,0,28+9*reach,34,a-3.8*k,a,6*k,K);
      glint((28+9*reach)*cos(a),34*sin(a),7*k,K);
    } else if(m==='magma'||m==='boulder'||m==='furnace') {
      fx.dust(t,X,24,side);
      const r=28+21*reach;
      arc(0,Y,r,12,0,2*PI,4*k,K);
      fx.sparks(t,0,Y,K,side,dir,13,105,3);
    } else {
      const end=X*(2*reach-1);
      streak(-X,Y,end,Y+7*dir,2.8*k,K);
      glint(end,Y+7*dir,9*k,K);
      fx.scatter(t,.38,K,X,Y,{dx:side*.6,dy:dir,speed:148,grav:46,shape:m==='coin'?'chip':'glint',n:15,seed:8});
    }
  }
  // The four Last Call originals get a quick gesture at table height.
  // Keep the middle clear for the printed face and start the suit on time.
  function lastCall(e,u) {
    const {K,id}=e, y=e.w?1:-1, a=seg(u,0,.85), h=sin(a*PI);
    if(a>=1)return;
    const k=easeOut(seg(a,0,.5))*(1-smooth(seg(a,.58,1)));
    if(id==='fKnife'){
      const x=-27+54*smooth(a),Y=y*(27+9*h);
      for(const s of sides){
        const j=s<0?a:1-a, X=s*(22+7*sin(PI*j));
        line(X,24*y,X+s*4,33*y,C.steel[0],5);
        line(X,24*y,X+s*4,33*y,C.steel[3],3);
        line(X+s*4,33*y,X+s*4,36*y,C.steel[4]);
        line(X-4,25*y,X+4,25*y,C.gold[2],2);
        if(j<.4)glint(X,29*y,8*sin(PI*j/.4),K);
      }
      streak(x,Y,x-11*h,Y-y*3*cos(a*PI),3*k,K);
      glint(x,Y,8*k,C.gold);
    }else if(id==='fScribe'){
      // Draw down the outer edge. Leave the bell's swing clear above it.
      const side=e.slot===2?-1:1, x=side*(23+6*h), yy=-21+44*a;
      const tilt=side*(8+3*cos(PI*a));
      arc(21*side,0,8,22,side>0?-1.44:PI+1.44,side>0?-1.44+a*2.88:PI+1.44-a*2.88,2,C.gold);
      line(x,yy,x+tilt,yy-17,C.violet[0],5);
      for(let j=0;j<8;j++){
        const X=x+tilt*(j+2)/10,Y=yy-(j*1.7+4);
        const w=sin((j+1)*.36)*4;
        line(X-w,Y,X+w,Y-side*3,j%3===2?C.gold[2]:C.gold[4],2);
      }
      line(x,yy,x+tilt,yy-17,C.gold[2]);
      glint(x,yy,6*h,C.gold);
    }else if(id==='fFerry'){
      const side=e.slot===2?-1:1;
      const swing=sin(PI*(a-.5))*1.26,x=side*(26+8*cos(swing)),Y=y*(14+8*sin(swing));
      for(const s of sides)arc(0,20*y,23+13*a,8+3*h,s*PI,.77*y+s*PI,3*k,C.water);
      line(20*side,25*y,x,Y,C.gold[1],2);
      glow(x,Y,17,C.gold[2],.7*k);
      oval(x,Y,5,7,C.gold[0]);oval(x,Y,4,5,C.gold[2]);
      oval(x,Y,2,4,C.gold[4]);glint(x,Y,5*h,C.gold);
      for(const m of sides)line(x-4,Y+m*5,x+4,Y+m*5,C.gold[1],2);
      line(x-2,Y-7,x+2,Y-7,C.gold[3],2);
      for(let i=0;i<3;i++)streak(x-i*4*side,Y+7+i*2,x-(6+i*5)*side,Y+7+i*2,2*k,C.water);
    }else{
      const shut=smooth(seg(a,.18,.4)),gap=9-8*shut;
      for(const s of sides){
        const X=s*(19+11*k),Y=y*17;
        line(14*s,12*y,X,Y,C.fire[1],6);
        oval(X,Y,6,6,C.fire[1]); oval(X,Y,4,4,C.fire[2]);
        for(const m of sides) {
          line(X,Y,X+m*5,Y+6*y,C.fire[1],5);
          line(X+m*5,Y+6*y,X+m*gap*.63,Y+13*y,C.fire[2],4);
          line(X+m*5,Y+7*y,X+m*gap*.63,Y+13*y,C.fire[3],2);
          dot(X+m*gap*.63,Y+13*y,C.fire[4]);
        }
        glint(X,Y+13*y,9*sin(PI*seg(a,.33,.76)),C.fire);
      }
    }
  }
  function contact(e,t) {
    const {K,suit,hero,accent}=e;
    if(t<0) {
      const gather=seg(t,hero?-.11:-.21,0);
      if (!gather) return;
      for(const m of sides) for(const n of sides) {
        const dx=m*(22+10*(1-gather)**2), dy=n*(28+10*(1-gather)**2);
        glint(dx,dy,gather*(hero?9:4),K);
      }
      return;
    }
    const d=e.d, u=seg(t,0,d);
    if(u>=1)return;
    glow(0,3,61,K[2],.86*(1-u));
    if(hero)return dim(1-smooth(seg(u,.73,1)),()=>settle(e,t,u));
    if(originals.has(e.id))return dim(1-smooth(seg(u,.52,.85)),()=>lastCall(e,u));
    for(const m of sides) {
      if(suit==='leaf') {
        fx.scatter(t,d,K,m*20,19,{n:5,shape:'leaf',spin:11,dx:m,dy:-1,speed:102,grav:72,seed:m+4});
      } else if(suit==='blade') {
        fx.sparks(t,m*19,18,K,m,-1,7,142,m+9);
      } else if(suit==='cup')glint(m*23,17-41*u,7*sin(u*PI),K);
      else if(suit==='stone')fx.dust(t,m*19,26,-m);
      if(!accent)continue;
      const k=sin(u*PI);
      if(suit==='blade'){
        const a=(m+1)*PI/2+u*3;
        arc(0,0,37,39,a-2.5*k,a,5*k,K);
      } else if(suit==='stone'){
        for(let i=0;i<5;i++) {
          const x=m*(21+i*4),v=sin(PI*seg(u,.035*i,1));
          streak(x,23,x+m*4,23-v*(38-i*6),v*4,K);
        }
      } else if(suit==='cup'){
        fx.scatter(t,d,K,m*22,14,{n:14,shape:'glint',w:14,speed:149,grav:28,seed:m+3});
      } else {
        const y=18-43*easeOut(u),x=m*(31+6*sin(u*PI));
        arc(0,13,45,15,(m+1)*PI/2+3*u-2.6*k,(m+1)*PI/2+3*u,4*k,C.water);
        glint(x,y,13*k,K);
      }
    }
  }
  function draw(e,L,t) {
    if(F.calm || t>=e.d) return;
    const g=UI.g;
    B.use(g);
    const [xx,yy]=L.slot(e.p,e.w,e.slot), x=xx+TPUI.CW*L.z/2,y=yy+TPUI.CH*L.z/2;
    if(e.id==='s6' && t>=0 && t<.26){
      // Rockjaw's impact shakes the closest piece of brass, never the art.
      const u=t/.26,side=e.p===0?1:e.p===2?-1:e.slot===2?1:-1;
      const X=L.px(e.p)+(side>0?L.pw:0)+side*L.gap/2;
      const kick=3*sin(PI*5*u)*(1-u)**2;
      dim(1-u*u,()=>{
        for(let i=-6;i<=6;i++){
          const xx=X+kick*cos(i*.23),yy=y+8*i;
          line(xx,yy,xx,yy+4,C.gold[i%2?2:3],2);
        }
        fx.sparks(t,X,y,C.gold,-side,e.w?1:-1,7,94,38);
      });
    }
    g.save();g.translate(x,y);g.scale(L.z,L.z);
    contact(e,t);
    g.restore();
  }
  return {plan,flight,land,draw,reveal,print,sound};
})();

