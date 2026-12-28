'use strict';
// Finishers for the river crew and the four heavyweights. Points are laid
// out in print units, then snapped by TPFieldPixel on the table's grid.
const TPFieldFinishTide=(()=>{
  const {line,oval,glint,arc,streak,polygon,dot}=TPFieldPixel;
  const {seg,dim,glow,C,h1}=TPBrush;
  const {PI,cos,sin,abs,min,max}=Math, sides=[-1,1];
  const iron=['#100e1c','#25243b','#54577c','#9ca8c4','#e4f7ff'];
  const sea=['#081737','#135587','#219dc2','#6be2e4','#edffff'];
  const plum=['#220c34','#6b266b','#bf4990','#ff9abd','#fffbdf'];
  const lava=['#310c1b','#a3231b','#ff601a','#ffbb38','#fff7c6'];
  const ice=['#141344','#363eac','#687cff','#98eaff','#ffffff'];
  const {gold}=C, out=q=>1-(1-q)**2;
  const plate=(p,pts,c)=>polygon(pts.map(([a,b])=>p(a,b)),c);
  const stroke=(p,a,b,c,e,col,w=1)=>line(...p(a,b),...p(c,e),col,w);
  const at=({x,y,s})=>(a,b)=>[x+s*a,y+s*b];

  // Crossfire. Each flag points back up the path of its own cannonball.
  // The late pair meet the opposite sides of the collapsing print.
  function xAdmirals(f) {
    const {u,hit,age,over,dir,s,fade}=f,p=at(f),span=over?48:35;
    const lift=out(seg(u,.06,.64))*fade;
    for(const m of sides){
      const K=m<0?C.red:C.sky,X=m*span*.67;
      const q=(a,b)=>p(X+m*a*lift,-dir*(9+b*lift));
      if(lift>0)dim(lift,()=>{
        stroke(q,0,-16,0,19,iron[0],3*s);
        stroke(q,0,-16,0,19,gold[3]);
        for(let i=1;i<=span*.4;i++){
          const z=i/(span*.4),top=16+2*sin(z*6-f.t*17)-z*5;
          const w=max(0,5-abs(1-z)*13);
          const c=K[sin(z*6-f.t*17)>.32?3:2];
          stroke(q,i,top,i,top-6+w,c);
          stroke(q,i,top-12,i,top-6-w,c);
          if(z<.65)stroke(q,i,top-6+3*(1-abs(z-.35)*3),i,top-6,gold[4]);
          dot(...q(i,top),gold[3]);
        }
        glint(...q(0,19),4*s,gold);
      });
    }
    const shot=(m,end,delay)=>{
      const a=age-delay,go=seg(a,-.121,0),b=seg(a,0,over?.29:.23);
      if(!go||b===1)return;
      const X=span*m*.96,Y=dir*m*14,ex=end*m,ey=dir*ex*.7;
      if(a<0){
        const v=go**1.5,q=p(X+(ex-X)*v,Y+(ey-Y)*v);
        streak(...p(X,Y),...q,5*s,lava);
        oval(...q,s*5,s*5,gold[3]);oval(...q,s*4,s*4,iron[0]);
        oval(q[0]-s,q[1]-s,s*1.5,s*1.5,iron[3]);
        return;
      }
      const [cx,cy]=p(ex,ey),r=s*(end?18:over?32:26);
      for(let i=0;i<9;i++){
        const a=i*PI*2/9+m,z=out(b)*r;
        const X=cx+z*cos(a)*.73,Y=cy+z*sin(a)*.72-r*b*b*.31;
        const w=r*(.23+h1(i,9)*.19)*sin(PI*b)**.7;
        oval(X,Y,w,w,iron[0]);oval(X,Y-s,w*.9,w*.87,b<.37?lava[2]:iron[2]);
        oval(X,Y-w*.42,w*.68,w*.45,b<.42?gold[3]:iron[3]);
        streak(cx,cy,cx+z*cos(a),cy+z*sin(a),4*s*(1-b)**2,lava);
      }
      glint(cx,cy,r*(1-b)**2,gold);
    };
    shot(-1,0,0);
    if(over){shot(1,-19,.085);shot(-1,-19,.145);}
    if(!hit)shot(1,0,0);
  }

  // The hook falls before the loose chain pulls taut. On a heavy drop
  // the two whitecaps overtake it as it goes under the waterline.
  function xAnchor(f) {
    const {u,hit,fade,s,over}=f,p=at(f);
    const k=out(seg(u,0,.47))*(over?1.14:.88),h=4-31*(1-u*u)+24*hit**3;
    if(!k)return;
    const q=(a,b)=>p(k*a,h+k*b);
    dim(fade,()=>{
      for(let i=0;i<8;i++){
        const X=sin(i*.59)*7*sin(hit*12)*(1-hit),Y=h-26*k-i*6;
        if(Y<-(over?48:34))break;
        const r=s*(i%2?3:1.3);
        oval(...p(X,Y),r+s,4*s,iron[0],3*s);
        oval(...p(X,Y),r,3*s,iron[3],s);
      }
      for(const [w,j] of [[6,0],[5,2],[3,4]])oval(...q(0,-20),w*k*s,w*k*s,iron[j],(j===4?1:4)*s);
      for(const m of sides){
        const a=(x,y)=>q(m*x,y);
        plate(a,[[-1,-16],[4,-16],[4,6],[11,2],[14,-4],[9,-3],[18,-14],[21,1],[17,-2],[13,8],[0,16]],iron[0]);
        plate(a,[[0,-16],[2,-16],[2,10],[13,3],[16,-7],[11,-5],[17,-11],[19,-2],[17,-5],[12,7],[0,14]],iron[m<0?3:2]);
        stroke(a,0,14,12,6,iron[4]);stroke(a,12,-5,17,-11,gold[4]);
      }
      for(const [w,j] of [[7,0],[5,2],[2,3]])stroke(q,-11,-11,11,-11,gold[j],w*s*k);
      stroke(q,-11,-13,11,-13,gold[4]);glint(...q(0,14),13*s*(1-hit)**6,gold);
    });
    if(!hit)return;
    const R=out(hit)*s*(over?47:33);
    arc(...p(0,17),R,R*.23,0,PI*2,6*s*(1-hit),sea);
    for(const m of sides){
      const swell=sin(PI*hit)**.7*(over?1:.5);
      for(let i=0;i<18;i++){
        const b=hit*(.55+.45*h1(i,m)),X=m*b*(over?54:38),Y=17-4*b*(1-b)*h1(i,4)*(over?53:36);
        stroke(p,X,Y,X+m*2,Y+6*b-3,sea[3],s*fade);dot(...p(X,Y),sea[4]);
      }
      if(!over)continue;
      const a=(x,y)=>p(m*(11+22*out(hit)+x*swell),17+y*swell);
      plate(a,[[-28,3],[-12,-7],[-4,-23],[3,-29],[14,-25],[6,-19],[8,-8],[17,0]],sea[1]);
      plate(a,[[-26,1],[-10,-8],[-1,-23],[7,-25],[2,-15],[5,-3]],sea[2]);
      for(let i=0;i<=10;i++){
        const w=(2+2*h1(i,7))*s*swell;
        const [X,Y]=a(1.7*i-6,-22-6*sin(i*.34));
        oval(X,Y,w,w,sea[3]);oval(X,Y-w*.36,w*.79,w*.67,sea[4]);
      }
    }
  }

  // A lens of soap pinches at the centre and bursts. The small lenses
  // catch the moving reflection, then burst in pairs from the bottom up.
  function xWash(f) {
    const {age,hit,over,s,u}=f,p=at(f);
    const soap=(X,Y,r,v,b)=>{
      const z=r*s*v;
      if(!v||b>=1)return;
      if(!b){
        glow(X,Y,z*1.5,sea[2],.4);
        dim(.3,()=>oval(X,Y,z,z,C.sky[1]));
        oval(X,Y,z,z,sea[4],1);
        arc(X,Y,z*.94,z*.94,-.42,-2.99,z*.23,sea);
        arc(X,Y,z*.94,z*.94,.36,2.77,z*.24,plum);
        oval(X-z*.52,Y-z*.56,z*.19,z*.11,C.ice[4]);
        dot(X-z*.22,Y-z*.75,C.ice[4]);
      } else {
        const R=z*(1+.58*out(b));
        for(let i=0;i<7;i++){
          const a=i*2*PI/7,w=1-b,dx=cos(a),dy=sin(a);
          arc(X,Y,R,R,a+b,a+.87+.14*b,z*.18*w,i%2?plum:sea);
          oval(X+dx*R,Y+dy*R,z*.09*w,z*.09*w,sea[4]);
        }
        glint(X,Y,z*1.16*(1-b)**2,sea);
      }
    };
    soap(...p(0,0),over?29:23,out(u)*(.88+.12*u**7),seg(hit,0,.66));
    if(hit){
      // As the large film breaks, beads skate off at a tangent.
      for(let i=0;i<15;i++){
        const b=seg(hit,0,.58+.42*h1(i,3));
        if(b>=1)continue;
        const a=i*2*PI/15+.32*b,R=(over?29:23)+(over?21:14)*out(b);
        const w=(1-b)*s*(1.4+2.6*h1(i,4));
        const [X,Y]=p(R*cos(a),R*sin(a)-5*b);
        oval(X,Y,w,w,sea[2]);oval(X-w*.22,Y-w*.34,w*.63,w*.63,sea[4]);
      }
    }
    if(!over)return;
    for(let i=0;i<10;i++){
      const a=PI*.5+i*PI*.2,r=33+6*sin(3*a);
      const v=out(seg(age,-.06,.07)),b=seg(age,.075+.125*(1-sin(a))*.5,.4);
      soap(...p(cos(a)*r*v,sin(a)*r*v-11*hit),5+5*h1(i,4),v,b);
    }
  }

  // Eight feathered oars pull a single stroke down the wavy seam.
  function xEight(f) {
    const {d,hit,u,fade,dir,over,s}=f,p=at(f);
    const t=out(u)*fade,open=over?out(seg(hit,0,.65)):0;
    if(!t)return;
    const n=over?21:14;
    for(const m of sides){
      const offset=(a,b)=>p(m*(a+open*12),dir*b);
      for(let i=0;i<4;i++){
        const Y=(i-1.5)*12,turn=1.27*(1-u)-.56+.52*hit;
        const q=(a,b)=>offset(3+a*cos(turn)-b*sin(turn),Y+a*sin(turn)+b*cos(turn));
        const w=(3.4-.8*hit)*t;
        stroke(q,0,0,n*t,0,gold[0],4*s*t);
        stroke(q,0,0,n*t,0,gold[3],2*s*t);
        const r=n*t;
        plate(q,[[r-5*t,0],[r-2*t,-w],[r+7*t,-w],[r+7*t,w],[r-2*t,w]],plum[1]);
        plate(q,[[r-3*t,0],[r+t,-w],[r+5*t,0],[r+t,w]],plum[4]);
        stroke(q,r,-w,r+6*t,-w,plum[3]);
        if(hit)arc(...q(r,0),11*s*out(hit),7*s*out(hit),.3,3.9,4*s*fade,sea);
      }
      let prev;
      for(let i=-31;i<=31;i+=2){
        const [a,b]=d.edge(i),next=p(a*(1-open)+m*open*(14+4*sin(i*.32+hit*9)),b*t);
        if(prev){
          line(...prev,...next,sea[1],6*s*t);
          line(...prev,...next,sea[3],3*s*t);
          line(...prev,...next,sea[4]);
        }
        prev=next;
      }
    }
    if(open){
      const z=s*open*fade;
      glow(...p(0,0),35*z,lava[2],1);
      oval(...p(0,0),11*z,11*z,gold[3]);
      oval(...p(0,0),8*z,8*z,gold[4]);
      for(let j=0;j<7;j++){
        const a=sin(j+12*hit)*5,b=(11-j)*open*fade;
        stroke(p,a-b,j*3,a+b,j*3,j%2?plum[3]:gold[2],2*s*fade);
      }
    }
  }

  // Two comets cross, the fiery one painting half of a heart in the
  // freezing one's wake. On overkill they spread their wings together.
  function xTwo(f) {
    const {u,hit,over,s,fade}=f,p=at(f);
    const k=out(seg(hit,0,.37)),spread=sin(PI*seg(hit,.1,.95))**.65;
    for(const m of sides){
      const K=m<0?lava:ice;
      const a=(x,y)=>p(m*x,y);
      const turn=u*2-1.86+hit*2.3,r=31*(1-u*u)+32*hit;
      const [X,Y]=a(cos(turn)*r,m*sin(turn)*r);
      if(u>0){
        const R=7*s*fade*out(u);
        const head=(turn+(m<0?PI:0));
        arc(f.x,f.y,(r+4)*s,(r+4)*s,head-1.9*u,head,R*1.5,K);
        glow(X,Y,17*s,K[2],1);
        oval(X,Y,R,R,K[2]);oval(X,Y,R*.7,R*.7,K[4]);
      }
      if(!hit)continue;
      if(over&&spread){
        for(let j=0;j<6;j++){
          const A=sin(hit*6)*13;
          const q=(x,y)=>a(8+x*spread,4+(y-A)*spread);
          const w=42-3*j,b=-20+7*j;
          plate(q,[[0,6],[11,b*.52],[w,b],[w-8,b+8],[13,11]],K[0]);
          plate(q,[[0,6],[10,b*.4],[w-1,b+1],[w-9,b+7]],K[2]);
          stroke(q,7,5,w-2,b+1,K[3],2*s*spread);
          stroke(q,7,4,w-2,b+1,K[4]);
        }
      }
      const z=(over?1.17:.89)*k*fade,q=(x,y)=>a(z*x,z*y);
      plate(q,[[0,-7],[6,-13],[13,-12],[17,-7],[17,-1],[13,6],[0,17]],K[0]);
      plate(q,[[0,-5],[7,-11],[12,-10],[15,-6],[15,-1],[12,4],[0,14]],K[2]);
      plate(q,[[0,-5],[11,-9],[8,2],[0,14]],K[3]);
      stroke(q,6,-8,10,-8,K[4],2*s*z);
      glint(...q(0,1),s*(1-hit)*9,K);
    }
  }

  // Rockjaw. Two shelves of basalt scissor shut. The fault erupts
  // through the upper ridge as each fang cools from white to red.
  function s6(f) {
    const {s,over,u,hit}=f,p=at(f);
    const gap=22*(1-u**3)+9*hit**2,w=over?1.12:.88;
    for(const m of sides){
      const q=(a,b)=>p(w*a,m*(gap+b*w));
      const k=out(seg(u,0,.44))*(1-seg(hit,.22,.74));
      if(k>0)dim(k,()=>{
        for(let i=-2;i<=2;i++){
          const a=i*8+2*m,h=11+3*h1(i,m),tip=h-14;
          plate(q,[[a-5,h],[a-4,6],[a+1,tip],[a+5,6],[a+5,h]],lava[0]);
          plate(q,[[a-3,h],[a+1,tip+2],[a+4,h]],lava[2]);
          stroke(q,a-2,h,a+1,tip+2,lava[hit<.25?4:3],2*s);
          const z=19+4*h1(i,6);
          plate(q,[[a-5,9],[a+4,9],[a+6,17],[a+1,z],[a-4,z-3]],iron[0]);
          plate(q,[[a-4,11],[a+3,10],[a+4,16],[a,z-4],[a-4,16]],iron[1]);
          stroke(q,a-4,11,a+3,10,iron[3],2*s);
          stroke(q,a-3,12,a-3,16,iron[2]);
        }
        stroke(q,-23,9,22,9,lava[2],2*s);
        stroke(q,-19,9,17,9,lava[3]);
      });
    }
    if(hit){
      const r=out(hit)*(over?53:38);
      streak(...p(-r,0),...p(r,0),9*s*(1-hit)**2,lava);
      if(!over)return;
      const vent=sin(PI*seg(hit,.11,.91));
      for(let i=-4;i<=4;i++){
        const r=vent**.45*s*(10-abs(i)),X=i*6*vent;
        const [x,y]=p(X,(-29+abs(i)*6)*vent);
        oval(x,y,r,r,iron[0]);
        oval(x,y+r*.21,r*.86,r*.83,lava[1]);
        oval(x,y+r*.6,r*.63,r*.63,lava[2]);
      }
      for(let j=-5;j<=5;j++){
        const b=seg(hit,.1+.16*h1(j,8),1);
        if(!b||b>=1)continue;
        const a=j*8,Y=-(28+20*h1(j,5))*4*b*(1-b);
        const [X,Z]=p(a*out(b),Y);
        streak(...p(a*b,8*b),X,Z,5*s*(1-b),lava);
        const w=s*(3+3*h1(j,6))*(1-b*b);
        oval(X,Z,w,w,iron[0]);oval(X,Z,w*.65,w*.65,lava[2]);
        line(X-w*.46,Z,X,Z+w*.47,lava[4]);
      }
    }
  }

  // The golem's first punch rebounds to expose the second one. Both
  // cuffs carry the same inset emerald, with a trailing chip of jade.
  function s5(f) {
    const {s,over,age,dir,K}=f,p=at(f);
    function punch(m,t){
      const u=seg(t,-.134,0),k=seg(t,0,.237),recoil=out(k);
      if(!u||k>=1)return;
      const A=out(seg(u,0,.42))*(1-k*k),X=29-35*u*u+24*recoil;
      const q=(a,b)=>p(m*(X+a*A),b*A+dir*m*(X*.33-3));
      for(let i=0;i<4;i++){
        const Y=i*7-10;
        stroke(q,8,Y,31,Y,K[1],4*A*s);stroke(q,8,Y,30,Y,K[3]);
      }
      for(const [a,j] of [[15,0],[13,1],[11,2]]){
        plate(q,[[-6,-a],[7,-a],[13,-8],[13,8],[7,a],[-6,a]],C.stone[j]);
      }
      for(let j=0;j<4;j++){
        const Y=7*j-10;
        stroke(q,-11,Y,2,Y,C.stone[0],7*s*A);
        stroke(q,-11,Y,1,Y,C.stone[2],5*s*A);
        stroke(q,-12,Y-2,1,Y-2,j%2?C.bone[3]:C.stone[4],s*A);
        stroke(q,-13,Y-1,-13,Y+1,C.stone[3],s*A);
      }
      stroke(q,3,1,-2,9,C.stone[0],9*s*A);stroke(q,3,1,-2,9,C.stone[3],6*s*A);
      stroke(q,11,-10,11,10,gold[0],8*s*A);stroke(q,11,-10,11,10,gold[2],5*s*A);
      plate(q,[[5,0],[11,-7],[17,0],[11,7]],K[1]);
      plate(q,[[7,0],[11,-5],[15,0],[11,5]],K[3]);
      glint(...q(11,0),5*A*s,K);
      if(!k)return;
      for(let j=-2;j<=2;j++){
        const a=j*.59,z=(over?51:37)*recoil;
        streak(...p(-m*6,0),...p(-m*z*cos(a),z*sin(a)),5*s*(1-k),K);
      }
    }
    punch(-1,age);
    if(over)punch(1,age-.135);
  }

  // The millstone rolls along the actual tear. The last of the grain
  // is kicked up as two wheat stems in its wake.
  function c4(f) {
    const {d,u,hit,over,s,K,fade}=f,p=at(f);
    const roll=.43*u+.57*out(seg(hit,0,.64));
    const r=(over?17:12)*out(seg(u,0,.36))*fade;
    if(!r)return;
    const X=52*roll-26,[x,y]=d.edge(X);
    let prev;
    for(let i=-26;i<=X;i+=2){
      const q=p(...d.edge(i));
      if(prev){
        line(...prev,...q,K[1],5*s*fade);
        line(...prev,...q,K[3],3*s*fade);
        line(...prev,...q,K[4]);
      }
      prev=q;
    }
    for(const [z,j] of [[1,0],[.91,3],[.84,1],[.76,2],[.41,1],[.27,0]])
      oval(...p(x,y),r*z*s,r*z*s,C.stone[j]);
    for(let i=0;i<12;i++){
      const a=i*PI/6+5*roll,q=(r1,b=0)=>p(x+r*r1*cos(a+b),y+r*r1*sin(a+b));
      line(...q(.35),...q(.81,.24),C.stone[1],2*s);
      line(...q(.47,.13),...q(.76,.35),C.stone[3]);
    }
    oval(...p(x,y),r*s*.18,r*s*.18,gold[3]);
    if(!hit)return;
    for(let i=0;i<(over?29:12);i++){
      const a=hit*(.56+.44*h1(i,2)),X=36*(h1(i,3)*2-1)*out(a);
      const Y=6-4*a*(1-a)*(over?48:35)*h1(i,1);
      stroke(p,X,Y,X-2,Y-2,K[i%2?4:3],2*s*fade);
    }
    if(!over)return;
    for(const m of sides){
      const v=out(seg(hit,.16,.72));
      if(!v)continue;
      const q=(a,b)=>p(m*(v*(a+b*.67)),18-b*v);
      stroke(q,0,0,0,49,K[1],3*s);stroke(q,0,0,0,49,K[3]);
      for(let i=0;i<9;i++){
        const a=i%2?1:-1,b=20+3*i;
        streak(...q(0,b),...q(8*a,b+10),3*s*v,K);
        stroke(q,8*a,b+10,9*a,b+16,K[3]);
      }
    }
  }

  // Glutton. A furnace behind a grille of iron ribs draws blades into
  // the coals. The heavy shutters slam down over the last hilt.
  function xGlutton(f) {
    const {u,hit,s,over,age,K}=f,p=at(f);
    const shut=over?seg(age,.123,.175)**2:seg(hit,.07,.43)**2;
    const a=out(u)*(1-seg(hit,.45,.95)**2),r=(over?22:16)*a;
    if(!r)return;
    for(const [w,j] of [[1,0],[.92,2],[.83,1],[.73,0]])
      oval(...p(0,0),w*r*s,w*1.12*r*s,iron[j]);
    for(let i=0;i<7;i++){
      const x=(i-3)*r*.17,y=r*(.21*sin(f.t*33+i*14)-.28);
      streak(...p(x,.69*r),...p(x+r*.11,y),r*.27*s,lava);
    }
    glow(...p(0,0),r*s*1.5,K[2],.94);
    for(let i=0;i<9;i++){
      const b=(f.t*2.3+h1(i,3))%1;
      const [X,Y]=p((h1(i,1)-.5)*r*1.14,-b*r*.74);
      oval(X,Y,1.2*a*s,(1-b)*2*s*a,lava[4]);
    }
    for(let i=0;i<(over?5:2);i++){
      const k=seg(age,-.135+i*.034,.019+i*.034);
      if(!k||k===1)continue;
      const R=(over?32:24)*(1-k*k),a=i*2.53+.72+k;
      const q=(l,w)=>p((R+l)*cos(a)-w*sin(a),(R+l)*sin(a)+w*cos(a));
      stroke(q,-10,0,10,0,iron[0],5*s);
      stroke(q,-9,0,4,0,iron[3],3*s);
      stroke(q,-9,-1,4,-1,iron[4]);
      stroke(q,4,-5,4,5,gold[3],2*s);
      stroke(q,6,0,10,0,C.red[2],2*s);
      glint(...q(-9,0),7*k*s,K);
    }
    for(let i=-2;i<=2;i++){
      const X=i*r*.29,Y=r*(.83-i*i*.05);
      for(const m of sides){
        const gap=Y*.79*(1-shut);
        stroke(p,X,m*Y,X,m*gap,iron[0],r*s*.22);
        stroke(p,X,m*Y,X,m*gap,iron[2],r*s*.12);
        dot(...p(X,m*Y),gold[4]);
      }
    }
    if(shut===1&&over){
      const b=seg(age,.175,.42);
      streak(...p(-46*out(b),0),...p(46*out(b),0),8*s*(1-b)**2,lava);
      for(let i=-2;i<=2;i++){
        const X=r*i*.29;
        streak(...p(X,0),...p(X*2,-(50-abs(i)*7)*out(b)),4*s*(1-b),lava);
      }
    }
  }
  return {xAdmirals,xAnchor,xWash,xEight,xTwo,s6,s5,c4,xGlutton};
})();
