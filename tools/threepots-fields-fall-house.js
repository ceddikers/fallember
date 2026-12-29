'use strict';
// The House leaves its work unfinished. Every motion is measured from
// the tear of the print, with gravity toward the felt for either seat.
const TPFieldFallHouse=(()=>{
  const {C,seg}=TPBrush;
  const {sin,cos,abs,PI}=Math, both=[-1,1];
  const gold=C.gold,steel=C.steel,ink=C.ink;
  const out=t=>1-(1-t)**3;
  function axis(x,y,a=0,w=1,h=w){
    const c=cos(a),s=sin(a);
    return (i,j)=>[x+i*c*w-j*s*h,y+i*s*w+j*c*h];
  }
  function jewel({poly,star},x,y,r,K) {
    poly(K[1],[x-r,y],[x,y-r],[x+r,y],[x,y+r]);
    poly(K[3],[x-r,y],[x,y-r],[x+r,y]);
    star(x-r*.27,y-r*.37,r,K);
  }

  // A final breath opens a flower of spun glass. The hot centre
  // cools last, after the outer petals have already let go.
  function rose(o){
    const {u,K,over,poly,bar,star}=o;
    const bloom=out(seg(u,0,.38)),wilt=seg(u,.48,.96);
    const y=13-20*bloom+9*wilt*wilt;
    const stem=axis(0,y,.27*wilt,bloom*(1-wilt*wilt));
    poly(K[1],stem(-3,0),stem(3,0),stem(2,32),stem(-1,36));
    bar(...stem(-1,3),...stem(0,34),K[3],2);
    for(const m of both) {
      const start=m<0?18:24;
      const p=stem(0,start),q=stem(m*19,start-13+12*wilt);
      poly(K[2],p,stem(m*8,start-11),q,stem(m*11,start-1));
      bar(...p,...q,C.water[3]);
    }
    for(let j=0;j<2;j++)for(let i=0;i<5;i++) {
      const a=i*PI*.4+j*.6+.49*bloom;
      const v=seg(u,.46+.104*j+.014*i,1),lift=out(v);
      const q=out(seg(u,.037*i,.28+.033*i));
      const r=(j?7:14)*q+lift*(over?19:16);
      const x=r*cos(a),Y=y+r*(.84-.18*v)*sin(a)-11*lift+20*v*v;
      const at=axis(x,Y,a+PI*.5+v*(i%2?3:-3),(j?.68:1)*q*(1-.47*lift));
      const A=q<.81?C.fire:j?C.water:K;
      poly(A[0],at(-9,-2),at(-4,-10),at(6,-11),at(10,-3),at(1,12));
      poly(A[2],at(-8,-2),at(-4,-9),at(5,-10),at(9,-3),at(1,11));
      poly(A[3],at(-6,-3),at(5,-10),at(3,0),at(1,9));
      bar(...at(9,-3),...at(1,10),A[1],1.7);
      bar(...at(-4,-9),...at(5,-10),A[4],1.6);
      if(i%2===0)star(...at(4,-9),4*sin(PI*u),A);
    }
    jewel(o,0,y,7*bloom*(1-wilt),u<.49?C.fire:gold);
    if(wilt>0)for(let i=0;i<7;i++){
      const a=i*2*PI/7,r=20*out(wilt);
      star(r*cos(a),y+r*sin(a),3.8*sin(PI*wilt),gold);
    }
  }

  // Two lengths of satin fold into a bow. Once the gold pin drops,
  // the free ends pull the loops straight and fray into separate strands.
  function ribbon(o) {
    const {u,poly,star,K,bar,over}=o;
    const q=out(seg(u,0,.32)),v=seg(u,.46,.96),t=out(v);
    for(const m of both) {
      const a=axis(0,-4,.27*m*(1-q),m*q,q);
      const y=33*(1-t),x=13+21*t;
      poly(K[1],a(1,0),a(x+9,y-2),a(x+2,y-5),a(x-2,y),a(-5,0));
      poly(K[2],a(0,0),a(x+6,y-4),a(x+1,y-6),a(x-2,y-1));
      const top=[],bottom=[];
      for(let i=0;i<=24;i++){
        const f=i/24,b=PI*f;
        const X=sin(b)*(30-24*t)+f*40*t;
        const Y=-sin(2*b)*13*(1-t)-sin(b)*8+sin(2*b+5*v)*10*t;
        const w=(3+5*sin(b))*(1-t);
        top.push(a(X,Y-w));bottom.push(a(X,Y+w));
      }
      for(let i=1;i<=24;i++){
        poly(i<12?K[2]:K[1],top[i-1],top[i],bottom[i],bottom[i-1]);
        bar(...top[i-1],...top[i],i<12?K[4]:K[3]);
        if(i%3)bar(...bottom[i-1],...bottom[i],gold[3]);
      }
      if(v>0)for(let j=0;j<(over?4:3);j++){
        let p=top[5];
        for(let k=1;k<=10;k++){
          const b=k/10,bend=t*(j-1)*5*b;
          const next=a(11+29*b*t,5*sin(b*5+v*7+j)*t+bend+16*v*v);
          bar(...p,...next,j%2?K[3]:gold[3]);
          p=next;
        }
        star(...p,3*t,gold);
      }
    }
    jewel(o,-9*t,-4+34*v*v,9*q*(1-.52*t),gold);
  }

  // The goggles lose their charge a lens at a time. The empty hood
  // buckles under the weight of its brass rim after the second goes dark.
  function blackout({u,K,over,poly,bar,orb,star,p,s}) {
    const q=out(seg(u,0,.27)),v=seg(u,.55,.97),sink=v*v;
    const a=axis(0,15*(1-q)+22*sink,.16*v,q*(1+.34*sink),q*(1-.85*sink));
    poly(ink[0],a(-26,20),a(-22,-7),a(-14,-23),a(3,-30),a(17,-21),a(23,-6),a(21,10),a(29,22),a(0,27));
    poly(C.shade[2],a(-23,19),a(-19,-6),a(-13,-21),a(2,-28),a(15,-19),a(-5,-17),a(-16,-7));
    poly(C.shade[1],a(0,11),a(20,1),a(16,12),a(25,20),a(8,24));
    bar(...a(-17,-13),...a(2,-26),C.shade[3],2);
    bar(...a(-2,-26),...a(8,-22),K[3]);
    for(const m of both){
      const [x,y]=a(10*m,m*1.6-2),z=q*(1-.45*v);
      const t=seg(u,m<0?.24:.41,m<0?.46:.58);
      const light=(1-t*t)*(1-.62*sin(PI*t*1.8)**2);
      orb(x,y,11*z,11*z,gold[0]);
      if(q>.4)bar(...a(m*18,-7),...a(m*21,-9),gold[1],4*z);
      orb(x,y,9*z,9*z,gold[2]);
      orb(x,y,8*z,8*z,ink[1]);
      orb(x,y,6*z*light,6*z*light,C.fire[2]);
      orb(x,y,3.7*z*light,4.8*z*light,gold[3]);
      star(x-2,y-3,z*8*light,gold);
      bar(x-5*z,y-5*z,x-2*z,y-7*z,steel[3]);
      if(u>.13&&t<1)TPFieldPixel.fork(...p(x,y),...p(...a(m*30,-18+15*t)),t,K,s*(over?6:4),m);
      if(t>0)for(let j=0;j<3;j++){
        const r=seg(u,.26+.07*j+(m>0?.13:0),.97);
        const X=10*m+sin(r*6+j)*5,Y=-3-29*r;
        orb(X,Y,4*r,3*r,r>.55?C.moon[2]:C.shade[3],1);
      }
    }
  }

  // The last train pulls out. The driving rod is pinned to both wheels,
  // and each steam puff is left at the position of the stack at emission.
  function train({u,K,poly,bar,orb,star,ray}){
    const q=out(seg(u,0,.3)),v=seg(u,.15,1);
    const run=t=>-14+18*t+32*t**3;
    const x=run(u),y=10+sin(v*17);
    const z=q*(1-.76*seg(u,.64,.99));
    const a=axis(x,y+8*(1-z),0,z);
    const r=36*q*(1-v*v*.72),shift=24*v*v;
    bar(shift-r,19,shift+r,19,ink[0],4);
    bar(shift-r,18,shift+r,18,gold[3]);
    for(let i=-3;i<=4;i++)if(abs(i*10-shift)<r)bar(i*10-3,21,i*10+3,21,steel[2],2);
    for(let i=0;i<6;i++){
      const start=.12+i*.105,t=seg(u,start,start+.45);
      if(!t||t===1)continue;
      const R=7*sin(PI*t),X=run(start)+11-24*t,Y=-11-20*t;
      orb(X,Y,R,R*.82,steel[2]);orb(X-2,Y-2,R*.7,R*.56,steel[3]);
    }
    poly(ink[0],a(-23,1),a(-23,-23),a(-4,-23),a(-4,-14),a(19,-14),a(20,-4),a(27,4),a(-23,4));
    poly(K[1],a(-21,-2),a(-21,-21),a(-6,-21),a(-6,-2));
    bar(...a(-24,-23),...a(-3,-23),K[3],3*z);
    for(const i of [-18,-11])bar(...a(i,-17),...a(i,-10),gold[3],4*z);
    bar(...a(-3,-8),...a(16,-8),steel[1],8*z);
    bar(...a(-3,-12),...a(16,-12),steel[3],2*z);
    bar(...a(-20,0),...a(23,0),K[2],3*z);
    bar(...a(10,-13),...a(10,-18),ink[0],5*z);
    bar(...a(6,-20),...a(14,-20),ink[0],4*z);
    bar(...a(6,-22),...a(14,-22),gold[2],z);
    for(const i of [-14,2,15]){
      const w=(i===15?4:6)*z;
      orb(...a(i,3),w+1,w+1,ink[0]);
      orb(...a(i,3),w,w,gold[2],2*z);
    }
    const t=u*16+v*v*5;
    bar(...a(-14+3*cos(t),3+3*sin(t)),...a(2+3*cos(t),3+3*sin(t)),steel[4],2*z);
    star(...a(20,-8),7*z,gold);
    if(v>.18)ray(...a(-29,-5),...a(-16,-5),2*z,gold);
  }

  // A lantern on a short chain swings through the vertical. The flame
  // bends against the swing before it gives way to a column of smoke.
  function lantern(o) {
    const {u,poly,bar,K,star,orb}=o;
    const q=out(seg(u,0,.24)),v=seg(u,.54,.68),drop=seg(u,.68,1)**2;
    const t=.67*cos(u*10)*(1-u*.55),x=29*sin(t),y=-32+29*cos(t)+21*drop;
    const a=axis(x,y,-t*.72,q*(1-.38*drop));
    const end=a(0,-20);
    if(u<.68){
      bar(0,-34,...end,K[0],3);
      for(let i=0;i<4;i++){
        const b=i*.25;
        orb(end[0]*b,-34+(34+end[1])*b,1.6,2,K[3],1);
      }
    }
    const light=1-v;
    poly(K[0],a(-17,-13),a(-6,-20),a(5,-20),a(17,-13),a(11,13),a(0,21),a(-11,13));
    poly(light>.3?C.fire[1]:ink[2],a(-12,-10),a(12,-10),a(8,11),a(-8,11));
    if(light>0){
      const lick=sin(10*u)*7;
      const flame=a(0,5);
      orb(...flame,8*q*light,7*q*light,C.fire[2]);
      poly(K[3],a(-6,7),a(lick,-10*light),a(6,7));
      star(...flame,10*q*light,K);
    }
    for(const m of both) {
      bar(...a(12*m,-11),...a(9*m,11),K[2],2*q);
      bar(...a(16*m,-13),...a(4*m,-20),K[3],2*q);
      bar(...a(9*m,13),...a(0,19),K[2],2*q);
    }
    bar(...a(-15,-12),...a(15,-12),K[3],2*q);
    bar(...a(-10,12),...a(10,12),K[3],2*q);
    jewel(o,...a(0,20),3*q,K);
    if(v>0)for(let i=0;i<6;i++) {
      const b=seg(u,.59+.032*i,1);
      if(b)orb(10-9*b+4*sin(6*b+i*.4),-7-28*b,5*b,3*b,steel[3],1);
    }
  }

  // The host loses his grip. A stream leaves the lower lip of the cup
  // and splashes out along the table as the foot leaves the ground.
  function spill(o){
    const {u,bar,star,poly,orb,over}=o;
    const q=out(seg(u,0,.25)),v=seg(u,.18,.56),hit=seg(u,.56,.98);
    const angle=-.21*q+2.1*v*v-.16*sin(hit*2*PI)*(1-hit);
    const a=axis(-8+6*v,3+6*sin(PI*v)-2*v,angle,q);
    const red=C.red;
    const lip=a(13,-19);
    if(v>.6){
      const pour=seg(u,.41,.68);
      const X=lip[0]+15*pour,Y=21;
      orb(X-7,Y,19*pour,4*pour,red[1]);
      orb(X-7,Y-1,16*pour,2*pour,red[2]);
      bar(X-11,Y-2,X-4,Y-2,red[3]);
      bar(...lip,X,Y,red[1],6*q*(1-hit));
      bar(...lip,X,Y-2,red[3],2*q*(1-hit));
      for(let i=0;i<(over?9:6);i++){
        const b=seg(hit,i*.037,1),R=(1-b)*2.8;
        if(b>0)orb(14+(i%2?-1:1)*(17+i)*out(b),20-(i%3*9+14)*4*b*(1-b),R,R*1.42,red[i%2?2:3]);
      }
    }
    bar(...a(0,2),...a(0,18),steel[0],6*q);
    bar(...a(-1,2),...a(-1,18),steel[3],3*q);
    bar(...a(-10,18),...a(10,18),gold[0],5*q);
    bar(...a(-9,17),...a(9,17),gold[3],2*q);
    poly(steel[0],a(-16,-20),a(16,-20),a(11,0),a(0,6),a(-11,0));
    poly(steel[2],a(-14,-18),a(14,-18),a(9,-1),a(0,4),a(-10,-2));
    poly(steel[3],a(-13,-16),a(4,-16),a(4,1),a(-9,-4));
    bar(...a(-10,-17),...a(-6,-4),steel[4],3*q);
    bar(...a(-14,-19),...a(14,-19),gold[3],3*q);
    bar(...a(-12,-20),...a(12,-20),red[2],2*q);
    jewel(o,...a(0,-6),5*q,red);
    star(...a(-11,-16),6*q,gold);
    if(hit)star(...lip,10*(1-hit),steel);
  }

  // The juggler's last ball lands on an empty stage. Velvet folds
  // meet on its second bounce. The footlights go out from the edges in.
  function curtain({u,K,bar,star,orb,poly}) {
    const q=out(seg(u,0,.23)),close=seg(u,.23,.68),lift=seg(u,.76,1)**2;
    const gap=24*q*(1-close*close)*(1-lift),w=31*q*(1-lift);
    const light=1-seg(u,.52,.79);
    if(light>0){
      poly(C.shade[2],[-7,-20],[7,-20],[w,23],[-w,23]);
      orb(0,20,w*.75,5*q,K[2]);
      orb(0,20,w*.55,3*q,K[3]);
      const b=seg(u,.04,.63),X=(b-.5)*28,Y=14-27*abs(sin(PI*2*b))*(1-b);
      orb(X,Y,5*q,5*q,gold[1]);orb(X,Y-1,4*q,4*q,gold[3]);
      star(X-2,Y-3,5*q,gold);
    }
    for(const m of both) {
      const p=axis(0,-22*lift,0,m,1-lift);
      const d=gap*.52;
      poly(K[0],p(gap,-24),p(w,-24),p(w,23),p(d,24),p(gap,0));
      for(let i=0;i<4;i++){
        const t=i/4,x=gap+(w-gap)*t,y=d+(w-d)*t;
        const dx=(w-gap)*.2,dy=(w-d)*.23;
        poly(K[i%2?1:2],p(x,-22),p(x+dx,-22),p(y+dy,21),p(y,24-i%2*3),p(x,1));
        bar(...p(x,-19),...p(x,0),K[i%2?2:3]);
        bar(...p(x,0),...p(y,21),K[2]);
      }
      bar(...p(gap,-22),...p(gap,0),gold[3],2);
      bar(...p(w,-7),...p(gap,1),gold[2],2);
      bar(...p(w,-9),...p(gap,-1),gold[3]);
      const tassel=gap+4+4*sin(22*u);
      bar(...p(gap,1),...p(tassel,7),gold[1],2);
      poly(gold[3],p(tassel,5),p(tassel+3,11),p(tassel-3,11));
      bar(...p(gap,0),...p(d,22),gold[2],2);
      bar(...p(w,23),...p(d,23),gold[1],2);
      for(let i=0;i<3;i++){
        const v=1-seg(u,.72-i*.07,.84-i*.07);
        star(...p(6+i*9,26),4*q*v,gold);
      }
    }
    for(let j=0;j<3;j++){
      const h=(j-1)*w*.63;
      orb(h,-22,w*.34,7*q*(1-lift),K[1]);
      orb(h,-22,w*.34,7*q*(1-lift),K[3],1);
    }
    bar(-w,-23,w,-23,gold[2],4*q);
    star(0,-23,7*q*light,gold);
  }

  // A narrow slit of light disappears between heavy bronze scales.
  // As the keeper sinks, the loose gold fills the hollow under the brow.
  function slumber({u,K,poly,bar,star,orb,over}){
    const q=out(seg(u,0,.32)),v=seg(u,.36,.59),sink=seg(u,.56,1);
    const a=axis(0,21*sink*sink,-.16*(1-v),q, q*(1-.8*sink));
    const open=12*(1-v),R=31;
    poly(K[0],a(-R,0),a(-15,-17),a(14,-22),a(32,0),a(13,16),a(-14,14));
    if(open>0){
      poly(C.fire[2],a(-27,0),a(-9,-open),a(12,-open),a(28,0),a(11,open),a(-11,open));
      poly(K[3],a(-17,0),a(-7,-open),a(6,-open),a(15,0),a(5,open),a(-5,open));
      const x=-6+10*q;
      poly(ink[0],a(x-6,0),a(x,-open-1),a(x+5,0),a(x,open+1));
      star(...a(-3,-4),q*open*.52,K);
    }
    for(const m of both){
      const h=m*open;
      poly(C.bone[1],a(-32,0),a(-13,h),a(9,h),a(31,0),a(15,21*m),a(-18,16*m));
      for(let i=-2;i<=2;i++){
        const y=h*(1-.18*abs(i)),x=i*11;
        poly(C.bone[2],a(x-7,y+7*m),a(x,y+m),a(x+7,y+4*m),a(x+4,(19-abs(i))*m),a(x-3,(18-abs(i))*m));
        bar(...a(x-6,y+6*m),...a(x,y+2*m),C.bone[3],2);
        bar(...a(x,y+2*m),...a(x+6,y+5*m),C.bone[1]);
      }
      bar(...a(-26,0),...a(-10,h),K[2],2);
      bar(...a(-10,h),...a(10,h),K[3],2);
      bar(...a(10,h),...a(28,0),K[2],2);
    }
    for(let i=0;i<(over?22:16);i++){
      const t=seg(u,.45+.012*i,.93),m=i%2?1:-1;
      if(!t)continue;
      const x=m*(35-32*out(t)*(1-(i%6)*.17)),y=21-6*(i%4)-10*sin(PI*t);
      orb(x,y,5,3,K[1]);orb(x,y-2,5,2,K[2]);
      bar(x-3,y-3,x+2,y-3,K[4]);
    }
  }

  // The pair circle each other once, crossing at different depths. On the
  // last wingbeat their paths separate and the last tether of light breaks.
  function flight({u,K,poly,bar,star,orb}) {
    const part=seg(u,.53,.99),q=out(seg(u,0,.28)),a=PI*1.87*(1-seg(u,0,.64));
    const x=cos(a)*14*q+19*part,y=sin(a)*15*q;
    const rise=22*part*part;
    if(u<.64){
      bar(-x,-y,x,y,gold[1],2);
      star(0,0,8*sin(PI*seg(u,0,.64)),gold);
    }
    for(const m of (y>0?both:[1,-1])){
      const L=m>0?C.moon:K,z=q*(1-.46*part)*(1+.18*sin(a)*m);
      const A=axis(x*m,y*m-rise,-.39*m*(1+part),m*z,z);
      const wing=sin(5*PI*u+(m<0?.4:0))*(1-part*.5);
      const pin=18*wing;
      for(let i=0;i<3;i++){
        const h=-pin*(.68+.16*i);
        poly(L[1],A(-7,2),A(-8+4*i,h),A(-6+4*i,h*.8),A(7,1));
        bar(...A(-7+4*i,h),...A(5,0),L[2]);
      }
      poly(L[0],A(-21,6),A(-12,1),A(-4,-4),A(5,-5),A(9,-9),A(13,-5),A(9,4),A(-7,7));
      poly(L[3],A(-18,5),A(-7,0),A(4,-4),A(9,-7),A(10,1),A(4,5),A(-6,5));
      poly(gold[3],A(10,-6),A(17,-4),A(11,-2));
      orb(...A(9,-5),4*z,4*z,L[3]);
      orb(...A(10,-6),z,z,ink[0]);
      for(let j=0;j<4;j++){
        const i=-14+j*4,h=pin*(1-.11*j);
        poly(L[2],A(-7,2),A(i-4,h),A(i+3,h*.61),A(5,-2));
        bar(...A(i-3,h),...A(-4+j*2,1),L[3]);
        if(m>0)bar(...A(i-3,h),...A(i+2,h*.6),L[4]);
      }
      if(part>0)for(let i=0;i<4;i++){
        const X=m*(5+4*i+5*sin(i+5*part)),Y=12*part+4*i;
        const f=axis(X,Y,i+part*3,sin(part*PI));
        poly(L[3],f(-7,0),f(2,2),f(5,0),f(1,-2));
        bar(...f(-6,0),...f(4,0),L[4]);
      }
    }
  }

  return {
    xGlass:[C.jade,'shatter',rose],xTailor:[C.coral,'peel',ribbon],
    xRod:[C.violet,'crumble',blackout],xTicket:[C.coral,'scatter',train],
    xClerk:[gold,'sink',lantern],xHost:[gold,'divide',spill],
    xJuggler:[C.violet,'fold',curtain],xHoard:[gold,'inward',slumber],
    xAsOne:[C.violet,'rise',flight]
  };
})();
