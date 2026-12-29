'use strict';
// A defeated print breaks along the same seams that light up on impact.
// Everything here uses the observed hit, never a second roll of the rules.
const TPFieldDeath=(()=>{
  const B=TPFeel,F=TPFields,U=TPUI,fx=TPFieldFX;
  const {C,seg,glow,dim}=TPBrush;
  const {line,streak,glint,polygon,arc,dot}=TPFieldPixel;
  const finishers={...TPFieldFinishBlades,...TPFieldFinishHouse,...TPFieldFinishTide};
  const signature=id=>!!finishers[id];
  const falls={...TPFieldFallBlades,...TPFieldFallHouse,...TPFieldFallTide};
  // Like the hit and the fragments, this span is in animation seconds.
  const fallSpan=.58;
  const {min,max,abs,round,PI,cos,sin,sqrt,hypot}=Math;
  const ember=['#230e17','#87211c','#ec5019','#ffb335','#fff6ca'];
  const spark={blade:C.fire,cup:C.gold,stone:C.steel,leaf:C.wind};
  const side=54,height=68,perimeter=2*(side+height);
  const corners=[0,side,side+height,2*side+height];
  function edge(distance) {
    const d=distance%perimeter;
    if(d<side)return [d-27,-34];
    if(d<side+height)return [27,d-side-34];
    if(d<2*side+height)return [27-(d-side-height),34];
    return [-27,perimeter-d-34];
  }

  // Walk the outside of the print clockwise. Neighbouring pieces share
  // the exact same jagged path from the impact point out to the frame.
  function split(key,force) {
    const n=force?5+round(5*force):3;
    const cuts=[], shards=[],rand=(i,j)=>hash2(key,i+8,j+17);
    const x=8*rand(0,0)-4,y=9*rand(1,0)-4;
    for(let i=0;i<n;i++) {
      const d=perimeter*(i+.14+.58*rand(i,5))/n;
      const [X,Y]=edge(d),dx=X-x,dy=Y-y,len=hypot(dx,dy);
      const path=[[x,y]];
      for(let j=1;j<6;j++) {
        const f=j/6, k=(rand(i,j+5)-.5)*min(5,len/n)/len;
        path.push([round(x+dx*f-dy*k),round(y+dy*f+dx*k)]);
      }
      path.push([X,Y]);cuts.push({d,path});
    }
    for(let i=0;i<n;i++) {
      const a=cuts[i],b=cuts[(i+1)%n],end=b.d+(i===n-1?perimeter:0);
      const rim=[];
      for(const d of [...corners,perimeter,...corners.slice(1).map(v=>v+perimeter)])
        if(d>a.d && d<end)rim.push(edge(d));
      const [X,Y]=edge((a.d+end)/2);
      const len=hypot(X-x,Y-y),v=(.78+.45*rand(i,1))*(force?44+force*32:29);
      const path=[...a.path,...rim,...b.path.slice(1).reverse()];
      const seam=[...b.path.slice(1).reverse(),...a.path];
      shards.push({path,seam,cut:a.path,cx:(x+X)*.5,cy:(y+Y)*.5,
        vx:v*(X-x)/len,vy:v*(Y-y)*.81/len,
        spin:(i%2?-1:1)*(.38+rand(i,2))*(1+force*2.8),
        flight:.23+.06*rand(i,3)+.075*force});
    }
    return shards;
  }

  // Use the same material as the killer's entrance, even if this is a
  // counterattack. Both halves share an edge so the flash, cut and flying
  // pieces all agree, including when the attack comes from above.
  function sever(d) {
    const {material}=d.hero,dir=d.w?1:-1;
    const vertical=material==='storm'||material==='steel'||material==='surf';
    const h=vertical?34:27,w=vertical?27:34;
    const bend={
      eclipse:x=>8-.46*x-.017*x*x,
      grain:x=>7+.25*x-.016*x*x,
      petal:x=>-.49*x,
      night:x=>.65*x,
      thread:x=>.18*x,
      paper:x=>-.13*x,
      steel:x=>-.28*x,
      surf:x=>7*sin(.13*x),
      storm:x=>.21*x+((x+34)%8?5:-5)
    }[material];
    if(!bend)return split(d.c.key,d.force);
    const at=(x,y)=>vertical?[y,dir*x]:[x,dir*y];
    const cut=[];
    for(let i=-h;i<h;i+=material==='storm'?4:2)cut.push(at(i,bend(i)));
    cut.push(at(h,bend(h)));
    d.edge=x=>at(x,bend(x));
    return [-1,1].map(m=>{
      const [cx,cy]=at(0,m*w*.48), [vx,vy]=at(m*14,m*(21+14*d.force));
      return {path:[...cut,at(h,m*w),at(-h,m*w)],seam:cut,cut,cx,cy,vx,vy,
        spin:m*dir*.74,flight:.318+.062*d.force};
    });
  }

  // The silhouette and the print move together. Keep the pieces rigid:
  // a hungry vortex pulls them back, a hammer drives them into the felt.
  function pieces(d) {
    const shards=sever(d),dir=d.w?1:-1;
    for(const q of shards) {
      if(!d.over)q.flight=min(.272,q.flight);
      switch(d.killer) {
        case 'xNobody': case 'xGlutton': case 'xReaper':
          if(d.killer!=='xReaper'||d.over)q.pull=true;
          break;
        case 'xAnchor': case 'xKnight': case 's5':
          q.vy=dir*(abs(q.vy)*.62+12); q.vx*=.75; break;
        case 'xSaint': case 'xWash': case 'xStranger':
          q.vy=-abs(q.vy)-14;q.spin*=.54;break;
        case 'xLancer': case 'xBearer':
          q.vy-=dir*19;q.spin*=.45;break;
        case 'xSix': case 'xAdmirals':
          q.vx*=1.17;q.spin*=1.34;break;
      }
    }
    return shards;
  }

  // Ordinary lethal hits leave the victim in charge of the tear. An
  // attacking legend retains its weapon's seams and gets first billing.
  function remains(d) {
    const mode=d.fall[1],key=d.c.key;
    const shards=split(key,mode==='shatter'?.84:mode==='divide'?0:.41+.34*d.force);
    for(const q of shards) {
      const side=q.cx<0?-1:1;
      q.flight=.24+.05*hash2(key,round(q.cx),6);
      q.spin*=.63;
      switch(mode) {
        case 'sink': q.vx*=.27;q.vy=11+abs(q.vy)*.3;q.spin*=.4;break;
        case 'rise': q.vx*=.43;q.vy=-32-abs(q.vy)*.36;break;
        case 'crumble': q.vx*=.46;q.vy=abs(q.vy)*.43;q.flight*=.81;break;
        case 'inward': q.pull=true;q.spin=side*1.3;break;
        case 'shatter': q.vy-=9;q.flight*=1.11;break;
        case 'divide': q.vx=side*32;q.vy=q.cy*.45-8;q.spin=side*.57;break;
        case 'peel': q.vx=side*26+7;q.vy=-28+q.cy*.55;q.spin=side*1.7;break;
        case 'scatter': q.vx*=.8;q.vy=q.vy*.65-17;break;
        case 'fold': q.pull=true;q.vx*=.36;q.vy*=.29;q.spin*=.18;break;
        case 'burn': q.vy=-19+q.cy*.72;q.vx*=.35;q.flight*=.78;break;
      }
    }
    return shards;
  }

  // Print once, including its frame, crown and actual stats. Separate
  // rigid fragments carry this still image away with the torn edges.
  function print(c) {
    const sheet=document.createElement('canvas');
    sheet.width=side*2;sheet.height=height*2;
    const g=sheet.getContext('2d');
    g.scale(2,2);g.imageSmoothingEnabled=false;
    U.card(g,TPFieldCards.view(c),5,6,{free:true});
    return sheet;
  }
  function begin(A,group) {
    const rate=Proto.animationRate??1,speeds=Proto.cur?.speeds;
    const fallRate=speeds?.fall??rate;
    let loudest=null,count=0;
    for(const d of group) {
      d.t=Proto.t;
      d.force=sqrt(min(1,d.over/6));
      if(signature(d.killer) && !d.eaten && !B.calm)
        d.hero=TPFieldSummons.plan({id:d.killer},false).hero;
      // An overkill and a fallen legend can share a slot. Each gets
      // its own duration without changing the other card's playback.
      d.killRate=d.over && speeds?speeds.overkill:rate;
      d.stretch=rate/d.killRate;
      d.crack=(d.hero?(d.over?.175:.135):d.over?.118:.081)*d.stretch;
      // Keep the killer's clock independent. A longer exit must never
      // stretch the cut, delay a Farewell or prevent the next action.
      d.tearEnd=d.crack+(d.hero&&!d.over?.34:.46)*d.stretch;
      d.life=B.calm?.18:d.eaten?.32:d.tearEnd;
      if(!B.calm && falls[d.c.id]) {
        d.fall=falls[d.c.id];
        d.fallAt=d.eaten?(d.offerDelay??.23):d.crack+(d.hero?(d.over?.31:.225)*d.stretch:0);
        if(d.vacancy) {
          d.closeAt=max(0,(A.until||d.t)-d.t);
          // Let the offering clear the seat before its figure opens.
          // Longer follow-ups can start while it is still visible.
          if(d.offerDelay!=null)d.fallAt+=min(.2*rate,max(0,d.closeAt-d.fallAt));
        }
        d.life=d.fallAt+fallSpan*rate/fallRate;
        const soft=!!d.hero || group.length>1 || d.eaten;
        B.later(d.fallAt,()=>B.say('tpFieldFall',{
          id:d.c.id,pan:(d.p-1)*.54,over:!!d.over,soft,rate:fallRate
        }));
      }
      A.deaths.push(d);
      if(B.calm || d.eaten)continue;
      d.sheet=print(d.c);
      d.shards=d.hero?pieces(d):d.fall?remains(d):split(d.c.key,d.force);
      const flightScale=!d.hero && d.fall?rate/fallRate:d.stretch;
      for(const q of d.shards)q.flight*=flightScale;
      count++;
      if(!loudest || loudest.over<d.over || (loudest.over===d.over && d.hero))loudest=d;
    }
    // One tear and one impulse for simultaneous casualties. Farewell
    // and Chain reach their victims on their own subsequent frames.
    if(loudest) {
      const {crack,c,over,p,force}=loudest;
      B.later(crack,()=>{
        B.say('tpFieldDeath',{over,count,rate:loudest.killRate,pan:(p-1)*.54,suit:F.cards[c.id].suit,
          id:loudest.hero?loudest.killer:undefined});
        if(over) { B.shake(1.4+3*force);B.buzz(round(9+14*force)); }
      });
    }
  }

  function pose(d,t) {
    // A short still beat after the cutter crosses, before the tear.
    const u=seg(t,0,d.hero?.109*d.stretch:d.crack);
    return {x:d.x+d.dx*(1-(1-u)**2),y:d.y+d.dy*(1-(1-u)**2),s:d.s*(1+.048*sin(PI*u))};
  }
  function trace(g,path) {
    g.beginPath();
    g.moveTo(...path[0]);
    for(let i=1;i<path.length;i++)g.lineTo(...path[i]);
  }
  function paper(d,t) {
    const g=UI.g;
    if(d.offerDelay!=null)return; // The offering has already taken its print.
    if(B.calm || d.eaten) {
      const u=seg(t,0,d.eaten&&!B.calm?.32:d.life);
      if(u>=1)return;
      g.save();g.globalAlpha*=1-u*u;g.translate(d.x,d.y);
      if(!B.calm){g.rotate(.77*u*u);g.scale(1-u*u,1-u*u);}
      U.card(g,TPFieldCards.view(d.c),-22*d.s,-28*d.s,{z:d.s,free:true});
      g.restore();
      return;
    }
    const {x,y,s}=pose(d,t),age=t-d.crack,K=d.hero?.K||d.fall?.[0]||ember;
    g.save();g.translate(x,y);g.scale(s,s);
    if(age<=0) {
      g.drawImage(d.sheet,-27,-34,side,height);
    } else for(const piece of d.shards) {
      const {cx,cy,spin,flight,vx,vy,path}=piece;
      const u=seg(age,0,flight);
      if(u>=1)continue;
      const f=1-(1-u)**2, scale=1-u**(d.edge?2.65:1.7);
      g.save();
      if(piece.pull) {
        const pull=seg(u,.21,.94),v=sin(PI*u)*.48;
        g.translate((cx+vx*v)*(1-pull),(cy+vy*v)*(1-pull)-(d.killer==='xNobody'?9:0)*u);
      } else g.translate(cx+vx*f,cy+vy*f+u*u*25);
      g.rotate(spin*u);
      g.scale(scale,scale);g.translate(-cx,-cy);
      g.globalAlpha*=1-seg(u,.54,1);
      trace(g,path);g.closePath();g.clip();
      g.drawImage(d.sheet,-27,-34,side,height);
      // Only the broken edges catch fire, leaving the metal rim visible.
      g.beginPath();g.rect(-22,-28,44,56);g.clip();
      trace(g,piece.seam);
      g.lineWidth=4;g.strokeStyle=K[u<.28?2:1];g.stroke();
      g.lineWidth=1.8;g.strokeStyle=K[u<.28?4:3];g.stroke();
      g.restore();
    }
    g.restore();
  }

  // The fracture reaches the rim just as the binding gives way.
  function fissure(d,t,x,y,s) {
    const k=seg(t,.005,d.crack),K=d.hero?.K||d.fall?.[0]||ember;
    const g=UI.g;
    g.save();g.beginPath();g.rect(x-22*s,y-28*s,44*s,56*s);g.clip();
    for(const {cut} of d.shards) {
      for(let i=1;i<cut.length;i++) {
        const u=seg(k*6,i-1,i);
        if(!u)break;
        const [X,Y]=cut[i-1],[tx,ty]=cut[i];
        const a=x+X*s,b=y+Y*s,c=a+(tx-X)*u*s,e=b+(ty-Y)*u*s;
        line(a,b,c,e,K[1],3);
        line(a,b,c,e,K[k>.57?4:3]);
        if(u<1)glint(c,e,3.5,K);
      }
    }
    g.restore();
  }
  function burst(d,age,x,y,s) {
    const force=d.force, r=s*(30+force*36);
    const k=seg(age,0,.255), out=1-(1-k)**3;
    if(k===1)return;
    glow(x,y,r*1.57,ember[2],1-k);
    // A brief white-hot core, a broken rim of fire, then embers.
    for(const m of [-1,1]) {
      const angle=m*PI/2;
      arc(x,y,r*out,r*out*.77,angle-1.44+k,angle+1.5-k*.6,
        (3+force*3)*(1-k)**2,ember);
      const len=(1-seg(age,.02,.155))*r*1.22;
      if(len>1)streak(x+m*len,y-m*len*.17,x,y,4*(1-k),C.gold);
    }
    for(let i=0;i<10;i++){
      const a=i*PI/5+.36*hash2(i,d.c.key),dx=cos(a),dy=sin(a);
      const L=r*(.55+hash2(i,15)*.66),w=5*(1-k);
      const tip=L*out,base=tip*k;
      polygon([[x+dx*base-dy*w,y+dy*base+dx*w],[x+dx*tip,y+dy*tip],
        [x+dx*base+dy*w,y+dy*base-dx*w]],ember[k<.29?3:2]);
      line(x+dx*base,y+dy*base,x+dx*tip,y+dy*tip,ember[k<.42?4:3]);
    }
  }

  function finish(d,t,x,y,s) {
    const {K}=d.hero,age=t-d.crack,over=!!d.over;
    const u=seg(t,0,d.crack),hit=seg(age,0,d.tearEnd-d.crack);
    const fade=1-seg(hit,.55,1);
    if(!d.edge && age<0)dim(.68,()=>fissure(d,t,x,y,s));
    if(age>0 && hit<.65)glow(x,y,s*(over?43:31),K[2],.67-hit);
    dim(fade,()=>finishers[d.killer]({d,x,y,s,K,dir:d.w?1:-1,over,
      t:t/d.stretch,age:age/d.stretch,u,hit,fade}));
  }
  // After a heavy hit the felt smoulders briefly below the pieces. Draw
  // this underneath the table contents so a closing row can cover it up.
  function scorch(d,t) {
    if(!d.over||d.eaten||t<=d.crack||t>=d.tearEnd)return;
    const {x,y,s}=pose(d,t),k=seg(t,d.crack,d.tearEnd),strength=d.force,K=d.hero?.K||d.fall?.[0]||ember;
    const radius=s*(19+strength*14)*(1-(1-k)**7);
    dim((1-k*k)*strength,()=>{
      for(let j=0;j<13;j++){
        const a=j*2.4,r=radius*hash2(j,d.c.key,42);
        const xx=x+r*cos(a),yy=y+r*sin(a)*.86;
        const size=radius*(.22+.22*hash2(d.c.key,j,34))*(1-k*k);
        TPFieldPixel.oval(xx,yy,size,size*.75,'#1e1115');
        if(j%2){
          const len=(2+4*strength)*(1-k);
          line(xx,yy,xx+cos(a)*len,yy+sin(a)*len,K[2]);
          dot(xx,yy,K[k<.52?4:3]);
        }
      }
      glow(x,y,radius*1.85,K[2],1-k);
    });
  }
  function farewell(d,t) {
    if(!d.fall || t<d.fallAt || t>=d.life)return;
    const u=seg(t,d.fallAt,d.life),fade=1-seg(u,.78,1);
    const [K,,draw]=d.fall;
    let {x,y,s}=pose(d,d.crack);
    // A dying attacker and its defender can occupy the same spot at
    // contact. Carry the attacker's departing effect back up its lane.
    if(d.home) {
      const k=1-(1-seg(t-d.fallAt,0,fallSpan*.42))**3;
      x+=(d.home.x-x)*k*.39;y+=(d.home.y-y)*k*.39;
    }
    // When the row closes, let the departing figure arc into the
    // open seat. Never paint a late exit over the replacement's stats.
    if(d.vacancy) {
      const slide=seg(t,d.closeAt-.13,d.closeAt+.12);
      const k=slide*slide*(3-2*slide);
      x+=(d.vacancy.x-x)*k;
      y+=(d.vacancy.y-y)*k+(d.w?1:-1)*s*15*sin(PI*k);
    }
    const b=TPFieldPixel.local(x,y,s*(d.space??1),K);
    dim(fade,()=>{
      glow(x,y,42*b.s,K[2],.49*sin(u*PI));
      draw({...b,u,fade,over:!!d.over});
    });
  }
  function ashes(d,t) {
    if(d.eaten) {
      if(d.offerDelay!=null || t>=.35)return;
      fx.gather(t,.31,C.violet,d.x,d.y,46,18,.9);
      fx.flare(t-.17,.18,C.violet,d.x,d.y,19);
      return;
    }
    const {x,y,s}=pose(d,t),age=(t-d.crack)/d.stretch,f=d.force;
    if(t>=d.tearEnd)return;
    if(d.hero)finish(d,t,x,y,s);
    if(age<0) {if(!d.hero)fissure(d,t,x,y,s);return;}
    const suit=spark[F.cards[d.c.id].suit]||C.gold;
    if(d.hero){
      const {material:m,K}=d.hero;
      if(age<.091)fx.flare(age,.091,K,x,y,(d.over?12:8)*s);
      for(const h of [-1,1]){
        fx.sparks(age,x,y,K,h,-.16,4+round(4*f),156+92*f,d.c.key+h);
        fx.scatter(age,d.over?.4:.31,m==='eclipse'?C.moon:suit,x+h*8,y,
          {n:d.over?6:3,seed:d.c.key+h,dx:h,dy:-.48,spread:2.1,speed:118+65*f,grav:316,w:8,h:13,shape:'ember'});
      }
      return;
    }
    if(d.fall){
      const K=d.fall[0];
      if(age<.12)fx.flare(age,.12,K,x,y,(d.over?23:15)*s);
      if(d.over)dim(.57,()=>burst(d,age,x,y,s));
      for(const m of [-1,1])fx.sparks(age,x,y,K,m,-.28,6,154+92*f,d.c.key+m);
      return;
    }
    if(d.over)burst(d,age,x,y,s);
    else {
      fx.flare(age,.115,ember,x,y,18*s);
      fx.cut(age,.16,ember,x,y,64*s,d.c.key%2?-40:39,2);
    }
    for(const m of [-1,1]){
      fx.sparks(age,x,y,ember,m,-.34,7+round(8*f),170+145*f,d.c.key+m);
      fx.scatter(age,.38,suit,x+m*13,y,{n:5+round(7*f),seed:d.c.key+m,
        dx:m,dy:-.3,spread:2,speed:108+138*f,grav:455,w:8,h:16});
    }
    fx.scatter(age,.46,ember,x,y+9,{n:19+round(14*f),h:32,w:39,dx:0,dy:-1,
      spread:2.8,speed:97+89*f,grav:98,shape:'ember',seed:d.c.key});
    dim(1-seg(age,0,.24),()=>glow(x,y,32*s,ember[2],.58));
  }
  return {begin,scorch,paper,ashes,farewell,signature};
})();
