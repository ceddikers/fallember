'use strict';
// A folding dealer's case. The eight pockets in each spread depend only
// on the viewport, even when a filter leaves a single matching card.
const TPFieldAlbum=(()=>{
  const U=TPUI, C=TPFieldCards, F=TPFields, B=TPFeel;
  const {round,floor,min,max,abs,sin,cos,PI}=Math;
  const {rect,line,oval,dot,polygon}=TPFieldPixel;
  const {inset}=TPFieldTable;
  const ink='#1b0e10', brass='#ca8638', gold='#ffdc88', light='#fff4c2';
  const both=[-1,1];
  const text=(s,x,y,color)=>uiText(s,round(x),round(y),{align:'center',color});
  const phase=(t,start,length)=>clamp((t-start)/length,0,1);
  const ease=u=>1-(1-u)**3;
  function layout(){
    const w=min(W,1024), x=floor((W-w)/2)+5, short=H<372;
    const sw=round(clamp(w*.264,156,212)), side={x:x+w-sw-11,w:sw};
    const width=2*floor((side.x-x-6)/2), mid=x+width/2;
    const top=short?45:50, foot=H-(short?24:28), height=foot-top-3;
    const pad=short?19:21, pitch=floor((height-2*pad)/2);
    const step=floor((width/2-40)/2);
    const z=min(2.36,(step-22)/U.CW,(pitch-31)/U.CH);
    const cw=round(U.CW*z), ch=round(U.CH*z), slots=[];
    for(let i=0;i<8;i++){
      const m=i<4?-1:1;
      const X=mid+m*(width/4+(i%2-.5)*step*m);
      const Y=top+height/2+(floor(i/2)%2-.5)*pitch-7;
      slots.push({x:round(X),y:round(Y),w:cw,h:ch,z,i,maxName:step-1});
    }
    return {x,width,side,short,top,mid,foot,height,pitch,step,slots,
      left:x+9,inner:width-18,signature:W+'x'+H};
  }

  function stud(x,y,r=3){
    oval(x,y,r,r,'#321815');oval(x,y,r-1,r-1,brass);
    dot(x-1,y-1,light);rect(x,y+1,2,1,'#884323');
  }
  function jewel(x,y,r,c){
    for(let j=-r;j<=r;j++){
      const span=r-abs(j);
      rect(x-span,y+j,2*span+1,1,j<0?gold:brass);
      if(span>=2)rect(x-span+2,y+j,span*2-3,1,c);
    }
    dot(x-1,y-1,light);
  }
  function star(x,y,r,c){
    rect(x-r,y,2*r+1,1,c);rect(x,y-r,1,2*r+1,c);
    if(r>2)rect(x-1,y-1,3,3,light);
  }
  function gradient(g,x,y,X,Y,stops){
    const paint=g.createLinearGradient(x,y,X,Y);
    for(const [u,col] of stops)paint.addColorStop(u,col);
    return paint;
  }
  // Only the hinged case is cached. Prints and labels are drawn at the
  // native scale so that reading a page never softens the lettering.
  let lining;
  function book(L){
    if(lining?.key!==L.signature){
      const old=UI.g, c=document.createElement('canvas');
      c.width=L.width+10;c.height=L.height+16;
      try {
        UI.g=c.getContext('2d');UI.g.translate(5,6);
        bind(L.width,L.height);
        lining={key:L.signature,c};
      }finally{UI.g=old;}
    }
    const g=UI.g;g.save();g.imageSmoothingEnabled=false;
    g.drawImage(lining.c,L.x-5,L.top-6);g.restore();
  }
  function pots(x,y,c,glint){
    for(const [dx,dy] of [[0,-7],[-5,1],[5,1]]){
      const X=x+dx, Y=y+dy;
      rect(X-3,Y,7,1,c);rect(X-2,Y+1,5,2,c);
      rect(X-3,Y+3,7,3,c);rect(X-2,Y+6,5,1,c);
      dot(X-1,Y+3,glint);
    }
  }
  // The brass dealer button doubles as the lock on the spine.
  function button(x,y){
    oval(x,y+2,16,16,'#100c0d85');
    oval(x,y,16,16,ink);oval(x,y,15,15,brass);oval(x,y-1,14,14,gold);
    oval(x,y,14,14,'#8e2c21');
    for(let i=0;i<12;i++){
      const t=i*PI/6, dx=sin(t), dy=cos(t);
      line(x+11*dx,y+11*dy,x+13*dx,y+13*dy,i%3?gold:light,3);
    }
    oval(x,y,11,11,ink);oval(x,y,10,10,brass);oval(x,y,9,9,'#3b1618');
    pots(x,y,gold,light);star(x-11,y-10,2,light);
  }
  function bind(w,h){
    const g=UI.g, cx=w/2, cy=round(h/2);
    let seed=4795;
    const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    const lacquer=gradient(g,0,0,0,h,[[0,'#cb8443'],[.04,'#84341c'],[.21,'#441719'],
      [.63,'#65211a'],[.89,'#3d1618'],[.965,'#963e22'],[1,'#461417']]);
    for(let i=5;i>0;i--)rect(4-i,h-13,w-8+i*2,16+i,'#07040936');
    inset(0,2,w,h-2,'#a4602f',lacquer,7);
    for(const m of both){
      g.save();g.translate(cx,0);g.scale(m,1);
      inset(2,2,cx-2,h-4,'#d18a48',lacquer,7);
      rect(10,4,cx-17,1,'#ffd689');rect(10,h-5,cx-17,1,'#240c13');
      for(let i=0;i<125;i++){
        const dx=10+floor(rnd()*(cx-33)),Y=5+floor(rnd()*5);
        rect(dx,i%2?Y:h-Y-3,min(cx-dx-11,4+rnd()*32),1,i%3?'#330f123a':'#ffb8613f');
      }
      rect(cx-4,12,1,h-24,'#bf7235');
      inset(7,8,cx-15,h-19,'#a66831','#061b17',7);
      const felt=gradient(g,10,0,cx-11,0,[[0,'#0b251f'],[.1,'#103b2d'],[.5,'#216044'],[.92,'#103629'],[1,'#081e1b']]);
      inset(10,11,cx-21,h-25,'#34533a',felt,6);
      const wash=gradient(g,0,13,0,h-15,[[0,'#03091199'],[.22,'#03201600'],[.54,'#65c27a14'],[.94,'#020f1550'],[1,'#020a1299']]);
      rect(13,14,cx-27,h-31,wash);
      for(let x=14;x<cx-14;x+=3)rect(x,14,1,h-31,'#040a1211');
      for(let y=14;y<h-17;y+=2)rect(14,y,cx-28,1,'#bde79107');
      for(let i=0;i<cx*h/32;i++){
        const X=round(14+rnd()*(cx-29)), Y=round(15+rnd()*(h-33));
        dot(X,Y,rnd()<.5?'#030f192f':'#ccf79317');
      }
      // Gold baize markings echo the betting ovals on the three pots.
      for(const d of [0,3])oval(round(cx/2),cy,round(cx/2)-19-d,cy-18-d,'#dabe663f',1);
      for(let i=19;i<cx-18;i+=5){
        rect(i,15,3,1,'#bb9b5499');rect(i,h-19,3,1,'#bb9b5499');
      }
      for(let i=21;i<h-23;i+=5){
        rect(15,i,1,3,'#bb9b5499');rect(cx-17,i,1,3,'#bb9b5499');
      }
      for(const low of [false,true]){
        g.save();g.translate(cx-1,low?h-2:2);g.scale(-1,low?-1:1);
        polygon([[0,4],[4,0],[25,0],[25,5],[20,10],[12,10],[10,12],[10,20],[5,25],[0,25]],ink);
        polygon([[1,4],[4,1],[24,1],[24,4],[19,9],[11,9],[9,11],[9,19],[4,24],[1,24]],brass);
        line(2,4,2,21,gold);line(4,2,22,2,light);line(9,17,9,11,'#7c411f');
        line(10,9,18,9,'#7c411f');stud(6,6,4);stud(18,5,2);stud(5,18,2);
        g.restore();
      }
      g.restore();
    }
    inset(cx-7,2,15,h-5,'#e0a04d','#451917',4);
    rect(cx-4,6,9,h-13,'#230e15');rect(cx-2,6,5,h-13,'#762321');
    for(const y of [round(h*.18),round(h*.82)]){
      inset(cx-11,y-8,23,17,'#bc7834','#6f361d',4);
      for(const m of both)stud(cx+m*7,y,3);
      for(let j=-1;j<=1;j++){
        const v=y+8*j-4;
        inset(cx-4,v,9,9,brass,'#eaa04d',2);
        rect(cx-2,v+1,2,7,light);rect(cx+2,v+1,1,7,'#9a5727');
      }
    }
    for(const m of both){
      jewel(cx,cy+m*round(h*.19),4,'#c1331c');
      line(cx-1,cy+m*25,cx-1,cy+m*(round(h*.19)-8),brass);
    }
    button(cx,cy);
  }

  function pocket(s){
    const {x,y,w,h}=s, l=x-round(w/2), t=y-round(h/2);
    inset(l-3,t-3,w+6,h+6,'#657746','#0b231e',5);
    rect(l+1,t+1,w-2,h-2,'#113628');
    for(const m of both)for(const n of both){
      line(x+14*m,y,x,y+18*n,'#6a7445');
      line(x+11*m,y,x,y+15*n,'#314d32');
      const X=x+round(w/2)*m,Y=y+round(h/2)*n;
      line(X-m*8,Y,X,Y-n*8,'#576844',2);
    }
    pots(x,y,'#89834c','#c0a960');
  }
  function mount(s,hot){
    const {x,y,w,h}=s, l=x-round(w/2),t=y-round(h/2);
    inset(l-4,t-4,w+8,h+8,hot?light:'#93753d',hot?'#ffd267':'#0b221d',5);
    if(!hot)return;
    for(const m of both)for(const n of both){
      const X=x+(round(w/2)+4)*m,Y=y+(round(h/2)+4)*n;
      line(X-m*10,Y,X-m*4,Y,light,2);
      line(X,Y-n*4,X,Y-n*10,light,2);
      dot(X-m*2,Y-n*2,light);
    }
  }
  function caption(s,label,hot,marked){
    const w=min(s.maxName,max(round(s.w)+7,uiTextW(label)+13));
    const left=s.x-floor(w/2), y=s.y+round(s.h/2)+7;
    const col=marked?'#202024':hot?'#7e3021':'#231719';
    inset(left,y,w,14,hot?'#ffdf84':marked?'#777072':'#a3723b',col,3);
    rect(left+4,y+2,w-8,1,marked?'#404049':hot?'#b7582d':'#5e3822');
    text(label,s.x,y+10,hot?light:marked?'#ccc5bc':'#ffedc6');
  }
  function face(s,id,dx=0,dy=0,rot=0){
    const g=UI.g;
    g.save();g.translate(s.x+round(dx),s.y+round(dy));
    if(rot)g.rotate(rot);
    C.small({id},-s.w/2,-s.h/2,s.z,false,{enlarged:true});
    g.restore();
  }
  function seal(s,dy=0,rot=0){
    const g=UI.g, X=s.x,Y=s.y+round(s.h/2)-4+round(dy);
    g.save();g.translate(X,Y);
    if(rot)g.rotate(rot);
    for(const m of both){
      polygon([[0,2],[m*5,0],[m*8,11],[m*4,9],[m*2,12]],ink);
      polygon([[0,3],[m*4,2],[m*7,10],[m*4,8],[m*2,10]],'#c43b26');
    }
    oval(0,0,9,9,ink);oval(0,0,8,8,brass);oval(0,-1,8,7,gold);
    oval(0,0,7,7,'#143433');oval(0,0,6,6,'#20724e');
    line(-4,0,-1,3,light,2);line(-1,3,4,-3,light,2);
    dot(-5,-5,light);g.restore();
  }
  // Desaturate a copy of the complete print, including every protruding
  // gem. Mask it with the original alpha so no grey touches the felt.
  const markedPrints=new Map();
  function greyscale(s,id){
    const art=CardFace.lit(id),k=min(3,U.Stage.k||1);
    const w=s.w+34,h=s.h+36;
    const prior=markedPrints.get(id);
    if(prior && prior.art===art && prior.w===w && prior.h===h && prior.k===k)return prior;
    const base=document.createElement('canvas'),copy=document.createElement('canvas');
    base.width=copy.width=w*k;base.height=copy.height=h*k;
    const prev=UI.g;
    try{
      UI.g=base.getContext('2d');
      UI.g.imageSmoothingEnabled=false;UI.g.scale(k,k);
      face({...s,x:w/2,y:h/2},id);
    }finally{UI.g=prev;}
    const g=copy.getContext('2d');
    g.drawImage(base,0,0);
    g.globalCompositeOperation='saturation';
    g.fillStyle='#888';g.fillRect(0,0,copy.width,copy.height);
    g.globalCompositeOperation='source-over';
    g.fillStyle='#0c0c194d';g.fillRect(0,0,copy.width,copy.height);
    g.globalCompositeOperation='destination-in';g.drawImage(base,0,0);
    const print={copy,w,h,k,art};
    if(art){
      if(markedPrints.size>=F.SIZE)markedPrints.delete(markedPrints.keys().next().value);
      markedPrints.set(id,print);
    }
    return print;
  }
  function silver(s,id,amount=1,dy=0,rot=0){
    if(amount<=0)return;
    const g=UI.g,{copy,w,h}=greyscale(s,id);
    g.save();g.translate(s.x,s.y+round(dy));g.rotate(rot);
    g.globalAlpha*=amount;g.drawImage(copy,-w/2,-h/2,w,h);g.restore();
  }
  function print(s,item,hot,swap){
    if(!item?.id){pocket(s);return;}
    if(item.carried){
      pocket(s);
      const g=UI.g;
      g.save();g.globalAlpha*=.24;face(s,item.id);g.restore();
      caption(s,F.cards[item.id].name,false,false);return;
    }
    const picked=item.chosen;
    const high=hot||picked;
    mount(s,high);
    if(item.marked)silver(s,item.id);
    else face(s,item.id,0,high&&!B.calm?-2:0);
    caption(s,F.cards[item.id].name,high,item.marked);
    if(item.marked)seal(s);
    if(high){
      const c=picked?gold:swap&&item.marked?'#ff9c81':light;
      for(const m of both)star(s.x+m*(round(s.w/2)+4),s.y-4,3,c);
    }
  }
  function row(L,list,hot,swap,side=0,skip=-1){
    for(const s of L.slots){
      if((side && (s.i<4?-1:1)!==side) || skip===s.i)continue;
      print(s,list[s.i],hot===s.i,swap);
    }
  }

  // The cards are dealt in a ripple. Keep their printed dimensions even
  // in flight. The two halves of the case stay fixed while browsing.
  function deal(L,old,next,direction,t){
    const g=UI.g;
    g.save();g.beginPath();g.rect(L.x+7,L.top+7,L.width-14,L.height-16);g.clip();
    for(const s of L.slots){
      const col=(s.i>=4?2:0)+s.i%2, rank=direction>0?col:3-col;
      const start=rank*.073+(s.i%4>=2?.064:0);
      const u=phase(t,start,.71);
      const a=old[s.i], b=next[s.i];
      if((!a && !b) || (a && a.id===b?.id && a.marked===b.marked)){
        print(s,b,false,false);continue;
      }
      pocket(s);
      if(a && u<.46){
        const k=phase(u,0,.46);
        g.save();g.globalAlpha*=1-k*k;
        g.translate(-direction*round(k*s.w*.27),-round(k*8));
        print(s,a,false,false);g.restore();
      }
      if(b && u>.39){
        const k=phase(u,.39,.61), v=(1-k)**2;
        g.save();g.globalAlpha*=min(1,k*2.4);
        g.translate(round(direction*v*s.w*.37),round(-v*14));
        print(s,b,false,false);g.restore();
        if(k>.56 && k<1)star(s.x-direction*round(s.w/2),s.y-round(s.h*.4),2,gold);
      }
    }
    g.restore();
  }

  // Fold the right board over the left one and centre the case as it locks.
  function fold(L,list,t){
    const {mid,top,height,width}=L, g=UI.g;
    const u=smooth(clamp(t,0,1)), a=PI*u, back=u>.5;
    const edge=width/2, depth=sin(a);
    g.save();g.translate(round(u*edge/2),0);
    g.save();g.beginPath();g.rect(L.x-4,top-4,edge+4,height+14);g.clip();
    book(L);row(L,list,-1,false,-1);
    rect(L.x,top,edge,height,'rgba(12,5,8,'+(.55*depth)+')');
    g.restore();
    g.save();g.translate(mid,top+height/2);
    g.transform(max(.01,abs(cos(a))),-.048*depth*(back?-1:1),0,1+.025*depth,0,0);
    g.translate(-mid,-top-height/2);
    if(back)coverArt(L);
    else{
      g.beginPath();g.rect(mid,top,edge+4,height+10);g.clip();
      book(L);row(L,list,-1,false,1);
      g.globalAlpha*=depth;
      rect(mid,top+4,edge,height-10,gradient(g,mid,0,mid+edge,0,
        [[0,'#18060377'],[.65,'#ffb92916'],[1,'#ffc96888']]));
    }
    g.restore();g.restore();
  }
  function coverArt(L){
    const {mid,top,height,width}=L, w=width/2, x=mid-w, y=top+2;
    inset(x,y,w,height-3,'#d1893e','#541a1c',7);
    inset(x+7,y+7,w-14,height-19,'#e1a54e','#72251f',6);
    const leather=gradient(UI.g,x,y,x+w,y+height,[[0,'#31131c'],[.4,'#772922'],
      [.62,'#501422'],[.94,'#32131a'],[1,'#651c19']]);
    inset(x+11,y+11,w-22,height-27,'#bf7535',leather,6);
    for(let v=17;v<height-22;v+=3)rect(x+17,y+v,w-34,1,'#2b060f18');
    for(let v=17;v<height-23;v+=5){
      for(const a of [x+15,x+w-16])rect(a,y+v,1,3,'#af6527');
    }
    const X=round(x+w/2),Y=round(y+height/2);
    for(const m of both)for(const n of both){
      line(X+m*43,Y,X,Y+52*n,brass,2);line(X+m*48,Y,X,Y+58*n,gold);
      const r=round(X+m*(w/2-21)), b=round(Y+n*(height/2-24));
      line(r,b,r-25*m,b,brass,2);line(r,b,r,b-25*n,brass,2);
      line(r-17*m,b,r,b-17*n,gold);stud(r,b,4);
      jewel(X+53*m,Y,3,'#6d221b');
    }
    for(const [dx,dy] of [[0,-22],[-16,9],[16,9]]){
      const u=X+dx,v=Y+dy;
      oval(u,v,12,9,ink);oval(u,v,11,8,brass);
      rect(u-9,v-9,19,5,ink);rect(u-8,v-9,17,4,brass);
      rect(u-10,v-11,21,2,gold);oval(u,v,9,7,'#f3a343');
      rect(u-7,v-7,15,2,'#8d411c');oval(u-5,v-2,2,3,light);
      line(u+3,v+5,u+8,v+2,'#b15d25',2);
    }
    jewel(X,Y+42,6,'#b82c21');
    button(x+8,Y);
  }

  function motes(x,y,t,warm,reach){
    if(t<0 || t>=.31)return;
    const g=UI.g,u=t/.31;
    const cols=warm?[light,gold,'#ffae36','#adffd8']:['#ffdda0','#f77653','#ffbc6a','#b74b24'];
    g.save();g.globalAlpha*=1-u*u;
    for(let i=0;i<18;i++){
      const a=2*PI*i/18+.24, dx=cos(a),dy=sin(a);
      const r=(.15+ease(u)*(.6+i%4*.21))*reach;
      const X=round(x+dx*r), Y=round(y+dy*r+u*u*12);
      if(i%5===0 && u<.62)star(X,Y,round(3*(1-u)),cols[i%4]);
      else if(u<.45)line(X,Y,X-dx*(1-u)*7,Y-dy*(1-u)*7,cols[i%4],i%2+1);
      else rect(X,Y,2,2,cols[i%4]);
    }
    g.restore();
  }
  function glimmer(s,t){
    if(t<0 || t>.27)return;
    const g=UI.g,u=t/.27;
    g.save();g.globalAlpha*=sin(PI*u);
    for(const m of both){
      const x=s.x+m*(round(s.w/2)+4),y=s.y+m*round((u-.5)*s.h);
      line(x,y-10*m,x,y,'#fff8a9',2);star(x,y,4,'#ffb847');
    }
    g.restore();
  }
  // All movement is on the mounts, complete cards, seals and sparks.
  // Portraits stay still inside their frames.
  function exchange(L,fx,next,t){
    const {slot,kind,id,removed}=fx, s=L.slots[slot],g=UI.g;
    const pull=kind==='remove',hit=kind==='swap' ? .205 : pull ? .115 : .15;
    const x=s.x,y=s.y+round(s.h/2)-4;
    // The incoming print never leaves its pocket. During a swap only
    // the outgoing seal and the selected print change on the spread.
    for(const b of L.slots){
      if(b.i===slot)continue;
      print(b,next[b.i],false,false);
      if(removed && next[b.i]?.id===removed)motes(b.x,b.y+round(b.h/2)-4,t,false,b.w*.4);
    }
    mount(s,!pull);
    const u=phase(t,0,hit),bounce=sin(u*PI);
    const dy=kind==='swap'?-2*(1-u)-9*bounce:-6*bounce;
    const strength=pull?1-smooth(u):smooth(phase(t,hit-.04,.095));
    const rot=(s.i<4?-1:1)*bounce*.035;
    if(strength<1)face(s,id,0,dy,rot);
    silver(s,id,strength,dy,rot);
    caption(s,F.cards[id].name,!pull,!pull);
    if(pull){
      if(u<1){
        g.save();g.globalAlpha*=1-u*u;seal(s,-36*u,-.65*u);g.restore();
      }
    }else if(t>=hit-.047){
      const stamp=phase(t,hit-.047,.047),rebound=sin(PI*phase(t,hit,.105));
      g.save();g.globalAlpha*=stamp;
      seal(s,-(1-stamp)*17+rebound*2,-(1-stamp)*.3);g.restore();
      glimmer(s,t-hit);
    }
    motes(x,y,t-hit,!pull,s.w*.56);
  }

  function paint(L,sheet,hot,swapping,fx){
    const t=fx?Proto.t-fx.t:0;
    const active=fx && !B.calm && fx.key===L.signature && t<fx.duration;
    if(active && (fx.kind==='close'||fx.kind==='open')){
      const closing=fx.kind==='close', cx=L.mid, cy=round(L.top+L.height/2);
      fold(L,closing?fx.old:sheet,closing?t/.18:1-t/fx.duration);
      if(closing && t>.18){
        text('DECK SAVED',cx,cy+74,light);
        motes(cx,cy,t-.18,true,48);
      }
      return;
    }
    book(L);
    if(!active){row(L,sheet,hot,swapping);return;}
    if(fx.kind==='page')deal(L,fx.old,sheet,fx.dir,t/fx.duration);
    else if(fx.kind==='lift'){
      row(L,sheet,-1,true,0,fx.slot);
      const s=L.slots[fx.slot],u=t/fx.duration,g=UI.g;
      g.save();g.translate(0,-round(7*sin(PI*u)));
      print(s,sheet[fx.slot],true,true);
      g.restore();glimmer(s,t);
    }else exchange(L,fx,sheet,t);
  }
  return {layout,paint,clear:()=>markedPrints.clear()};
})();
