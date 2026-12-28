'use strict';
// The tools in the portraits make the finishing stroke. Transform their
// control points first so even rotated blades land on the felt's pixel grid.
const TPFieldFinishHouse=(()=>{
  const {C,seg,glow,dim}=TPBrush;
  const {line,oval,glint,polygon,streak,fork,arc}=TPFieldPixel;
  const {cos,sin,PI,abs,min}=Math, sides=[-1,1], gold=C.gold, silver=C.steel;
  const out=k=>1-(1-k)**3;
  function axis(x,y,s,a=0) {
    const c=cos(a)*s,b=sin(a)*s;
    return (i,j)=>[x+i*c-j*b,y+i*b+j*c];
  }
  function plate(at,color,...points) {
    polygon(points.map(([i,j])=>at(i,j)),color);
  }
  function gem(x,y,r,K) {
    const at=axis(x,y,r);
    plate(at,K[0],[0,-1.2],[.83,0],[0,1.2],[-.83,0]);
    plate(at,K[2],[0,-1],[.65,0],[0,1],[-.65,0]);
    plate(at,K[3],[0,-1],[.65,0],[-.65,0]);
    line(...at(-.42,0),...at(0,-.75),K[4]);
  }

  // Blow a faceted bottle-glass sphere. Each pane keeps its own highlight
  // as it comes loose. The hot core bursts through the cooling outer shell.
  function xGlass({x,y,s,K,u,hit,over,dir}) {
    const r=(over?24:19)*s*out(u),n=over?11:8;
    if(r<1)return;
    const q=out(seg(hit,0,.82)),heat=seg(hit,.22,.87);
    glow(x,y,r*1.5,K[2],.57*(1-q));
    if(!hit) {
      dim(.54,()=>oval(x,y,r,r,K[1]));
      arc(x,y,r,r,1.3,4.25,6*s,K);
      arc(x,y,r,r,4.27,7.5,4*s,C.ice);
      arc(x,y,.74*r,.74*r,3.5,4.49,3*s,C.ice);
      glint(x-.5*r,y-.58*r,s*6*u,C.ice);
    }
    for(let i=0;i<n;i++) {
      const a=2*PI*i/n+.23,b=PI/n,c=cos(a),h=sin(a);
      const m=q*(1+.26*sin(i*4)),R=r*(.66+m);
      const X=x+c*R,Y=y+h*R+dir*15*s*hit*hit;
      const at=axis(X,Y,r*(1-hit**1.5),a+m*(i%2?-2:1.7));
      const p=at(cos(b)-.66,-sin(b)),v=at(cos(b)-.66,sin(b));
      const tip=at(-.56+.12*sin(i*6),.08);
      dim(.32+.68*q,()=>{
        polygon([p,v,tip],K[i%2?1:2]);
        polygon([p,at(.13,0),tip],C.water[3]);
      });
      line(...p,...v,K[4],s*2);
      line(...tip,...v,K[3]);
      if(i%3===0)glint(...p,6*s*sin(PI*hit),K);
    }
    if(!over) {
      glint(x,y,11*s*u*seg(hit,0,.12)*(1-heat),K);
    } else {
      const z=1-heat;
      glow(x,y,27*s,C.fire[2],z*u);
      gem(x,y,9*s*z*u,C.fire);
      for(let i=0;i<7 && heat>0;i++) {
        const a=2*PI*i/7+heat*.5,b=axis(x,y,s,a);
        streak(...b(heat*22,0),...b(heat*32,0),z*4*s,gold);
      }
    }
  }

  // Black steel shears pivot on a single brass pin. When the blades
  // meet, both ends of the taut red seam recoil into loose curls.
  function xTailor({d,x,y,s,K,dir,u,hit,over}) {
    const open=.56*(1-seg(u,.42,1)**2)+.24*hit;
    const lift=out(seg(hit,.08,.84)),z=s*out(u)*(1-lift);
    const [i,j]=d.edge(-8),X=x+i*s,Y=y+j*s;
    const along=Math.atan(.18*dir);
    for(const m of sides){
      const end=(over?42:33)*m*s,coil=out(hit);
      let a=x+m*coil*s*21,b=y;
      for(let k=1;k<=16;k++) {
        const v=k/16,angle=2*PI*v+hit*4;
        const R=over?9:5;
        const A=x+end*(coil*.52+v*(1-.52*coil))+m*s*R*coil*sin(angle);
        const B=y+dir*(end*.18*v+m*s*R*coil*(1+cos(angle)));
        line(a,b,A,B,C.red[1],3*s);
        line(a,b,A,B,K[3]);
        a=A;b=B;
      }
      if(hit>0) {
        if(over) {
          const n=seg(hit,.14,.78);
          const mx=x+m*34*s*seg(n,.08,.88),my=y-dir*m*22*s*seg(n,.08,.88);
          const needle=axis(mx,my,s*sin(PI*n),-dir*.57);
          if(n>.04 && n<.96) {
            line(a,b,...needle(-13*m,0),K[2],2*s);
            line(...needle(-16,0),...needle(16,0),silver[0],5*s);
            line(...needle(-15,0),...needle(15,0),silver[2],3*s);
            line(...needle(-14,-1),...needle(15,-1),silver[4]);
            oval(...needle(-13*m,0),3*s,3*s,gold[3],s);
            glint(...needle(15*m,0),7*s*sin(PI*n),gold);
          }
        }
        glint(a,b,(over?8:4)*s*sin(PI*hit),K);
      }
    }
    if(z<.1)return;
    for(const m of sides) {
      const at=axis(X,Y,z,along+m*open);
      const handle=axis(X,Y,z,along+m*(open+.49));
      const L=over?45:38;
      plate(at,C.ink[0],[-13,-2],[8,-4],[L,-3],[L-5,1],[3,4],[-13,2]);
      plate(at,silver[2],[2,-2],[L,-3],[L-5,0],[4,2]);
      line(...at(4,1),...at(L-3,-1),silver[4],1.6*z);
      const p=handle(-18,0);
      line(X,Y,...p,C.ink[0],6*z);
      line(X,Y,...p,C.moon[2],2*z);
      oval(...p,9*z,8*z,C.ink[0],5*z);
      oval(...p,8*z,7*z,C.moon[2],2*z);
      arc(...p,8*z,7*z,-PI,-1.2,2*z,silver);
    }
    oval(X,Y,4*z,4*z,gold[0]);
    oval(X,Y,3*z,3*z,gold[2]);
    glint(X-z,Y-z,z*(2+4*hit),gold);
    if(hit)streak(X,Y,...axis(X,Y,s,along)(43,0),s*4*(1-lift),K);
  }

  // Opposing copper terminals discharge through the same zigzag that
  // splits the print. The extra pair short-circuits the first on overload.
  function xRod({d,x,y,s,K,dir,u,hit,over}) {
    const surge=seg(hit,.22,.78);
    const contact=i=>{const [a,b]=d.edge(i);return [x+a*s,y+b*s];};
    const pair=(a,n,p)=>{
      for(const m of sides) {
        const at=axis(x,y,s,a+(m<0?PI:0));
        const l=n+6*(1-p),P=at(l,0);
        line(...at(l,0),...at(l+14,0),C.ink[0],7*s);
        line(...at(l,0),...at(l+14,0),gold[1],5*s);
        line(...at(l,-1),...at(l+14,-1),gold[3],2*s);
        for(const w of [7,12])line(...at(l+w,-4),...at(l+w,4),gold[2],2*s);
        oval(...P,6*s,6*s,gold[0]);
        oval(...P,5*s,5*s,gold[2]);
        oval(...P,4*s,4*s,K[2]);
        glint(...P,9*s*p,K);
        if(u>.48)fork(...P,x,y,hit,K,7*s,m+4);
      }
    };
    if(u<.08)return;
    dim(seg(u,.08,.5),()=>pair(.22*dir,over?26:18,1-hit));
    const phase=seg(u,.51,.97);
    if(phase) {
      const v=seg(hit,.11,.69);
      if(hit>.11)fork(...contact(-34),...contact(34),v,K,7*s,9);
      glint(x,y,11*phase*(1-v)*s,K);
    }
    if(phase && hit<.22)for(let i=-34;i<-34+68*phase;i+=4) {
      const a=contact(i),b=contact(min(34,i+4));
      line(...a,...b,K[2],s*(3.5-6*hit));
      line(...a,...b,K[4],s);
      if((i+34)%20===0)glint(...a,5*s*(1-2*hit),K);
    }
    if(over&&surge>0) {
      dim(seg(surge,0,.18),()=>pair(-.93*dir,25,1-surge));
      for(const m of sides)fork(x,y,x+m*10*s,y+m*46*s,surge,C.storm,10*s,m+7);
      glint(x,y,14*(1-surge)*s,K);
    }
  }

  function pass(x,y,z,a,K) {
    const at=axis(x,y,z,a);
    plate(at,K[0],[-13,-7],[13,-7],[13,-2],[11,0],[13,2],[13,7],[-13,7],[-13,2],[-11,0],[-13,-2]);
    plate(at,K[3],[-12,-6],[12,-6],[12,-3],[10,0],[12,3],[12,6],[-12,6],[-12,3],[-10,0],[-12,-3]);
    for(const j of [-4,4])line(...at(-10,j),...at(10,j),K[1]);
    for(const j of [-3,0,3])line(...at(5,j),...at(5,j+1),K[1]);
    gem(...at(-3,0),3*z,K);
  }

  // A brass die stamps a star through the perforation. Spare
  // tickets fan out of the jaws, each on a different tumbling arc.
  function xTicket({d,x,y,s,K,dir,u,hit,over}) {
    const a=Math.atan(-.13*dir),z=s*out(u)*(1-seg(hit,.15,.68));
    if(z>.1){
      pass(x,y,2.1*z,a,K);
      for(let i=-24;i<=24;i+=5) {
        const [X,Y]=d.edge(i);
        oval(x+X*s,y+Y*s,1.5*z,1.5*z,K[0]);
      }
    }
    const r=(over?19:14)*s*seg(u,.36,.87)*(1-seg(hit,.32,.8));
    const star=(R,col)=>{
      const at=axis(x,y-12*s*hit,R,a+hit*2.95);
      polygon(Array.from({length:10},(_,i)=>{
        const a=PI*i/5,b=i%2?.48:1;
        return at(sin(a)*b,-cos(a)*b);
      }),col);
    };
    if(r>.3){
      star(r*1.21,gold[0]);star(r,gold[3]);star(r*.68,K[0]);
      if(u===1)glint(x,y-12*s*hit,r*.54,gold);
    }
    if(hit>0)for(let i=0;i<5;i++){
      const at=axis(x,y,s,a+2*PI*i/5-PI/2+hit*.63);
      const l=(over?38:31)*out(hit);
      streak(...at(l*hit,0),...at(l,0),3*s*(1-hit),gold);
      glint(...at(l,0),s*4*(1-hit),K);
    }
    if(over&&hit>.18)for(let i=-2;i<=2;i++){
      const v=seg(hit,.18+.04*abs(i),1),m=i*.63;
      if(v>0)pass(x+sin(m)*s*45*out(v),y+dir*s*(32*v*v-51*cos(m)*out(v)),
        s*.82*out(seg(v,0,.3)),m+v*(i%2?3:-4),i%2?K:gold);
    }
  }

  // The clock runs backwards to midnight. The brass train pops out of
  // the case after the hands stop and the key falls out of its socket.
  function xClerk({x,y,s,K,u,hit,over}) {
    const R=s*(over?24:20)*out(u),v=seg(hit,.24,1),q=out(v);
    if(R<1)return;
    if(q<1)dim(1-q,()=>{
      oval(x,y,R,R,C.ink[1]);oval(x,y,R,R,K[2],2*s);
      arc(x,y,R,R,-3.2,-1.04,4*s,K);
      for(let i=0;i<12;i++){
        const at=axis(x,y,R,i*PI/6);
        line(...at(i%3?.76:.69,0),...at(.89,0),K[i%3?2:4],s*(i%3?1:3));
      }
      for(const h of [.62,.84]){
        const a=-PI/2+(1-u)*(h>.7?6.3:-2.2),at=axis(x,y,R,a);
        line(...at(-.18,0),...at(h,0),K[1],4*s);
        line(...at(-.16,0),...at(h,0),K[4],2*s);
      }
      gem(x,y,4*s,C.red);
      glint(x,y-R*.85,s*10*seg(u,.76,1),K);
    });
    if(hit)for(const m of sides){
      const a=-PI/2+m*hit*2;
      arc(x,y,R*(1+.65*hit),R*(1+.65*hit),a,a+PI*m*(1-hit),4*s,K);
    }
    if(!over&&v>0)for(let i=0;i<12;i++){
      const at=axis(x,y,R,i*PI/6+q*.22);
      line(...at(.74+.89*q,0),...at(.92+.89*q,0),K[i%3?3:4],i%3?1:2*s);
    }
    if(over&&v>0){
      for(let i=0;i<4;i++) {
        const a=(i+.43)*PI/2-.6*v,z=(i%2?6:9)*s*out(seg(v,0,.22));
        const X=x+cos(a)*38*q*s,Y=y+sin(a)*38*q*s;
        for(let j=0;j<8;j++){
          const at=axis(X,Y,z,j*PI/4+v*(i%2?4:-5));
          line(...at(.63,0),...at(1.24,0),K[2],.36*z);
        }
        oval(X,Y,z,z,K[1],z*.6);oval(X,Y,z*.92,z*.92,K[3],z*.35);
        glint(X-z*.6,Y-z*.6,z*.56,K);
      }
      const at=axis(x,y+s*(23*v*v-10),s,1.28+.87*v);
      line(...at(-8,0),...at(16,0),K[1],5*s);
      line(...at(-8,-1),...at(16,-1),K[3],2*s);
      oval(...at(-13,0),7*s,7*s,K[2],3*s);
      for(const h of [7,13])line(...at(h,0),...at(h,6),K[3],3*s);
      glint(...at(-17,-4),s*6,K);
    }
  }

  // The silver cloche seals against its platter. Steam pressure lifts
  // the lid again, leaving three curls in the candlelight.
  function xHost({x,y,s,K,u,hit,over}) {
    if(!u)return;
    const v=over?seg(hit,.18,.88):0,steam=out(v);
    const z=s*(over?1.23:1)*out(u)*(1-seg(hit,over?.6:.28,.96));
    const bottom=y+10*s+12*z*(1-u)**2+hit*10*s;
    const top=y+9*s-30*s*(1-u*u)-33*s*steam+hit*9*s*(1-v);
    if(hit>0)for(const m of sides) {
      const p=seg(hit,0,.78);
      const X=x+m*(14+15*out(p))*s,Y=y+8*s-s*p*18;
      arc(X,Y,s*(4+4*p),s*(5+5*p),PI/2+m*p*2,PI/2+m*4.9*p,6*s*(1-p),C.bone);
    }
    if(z>.1) {
      oval(x,bottom,24*z,5*z,silver[0]);
      oval(x,bottom,24*z,4*z,silver[2]);
      arc(x,bottom,24*z,4*z,.01,PI,3*z,K);
      oval(x,bottom-1,21*z,3*z,silver[4],z);
      if(v>0){
        glow(x,bottom-8*z,28*z,K[2],1);
        for(let i=-1;i<=1;i++){
          const at=j=>[x+z*(i*10+3*sin(j*.36+hit*8)),bottom-z*(4+steam*j*(i?.84:1.16))];
          for(let j=1;j<=30;j+=2)line(...at(j-1),...at(j+1),K[j>16?4:3],(4-j*.1)*z);
        }
      }
      const R=19*z;
      oval(x,top-R,3*z,3*z,K[2]);
      for(let j=0;j<=R;j++){
        const w=Math.sqrt(R*R-j*j);
        line(x-w,top-j,x+w,top-j,silver[0]);
        if(w>2){
          line(x-w+1,top-j,x+.77*w,top-j,silver[1]);
          line(x-.87*w,top-j,x+.27*w,top-j,silver[2]);
          line(x-.62*w,top-j,x-.44*w,top-j,silver[4]);
        }
      }
      line(x-R,top,x+R,top,K[0],4*z);
      line(x-R,top-z,x+R,top-z,K[3],2*z);
      glint(x-R*.64,top-R*.68,6*z,silver);
      if(u===1)for(const m of sides){
        const r=(over?37:27)*s*hit;
        streak(x+m*r,bottom,x+m*(20*z+r),bottom-4*s,(1-hit)*4*s,K);
      }
    }
  }

  // Three burning clubs converge on a porcelain plate. On a hard hit
  // the plate flies apart and each wick ignites a different arc of fire.
  function xJuggler({x,y,s,K,u,hit,over,dir}) {
    if(u<.05)return;
    const ring=(over?22:17)*s*out(u),q=seg(hit,.17,.87);
    if(hit<.34) {
      const r=ring*(1-seg(hit,.11,.34));
      oval(x,y,r,r*.46,silver[4]);
      oval(x,y,r,r*.46,K[1],2*s);
      oval(x,y,r*.75,r*.29,K[2],s);
    }
    for(let i=0;i<3;i++){
      const a=dir*(2*PI*i/3+1.23*u+1.7*hit),c=cos(a),b=sin(a);
      const R=s*((over?30:23)*(1-u*u)+11+(over?26:14)*out(hit));
      const X=x+R*c,Y=y+R*b,z=1.21*s*out(u)*(1-seg(hit,.28,.84));
      const at=axis(X,Y,z,a+2.3*(1-u)+hit*4),flame=i===1?K:C.fire;
      const span=1.85*dir*(1-hit*.6)*u;
      arc(x,y,R,R,a-span,a,(u+1)*4.5*s,flame);
      if(z>.05){
        line(...at(-13,0),...at(10,0),K[0],5*z);
        line(...at(-13,0),...at(10,0),gold[3],2*z);
        plate(at,K[2],[-12,-3],[-5,-5],[0,-2],[0,2],[-5,5],[-12,3]);
        line(...at(-5,-4),...at(-5,4),gold[4],z);
      }
      glint(...at(-12,0),7*s*(1-hit),flame);
      if(over&&q>0){
        const r=(26+21*out(q))*s;
        arc(x,y,r,r,a-dir*(1-q)*1.94,a,12*s*(1-q),flame);
        for(let j=0;j<3;j++){
          const p=axis(x,y,s,a+.56*j);
          plate(p,silver[4],[34*q,0],[39*q+5,-4],[39*q+3,4]);
          line(...p(39*q+5,-4),...p(39*q+3,4),K[3],2*s);
        }
      }
    }
  }

  function coin(x,y,r,angle,K) {
    if(r<.35)return;
    const w=r*(.18+.82*abs(cos(angle)));
    oval(x,y,w+r*.14,r,K[0]);
    oval(x-r*.11,y,w,r,K[2]);
    oval(x-r*.11,y,w*.8,r*.84,K[1],r*.12);
    arc(x-r*.11,y,w*.91,r*.93,-PI,-.25,r*.24,K);
    if(w>.46*r)gem(x-r*.11,y,r*.56,K);
    glint(x-w*.62,y-r*.66,r*.5,K);
  }

  // The keeper's gold comes up heads under a dragon's talons. An extra
  // hit scatters the contents of the vault with a little hang at the apex.
  function xHoard({x,y,s,K,u,hit,over}) {
    const q=seg(hit,.23,.98),r=(over?19:15)*s*out(u);
    coin(x,y,r*(1-out(q)),(1-u)*PI*1.75+hit*.9,K);
    for(let i=-1;i<=1;i++){
      const z=s*out(u)*(1-seg(hit,.16,.69));
      if(z<.1)continue;
      const at=axis(x+i*13*z,y-7*s+s*(20*u-27+16*out(seg(hit,0,.42))+3*i*i),z,-.34*i);
      if(hit>0){
        const h=out(seg(hit,0,.53)),p=axis(x+i*13*s,y,s,-.15*i);
        streak(...p(0,-26+51*hit),...p(0,26*h),4*z,C.fire);
        glint(...p(0,26*h),6*z,K);
      }
      plate(at,C.ink[0],[-7,-12],[7,-12],[7,-2],[5,8],[-2,19],[-5,7]);
      plate(at,C.stone[2],[-6,-11],[5,-11],[5,-1],[3,8],[-2,17],[-4,4]);
      plate(at,C.bone[3],[-5,-4],[4,-4],[-2,17]);
      line(...at(-4,-3),...at(-2,14),K[4],2*z);
      line(...at(-5,-6),...at(5,-6),K[2],2*z);
    }
    if(!over||!q)return;
    for(let i=-5;i<=5;i++){
      const v=seg(q,abs(i%3)*.06,1),a=i*.29;
      const X=x+sin(a)*s*46*out(v),Y=y+s*(46*v*v-(i%2?46:38)*cos(a)*out(v)-12*v);
      coin(X,Y,6*s*out(seg(v,0,.19)),i+9*v,K);
    }
  }

  // The two halves fold into a single pendant. On the second beat
  // the chain breaks. Ivory and obsidian feathers cross on the way out.
  function xAsOne({x,y,s,K,u,hit,over}) {
    const flight=seg(hit,.18,1),release=out(flight),spread=(1-u*u)+release;
    const z=s*out(u)*(1-seg(hit,.43,.96));
    if(!u)return;
    for(const m of sides){
      const A=m<0?C.moon:K;
      const at=(a,b)=>[x+m*a*z,y+b*z];
      if(z>.1){
        for(let i=5;i>=0;i--){
          const dx=13+spread*(over?27:21)-i*1.44;
          const dy=-27+i*7+hit*6;
          plate(at,A[0],[2,-9],[dx-9,dy-4],[dx,dy],[dx-8,dy+7],[2,10]);
          plate(at,A[m<0?3:2],[2,-6],[dx-8,dy-2],[dx,dy],[dx-8,dy+5],[2,7]);
          line(...at(4,-2),...at(dx-2,dy),A[m<0?2:3],2*z);
          line(...at(dx-8,dy-2),...at(dx-2,dy),A[4]);
        }
      }
      if(over)for(let i=0;i<5;i++){
        const X=x+m*s*(7+i*6+release*16);
        const Y=y+s*(i*-2+sin(PI*i*.2)*(1-u)*16+flight*(i-2)*9+12*flight*flight);
        const r=s*out(u)*(1-.48*flight);
        oval(X,Y,4*r,(i%2?1.4:3)*r,gold[3],1.5*r);
        if(release>0){
          const p=axis(x-m*release*s*(13+7*i),y+s*(26-10*i)*release,
            s*release*(1-flight*.45),m*(i*.62+flight*2));
          plate(p,A[2],[-8,0],[1,-3],[7,0],[2,3]);
          line(...p(-8,0),...p(7,0),A[4]);
        }
      }
    }
    if(z>.1){
      gem(x,y,15*z,gold);gem(x,y,11*z,K);
      glint(x,y,z*(2+8*u)*(1-release),K);
    }
  }

  return {xGlass,xTailor,xRod,xTicket,xClerk,xHost,xJuggler,xHoard,xAsOne};
})();
