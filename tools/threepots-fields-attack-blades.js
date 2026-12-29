'use strict';
// A weapon is wound up on the moving print and released on the other
// side of the gap. Keep the narrow centre free for the damage number.
const TPFieldAttackBlades=(()=>{
  const {C,seg,glow}=TPBrush;
  const {arc,fork,polygon}=TPFieldPixel;
  const {PI,sin,cos,abs}=Math,sides=[-1,1],out=t=>1-(1-t)**3;
  const rose=['#301124','#91364c','#e2728e','#ffb4bc','#fff4db'];
  const lunar=['#170f27','#653254','#cb3a59','#ffd6d9','#ffffff'];

  // A crescent blade with a heel, two bevels and a crimson binding.
  // Keep the outside edge continuous as the point hooks round the target.
  function sickle(z,cx,cy,a,r,span,w) {
    const at=(t,h)=>[cx+h*cos(a+t*span),cy+h*sin(a+t*span)];
    const lip=[],spine=[];
    for(let i=0;i<=17;i++){
      const k=i/17;
      lip.push(at(k,r-.7*k));
      spine.push(at(k,r-w*(1-k)**.71*(.71+.8*k)));
    }
    const draw=(points,col)=>polygon(points.map(q=>z.p(...q)),col);
    draw([...lip,...spine.slice().reverse()],lunar[0]);
    for(let i=1;i<=17;i++){
      z.bar(...spine[i-1],...spine[i],C.red[2],1.6);
      z.bar(...lip[i-1],...lip[i],C.moon[2],1+3.5*(1-i/17));
      z.bar(...lip[i-1],...lip[i],lunar[4]);
    }
    const h=at(0,r-4),q=at(0,5);
    z.bar(...h,...q,C.moon[0],4);z.bar(...h,...q,C.moon[3]);
    z.orb(...h,4,4,C.gold[0]);z.orb(...h,3,3,C.red[2]);z.star(...h,4,C.gold);
    z.star(...lip[17],6,lunar);
  }
  const xReaper=[lunar,z=>{
    const v=out(z.u);
    sickle(z,1,-2,1.1-.78*v-.4*z.flight,25+13*v,-1.9,10);
    z.ray(-29,20,-37,-8,2,C.red);
    z.ray(-37,-8,-23,-24,2,C.moon);
  },z=>{
    const {u,s,x,y,dir}=z,k=out(seg(u,0,.83));
    const a=.64-3.71*k,r=32+6*sin(PI*u);
    arc(x,y,r*s,30*s,(a+2.2)*dir,a*dir,7*s*(1-u),C.red);
    sickle(z,0,0,a,r,-1.85+u*.84,9);
    if(u>.21) {
      const t=seg(u,.21,.85);
      z.ray(34-63*t,-16+29*t,37-23*t,-18+11*t,2.5*(1-u),C.moon);
    }
  }];

  function petals(z,u,x,y,n) {
    for(let i=0;i<n;i++) {
      const t=seg(u,(i%4)*.052,1),a=2.4*i+3*t;
      const X=x+(8+23*out(t))*cos(a),Y=y+18*sin(a)+19*t*t-8;
      if(!t)continue;
      z.poly(i%2?rose[3]:rose[2],[X-3,Y],[X+2,Y-2],[X+4,Y],[X+4,Y+2],[X+1,Y+1],[X-1,Y+3]);
      z.bar(X-3,Y,X+1,Y,rose[4]);
    }
  }
  const xHaru=[rose,z=>{
    // Grip parts from the lacquered sheath an instant before the draw.
    const k=out(z.u),Y=28-6*k,h=24+15*k+7*z.flight;
    z.bar(-43,Y+5,20,Y-2,rose[0],6);z.bar(-42,Y+4,20,Y-3,rose[2],2);
    for(const x of [-41,-38,-31])z.bar(x,Y+3,x,Y+7,C.gold[3]);
    z.bar(19,Y-2,h,Y-7,C.moon[4],3);
    z.bar(h,Y-7,h+9,Y-10,rose[0],5);z.bar(h,Y-7,h+9,Y-10,rose[3]);
    z.bar(h-1,Y-13,h+1,Y,C.gold[2],3);
    z.star(h-3,Y-7,4+6*k,C.moon);petals(z,z.u,-26,-12,4);
  },z=>{
    const k=seg(z.u,0,.39),v=seg(z.u,.3,.85),X=-44+88*out(k);
    z.ray(-44+80*v,12-22*v,X,-.28*X,3.5*(1-v),C.moon);
    z.star(X,-.28*X,8*(1-v),rose);
    for(const m of sides){
      const y=-m*(10+23*out(z.u));
      z.ray(m*22,y,m*39,y-4*m,2*(1-z.u),rose);
      petals(z,z.u,18*m,y*.51,6);
    }
  }];

  const xKnight=[C.storm,z=>{
    const q=out(z.u);
    // Broad blade charges between the two golden quillons.
    const y=-24-24*q;
    z.poly(C.storm[1],[-7,-25],[-6,y+10],[0,y],[6,y+10],[7,-25]);
    z.poly(C.storm[3],[0,y],[-4,y+10],[-4,-26],[0,-23]);
    z.bar(0,y,0,-24,C.storm[4],2);
    for(const m of sides){
      z.poly(C.gold[2],[m*11,-24],[m*30,-38],[m*35,-29],[m*22,-20]);
      z.bar(11*m,-25,m*30,-38,C.gold[4],2);
      z.star(m*31,-33,6*q);
      fork(...z.p(m*26,25),...z.p(m*32,-30),.45*z.u,C.storm,5,4*m);
    }
  },z=>{
    const {u,s,K}=z,k=out(seg(u,0,.78));
    for(const m of sides){
      const x=m*(9+23*k);
      fork(...z.p(0,-40),...z.p(x,8),u,K,7,7*m);
      fork(...z.p(x,8),...z.p(m*9,33),u,K,5,3*m);
      z.star(x,8,10*(1-u));
    }
    const a=23-57*k;
    z.poly(K[1],[-8,a+6],[2,a-18],[10,a-6],[0,a+17]);
    z.ray(1,32,1,a-12,5*(1-u),K);
    z.ray(-16,a+3,16,a-3,2,C.gold);
    glow(z.x,z.y,34*s,K[2],.3*(1-u));
  }];

  const xSix=[C.fire,z=>{
    const {u,flight}=z,k=out(u),x=23+8*k,y=11-21*k;
    // The cylinder indexes by one chamber. The barrel kicks back.
    z.bar(x,y,x,y-20+8*flight,C.steel[0],10);
    z.bar(x-2,y,x-2,y-20+8*flight,C.steel[3],3);
    z.bar(x-6,y-20+8*flight,x+5,y-20+8*flight,C.gold[3],2);
    z.orb(x,y,12,12,C.gold[0]);z.orb(x,y,11,11,C.gold[2]);z.orb(x,y,9,9,C.steel[1]);
    for(let i=0;i<6;i++){
      const a=(i+k)*PI/3-PI/2;
      z.orb(x+7*cos(a),y+7*sin(a),2,2,i===5?C.fire[3]:C.ink[0]);
    }
    z.star(x,y,4,C.gold);
    if(flight)z.star(x,y-20,13*sin(PI*flight),C.fire);
  },z=>{
    const {u,K}=z,k=out(u);
    // A single round punches a hole through the brass sight.
    const x=14;
    z.ray(x,32-60*u,x,-11-32*k,5*(1-u),C.gold);
    const r=6+21*k;
    z.orb(x,-11,r,r,C.gold[2],2);
    for(let j=0;j<6;j++) {
      const a=j*PI/3+u*.65,dx=cos(a),dy=sin(a);
      z.ray(x+(r-4)*dx,-11+(r-4)*dy,x+(r+10)*dx,-11+(r+10)*dy,2.5*(1-u),K);
    }
    z.star(x,-11,12*(1-u),K);
    const X=22+16*k,Y=13-22*k+27*u*u,dx=4*cos(u*8),dy=4*sin(u*8);
    z.bar(X-dx,Y-dy,X+dx,Y+dy,C.gold[1],5);z.bar(X-dx,Y-dy,X+dx,Y+dy,C.gold[3],3);
  }];

  const xSable=[C.violet,z=>{
    const k=out(z.u);
    for(const m of sides){
      const x=m*(22+8*k),y=-20-11*k;
      z.poly(C.shade[0],[x-13*m,y+12],[x+5*m,y-10],[x+7*m,y+19],[x,y+28]);
      z.poly(C.violet[2],[x-6*m,y+5],[x+3*m,y-6],[x+3*m,y+10]);
      z.bar(23*m,-13,34*m,-18,C.violet[3],3);
      z.star(m*29,-16,4+3*k);
      for(let j=0;j<3;j++)z.ray(x+11*m,j*5,x-5*m,6+j*3,1.4,C.violet);
    }
  },z=>{
    const k=out(seg(z.u,0,.42))-seg(z.u,.47,1)*.72;
    for(const m of sides)for(const h of sides){
      const x=m*18,y=h*(37-17*k);
      z.poly(C.shade[0],[x-9*m,y+8*h],[x+14*m,y+7*h],[x+18*m,y-12*h],[x,y-3*h]);
      z.poly(C.violet[2],[x,y],[x+15*m,y-10*h],[x+9*m,y+5*h]);
      z.poly(C.violet[3],[x-4,y],[x+5,y],[x+2*m,y-18*h]);
      z.bar(x-3*m,y,x+2*m,y-18*h,C.violet[4]);
      z.ray(x+14*m,y,x+13*m,y-14*h,2);
      if(h===1)z.star(x,0,8*sin(z.u*PI));
    }
  }];

  const xSaint=[C.gold,z=>{
    // Pull the sun bow until both ends clear the shoulders of the card.
    const k=out(z.u),n=23+15*k;
    for(const m of sides) {
      z.bar(0,n,m*41,-9,C.gold[3]);
      z.poly(C.gold[1],[0,-37],[m*24,-32],[m*43,-8],[m*32,-14],[0,-29]);
      z.bar(0,-35,m*24,-31,C.gold[4],2);z.bar(m*24,-31,m*41,-10,C.gold[3],2);
      z.star(m*41,-9,6*k);
    }
    z.ray(0,n,0,-40,3);
    z.star(0,-35,9*k);
    z.poly(C.gold[4],[0,-46],[-5,-36],[0,-38],[5,-36]);
  },z=>{
    const v=out(seg(z.u,0,.52));
    const y=17-53*v;
    z.ray(0,28-34*z.u,0,y,3);
    z.poly(C.gold[3],[-9,y+5],[0,y-10],[9,y+5],[0,y-1]);
    z.star(0,y,8,C.gold);
    for(const m of sides)for(let i=0;i<4;i++) {
      const k=out(seg(z.u,.09+i*.046,.82));
      if(k>0)z.ray(m*6,y+6,m*(41-4*i)*k,y+(5+13*i)*k,3.3*(1-z.u));
    }
  }];

  function mote(z,x,y,q) {
    z.orb(x,y,3*q,3*q,C.fire[2]);z.star(x,y,5*q,C.gold);
  }
  const xStranger=[C.straw,z=>{
    const a=z.u*2.2+.4,X=-24-11*sin(a),Y=-10+21*cos(a);
    z.bar(-12,-26,X,Y-11,C.straw[2],2);
    z.poly(C.straw[0],[X-9,Y-9],[X+9,Y-9],[X+6,Y+10],[X-6,Y+10]);
    z.poly(C.fire[2],[X-7,Y-7],[X+7,Y-7],[X+4,Y+7],[X-4,Y+7]);
    z.bar(X-7,Y-9,X+7,Y-9,C.gold[3],2);z.bar(X-5,Y+9,X+5,Y+9,C.gold[3],2);
    mote(z,X,Y,1.6);
    for(let i=0;i<6;i++)mote(z,26+9*cos(a+i),-28+10*i+6*sin(a+i),.54);
  },z=>{
    for(let i=0;i<10;i++){
      const k=(i/10+z.u)*PI*2,r=27+9*sin(PI*z.u+i);
      const x=r*cos(k),y=-29+7*i+8*sin(k);
      z.ray(x-10*sin(k),y+8,x,y,1.7,i%2?C.fire:C.straw);
      mote(z,x,y,.62+.38*sin(i+z.u*PI));
    }
  }];

  function palm(z,m,h,k) {
    const x=m*h,y=10-8*k;
    z.poly(C.jade[0],[x+10*m,y+17],[x-6*m,y+9],[x-8*m,y-8],[x+7*m,y-12]);
    z.poly(C.jade[1],[x+7*m,y+12],[x-5*m,y+6],[x-7*m,y-6],[x+6*m,y-10]);
    z.bar(x-5*m,y+7,x-13*m,y-4,C.jade[2],4);
    for(let i=0;i<4;i++){
      const a=x+(4*i-6)*m,b=y-20-5*sin(PI*i/3);
      z.bar(a,y-6,a-m*(1+k*9),b,C.jade[0],5);
      z.bar(a,y-5,a-m*(1+k*9),b,C.jade[2],3);
      z.bar(a-m*(1+k*9),b,a-m*9*k,b+3,C.jade[4],2);
    }
    z.star(x,y,4,C.jade);
  }
  const xNobody=[C.jade,z=>{
    for(const m of sides){
      const k=out(z.u);
      palm(z,m,19+13*k,.2);
      for(let j=0;j<3;j++)z.ray(m*(23+4*j),9,m*(31+4*j),17+8*j,2);
    }
  },z=>{
    for(const m of sides){
      const k=out(seg(z.u,0,.46))*(1-seg(z.u,.6,1)),h=38-16*k;
      palm(z,m,h,k);
      for(let j=0;j<4;j++)z.ray(m*(h+j+2),16-8*j,m*(h-12),10-8*j,1.7);
    }
  }];

  function point(z,X,Y,w) {
    z.bar(X,Y+7,X,Y+27,C.steel[0],5);z.bar(X,Y+7,X,Y+27,C.red[2],3);
    z.poly(C.steel[0],[X,Y-13],[X+w,Y+6],[X,Y+11],[X-w,Y+6]);
    z.poly(C.red[2],[X,Y-10],[X+w-1,Y+5],[X,Y+9],[X-w+1,Y+5]);
    z.poly(C.steel[3],[X,Y-10],[X,Y+4],[X-w+2,Y+4]);
    z.bar(X,Y-10,X,Y+4,C.steel[4]);
    z.bar(X-w,Y+8,X+w,Y+8,C.gold[3],2);
  }
  const xLancer=[C.red,z=>{
    for(let i=-1;i<=1;i++){
      const x=29*i,k=out(z.u),y=4-31*k-(i?0:9);
      point(z,x,y,6);
      z.ray(x,y+29,x,y+52,2.5);
      z.star(x,y-10,4*k);
    }
  },z=>{
    for(let i=-1;i<=1;i++){
      const k=out(seg(z.u,.09*abs(i),.67)),x=i*(12+11*k),y=26-52*k+(i?6:0);
      point(z,x,y,6);
      z.ray(x,y+22,x,36,3.3);
      z.star(x,y-10,6);
    }
  }];

  function icicle(z,x,y,dx,l,w) {
    z.poly(C.ice[1],[x-w,y],[x,y-4],[x+w,y],[x+dx,y+l]);
    z.poly(C.ice[3],[x-w+1,y],[x,y-3],[x+dx,y+l]);
    z.bar(x,y-3,x+dx,y+l,C.ice[4]);
  }
  const xBearer=[C.ice,z=>{
    for(const m of sides)for(let i=0;i<3;i++){
      const k=out(seg(z.u,.11*i,1)),x=m*(23+i*7);
      if(k>0)icicle(z,x,13+i*5,m*(2-6*z.flight),-k*(48-9*i),5);
    }
  },z=>{
    // Pairs hit in succession. Flecks of frost trail the last point.
    for(const m of sides)for(let i=0;i<3;i++){
      const k=seg(z.u,.105*i,.73+.12*i),y=17-21*i;
      if(k<=0||k>=1)continue;
      const x=m*(43-15*out(k)),w=1-seg(k,.44,1);
      icicle(z,x,y,-21*m*w,8*w,6*w);
      z.star(x-16*m,y+7,6*sin(PI*k));
      for(let j=0;j<3;j++){
        const X=x+m*15*k,Y=y+13*(j-1)*k;
        z.bar(X-2,Y,X+2,Y,C.ice[3]);z.bar(X,Y-2,X,Y+2,C.ice[4]);
      }
    }
  }];
  return {xReaper,xHaru,xKnight,xSix,xSable,xSaint,xStranger,xNobody,xLancer,xBearer};
})();
