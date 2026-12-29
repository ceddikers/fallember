'use strict';
// House legends carry their tools with them on the backswing. Impacts
// frame the damage number, keeping the centre of the surviving print clear.
const TPFieldAttackHouse=(()=>{
  const {C,seg}=TPBrush;
  const {PI,cos,sin,abs,min}=Math;
  const both=[-1,1],gold=C.gold,steel=C.steel;
  const out=t=>1-(1-t)**3;
  function axis(x,y,a,m=1) {
    const c=cos(a),s=sin(a);
    return (i,j)=>[x+m*(c*i-s*j),y+s*i+c*j];
  }
  function curl({p,s,dir},x,y,r,h,a,b,w,K) {
    TPFieldPixel.arc(...p(x,y),r*s,h*s,a*dir,b*dir,w*s,K);
  }

  // A gather of orange glass spins on each blowpipe. The molten ribbon
  // solidifies from its tail to its tip where it strikes the binding.
  function heat({u,flight:f,bar,orb,star,K}){
    const q=out(u);
    for(const m of both){
      const x=m*(15+16*q),y=18-31*q-12*f,r=3+4*q;
      bar(m*16,25,x,y,steel[0],5);
      bar(m*16,25,x,y,steel[3],2);
      orb(x,y,r+1,r+3,C.fire[0]);
      for(const j of [0,1,2])orb(x,y,r-j*1.4,r+2-j*2,C.fire[j+1]);
      orb(x-m*2,y-3,2,2,K[4]);
      orb(x,y+6,4,1.5,K[3]);
      star(x+m*3,y-4,7*u,C.fire);
    }
  }
  function temper(o){
    const {u,orb,star,K}=o;
    for(const m of both){
      const a=PI/2,b=a-m*4.58*out(u),tail=a-m*3.8*u*u;
      const x=m*18,y=6-12*u;
      curl(o,x,y,17,25,tail,b,10*(1-u),K);
      curl(o,x,y,17,25,b+m*min(.82,abs(a-b)),b,6*(1-u),C.fire);
      const X=x+17*cos(b),Y=y+25*sin(b);
      orb(X,Y,4*(1-u),5*(1-u),u<.45?C.fire[3]:K[3]);
      star(X,Y,6*(1-u),u<.45?C.fire:K);
      for(let j=0;j<3;j++) {
        const q=seg(u,.12+j*.09,.96),r=2.6*sin(PI*q);
        orb(m*(26+6*j),16-9*j-22*sin(q*PI)+q*15,r,r*1.4,K[3]);
      }
    }
  }

  // Golden spools wind up against the fabric. Two silver needles run
  // from the foot of the frame to the head, leaving a tight cross stitch.
  function wind({u,flight:f,orb,bar,ray,star,K}){
    const q=out(u);
    for(const m of both){
      const x=m*(16+15*q),y=10-8*f;
      for(const j of both) {
        bar(x-7,y+8*j,x+7,y+8*j,gold[0],5);
        bar(x-7,y+8*j,x+7,y+8*j,gold[3],2);
      }
      bar(x,y-6,x,y+6,K[1],10);
      for(let i=-6;i<=6;i+=3)bar(x-5,y+i+1,x+5,y+i-1,K[3]);
      const a=x+5*m,b=y-26*q-9*f;
      bar(x,y,a,b,K[2],2);
      ray(a,b+8,a,b-8,2,steel);
      orb(a,b+5,1.5,2.5,gold[3],1);
      star(a,b-8,5*u,steel);
    }
  }
  function stitch({u,bar,star,ray,orb,K}){
    const v=seg(u,0,.67),y=24-52*v;
    for(const m of both){
      const x=m*(24+6*cos(v*PI*5));
      for(let i=0;i<5;i++) {
        const j=22-i*10;
        if(j<=y||j>27-53*seg(u,.47,1))continue;
        const q=seg(j-y,0,9);
        for(const h of both) {
          const a=(24+h*6)*m,b=(24+h*(6-12*q))*m;
          bar(a,j,b,j-8*q,K[0],3);
          bar(a,j,b,j-8*q,h>0?gold[3]:K[3],1.5);
        }
      }
      if(v<1) {
        ray(x,y+5,x,y-13,2.2,steel);
        orb(x,y+2,1,2,gold[3],1);
        star(x,y-12,5,steel);
      }
    }
  }

  // Charge builds ring by ring. Instead of striking down the middle,
  // the arc races along each rail, jumping between copper contacts.
  function coil({p,u,flight:f,s,bar,orb,star,K}){
    for(const m of both){
      const x=m*(15+14*out(u)),y=1-7*f;
      bar(x,y+20,x,y-20,K[0],6);
      bar(x,y+20,x,y-20,K[2],4);
      for(let i=0;i<=6;i++){
        const j=y+15-i*5;
        orb(x,j,7,3,gold[1],2);
        bar(x-6,j+2,x+6,j,gold[i<=u*6?3:2],2);
      }
      const b=y-19;
      orb(x,b,5,5,gold[2]);
      star(x,b,10*u);
      if(u>.45)TPFieldPixel.fork(...p(x,y+14),...p(x,b),.38*f,K,5*s,m);
    }
  }
  function relay({u,s,p,star,orb,K}){
    for(const m of both){
      const contact=i=>[m*(i%2?34:21),24-12*i];
      for(let i=0;i<4;i++){
        const v=seg(u,.089*i,.089*i+.55);
        if(!v||v>=1)continue;
        const a=contact(i),b=contact(i+1);
        orb(...a,4*(1-v),4*(1-v),gold[2]);
        TPFieldPixel.fork(...p(...a),...p(...b),v,K,5*s,m*13+i);
        star(...b,7*(1-v),K);
        if(i===3)TPFieldPixel.fork(...p(...b),...p(m*6,-29),v,C.storm,4*s,m);
      }
    }
  }

  // Two brass ticket punches spring open, snap shut and leave a pair
  // of punched corner notches with a spray of coloured paper.
  function punch({u,flight:f,poly,bar,orb,star,K}){
    for(const m of both){
      const x=m*(15+15*out(u)),y=5-11*f;
      for(const h of both){
        const a=axis(x,y,h*(.43*u-.38*f),m);
        poly(gold[0],a(-3,18),a(-4,-18),a(4,-18),a(2,18));
        bar(...a(0,16),...a(0,-16),gold[2],4);
        bar(...a(1,16),...a(1,-16),gold[3]);
        bar(...a(0,-17),...a(-5*h,-17),steel[3],3);
        bar(...a(0,5),...a(0,15),K[2],3);
      }
      orb(x,y,4,4,gold[1]);
      star(x,y,5*u,gold);
    }
  }
  function notch({u,orb,star,poly,K}) {
    for(const m of both){
      const x=m*21,y=-21+9*(1-out(u)),r=13*(1-seg(u,.26,.78));
      if(r>0){
        orb(x,y,r,r,K[1]);orb(x,y,r-1,r-1,K[3],2);
        const a=axis(x,y,u*.73,m);
        const points=Array.from({length:10},(_,i)=>{
          const b=i*PI/5,l=r*(i%2?.32:.76);
          return a(l*sin(b),-l*cos(b));
        });
        poly(gold[4],...points);
      }
      for(let i=0;i<5;i++){
        const a=i*1.02-1.94,b=out(u);
        const X=x+m*cos(a)*20*b,Y=y+sin(a)*17*b+16*u*u;
        const p=axis(X,Y,u*(i+3));
        poly(i%2?K[3]:gold[3],p(-3,-2),p(3,-2),p(3,2),p(-3,2));
        star(X,Y,4*(1-u),gold);
      }
    }
  }

  // The night clerk swings two long skeleton keys into the locks. Their
  // teeth catch and turn, springing the shackles away from the card.
  function keys({u,flight:f,bar,orb,star,K}) {
    for(const m of both){
      const x=m*(15+14*out(u)),y=11-4*f;
      const a=axis(x,y,.9*(1-out(u))+.23*sin(PI*u)-.18*f,m);
      bar(...a(0,-4),...a(0,-29),K[1],5);
      bar(...a(1,-4),...a(1,-29),K[3],2);
      for(const j of [-26,-20])bar(...a(0,j),...a(6,j),K[3],3);
      orb(x,y,8,8,K[1],4);
      orb(x,y,7,7,K[3],2);
      star(...a(1,-29),u*7);
    }
  }
  function unlock({u,bar,orb,poly,star,K}) {
    const spin=out(seg(u,.07,.53)),jump=out(seg(u,.36,.95));
    for(const m of both){
      const x=m*(23+7*jump),y=m*5+11*jump*jump;
      const v=-9-14*jump;
      orb(x,y+v,6,7,steel[3],2);
      for(const h of both)bar(x+h*6,y+v,x+h*6,y+v+5+(h===m?14*jump:0),steel[3],2);
      const a=axis(x,y,.47*m*jump);
      poly(K[0],a(-10,-9),a(10,-9),a(10,9),a(-10,9));
      poly(K[2],a(-9,-8),a(9,-8),a(9,8),a(-9,8));
      bar(...a(-8,-7),...a(8,-7),K[4],2);
      orb(x,y,6,6,K[1]);
      const b=axis(x,y,m*spin*PI/2);
      bar(...b(0,-4),...b(0,4),K[4],3);
      star(x,y,8*sin(PI*spin));
    }
  }

  // A fork pins one side, followed by a short carving stroke. Reuse the
  // same silverware on both sides of contact so the handoff stays legible.
  function utensil({bar,poly,star},m,x,y,angle) {
    const a=axis(x,y,angle,m);
    bar(...a(0,10),...a(0,-8),steel[0],5);
    bar(...a(0,10),...a(0,-8),steel[3],3);
    bar(...a(0,10),...a(0,3),gold[2],4);
    bar(...a(-1,9),...a(-1,3),gold[4]);
    if(m<0){
      bar(...a(-5,-9),...a(5,-9),steel[3],3);
      for(let i=-1;i<=1;i++)bar(...a(i*5,-9),...a(i*5,-20),steel[4],2);
    } else {
      poly(steel[2],a(-2,0),a(-2,-23),a(4,-18),a(6,-1));
      bar(...a(-2,0),...a(-2,-23),steel[4],2);
      bar(...a(4,-17),...a(6,-2),steel[3]);
    }
    star(...a(-2,-20),4,gold);
  }
  function serve(o){
    const {u,flight:f}=o;
    for(const m of both)utensil(o,m,m*(13+17*out(u)),4+9*u-19*f,.61*(1-out(u))-.19*f);
  }
  function carve(o){
    const {u,ray}=o;
    for(const m of both){
      const v=seg(u,m>0?.09:0,.73),a=out(v);
      const x=m*(23+10*(1-a)+9*v*v),y=20-27*a-7*v;
      ray(m*32,24,m*18,-29*a,(1-v)*4,steel);
      if(v<1)utensil(o,m,x,y,-.46+.78*v);
      if(v>0)curl(o,m*21,-18,18,10,PI/2,PI/2-m*3.14*a,5*(1-v),gold);
    }
  }

  // Porcelain plates pitch edge-on as they launch. Two successive
  // ricochets ride up the edges with a little shower of gilt splinters.
  function saucer({orb,star},x,y,w,h,K) {
    orb(x,y+2,w,h,steel[0]);
    orb(x,y,w,h,steel[4]);
    orb(x,y,w,h,gold[2],1);
    orb(x,y,w*.69,h*.68,K[2],1);
    star(x-w*.53,y-h*.67,h,gold);
  }
  function toss(o){
    const {u,flight:f,K}=o;
    for(const m of both){
      const x=m*(15+16*out(u));
      for(const j of both){
        const a=4*u+3*f+j;
        const y=14-21*u+j*12+sin(a)*5;
        saucer(o,x+3*sin(a),y,11,2+4*abs(cos(a)),K);
      }
    }
  }
  function bounce(o){
    const {u,K,ray,star}=o;
    for(const m of both){
      const v=seg(u,m<0?0:.09,.92);
      const x=m*(20+13*abs(sin(PI*2*v))),y=27-60*v;
      ray(m*24,y+13,x,y,4,K);
      const side=m>0?0:PI;
      if(v>0){
        const b=v<.5?0:.5;
        const phase=PI*(.5-2*(v-b));
        curl(o,m*20,12-60*b,13,15,side+m*(phase+min(1.26,PI/2-phase)),side+m*phase,4*(1-v),K);
      }
      if(v<1)saucer(o,x,y,10,2+5*abs(sin(v*PI*3)),K);
      for(const j of [0,.5]) {
        const h=seg(v,j,j+.38);
        if(h>0&&h<1)for(let i=0;i<3;i++) {
          const X=m*(20+18*h),Y=25-60*j+h*(14*i-20);
          star(X,Y,5*(1-h),gold);
        }
      }
    }
  }

  // A pair of ivory dragon horns rears up on the windup. Gold pours in
  // from both jaws, splitting into smaller streams at the rim.
  function rear({u,flight:f,poly,bar,star,ray,K}){
    for(const m of both){
      const x=m*(14+17*out(u)),y=5-8*f;
      const a=axis(x,y,.48*(1-u)-.16*f,m);
      poly(C.bone[0],a(-8,5),a(-6,-15),a(2,-22),a(9,-31),a(8,-17),a(4,-7),a(8,5));
      poly(C.bone[2],a(-6,-6),a(-5,-14),a(2,-20),a(8,-29),a(6,-17),a(1,-7));
      poly(C.bone[4],a(-5,-12),a(-5,-14),a(2,-20),a(8,-29),a(4,-20));
      for(let i=0;i<3;i++)bar(...a(-6+i,-8-i*4),...a(3+i,-5-i*4),K[2],2);
      poly(K[3],a(-6,4),a(5,-1),a(2,5),a(-3,7));
      bar(...a(0,2),...a(0,5),K[0],2);
      star(...a(-3,4),7*u);
      for(let i=0;i<3;i++){
        const h=18+6*sin(i+4*u+3*f);
        ray(...a(3*i-5,4),...a(2*i-6,h),2*u,i%2?C.fire:K);
      }
    }
  }
  function gild(o){
    const {u,K,ray,star,orb}=o;
    for(const m of both){
      for(let i=0;i<3;i++){
        const v=seg(u,i*.08,.87+i*.06),a=out(v);
        const b=26-5*i,x=m*(12+i*8);
        ray(x,b-41*v,x+m*5,b-52*a,(7-2*i)*(1-v),i===1?K:C.fire);
        orb(x,b-54*a,5*(1-v),7*(1-v),K[3]);
        star(x,b-54*a,7*(1-v),K);
        if(v>.16){
          const r=3*sin(PI*v);
          orb(x+m*6,b-44*a+35*v*v,r,r*1.2,K[2]);
        }
      }
      curl(o,0,0,31,35,PI/2-m*2*u,PI/2-m*PI*out(u),6*(1-u),K);
    }
  }

  // Two As One draws an ivory and a violet rapier. Opposing strokes
  // cross above and below the number as the fencers exchange places.
  function draw({u,flight:f,bar,ray,star,K}){
    for(const m of both){
      const A=m<0?C.moon:K;
      const a=axis(m*(14+16*out(u)),17-10*f,.73*(1-out(u))-.11*f,m);
      bar(...a(0,7),...a(0,-3),gold[1],4);
      bar(...a(0,7),...a(0,-3),gold[3],2);
      ray(...a(0,-4),...a(0,-43),4,A);
      bar(...a(-7,-4),...a(7,-4),gold[2],3);
      star(...a(0,-5),7*u,A);
      star(...a(0,-43),6*u,A);
    }
  }
  function duel(o){
    const {u,K,ray,star,bar}=o;
    for(const m of both){
      const A=m<0?C.moon:K,t=seg(u,0,.85),q=out(t);
      const a=m>0?PI:0,b=a+3.94*q;
      curl(o,0,0,34,27,a+3.7*t*t,b,11*(1-u),A);
      const x=34*cos(b),y=27*sin(b);
      if(u<.68){
        const sword=axis(x,y,b);
        bar(...sword(0,6),...sword(0,-4),gold[1],4);
        bar(...sword(-5,0),...sword(5,0),gold[3],2);
        ray(...sword(0,0),...sword(-6,-24),3*(1-u),A);
      }
      star(x,y,8*(1-u),A);
      const v=seg(u,.19,.78);
      if(v>0)ray(m*(33-53*v),m*27,m*(31-66*out(v)),m*13,5*(1-v),A);
    }
  }

  return {
    xGlass:[C.jade,heat,temper],xTailor:[C.coral,wind,stitch],
    xRod:[C.violet,coil,relay],xTicket:[C.coral,punch,notch],
    xClerk:[gold,keys,unlock],xHost:[gold,serve,carve],
    xJuggler:[C.violet,toss,bounce],xHoard:[gold,rear,gild],
    xAsOne:[C.violet,draw,duel]
  };
})();
