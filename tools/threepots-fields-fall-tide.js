'use strict';
// A final movement for the defeated print. Each scene starts at the
// fracture and ends on its own clock, independent of the attacking card.
const TPFieldFallTide=(()=>{
  const {PI,sin,cos,abs,min,max}=Math,sides=[-1,1];
  const {seg,C,h1}=TPBrush;
  const {gold,steel,straw}=C;
  const iron=['#0c0c20','#28223c','#594c6c','#9e97b6','#e6e1ff'];
  const sea=['#091936','#104882','#167eaf','#52dce0','#e9ffff'];
  const wood=['#210e1e','#632434','#aa4831','#e38439','#ffdb82'];
  const rose=['#310e38','#6b1a61','#be397f','#ff8cad','#fff4c4'];
  const ember=['#2b0919','#a2261c','#f75a15','#ffb631','#fff6b0'];
  const frost=['#130e3a','#2d3894','#6e87fa','#8ddaff','#ffffff'];
  const go=(u,a,b)=>1-(1-seg(u,a,b))**2;
  function pivot(x,y,r,a=0){
    const c=r*cos(a),s=r*sin(a);
    return (i,j)=>[x+i*c-j*s,y+i*s+j*c];
  }
  // The short crest hides the waterline as an object goes under.
  function splash({bar,orb,over},x,y,t){
    if(t<=0||t>=1)return;
    for(const m of sides)for(let j=0;j<(over?10:7);j++){
      const k=seg(t,.025*j,1),r=sin(PI*k),d=(11+19*h1(j,m))*k;
      const X=x+m*d,Y=y-r*(5+14*h1(j,11));
      bar(X,Y,X+m*2*r,Y+4*k-2,sea[2],2);
      orb(X,Y,1.4*r,1.4*r,sea[4]);
    }
  }

  // A shot through the mainmast. The two ensigns go down together.
  function admirals(f){
    const {u,poly,bar,orb,star}=f;
    const k=go(u,0,.24),fall=seg(u,.42,.77),sink=seg(u,.39,.95);
    const r=k*(1-seg(u,.62,.92)**2);
    const hull=pivot(0,5+10*sink,r,.22*sin(7*u)-.54*sink);
    if(r>.04){
      bar(...hull(-16,-6),...hull(16,-6),wood[0],4*r);
      bar(...hull(-16,-7),...hull(16,-7),wood[3],2*r);
      bar(...hull(0,2),...hull(0,-15),wood[0],6*r);
      bar(...hull(-1,2),...hull(-1,-15),gold[3],2*r);
      const mast=pivot(...hull(0,-13),r,.22*sin(7*u)-2.06*fall**2);
      bar(...mast(0,0),...mast(0,-22),wood[0],5*r);
      bar(...mast(0,-1),...mast(0,-22),gold[3],2*r);
      for(const m of sides){
        const K=m<0?C.red:C.sky;
        const at=(i,h)=>mast(m*i,-18+h+i*.17+2.4*sin(.35*i-15*u)*i/21);
        for(let i=1;i<23;i++){
          const notch=max(0,i-16)*.86,c=K[sin(i*.35-15*u)>.45?3:2];
          bar(...at(i,0),...at(i,6-notch),c,1.5);
          bar(...at(i,6+notch),...at(i,12),c,1.5);
          bar(...at(i,0),...at(i,0),gold[4]);
        }
        const a=at(8,6);
        star(...a,4*r,gold);
      }
      orb(...mast(0,-22),2*r,2*r,gold[3]);
      poly(wood[0],hull(-29,-8),hull(-12,-2),hull(12,-2),hull(28,-10),hull(16,12),hull(-17,12));
      poly(wood[2],hull(-26,-5),hull(-12,0),hull(12,0),hull(24,-5),hull(14,10),hull(-16,10));
      bar(...hull(-24,-3),...hull(21,-3),gold[3],2*r);
      for(let i=-2;i<=2;i++){
        orb(...hull(i*7,3),2.4*r,2.4*r,wood[0]);
        orb(...hull(i*7,3),r,r,ember[3]);
      }
      star(...hull(0,-13),10*r*sin(PI*seg(u,.38,.61)),gold);
    }
    for(let i=-31;i<=31;i+=2){
      const x=i*k,y=17+sin(i*.48+15*u)*2;
      const h=(1-abs(i)/33)*10;
      bar(x,y,x,y+h,sea[1],2);
      bar(x,y,x,y+h*.52,sea[2],2);
      bar(x,y,x+1,y,sea[4]);
    }
    splash(f,0,17,seg(u,.54,1));
  }

  // The chain stretches, then parts. A brass harbour bell bobs free,
  // its clapper swinging in the opposite direction to the float.
  function anchor(f){
    const {u,orb,bar,star,poly}=f;
    const snap=seg(u,.31,.63),rise=go(u,0,.25),bob=sin(PI*seg(u,.33,.78));
    const y=9-19*bob+7*sin(PI*seg(u,.69,1));
    const swing=sin(PI*seg(u,.32,.82)*2);
    const scale=rise*(1-seg(u,.81,1)**2);
    const q=pivot(3*swing,y,scale,.49*swing);
    for(const m of sides)for(let i=0;i<6;i++){
      const x=m*(5+i*6+8*snap),Y=16-5*i+26*snap**2+6*sin(PI*snap+i*.6);
      if(Y>34)continue;
      const r=(1-snap**3)*rise,w=(i%2?4:2)*r;
      if(!r)continue;
      orb(x,Y,w+1,r*5,iron[0],3);orb(x,Y,w,r*4,steel[3],1.4);
      if(!i)star(x,Y,sin(snap*PI)*10,sea);
    }
    if(scale){
      orb(...q(0,-21),5*scale,5*scale,gold[0],4);
      orb(...q(0,-21),4*scale,4*scale,gold[3],2);
      poly(gold[0],q(-16,6),q(-11,-1),q(-9,-14),q(0,-20),q(9,-14),q(11,-1),q(16,6));
      poly(gold[2],q(-13,4),q(-9,-2),q(-7,-13),q(0,-17),q(7,-13),q(10,0),q(13,4));
      poly(gold[3],q(-9,2),q(-5,-12),q(0,-16),q(-2,2));
      bar(...q(-5,-11),...q(-7,-3),gold[4],2);
      bar(...q(-13,2),...q(13,2),gold[4],2);
      bar(...q(-11,5),...q(11,5),wood[0],3);
      orb(...q(6*swing,7),3*scale,3*scale,gold[3]);
      star(...q(12,3),12*sin(PI*seg(u,.49,.7)),gold);
    }
    for(let j=0;j<2;j++){
      const b=seg(u,.59+.13*j,1);
      if(b)orb(0,23+j*4,36*go(b,0,1),6*b,sea[3],2*(1-b));
    }
    splash(f,0,19,seg(u,.59,1));
  }

  // One peg lets go before the other. A gust unrolls the striped hem,
  // then carries the linen up and out of the frame.
  function wash({u,poly,bar,orb,star}){
    const k=go(u,0,.19),left=go(u,.28,.47),right=go(u,.4,.66),lift=seg(u,.48,1);
    const bend=q=>-18+6*sin(PI*q)*(1-right);
    if(right<1)for(let i=0;i<16;i++){
      const q=i/16,b=1-right;
      bar((q-.5)*76*k,bend(q)-13*right,(q-.4375)*76*k,bend(q+.0625)-13*right,wood[3],2*b);
    }
    const point=(q,t)=>{
      const release=left*(1-q)+right*q;
      const fold=sin(13*q+17*u-2*t);
      const w=40*k*(1-lift*.64);
      const x=w*(q-.5)+t*t*(2+3*release)*fold+lift*23;
      const y=bend(.24+.52*q)+(29+2*fold)*k*t+12*release-37*lift+
        (6*sin(9*q-14*u)-12*(q-.5))*release;
      return [x,y];
    };
    for(let i=0;i<30;i++){
      const q=i/30,c=sin(13*q+17*u);
      for(const [a,b,K] of [[0,.1,sea],[.1,.76,C.ice],[.76,.88,rose],[.88,1,C.ice]]){
        const light=c<-.6?2:c<.18?3:4;
        poly(K[K===rose?light-1:light],point(q,a),point(q+1/30,a),point(q+1/30,b),point(q,b));
      }
      bar(...point(q,0),...point(q+1/30,0),sea[4]);
      bar(...point(q,.94),...point(q+1/30,.94),rose[2]);
    }
    for(const m of sides){
      const v=seg(u,m<0?.28:.4,.86);
      if(v===1)continue;
      const peg=pivot(18*m*k+18*m*v,bend(.25)-16*sin(v*PI),k*(1-v*v),m*v*6);
      bar(...peg(0,-6),...peg(0,6),wood[0],6*(1-v));
      bar(...peg(0,-5),...peg(0,5),gold[3],3*(1-v));
      star(...peg(0,0),6*sin(PI*v),gold);
    }
    for(let i=0;i<12;i++){
      const t=seg(u,.24+.024*i,1);
      if(!t)continue;
      const [x,y]=point(h1(i,3),1);
      orb(x-18*t,y+15*t,2*(1-t),3*(1-t),sea[i%2?3:4]);
    }
  }

  // Eight oars on a last run home. The hull recedes into the banded
  // sunset while three birds peel away from the horizon.
  function eight({u,orb,bar,poly,star}){
    const k=go(u,0,.27),dusk=seg(u,.39,.92),Y=-10+12*dusk,R=18*k;
    if(!R)return;
    for(let j=-18;j<=18;j++){
      const y=Y+j*k,w=R*Math.sqrt(1-(j/18)**2);
      if(y>3||j>3&&j%4===1)continue;
      bar(-w,y,w,y,j<-8?gold[4]:j<1?gold[3]:j<9?ember[2]:rose[3]);
    }
    for(let i=0;i<11;i++){
      const x=6*sin(i*14+u*11),w=k*(24-i*1.48)*(1-.8*dusk);
      bar(x-w,5+i*2,x+w,5+i*2,i%2?sea[2]:rose[2],2);
      bar(x-w*.42,5+i*2,x+w*.39,5+i*2,i%3?gold[3]:rose[3]);
    }
    const far=go(u,.26,.95),scale=k*(1-far*.94);
    const p=pivot(-8+17*far,18-17*far,scale);
    if(scale>.06){
      poly(iron[0],p(-27,-6),p(22,-6),p(29,-11),p(20,3),p(-18,3));
      bar(...p(-25,-6),...p(22,-6),gold[3],2*scale);
      for(let i=0;i<8;i++){
        const x=-20+i*5.7,stroke=sin(16*u-.08*i);
        orb(...p(x,-10),2*scale,2*scale,iron[0]);
        bar(...p(x,-9),...p(x+1,-5),iron[1],3*scale);
        bar(...p(x,-6),...p(x+9*stroke,7),wood[0],2*scale);
        bar(...p(x+7*stroke,3),...p(x+10*stroke,8),rose[3],2*scale);
      }
    }
    for(let j=-1;j<=1;j++){
      const t=seg(u,.41+.06*abs(j),1);
      if(!t)continue;
      const x=7+26*j*go(t,0,1),y=1-t*(34-abs(j)*10);
      for(const m of sides){
        const w=m*7*go(t,0,.51),h=5*sin(13*u+2*j);
        bar(x,y,x+.46*w,y-h,iron[0],2);
        bar(x+.46*w,y-h,x+w,y-h*.59,iron[0],2);
        bar(x+.46*w,y-h-1,x+w,y-h*.59-1,gold[4]);
      }
    }
    star(0,2,10*sin(PI*seg(u,.44,.85)),gold);
  }

  // Two Who Stayed. One last handclasp. Their colours ascend together
  // instead of following the torn halves of the card outwards.
  function two({u,bar,poly,orb,star,ray}){
    const meet=go(u,.08,.46),release=seg(u,.55,.83);
    const size=go(u,.01,.26)*(1-release**2);
    for(const m of sides){
      const K=m<0?ember:frost;
      const p=pivot(m*(21-9*meet-8*release),4-14*release,size,-m*.083*meet);
      const pt=(a,b)=>p(m*a,b);
      if(size>.03){
        // Cloak, collar, boots and a little profile turned towards the other.
        const flare=8+3*sin(22*u+m);
        poly(K[0],pt(-3,-8),pt(5,-9),pt(10,5),pt(9+flare,17),pt(2,14),pt(-4,11));
        poly(K[1],pt(2,-7),pt(8,0),pt(7+flare,14),pt(1,9));
        poly(K[2],pt(4,-5),pt(9,5),pt(6+flare,13),pt(5,8));
        bar(...pt(5,-6),...pt(6+flare,13),K[3]);
        for(const j of sides){
          bar(...pt(j*2,5),...pt(j*4,18),K[0],5*size);
          bar(...pt(j*2,5),...pt(j*4,17),K[2],2*size);
          bar(...pt(j*4,18),...pt(j*4-3,18),K[3],2*size);
        }
        poly(K[2],pt(-4,-6),pt(5,-5),pt(4,4),pt(7,10),pt(-7,10),pt(-4,3));
        poly(K[3],pt(-4,-6),pt(0,-5),pt(-2,5),pt(-6,9));
        bar(...pt(-5,3),...pt(4,3),K[0],2*size);
        orb(...pt(0,3),size,size,gold[3]);
        orb(...pt(-1,-12),6*size,6.5*size,K[0]);
        orb(...pt(-2,-12),4*size,5*size,K[3]);
        poly(K[4],pt(-5,-14),pt(-8,-11),pt(-5,-10));
        bar(...pt(-6,-13),...pt(-3,-13),K[0]);
        bar(...pt(-5,-7),...pt(4,-8),K[4],2*size);
        for(let i=-2;i<=2;i++){
          const x=i*2,y=-19-4*sin(i*16+u*24);
          poly(K[2],pt(x-3,-14),pt(x+4,y),pt(x+3,-12));
          bar(...pt(x-2,-14),...pt(x+4,y),K[3]);
        }
        const hand=pt(-13,-1-3*meet);
        bar(...pt(-2,-4),...hand,K[0],5*size);
        bar(...pt(-2,-4),...hand,K[3],3*size);
      }
      for(let j=0;j<14;j++){
        const t=seg(u,.51+h1(j,2)*.24,1);
        if(!t)continue;
        const a=t*7+j*.29,R=sin(t*PI)*(9+h1(j,4)*13);
        const x=m*(10*(1-t)+R*cos(a)),y=14-13*h1(j,6)-36*t;
        ray(x-3*m,y+6,x,y,2*(1-t),K);
        if(j%3===0)star(x,y,5*(1-t),K);
      }
    }
    star(0,0,13*sin(PI*seg(u,.32,.76)),gold);
  }

  // The long basalt snout tips open. Light goes out in the eye socket
  // first. Teeth and stone then rain separately into the fissure.
  function rockjaw({u,over,poly,bar,orb,star,ray}){
    const split=seg(u,.47,.91),r=go(u,.01,.27)*(1-split**3);
    if(r>.03){
      const p=pivot(-3,-4+15*split**2,r,-.13+.44*split);
      const jaw=pivot(...p(-13,5),r,.69-.63*go(u,.2,.49)+.71*split);
      for(let i=0;i<7;i++){
        const x=11+5*i,h=i%2?4:7;
        poly(C.bone[2],jaw(x-2,0),jaw(x,-h),jaw(x+2,0));
        bar(...jaw(x-1,-1),...jaw(x,-h),C.bone[4]);
      }
      poly(iron[0],jaw(0,-3),jaw(26,-1),jaw(46,-3),jaw(37,7),jaw(7,10));
      poly(iron[2],jaw(4,1),jaw(41,-1),jaw(34,5),jaw(10,7));
      bar(...jaw(9,2),...jaw(36,0),iron[3],2*r);
      for(let i=0;i<7;i++){
        const x=-4+i*5,h=i%2?3:7;
        poly(C.bone[3],p(x-2,0),p(x,h),p(x+2,0));
        bar(...p(x-1,0),...p(x,h),C.bone[4]);
      }
      poly(iron[0],p(-27,-24),p(-9,-18),p(4,-21),p(17,-12),p(32,-10),
        p(35,-1),p(-7,2),p(-17,12),p(-28,5),p(-22,-4),p(-31,-9),p(-19,-11));
      poly(iron[1],p(-23,-20),p(-3,-16),p(4,-19),p(14,-10),p(30,-8),
        p(32,-2),p(-10,0),p(-18,10),p(-24,4),p(-19,-6));
      poly(iron[2],p(-21,-18),p(-4,-12),p(4,-18),p(12,-11),p(0,-10),p(-12,-6));
      bar(...p(-15,7),...p(-21,2),iron[2],3*r);
      bar(...p(-21,-18),...p(-6,-13),iron[3],2*r);
      bar(...p(5,-13),...p(28,-8),iron[3],2*r);
      bar(...p(11,-5),...p(27,-4),iron[2],2*r);
      bar(...p(27,-6),...p(29,-5),iron[0],2*r);
      poly(iron[0],p(-14,-12),p(4,-8),p(-4,-2),p(-12,-3));
      const lit=1-seg(u,.42,.57);
      if(lit){
        poly(ember[2],p(-12,-10),p(1,-8),p(-5,-4),p(-10,-5));
        bar(...p(-10,-9),...p(-1,-8),ember[3],2*r);
        star(...p(-6,-7),10*lit,ember);
      }
      if(split)for(const m of sides){
        const h=go(split,0,.35);
        bar(...p(-5,-5),...p(-5+m*h*5,-4-5*h),ember[2]);
        bar(...p(-5+m*h*5,-4-5*h),...p(-5+m*h*10,-3-11*h),ember[3]);
      }
    }
    if(split)for(let j=0;j<(over?21:15);j++){
      const t=seg(u,.48+.19*h1(j,4),1);
      if(!t)continue;
      const x=(h1(j,7)-.5)*(35+47*t),y=25*t*t+12-27*h1(j,6)*sin(PI*t);
      const w=(3+4*h1(j,2))*(1-t);
      poly(iron[0],[x-w,y],[x,y-w],[x+w,y-2],[x+2,y+w]);
      bar(x-w,y,x,y-w,j%3?iron[3]:ember[3],2*(1-t));
      if(j%3===0)ray(x,y,x-2,y+9*t,w*.45,ember);
    }
  }

  // Sparring Golem. Two heavy pauldrons fall off the corroded casing.
  // The uncovered core drops, fractures on the felt and scatters.
  function golem({u,bar,poly,orb,star,ray,K}){
    const opening=go(u,.25,.61),fall=seg(u,.36,.68);
    const k=go(u,0,.21)*(1-seg(u,.5,.81)**2);
    if(k>.02)for(const m of sides){
      const a=pivot(m*(7+14*opening),-4+23*fall*fall,k,m*(.15-.84*opening));
      const p=(x,y)=>a(x*m,y);
      poly(iron[0],p(-7,-12),p(9,-20),p(21,-15),p(25,-1),p(13,2),p(10,13),p(-5,21));
      poly(C.stone[2],p(-4,-10),p(9,-18),p(19,-13),p(22,-4),p(10,1),p(8,11),p(-3,17));
      poly(C.stone[3],p(-2,-10),p(9,-17),p(17,-13),p(6,-8));
      poly(iron[1],p(1,0),p(21,-6),p(9,2),p(5,11),p(-2,16));
      bar(...p(9,-16),...p(18,-12),C.stone[4],2*k);
      bar(...p(2,-4),...p(19,-9),gold[3],2*k);
      for(let i=0;i<3;i++){
        const X=2+7*i;
        orb(...p(X,-4-2*i),2*k,2*k,iron[0]);
        orb(...p(X,-5-2*i),k,k,gold[3]);
      }
    }
    const b=seg(u,.67,1),h=go(b,0,1);
    const Y=-7+24*fall**2,X=3*sin(fall*PI);
    const r=go(u,0,.27)*(1-seg(b,0,.34)**2);
    if(r>.01){
      const p=pivot(X,Y,r,fall*.82-.21);
      poly(K[0],p(0,-15),p(11,-4),p(8,7),p(0,14),p(-9,6),p(-11,-4));
      poly(K[2],p(0,-12),p(9,-4),p(6,6),p(0,11),p(-7,5),p(-9,-4));
      poly(K[3],p(0,-12),p(5,-3),p(0,10),p(-3,1));
      poly(K[4],p(0,-12),p(-3,0),p(-9,-4));
      bar(...p(-8,-4),...p(7,-4),K[4]);
      star(...p(-3,-4),7*r,K);
    }
    if(b){
      star(X,Y,17*(1-b),K);
      for(const m of sides)for(let j=0;j<7;j++){
        const w=(1-b)*4,x=m*h*(11+26*h1(j,6));
        const y=Y-sin(PI*b)*(9+23*h1(j,m));
        ray(X,Y,x,y,w*.45,K);
        poly(K[2],[x-w,y],[x+2,y-w],[x+w,y+1],[x,y+2*w]);
        bar(x-w,y,x+2,y-w,K[4]);
      }
    }
  }

  // The flour sack bursts at the seams. Whole kernels arc over the
  // torn burlap before a softer plume of meal obscures the bottom.
  function millstone({u,over,bar,poly,orb,star}){
    const tear=go(u,.34,.64),k=go(u,0,.23)*(1-seg(u,.52,.89)**2);
    if(k>.02)for(const m of sides){
      const q=pivot(m*tear*14,15*tear*tear,k,.13*sin(21*u)+m*tear*.97);
      const p=(a,b)=>q(m*a,b);
      poly(straw[0],p(0,-26),p(12,-23),p(5,-15),p(17,-3),p(19,16),p(12,21),p(-1,20));
      poly(straw[2],p(0,-24),p(9,-22),p(3,-14),p(14,-3),p(17,14),p(11,18),p(0,18));
      poly(straw[3],p(0,-14),p(7,-8),p(12,6),p(6,16),p(0,18));
      bar(...p(0,-16),...p(7,-16),wood[1],4*k);
      bar(...p(0,-17),...p(7,-17),gold[3]);
      bar(...p(0,12),...p(16,9),wood[2],3*k);
      bar(...p(0,13),...p(16,10),straw[4]);
      for(let i=0;i<4;i++){
        const y=7-4*i;
        bar(...p(1,y),...p(5-i,y-4),wood[1],2*k);
      }
    }
    const burst=seg(u,.33,.93);
    if(!burst)return;
    for(let j=0;j<13;j++){
      const t=seg(u,.36+.16*h1(j,2),1),r=(5+7*h1(j,4))*sin(PI*t)**.7;
      const x=(h1(j,3)-.5)*58*go(t,0,.87),y=12-(12+23*h1(j,1))*t;
      orb(x,y,r,r,straw[1]);orb(x,y-r*.11,r*.96,r*.89,C.bone[3]);
      orb(x-1,y-r*.29,r*.76,r*.7,C.bone[4]);
    }
    for(let i=0;i<(over?27:19);i++){
      const t=seg(u,.33+.12*h1(i,8),1);
      if(!t)continue;
      const X=(h1(i,7)-.5)*77*t**.71,Y=4-(15+26*h1(i,3))*sin(PI*t);
      const a=i+11*t,x=cos(a)*2,y=sin(a)*2;
      bar(X-x,Y-y,X+x,Y+y,wood[2],4);
      bar(X-x,Y-y-1,X+x,Y+y-1,gold[3],2);
      if(i%5===0)star(X,Y,5*sin(t*PI),gold);
    }
  }

  // Glutton's belly buckles inwards. A single, still-glowing coal
  // rises through the split between the cooling armour plates.
  function glutton({u,bar,poly,orb,star,ray}){
    const collapse=go(u,.42,.7),cool=go(u,.48,.79),lift=go(u,.55,1);
    const k=go(u,0,.24)*(1-seg(u,.57,.93)**2);
    const p=pivot(0,14*collapse,k);
    if(k>.02){
      const h=22*(1-.81*collapse);
      for(const [r,color] of [[24,iron[0]],[21,iron[2]],[18,iron[0]]])
        orb(...p(0,0),r*k,h*k*r/24,color);
      orb(...p(0,2),k*14*(1-cool),k*h*.62,ember[1]);
      orb(...p(1,5),k*11*(1-cool),k*h*.5,ember[2]);
      for(let i=0;i<10;i++){
        const x=(i-4.5)*3,r=1-cool;
        ray(...p(x,h*.58),...p(x+3*sin(i+u*32),-r*h*(.2+.58*h1(i,7))),5*r*k,ember);
      }
      for(const m of sides){
        const q=(x,y)=>p(m*x,y*h/22);
        poly(iron[0],q(0,-23),q(17,-25),q(30,-14),q(24,3),q(22,14),q(7,22),q(15,1));
        poly(iron[2],q(5,-23),q(17,-21),q(27,-13),q(19,-4),q(11,-8));
        bar(...q(13,-20),...q(25,-14),iron[3],2*k);
        for(let j=0;j<3;j++){
          const x=3+6*j;
          bar(...q(x,-20+j*3),...q(x+1,17-j*2),iron[0],3.5*k);
          bar(...q(x,-18+j*3),...q(x+1,17-j*2),iron[2],1.4*k);
          orb(...q(x,-16+j*3),k,k,gold[3]);
        }
        for(let i=0;i<3;i++){
          const x=2+5*i;
          poly(C.bone[3],q(x,-19),q(x+2,-8),q(x+4,-17));
        }
      }
    }
    if(lift){
      const x=8*sin(8*lift),y=13-43*lift,w=sin(PI*lift)**.7;
      for(let j=1;j<=7;j++){
        const r=(3+j*.44)*sin(lift*PI),t=max(0,lift-.045*j);
        orb(8*sin(8*t),13-43*t,r,r,iron[j<3?2:1]);
      }
      orb(x,y,6*w,7*w,ember[1]);
      orb(x,y,4*w,5*w,ember[2]);
      star(x,y,11*w,ember);
      for(let i=0;i<9;i++)
        ray(x,y,x+23*cos(i*3.4)*lift,y+15*sin(i*3.4)*lift,2*w,ember);
    }
  }

  return {
    xAdmirals:[C.sky,'sink',admirals],xAnchor:[C.water,'sink',anchor],
    xWash:[C.ice,'peel',wash],xEight:[C.sky,'fold',eight],xTwo:[C.coral,'divide',two],
    s6:[C.fire,'crumble',rockjaw],s5:[C.jade,'shatter',golem],
    c4:[straw,'scatter',millstone],xGlutton:[C.fire,'burn',glutton]
  };
})();
