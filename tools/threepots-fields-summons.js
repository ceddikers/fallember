'use strict';
// Only the card body travels. All animated colour is painted separately on the felt.
const TPFieldSummons = (() => {
  const B=TPBrush,F=TPFeel,fx=TPFieldFX;
  const {C,seg,glow,dim}=B;
  const {dot,line,oval,arc,fork,streak,glint}=TPFieldPixel;
  const {PI,sin,cos,min,max,abs,sign,round,floor}=Math, sides=[-1,1];
  const spells={...TPFieldSpells,...TPFieldTide,...TPFieldImpact,...TPFieldRitual};
  // Sound and motion are keyed to the same moment in each illustration.
  // The moving silhouette gets the full middle of the hold. Durations in
  // seconds include leaving the hand and landing in the selected slot.
  const cue=(K,material,flight,duration,force,...beats)=>({K,material,flight,duration,force,beats});
  const great={
    xReaper:   cue(C.red,   'eclipse','reap', 1.39,3.4,.43,.71),
    xHaru:     cue(C.coral, 'petal',  'draw', 1.19,1.6,.45),
    xKnight:   cue(C.storm, 'storm',  'slam', 1.31,4.3,.41,.59),
    xSix:      cue(C.fire,  'shot',   'draw', 1.42,2.3,.25,.339,.428,.517,.606,.695),
    xSable:    cue(C.violet,'night',  'reap', 1.19,1.9,.39,.55),
    xGlass:    cue(C.jade,  'glass',  'rise', 1.25,1.7,.57),
    xTailor:   cue(C.coral, 'thread', 'draw', 1.17,1.3,.47),
    xRod:      cue(C.violet,'storm',  'rise', 1.22,2.8,.42,.56),
    xTicket:   cue(C.coral, 'paper',  'deal', 1.16,1.4,.38,.50),
    xClerk:    cue(C.gold,  'clock',  'slam', 1.24,2.4,.48),
    xHost:     cue(C.gold,  'steam',  'rise', 1.25,1.1,.38,.50),
    xJuggler:  cue(C.violet,'torch',  'deal', 1.34,1.1,.32,.48,.64),
    xAdmirals: cue(C.sky,   'salvo',  'slam', 1.34,3.8,.39,.52),
    xAnchor:   cue(C.water, 'surf',   'slam', 1.29,4.1,.43),
    xWash:     cue(C.ice,   'bubble', 'rise', 1.23,1.1,.29,.53,.63),
    xEight:    cue(C.sky,   'surf',   'draw', 1.28,1.5,.40,.63),
    xTwo:      cue(C.coral, 'twins',  'rise', 1.35,1.7,.40,.59),
    s6:        cue(C.fire,  'magma',  'slam', 1.34,4.0,.40,.50),
    s5:        cue(C.jade,  'boulder','slam', 1.25,3.4,.39,.48),
    c4:        cue(C.straw, 'grain',  'draw', 1.21,2.2,.44),
    xGlutton:  cue(C.fire,  'furnace','slam', 1.36,3.3,.33,.55),
    xHoard:    cue(C.gold,  'coin',   'slam', 1.34,2.6,.40,.48),
    xAsOne:    cue(C.violet,'quill',  'rise', 1.30,2.3,.47),
    xSaint:    cue(C.gold,  'sun',    'rise', 1.33,1.5,.49),
    xStranger: cue(C.straw, 'petal',  'deal', 1.26,1.1,.30,.43,.55),
    xNobody:   cue(C.jade,  'night',  'reap', 1.30,1.2,.39,.68),
    xLancer:   cue(C.red,   'steel',  'draw', 1.24,3.1,.40,.53),
    xBearer:   cue(C.ice,   'frost',  'slam', 1.32,3.0,.34,.45,.69)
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
  // Paint the face rigidly. The camera stays put. Only the arc into the
  // table and the fall into the destination vary with the weight of a prop.
  const opening=.15;
  function flight(e,b,u,f,x,y,z,L) {
    const path=e.hero.flight, side=e.w?-1:1;
    const heavy=path==='slam',fast=path==='draw';
    const a=seg(u,0,fast?.205:.25), k=1-(1-a)**3, bow=sin(a*PI);
    const release=seg(u,opening+.77*(1-opening),1);
    const drop=heavy?release**3:path==='rise'?smooth(release):release**2;
    const mid=L.px(e.p)+L.pw/2;
    const size=1.6*min(1,L.pw/153,L.gapMid/106);
    const arc=path==='reap'?-20:path==='deal'?18:fast?9:0;
    b.x=lerp(lerp(f.x,mid,k),x,drop)+side*arc*bow;
    b.h=(1-drop)*k*6;
    const high=heavy?6:fast?2:path==='rise'?13:8;
    b.y=lerp(lerp(f.y,L.mid,k),y,drop)+b.h-side*high*bow;
    b.s=lerp(lerp(f.s,size,k),z,drop);
    b.r=a===1?0:(1-k)*f.r+side*bow*(path==='deal'?.24:fast?-.16:.062);
    b.turn=f.flip?seg(u,.014,.19):1;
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

  // Silhouette first. Falloff is elliptical so a pair of wide props can
  // be read without blacking out the other two pots. This pass is above
  // cards in the row, but below the one being raised.
  function shade(L,cx,y,z,hero,light){
    const g=UI.g, r=140*z, dark=hero.flight==='reap';
    g.save();
    g.translate(cx,y);g.scale(1,.71);
    const pool=g.createRadialGradient(0,0,36*z,0,0,r);
    pool.addColorStop(0,'rgba(11,5,20,.1)');
    pool.addColorStop(.48,'rgba(14,7,19,.5)');
    pool.addColorStop(1,dark?'#070310':'#0e0812');
    g.globalAlpha*=light*(dark?.74:.57);
    g.fillStyle=pool;
    g.fillRect(L.tx-cx,(L.ty-y)/.71,L.tw,L.th/.71);
    g.restore();
  }

  // Specks in the surrounding air follow the same impulse as the prop.
  // Each remains deterministic while the card is moving between slots.
  function particles(e,u) {
    const {material:m,K,beats}=e.hero;
    const hot=m==='torch'||m==='furnace'||m==='magma', soft=m==='bubble'||m==='steam';
    const drift=m==='paper'||m==='petal'||m==='grain'||m==='quill';
    const fall=m==='glass'||m==='frost'||m==='storm'||m==='surf'||m==='salvo';
    const seed=e.id.charCodeAt(1);
    const at=beats[0], stage=seg(u,at,.86), fire=stage**.6;
    const n=m==='sun'||m==='eclipse'?28:18;
    for(let i=0;i<n;i++) {
      const h=j=>hash2(i,j,seed);
      const k=seg(u,.03+.34*h(1),.61+.38*h(2));
      if(!k||k>=1)continue;
      const a=i*2.4+u,side=i%2?1:-1;
      const T=m==='twins'&&side>0?C.ice:m==='shot'||m==='salvo'?C.gold:K;
      const r=sin(PI*k),shine=.24+.76*r;
      const x=side*(31+45*h(6)+19*fire),y=85*(h(4)-.5);
      if(soft){
        const X=x+sin(a*2)*7,Y=y+29-70*k, b=r*(1+2.7*h(3));
        oval(X,Y,b,b,T[3],1);
        dot(X-1,Y-b,T[4]);
      } else if(drift){
        const X=x+sin(k*6+a)*8+26*k-9,Y=y+49*k-24-20*fire+7*cos(a);
        const dx=(1+2*abs(cos(a+k*7)))*r;
        line(X-dx,Y,X+dx,Y+2*sin(a+3*k),T[k<.63?3:2],1.6*r);
        dot(X,Y-1,T[4]);
      } else if(hot||fall){
        const speed=(hot?-1:1)*(m==='storm'?84:51);
        const X=x+side*4*sin(a+3*k),Y=y+speed*(k-.5);
        const L=hot?7:3+10*h(4);
        if(i%3===0)streak(X-3,Y-L*r*sign(speed),X,Y,r,T);
        else dot(X,Y,T[r>.74?4:2]);
      } else {
        const R=47+31*h(5)+16*fire, X=cos(a)*R,Y=sin(a)*R*.74;
        if(i%4===0)glint(X,Y,r*(2+4*h(6)),T);
        else dot(X,Y,T[shine>.81?4:2]);
      }
    }
  }

  function reveal(e,L,t){
    if(!e.hero || t>=0 || F.calm)return;
    const u=phase(e,t),b=F.of(e.key);
    if(!u || !b)return;
    const {hero}=e, g=UI.g, z=b.s/1.6;
    const x=round(b.x),y=round(b.y-b.h);
    const light=smooth(seg(u,0,.17))*(1-smooth(seg(u,.76,.995)));
    const release=seg(u,.76,1);
    const flash=hero.beats.reduce((v,a)=>u<a?v:max(v,1-seg(u,a,a+.17)**.65),0);
    g.save();
    g.beginPath();g.rect(L.tx+2,L.ty+2,L.tw-4,L.th-4);g.clip();
    shade(L,x,y,z,hero,light);
    g.translate(x,y);g.scale(z,z);
    B.body(0,0,118,'#090718',light*.96,.77);
    // Keep the actual halo on the felt. Its sides flare on each beat.
    for(const m of sides) {
      const T=hero.material==='twins' && m>0 ? C.ice : e.K;
      glow(m*40,1,60,T[2],light*(.39+.37*flash),1.1);
      if(flash && !release)glow(m*51,-4,39,T[3],.38*flash,.88);
    }
    dim(light*.74,()=>particles(e,u));
    dim(light,()=>spells[e.id](u));
    // A short wake connects the moving frame to its old position.
    if(release) {
      const dx=(L.px(e.p)+L.pw/2-x)/z,dy=(L.mid-y)/z;
      const shine=sin(PI*release);
      for(const m of sides) {
        streak(m*34+dx*.69,dy*.69,m*34,0,2.4*shine,e.K);
        glint(m*35,14*(e.w?-1:1),7*shine,e.K);
      }
    }
    g.restore();
  }

  // Match the residue to the material. Keep this low and short so it
  // doesn't obscure another unit or the start of an Arrival.
  function settle(e,t,u) {
    const {material:m,K}=e.hero,dir=e.w?1:-1,k=1-u;
    const reach=easeOut(seg(u,0,.83));
    const water=['surf','bubble','salvo'].includes(m);
    for(const s of sides){
      const X=22*s,Y=22*dir;
      if(water){
        const a=s<0?PI:0;
        arc(0,Y,22+19*reach,4+7*reach,a-.7,a+.73,3*k,K);
        fx.scatter(t,.33,K,X,Y,{n:8,dx:s,dy:-1,spread:1.4,grav:314,speed:110,shape:'mote',seed:7+s});
      } else if(m==='frost'||m==='glass'||m==='storm') {
        if(m==='storm')fork(X,-Y,X+s*(6+10*k),Y,u,K,6,s);
        else for(let j=0;j<5;j++) {
          const v=sin(PI*seg(u,.04*j,.73+.06*j));
          streak(X+s*j*2,Y,X+s*(2+5*j),Y-dir*v*(42-j*6),2.5*v,K);
        }
        fx.sparks(t,X,Y,K,s,-dir,6,135,19+s);
      } else if(m==='paper'||m==='petal'||m==='quill'||m==='grain') {
        fx.scatter(t,.4,K,X,Y,{dx:s*.63,dy:-dir,speed:108,grav:57,spread:1.6,n:12,h:20,shape:'petal',seed:s+9});
        arc(0,0,28+5*reach,29,s*2*reach,s*(2*reach+1.9*k),3*k,K);
      } else if(m==='eclipse'||m==='night'||m==='thread'||m==='steel') {
        const a=(s===1?PI:0)+3*reach;
        arc(0,0,26+6*reach,32,a-1.94*k,a,5*k,K);
        fx.cut(t,.23,K,X,0,65,90+s*11,2);
      } else if(m==='magma'||m==='boulder'||m==='furnace') {
        fx.dust(t,X,24,-s);
        for(let j=0;j<4;j++){
          const r=5*j, a=round(27*reach);
          line(X,Y-r*dir,X+s*a*.38,Y-dir*(r+5),K[1],2*k);
          line(X+s*a*.38,Y-dir*(r+5),X+s*a*.6,Y-r*dir,K[k>.62?4:2]);
        }
      } else {
        const T=m==='twins'&&s>0?C.ice:K;
        const end=Y-46*dir*reach;
        streak(X,end,X,Y,2.8*k,T);
        glint(X,end,9*k,T);
        fx.scatter(t,.38,T,X,Y,{dx:s*.6,dy:-dir,speed:155,grav:56,shape:m==='coin'?'chip':'glint',n:10,seed:s+8});
      }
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
  return {plan,flight,land,draw,reveal,sound};
})();

