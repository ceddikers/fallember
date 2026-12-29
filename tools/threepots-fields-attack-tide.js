'use strict';
// The silhouette opens on either side of the print while the attacker
// winds up. Only the leading edge clears the card on the return stroke.
const TPFieldAttackTide=(()=>{
  const {PI,sin,cos,abs}=Math, sides=[-1,1];
  const {C,seg}=TPBrush;
  const {gold,steel,straw}=C;
  const iron=['#0c1022','#232741','#48516b','#95abca','#e6f2ff'];
  const foam=['#0a1433','#105183','#179fc2','#6de8e7','#f7ffff'];
  const plum=['#201032','#591863','#a43c94','#e889c3','#fff5e1'];
  const flame=['#300d1c','#a3241b','#fb5219','#ffbf4b','#fff7cb'];
  const frost=['#181043','#3549b6','#6487ff','#a8edff','#ffffff'];
  const out=u=>1-(1-u)**2;

  // Brass wheel. The two outer spokes lock into firing position together.
  function helm({u,flight,orb,bar,star}) {
    const r=18+15*out(u)-3*flight;
    for(let i=0;i<10;i++){
      const a=i*.2*PI-.58*(1-u)**2;
      const X=cos(a),Y=sin(a);
      for(const [n,k] of [[5,0],[3,2],[1,4]])bar(18*X,18*Y,(r+5)*X,(r+5)*Y,gold[k],n);
      orb((r+5)*X,(r+5)*Y,2,2,gold[3]);
    }
    for(const [w,n,k] of [[2,6,0],[1,4,2],[1,1,4],[-2,1,3]])
      orb(0,0,r+w,r+w,gold[k],n);
    for(const m of sides)star(m*(r+4),0,8*u,gold);
  }
  function broadside({u,ray,star,orb}) {
    for(const m of sides){
      const K=m<0?C.red:C.sky, t=seg(u,m<0?0:.21,m<0?.79:1);
      if(!t)continue;
      const x=m*19,y=-m*10,b=out(t),r=4+16*b;
      ray(m*40,y+19,x,y,6*(1-t)**3,K);
      for(let i=0;i<6;i++){
        const a=i*PI/3+.13*sin(i*17)+t*.21,dx=cos(a),dy=sin(a),w=(6+3*sin(i*8))*sin(t*PI);
        const X=x+dx*r*(.53+.22*sin(i*4)),Y=y+dy*r*.78-9*t*t;
        orb(X,Y,w,w,iron[0]);orb(X,Y-1,w*.91,w*.86,iron[2]);
        orb(X,Y-2,w*.73,w*.55,t<.45?gold[3]:iron[3]);
        const h=t*r*.81,L=r*(.97+.27*cos(i*7));
        ray(x+h*dx,y+h*dy,x+L*dx,y+L*dy,4*(1-t),i%2?flame:K);
      }
      star(x,y,22*(1-t)**2,flame);
    }
  }

  // The loose end of a chain overtakes the card. A pair of iron
  // shackles wrench the opposing corners inwards and rebound.
  function links({orb,bar},x,y,i,r){
    const w=(i%2?1.45:3.65)*r,h=5*r;
    orb(x,y,w+1,h+1,iron[0],4*r);
    orb(x,y,w,h,steel[2],2*r);
    bar(x-w*.64,y-h*.59,x-w*.85,y+h*.28,steel[4]);
    bar(x+w*.8,y+h*.13,x+w*.62,y+h*.62,foam[2]);
  }
  function swing(f){
    const {u,flight,orb,star}=f;
    for(const m of sides){
      const w=out(u),y=14-10*flight;
      for(let i=0;i<6;i++){
        const q=i/5, X=18+w*(16*q+6*sin(PI*q));
        links(f,m*X,y-36*q+flight*12*q,i,1);
      }
      const x=m*(18+16*w),Y=y-36+flight*12;
      orb(x,Y,6,6,iron[0]);orb(x,Y,5,5,gold[2],2);star(x-m*3,Y-3,u*5,foam);
    }
  }
  function bind(f){
    const {u,ray,star,orb}=f,t=seg(u,0,.28),b=seg(u,.29,1);
    for(const m of sides){
      const x=m*(32-13*out(t)+17*b*b),y=8*m-6*b;
      for(let i=-3;i<=3;i++)
        links(f,x+m*abs(i)*2,y+i*7,i,1-b*.5);
      const r=sin(PI*t)*6+6*(1-b);
      orb(x,y,r,r,iron[0]);orb(x,y,r*.85,r*.85,gold[3],r*.26);
      star(x,y,10*(1-b),foam);
      for(const j of sides)ray(x,y,x+m*18*out(b),y+j*15*b,4*(1-b),foam);
    }
  }

  // The wet towel draws tight on each side, then flicks across the
  // far edge. Generate both striped hems along the same moving fold.
  function towel({poly,bar},p,w) {
    let a=p(0,-w),b=p(0,w);
    for(let i=1;i<=9;i++){
      const q=i/9,c=p(q,-w),d=p(q,w);
      poly(i%3?C.ice[3]:C.ice[2],a,b,d,c);
      bar(...a,...c,C.ice[4]);bar(...b,...d,foam[2]);
      if(i===2||i===8)bar(...c,...d,plum[2],2);
      a=c;b=d;
    }
  }
  function wring(f){
    const {u,flight,orb}=f;
    for(const m of sides){
      const p=(q,w)=>[m*(14+q*(11+15*out(u))),10-18*q*u+8*sin(q*6+u*3)-q*flight*14+w];
      towel(f,p,6-2*u);
      const [x,y]=p(.79,0);
      f.bar(x-1,y-4,x+1,y+5,gold[0],4);
      f.bar(x-1,y-4,x+1,y+4,gold[3],2);
      for(let j=1;j<=3;j++)orb(...p(j*.26,6+j*u*3),1.4,2,foam[3]);
    }
  }
  function snap(f){
    const {u,star,orb}=f,t=out(seg(u,0,.44)),b=seg(u,.31,1);
    const p=(q,w)=>[-37+q*t*(71-17*b)+22*b,13-34*t*q+10*sin(5*q-u*12)+w-10*b];
    if(b<.76)towel(f,p,(1-b)*4);
    star(...p(1,0),13*(1-b),foam);
    for(let i=0;i<13;i++){
      const v=seg(u,.012*i,1),x=-31+5*i+10*v,Y=4-2*i;
      const y=Y+v*v*21-v*(i%3?32:14),r=(i%3?2:3)*(1-v);
      orb(x,y,r,r*1.3,foam[2]);orb(x,y-1,r*.64,r*.72,foam[4]);
    }
  }

  // Paired lateen sails belly out and tip forward on launch. A V of
  // white water parts around the prow, exposing the centre of the hit.
  function rig({u,flight,poly,bar,star}){
    const k=out(u);
    for(const m of sides){
      const a=[18*m,-27],b=[m*(20+13*k),-21-8*flight],c=[m*(21+18*k),12+9*flight];
      bar(...a,...c,gold[0],5);bar(...a,...c,gold[3],2);
      poly(plum[0],a,b,c,[19*m,19]);
      poly(plum[2],a,b,[c[0]-m,c[1]-2],[20*m,16]);
      poly(plum[3],b,[c[0]-m,c[1]-2],[m*(22+6*k),1]);
      const x=m*(18+10*k);
      poly(gold[4],[x,-12],[x+5*m,-5],[x,3],[x-4*m,-5]);
      bar(...a,...b,plum[4]);bar(...b,...c,gold[4]);
      star(...b,6*k,gold);
    }
  }
  function wake({u,poly,bar,ray,orb}){
    const y=15-50*out(seg(u,0,.65));
    for(const m of sides){
      const X=39*m*out(u),Y=24-25*u*u;
      const p=(t,w=0)=>[X*t+m*w,y+(Y-y)*t+8*sin(t*PI)];
      poly(foam[1],p(0),p(.52,2),p(1),p(.64,-11));
      poly(foam[2],p(0),p(.52,1),p(1),p(.64,-8));
      for(let i=1;i<=9;i++){
        const q=i/9,r=(3+sin(i*4))*sin(u*PI);
        bar(...p(q-1/9),...p(q),foam[3],3);orb(...p(q),r,r,foam[4]);
        orb(...p(q,4+i*.41),r*.4,r*.36,foam[3]);
      }
      ray(0,y,m*8,y+17,3*(1-u),gold);
    }
  }

  // Two Who Stayed. The primaries fold against the frame, then two
  // contrasting quills exchange sides without hiding the stat badges.
  function quill({poly,bar},p,K,r){
    poly(K[0],p(-6*r,5),p(-4*r,-8),p(0,-15),p(4*r,-10),p(6*r,2),p(0,11));
    poly(K[2],p(-5*r,4),p(-3*r,-9),p(0,-14),p(4*r,1),p(0,9));
    poly(K[3],p(0,-14),p(4*r,-6),p(5*r,3),p(0,9));
    for(let j=-1;j<=1;j++)bar(...p(0,4*j+2),...p(-4*r,4*j-2),K[3]);
    bar(...p(0,-12),...p(0,13),K[4]);
  }
  function wings(f){
    const {u,flight}=f;
    for(const m of sides){
      const K=m<0?flame:frost;
      for(let j=2;j>=0;j--){
        const x=16+(12+4*j)*out(u),y=13-12*j+flight*9,a=.2+u*.77-.37*j-flight*.8;
        quill(f,(i,b)=>[m*(x+i*cos(a)-b*sin(a)),y+i*sin(a)+b*cos(a)],K,.91);
      }
    }
  }
  function cross(f){
    const {u,ray,star}=f;
    for(const m of sides){
      const K=m<0?flame:frost,X=23-53*out(u),Y=16*m-u*11;
      const p=(a,b)=>[m*(X+b*.89-a*.45),Y+b*.45+a*.89];
      ray(m*33,Y+13,...p(0,-8),5*(1-u),K);
      quill(f,p,K,1-u*.63);
      star(...p(0,-13),8*(1-u),K);
    }
  }

  // Rockjaw. Lift six basalt talons, then rake with three curved
  // strokes, each a fraction later than its neighbour.
  function talons({u,flight,poly,bar}){
    for(const m of sides)for(let j=0;j<3;j++){
      const X=17+(11+j*5)*out(u),Y=14-j*8+flight*9;
      const p=(a,b)=>[m*(X+a),Y+b];
      poly(iron[0],p(-6,10),p(-4,-13),p(6,-24),p(3,-8),p(4,7));
      poly(iron[2],p(-4,6),p(-2,-12),p(5,-21),p(2,-1));
      poly(flame[2],p(-5,7),p(-1,-4),p(4,-16),p(2,4));
      bar(...p(-2,-12),...p(5,-21),iron[4]);bar(...p(1,-3),...p(-3,4),flame[3],2);
    }
  }
  function rake({u,poly,bar,star}){
    for(let i=-1;i<=1;i++){
      const t=seg(u,.064*(i+1),.87+.06*i),h=out(seg(t,0,.55)),l=seg(t,.22,1)**2;
      if(h<=l)continue;
      const p=(q,w=0)=>[18+i*12-37*q+9*sin(q*PI)+w,-28+56*q+i*4];
      for(const [w,j] of [[7,0],[5,2],[2,3]]){
        const path=[];
        for(const m of sides)for(let a=0;a<=8;a++){
          const b=(m<0?a:8-a)/8;
          path.push(p(l+(h-l)*b,m*w*(1-t)*sin(b*PI)));
        }
        poly(flame[j],...path);
      }
      for(let j=0;j<8;j++)bar(...p(l+(h-l)*j/8),...p(l+(h-l)*(j+1)/8),flame[4]);
      star(...p(h),10*(1-t),flame);
    }
  }

  // The cuffs compress into the shoulders. A blow drives six plates
  // outward, leaving a jade line along the freshly exposed edge.
  function cuffs({u,flight,bar,poly,star,K}){
    for(const m of sides){
      const X=m*(18+12*out(u)),Y=15-23*u+17*flight;
      for(let i=0;i<3;i++){
        const y=Y+6*i;
        bar(X-6,y,X+6,y,iron[0],7);bar(X-6,y,X+6,y,steel[2],5);
        bar(X-6,y-2,X+6,y-2,steel[4]);
      }
      for(const [r,j] of [[9,0],[7,2],[4,3]])
        poly(K[j],[X-r,Y],[X,Y-r],[X+r,Y],[X,Y+r]);
      star(X,Y,7*u,K);
    }
  }
  function piston({u,poly,bar,ray,K}){
    const t=out(seg(u,0,.54)),w=1-u;
    for(let i=0;i<6;i++){
      const a=PI*i/3,dx=cos(a),dy=sin(a),r=11+18*t+7*u*u;
      const p=(x,y)=>[(r+x)*dx-y*dy,(r+x)*dy+y*dx];
      poly(iron[0],p(-5*w,-13*w),p(4*w,-9*w),p(4*w,9*w),p(-5*w,13*w));
      poly(steel[2],p(-4*w,-10*w),p(2*w,-8*w),p(2*w,8*w),p(-4*w,10*w));
      bar(...p(-4*w,-11*w),...p(-4*w,11*w),K[3],3*w);
      bar(...p(-4*w,-11*w),...p(-4*w,11*w),K[4]);
      ray(...p(0,0),...p(13*w,0),4*w,K);
    }
  }

  // The same four vanes carry their rotation through contact. The
  // wooden spars give way to curving trails of chaff.
  function mill({u,flight,poly,bar}){
    const r=17+25*out(u);
    for(let i=0;i<4;i++){
      const a=i*PI/2-.18+u*u*.99+flight*1.48;
      const p=(l,w)=>[l*cos(a)-w*sin(a),l*sin(a)+w*cos(a)];
      for(const [d,j] of [[0,0],[1,2],[3,3]])
        poly(straw[j],p(10,d-3),p(r-d,d-3),p(r-d,14-d),p(10,3));
      for(let j=0;j<5;j++)bar(...p(r-5*j,0),...p(r-5*j,11-j),straw[1]);
      bar(...p(13,-2),...p(r,-2),straw[4],2);
      bar(...p(r,13),...p(18,4),gold[3]);
    }
  }
  function gust({p,s,dir,u,star,orb}){
    for(let i=0;i<4;i++){
      const a=i*PI/2+2.29+out(u)*2.1,r=14+24*out(u);
      TPFieldPixel.arc(...p(0,0),r*s,r*s*.9,dir*(a-1.29+u),dir*a,10*s*(1-u),straw);
      star(r*cos(a),r*.9*sin(a),6*(1-u),gold);
      for(let j=0;j<5;j++){
        const h=a-.18*j-.9*u,w=r+6*sin(8*j+u*4);
        orb(w*cos(h),w*.9*sin(h),1.4*(1-u),2*(1-u),straw[3]);
      }
    }
  }

  // Glutton's vent ribs inhale as the card draws back. Delayed tongues
  // of fire follow the outside of the victim instead of a full-screen flash.
  function vents({u,flight,bar,ray}){
    for(const m of sides)for(let i=0;i<4;i++){
      const X=16+out(u)*(16-abs(i-1.5)*3),Y=10*i-16;
      bar(m*17,Y+5,m*X,Y,iron[0],9);
      bar(m*17,Y+5,m*X,Y,iron[2],6);
      bar(m*17,Y+2,m*X,Y-3,iron[3]);
      bar(m*(X-4),Y+1,m*X,Y,flame[3],2);
      ray(m*(40-5*flight),Y+3+9*u,m*18,Y+11,3.7*out(u),flame);
    }
  }
  function jets({u,poly,bar,orb,star}){
    for(const m of sides)for(let i=0;i<4;i++){
      const a=seg(u,i*.06,.82+i*.06);
      if(!a||a>=1)continue;
      const k=out(seg(a,0,.73)),tail=seg(a,.36,1)**2;
      const y=24-k*(52+10*sin(i*5)),x=13+6*i;
      const p=(t,w=0)=>[m*(x+w+5*sin(t*7+12*a+i*2.13)),24+(y-24)*(tail+t*(1-tail))];
      for(const [w,j] of [[8,0],[6,2],[4,3]]){
        const W=w*(1-a);
        poly(flame[j],p(0),p(.23,W),p(.49,.73*W),p(.77,.32*W),p(1),p(.69,-W),p(.4,-W),p(.22,-W));
      }
      bar(...p(.4),...p(.74),flame[4],2*(1-a));
      orb(...p(1.07),1.3,2,flame[3]);star(...p(.81),4*(1-a),gold);
    }
  }

  return {
    xAdmirals:[C.sky,helm,broadside],xAnchor:[C.water,swing,bind],
    xWash:[C.ice,wring,snap],xEight:[C.sky,rig,wake],xTwo:[C.coral,wings,cross],
    s6:[C.fire,talons,rake],s5:[C.jade,cuffs,piston],
    c4:[straw,mill,gust],xGlutton:[C.fire,vents,jets]
  };
})();
