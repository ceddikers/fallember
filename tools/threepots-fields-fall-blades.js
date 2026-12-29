'use strict';
// What remains on the felt is a memory of the defeated portrait. Gravity
// points down on both seats, even when the original strike went upwards.
const TPFieldFallBlades=(()=>{
  const {PI,sin,cos,abs}=Math, sides=[-1,1];
  const {C,seg,glow,dim}=TPBrush;
  const {arc}=TPFieldPixel;
  const out=k=>1-(1-k)**3;
  const rose=['#330f24','#912649','#d95773','#ffa5bc','#fff0eb'];

  // A falling scythe catches on the dark moon. Its silver edge breaks
  // into a ring of red stars, which curve away as the eclipse closes.
  function eclipse(z) {
    const {x,y,s,u,K,orb,star,bar,p}=z;
    const crush=seg(u,.35,.94),k=out(seg(u,0,.33));
    const r=19*k*(1-crush**3);
    glow(x,y,r*2.2*s,K[2],.84);
    orb(0,0,r+2,r+2,K[2],2);orb(0,0,r,r,C.shade[0]);
    const a=.4+1.7*k;
    if(u<.55)dim(1-seg(u,.35,.55),()=>{
      const X=26*cos(a),Y=26*sin(a),h=-14*(1-k);
      bar(X,Y+h,-X*.88,-Y*.88+h,C.moon[0],5);
      bar(X+1,Y+h,-X*.88+1,-Y*.88+h,C.moon[2],2);
      bar(-X*.4,-Y*.4+h,-X*.74,-Y*.74+h,C.red[2],3);
      arc(x,y+h*s,26*s,26*s,a+3.5,a,11*s,C.moon);
      arc(x,y+h*s,23*s,23*s,a+2.7,a,4*s,K);
      orb(X,Y+h,4,4,C.gold[1]);star(X,Y+h,6,K);
    });
    if(!crush)return;
    for(let i=0;i<17;i++){
      const f=seg(crush,i%4*.04,.97),a=i*2.4+f*1.7,R=19+out(f)*(12+i%5*2);
      const X=R*cos(a),Y=.81*R*sin(a)-7*f;
      const b=i%3?K:C.moon;
      z.ray(X+9*sin(a)*(1-f),Y-9*cos(a)*(1-f),X,Y,2.5*(1-f),b);
      star(X,Y,5*(1-f),b);
    }
    arc(...p(0,0),r*s,r*s,.6+crush*4,6.2+crush*4,4*s,C.moon);
    star(0,0,11*sin(PI*seg(u,.72,1)),K);
  }

  function blossom(z) {
    const {u,bar,poly,star}=z;
    const h=-23*(1-out(seg(u,0,.21))), bloom=out(seg(u,.13,.51));
    const sink=seg(u,.64,.98);
    // A scar in the soil, a blade left at the grave and a single bough.
    const X=-12+7*bloom;
    z.orb(0,22,bloom*23,3,C.shade[0]);
    bar(X+4,19+h,X+7,-18+h,C.moon[0],4);
    bar(X+4,19+h,X+7,-18+h,C.moon[4],2);
    bar(X+7,-13+h,X+8,-27+h,rose[1],5);
    for(let i=0;i<3;i++)bar(X+6,-16+h-4*i,X+9,-17+h-4*i,rose[3]);
    bar(X,-13+h,X+14,-12+h,C.gold[2],3);
    star(X+5,19,9*sin(PI*seg(u,.17,.36)),C.gold);
    if(!bloom)return;
    dim(1-sink,()=>{
      poly('#321524',[8,22],[6,5],[11,-4],[8,-18*bloom],[16,-6],[11,7],[14,22]);
      bar(10,15,10,4,rose[1],2);
      for(let i=0;i<8;i++){
        const x=10+bloom*(-33+i*8), y=4-bloom*(30-abs(i-3)*4+i%2*6);
        bar(10,-2,x,y,'#34141c',3);bar(10,-3,x,y-2,rose[1]);
        z.orb(x,y,7*bloom,5*bloom,rose[2]);z.orb(x+2,y-2,5*bloom,3*bloom,rose[3]);
        star(x+3,y-3,3*bloom,rose);
      }
    });
    for(let j=0;j<22;j++){
      const f=seg(u,.34+.021*j,1);
      if(!f)continue;
      const x=-21+j%8*7-11*f+4*sin(7*f+j),y=-19+sin(j*7)*9+50*f*f;
      poly(j%3?rose[3]:rose[4],[x-3,y-1],[x+2,y-2],[x+3,y],[x+1,y+2],[x-2,y+1]);
    }
  }

  function helm(z) {
    const {u,bar,star,poly,K,p}=z;
    const settle=out(seg(u,0,.25)),breaks=seg(u,.46,.96);
    const h=13*(1-settle)-6+15*breaks*breaks;
    // Two cheek guards part at the ridge and fall away from an empty visor.
    for(const m of sides) {
      const dx=m*16*breaks,dy=h+6*breaks*(m+1);
      const q=(i,j)=>[dx+m*(i+(4-j)*breaks*.33),dy+j];
      poly(K[0],q(0,-16),q(11,-12),q(17,-4),q(14,11),q(8,24),q(2,16),q(0,6));
      poly(K[1],q(0,-15),q(10,-10),q(15,-4),q(0,1));
      poly(C.steel[2],q(3,-11),q(9,-9),q(14,-4),q(3,-2));
      poly(K[2],q(5,8),q(15,3),q(9,19));
      bar(...q(8,15),...q(14,4),K[4]);
      poly(C.gold[2],q(12,0),q(26,-14),q(23,0),q(14,9));
      bar(...q(15,2),...q(24,-11),C.gold[4]);
      bar(...q(1,-17),...q(1,13),C.steel[3],2);
      if(!breaks)bar(...q(4,4),...q(12,1),K[4],2);
    }
    if(u>.27) {
      TPFieldPixel.fork(...p(-9,-37),...p(0,6),seg(u,.27,.62),K,6,10);
      star(0,4,18*sin(PI*seg(u,.35,.6)),K);
    }
    if(breaks)for(const m of sides){
      TPFieldPixel.fork(...p(0,6),...p(m*34,9),breaks,K,5,m);
      star(m*17*breaks,12+breaks*7,6*(1-breaks),K);
    }
  }

  function lastRound(z) {
    const {u,K,bar,poly,orb,star}=z;
    const q=seg(u,0,.25),f=seg(u,.25,1),spin=1.1*(1-q);
    const X=-8+7*q,Y=-21+24*q*q-7*abs(sin(PI*2*f))*(1-f)+14*f;
    const p=(a,b)=>[X+a*cos(spin)-b*sin(spin),Y+a*sin(spin)+b*cos(spin)];
    z.orb(0,23,30*seg(u,0,.23),3,C.ink[0]);
    poly('#381921',p(-10,-5),p(-25,-4),p(-26,1),p(-20,4),p(-24,14),p(-13,15),p(-6,5));
    bar(...p(-19,2),...p(-21,11),C.straw[2],5);
    bar(...p(1,-4),...p(26,-4),C.steel[0],11);
    bar(...p(1,-5),...p(26,-5),C.steel[2],7);
    bar(...p(6,-7),...p(25,-7),C.steel[4]);
    bar(...p(24,-8),...p(24,0),C.gold[3],2);
    orb(X-3,Y,10,10,C.gold[1]);orb(X-3,Y,8,8,C.steel[0]);
    for(let j=0;j<6;j++){
      const a=j*PI/3+spin,k=seg(f,j*.044,1);
      const dx=X-3+5*cos(a),dy=Y+5*sin(a);
      orb(dx,dy,1.6,1.6,k?C.steel[1]:K[3]);
      if(!k)continue;
      const x=dx+(j%2?1:-1)*(17+j*4)*out(k),y=dy+6*k-abs(sin(PI*1.7*k))*(38+j*2)*(1-k);
      const m=cos(j+k*9)*4,n=sin(j+k*9)*4;
      bar(x-m,y-n,x+m,y+n,C.gold[0],6);bar(x-m,y-n,x+m,y+n,C.gold[2],4);
      bar(x-m,y-n-1,x+m,y+n-1,C.gold[4]);star(x+m,y+n,3*(1-k),C.gold);
    }
  }

  function wraith(z) {
    const {u,K,poly,orb,star}=z;
    const v=out(seg(u,0,.33)), close=seg(u,.53,.74);
    const y=12-14*v-11*close;
    // Pointed ears and a long curling tail dissolve before the eyes blink.
    dim(1-close,()=>{
      orb(0,y,18*v,14*v,C.shade[0]);
      for(const m of sides){
        const x=m*14*v;
        poly(K[0],[x-5*m,y-7],[x+5*m,y-23*v],[x+4*m,y+4]);
        poly(K[2],[x-3*m,y-8],[x+4*m,y-19*v],[x+2*m,y-5]);
        for(let j=0;j<3;j++)z.ray(x,y+4,m*(23+j*3),y-1+j*6,1.3,K);
      }
      TPFieldPixel.arc(...z.p(2,8),z.s*29*v,z.s*17*v,.6+u*5,5+u*5,9*z.s,K);
    });
    for(const m of sides){
      const x=m*8*v;
      orb(x,y,5,3*(1-close),K[3]);z.bar(x,y-2,x,y+2,K[0],2);
      star(x+m,y,4*(1-close),K);
    }
    for(let j=0;j<15;j++){
      const f=seg(u,.24+j*.026,1),x=sin(j*4)*19+f*9*cos(f*7+j),Y=y+12-31*f;
      if(f)dim(sin(PI*f)*.72,()=>orb(x,Y,6*(1-f),8*(1-f),K[j%3]));
    }
  }

  function reliquary(z) {
    const {u,K,orb,bar,poly,star}=z;
    const open=out(seg(u,0,.28)),k=seg(u,.36,1),R=23*open;
    // Amber glass panels slip out of their leading and become feathers.
    dim(1-out(k),()=>{
      orb(0,-4,R,R,K[0]);orb(0,-4,R-2,R-2,K[2]);
      orb(0,-4,R*.66,R*.66,K[1]);orb(0,-4,R*.49,R*.49,K[4]);
      bar(0,-31*open,0,18*open,K[4],3);bar(-14,-7,14,-7,K[4],2);
    });
    for(let j=0;j<12;j++){
      const a=j*PI/6,dx=cos(a),dy=sin(a);
      const r=R+11*out(k),x=dx*r+6*sin(a+6*k)*k,y=-4+dy*r+34*k*k;
      const b=a+k*2+sin(a)*k*2.4,l=cos(b),h=sin(b);
      const P=(i,n)=>[x+i*l-n*h,y+i*h+n*l];
      poly(j%2?K[3]:C.coral[2],P(-7,-4),P(2,-5),P(7,0),P(-2,5),P(-6,4));
      bar(...P(-6,-4),...P(3,-5),K[0],2);
      bar(...P(-6,0),...P(5,0),K[4]);
      if(k)for(let i=0;i<3;i++)bar(...P(-3+3*i,0),...P(-6+3*i,4),K[4]);
      star(x,y,4*sin(PI*k),K);
    }
    star(0,-4,14*sin(PI*seg(u,.24,.56)),K);
  }

  function cloak(z) {
    const {u,K,poly,orb,bar,star}=z;
    const v=out(seg(u,0,.29)),h=seg(u,.32,.75),pinch=h*h;
    orb(0,5,23*v,5*v,C.ink[0]);
    const p=(i,j)=>[i*v*(1-pinch),j*v*(1-pinch)+4];
    poly(K[0],p(0,-28),p(-9,-24),p(-16,-12),p(-21,16),p(-5,20),p(17,23),p(19,-6),p(7,-25));
    for(const m of sides){
      poly(K[1],p(m*3,-24),p(m*11,-15),p(m*20,18),p(m*7,16));
      bar(...p(m*4,-24),...p(m*13,-12),K[3]);
      bar(...p(m*13,-12),...p(m*18,18),K[2],2);
      bar(...p(m*7,-3),...p(m*11,13),K[2]);
    }
    orb(...p(0,-12),9*v*(1-pinch),11*v*(1-pinch),C.ink[0]);
    star(0,4,5*v*(1-pinch));
    if(!h)return;
    const r=27*(1-seg(u,.62,.97));
    for(let i=0;i<3;i++){
      const a=i*2.094+u*6;
      TPFieldPixel.arc(...z.p(0,4),z.s*r,z.s*r*.54,a,a+1.92,6*z.s*sin(PI*u),K);
    }
    if(h===1)star(0,4,9*sin(PI*seg(u,.75,1)),K);
  }

  function lastLight(z) {
    const {u,K,poly,orb,bar,star}=z;
    const fall=seg(u,0,.4),burst=seg(u,.4,1),y=-15+26*fall*fall;
    const d=sin(PI*fall)*.46+burst*1.43;
    const p=(i,j)=>[i*cos(d)-j*sin(d),y+j*cos(d)+i*sin(d)];
    // The brass cage goes dark. Its last ember unfolds a pair of wings.
    dim(1-seg(burst,.32,.78),()=>{
      bar(...p(0,-17),...p(0,-28),K[2],2);
      poly(K[0],p(-13,-10),p(0,-21),p(13,-10),p(8,14),p(-8,14));
      poly(K[1],p(-10,-11),p(0,-18),p(10,-11));
      bar(...p(-11,-10),...p(11,-10),K[3],2);
      bar(...p(-9,13),...p(9,13),K[2],3);
      for(const m of sides)bar(...p(m*10,-8),...p(m*7,10),K[3]);
      if(!burst)poly(C.fire[2],p(-8,-7),p(8,-7),p(5,10),p(-5,10));
    });
    for(let i=0;i<11&&burst>0;i++){
      const a=i*2.4,x=cos(a)*34*out(burst),Y=y+13*burst-22*abs(sin(a))*sin(PI*burst);
      z.ray(x,Y,x+4*cos(a),Y+5*sin(a),2*(1-burst),C.ice);
    }
    const x=15*burst+sin(burst*7)*12,Y=y-46*burst;
    if(burst>.1)for(const m of sides)orb(x+m*4,Y-3,3,2+2*sin(31*u),K[3]);
    glow(...z.p(x,Y),z.s*(16+9*fall),C.gold[2],.95);
    star(x,Y,9-4*burst,C.gold);
  }

  function standard(z) {
    const {u,K,poly,bar,star}=z;
    const plant=out(seg(u,0,.26)),f=seg(u,.34,1);
    const p=(i,j)=>[i-9+f*f*(21-j*.47),j-18+20*plant];
    bar(...p(0,-27),...p(0,22),C.ink[0],5);bar(...p(0,-27),...p(0,22),C.steel[3],2);
    poly(C.steel[3],p(-5,-22),p(0,-34),p(5,-22),p(0,-18));
    poly(K[2],p(0,-30),p(4,-22),p(0,-19));
    star(...p(0,-28),6*(1-f),C.gold);
    for(let j=0;j<7;j++){
      const v=seg(u,.29+.045*j,.96),y=-18+3*j;
      const panel=(i,b)=>p(i-18*v*v+12*sin(j*2)*v,y+b+sin(i*.22+u*8)*2+29*v*v);
      const n=30-abs(j-3)*2;
      poly(j%2?K[1]:K[2],panel(2,0),panel(15,-2),panel(n,1),panel(n-4,5),panel(14,2),panel(2,4));
      bar(...panel(3,0),...panel(14,-2),j===0?C.gold[3]:K[3]);
      bar(...panel(16-abs(j-3),0),...panel(19-abs(j-3),0),C.gold[4],2);
      if(v>0)z.ray(...panel(n,0),...panel(n+6,3),2*(1-v));
    }
    if(f>0)for(const m of sides){
      const x=m*32*out(f),y=21-18*sin(PI*f);
      z.ray(0,22,x,y,2*(1-f),C.gold);star(x,y,4*(1-f));
    }
  }

  function thaw(z) {
    const {u,K,bar,poly,orb,star}=z;
    const v=out(seg(u,0,.27)),melt=seg(u,.36,.83);
    for(let i=-3;i<4;i++){
      const f=seg(u,.32+.048*abs(i),.74+.046*abs(i)),x=i*6;
      const Y=-v*(24-abs(i)*3)+14*melt,tip=Y+(41-5*abs(i)+4*cos(i*3))*(1-f)*v;
      if(f<1) {
        poly(K[1],[x-5,Y],[x,Y-6],[x+5,Y],[x,tip]);
        poly(K[3],[x-4,Y],[x,Y-4],[x,tip]);
        bar(x-4,Y,x,tip,K[4]);
        star(x,tip,3+2*sin(i+u*12));
      }
      if(!f)continue;
      const y=19-26*sin(PI*f),r=3*(1-seg(f,.77,1));
      orb(x,y,r,1.4*r,C.sky[2]);star(x,y,3*(1-f));
      const k=seg(f,.58,1);
      if(k>0)orb(x,21,16*k,6*k,K[3],1);
    }
    if(melt>0)for(const m of sides) {
      const k=seg(u,.61,1),x=m*31*k;
      z.ray(x,20,x+m*4,20-13*sin(PI*k),2*(1-k),K);
      star(x,20-13*sin(PI*k),5*(1-k));
    }
  }
  return {
    xReaper:[C.red,'inward',eclipse],xHaru:[rose,'peel',blossom],
    xKnight:[C.storm,'divide',helm],xSix:[C.fire,'scatter',lastRound],
    xSable:[C.violet,'rise',wraith],xSaint:[C.gold,'shatter',reliquary],
    xNobody:[C.jade,'fold',cloak],xStranger:[C.straw,'burn',lastLight],
    xLancer:[C.red,'crumble',standard],xBearer:[C.ice,'sink',thaw]
  };
})();
