'use strict';
// Draw on the felt's logical grid. These stamps never sample a portrait or a sprite sheet.
// Flat colour bands keep the core of a fast mark legible even when the table is scaled.
const TPFieldPixel = (() => {
  const {floor,ceil,round,abs,max,min,hypot,sqrt,sin,cos,PI}=Math;
  function dot(x,y,col) {
    const g=UI.g;
    g.fillStyle=col; g.fillRect(round(x),round(y),1,1);
  }
  function rect(x,y,w,h,col) {
    if(w<=0 || h<=0) return;
    const g=UI.g;
    g.fillStyle=col; g.fillRect(round(x),round(y),max(1,round(w)),max(1,round(h)));
  }
  function line(x,y,X,Y,col,width=1) {
    const dx=X-x,dy=Y-y, n=max(1,ceil(max(abs(dx),abs(dy))));
    const g=UI.g, w=max(1,round(width)), k=(w-1)/2;
    g.fillStyle=col;
    if(!dx || !dy) {
      g.fillRect(round(min(x,X)-k),round(min(y,Y)-k),round(abs(dx))+w,round(abs(dy))+w);
      return;
    }
    for(let i=0;i<=n;i++) g.fillRect(round(x-k+dx*i/n),round(y-k+dy*i/n),w,w);
  }
  function oval(x,y,rx,ry,col,thickness=0) {
    if(rx<=0||ry<=0) return;
    const g=UI.g;
    g.fillStyle=col; x=round(x); y=round(y);
    const inner=ry-thickness;
    for(let i=-floor(ry);i<=ry;i++) {
      const w=round(rx*sqrt(1-i*i/(ry*ry)));
      if(thickness>0 && rx>thickness && abs(i)<inner) {
        const h=min(w,round((rx-thickness)*sqrt(1-i*i/(inner*inner))));
        g.fillRect(x-w,y+i,w-h+1,1);
        if(h)g.fillRect(x+h,y+i,w-h+1,1);
      } else g.fillRect(x-w,y+i,2*w+1,1);
    }
  }
  // Index just the edges crossing each scanline. Wide ribbons can have hundreds
  // of tiny edges, most of which touch only one row. Reuse the scanlines.
  const spans=[],byX=(a,b)=>a-b;
  function polygon(points,col) {
    if(points.length<3)return;
    const g=UI.g;
    let lo=Infinity,hi=-Infinity;
    for(const p of points){lo=min(lo,p[1]);hi=max(hi,p[1]);}
    lo=ceil(lo);hi=ceil(hi);
    while(spans.length<hi-lo)spans.push([]);
    let a=points[points.length-1];
    for(const b of points) {
      const start=ceil(min(a[1],b[1])),end=ceil(max(a[1],b[1]));
      for(let y=start;y<end;y++){
        spans[y-lo].push(round(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1])));
      }
      a=b;
    }
    g.fillStyle=col;
    for(let y=lo;y<hi;y++){
      const xs=spans[y-lo];
      if(xs.length===2)g.fillRect(min(xs[0],xs[1]),y,abs(xs[0]-xs[1])+1,1);
      else if(xs.length>2) {
        xs.sort(byX);
        for(let i=1;i<xs.length;i+=2)g.fillRect(xs[i-1],y,xs[i]-xs[i-1]+1,1);
      }
      xs.length=0;
    }
  }
  function glint(x,y,r,K) {
    if(r<.7)return;
    TPBrush.glow(x,y,2*r,K[2],.62);
    const w=max(1,r*.19);
    for(const m of [-1,1]) {
      line(x,y,x+m*r,y,K[2]);
      line(x,y,x,y+m*r*.83,K[2]);
      line(x,y,x+m*r*.73,y,K[4]);
      line(x,y,x,y+m*r*.58,K[4]);
      if(r>9) line(x-w,y+m*w,x+w,y-m*w,K[3]);
    }
    polygon([[x-w*1.7,y],[x,y-w*1.45],[x+w*1.7,y],[x,y+w*1.45]],K[4]);
    if(r>15)rect(x-1,y-1,3,3,'#ffffff');
  }
  // Build a tapered ribbon from paired elliptical sweeps. The narrow leading edge
  // is lit, the trailing edge steps down through the other four palette colours.
  function arc(x,y,rx,ry,a0,a1,width,K) {
    const span=a1-a0;
    if(!width || abs(span)<.001 || rx<=0 || ry<=0)return;
    const steps=max(3,ceil(abs(span)*max(rx,ry)*.46));
    const rim=[],inside=[];
    for(let i=0;i<=steps;i++) {
      const k=i/steps,a=a0+span*k,c=cos(a),s=sin(a);
      const d=width*sin(PI*k)**.55*(.22+1.08*k);
      rim.push([x+c*rx,y+s*ry,c*d,s*d]);
    }
    for (const [fraction,index] of [[1,0],[.86,1],[.7,2],[.48,3],[.21,4]]) {
      inside.length=0;
      for(let i=steps;i>=0;i--) {
        const [X,Y,dx,dy]=rim[i];
        inside.push([X-dx*fraction,Y-dy*fraction]);
      }
      polygon(rim.concat(inside),K[index]);
    }
    for(let i=1;i<rim.length;i++)line(rim[i-1][0],rim[i-1][1],rim[i][0],rim[i][1],i<steps*.32?K[3]:K[4]);
  }

  function streak(x,y,X,Y,w,K) {
    const dx=X-x,dy=Y-y,r=hypot(dx,dy)||1;
    if(r<1 || w<.18)return;
    const mx=x+.6*dx,my=y+.6*dy;
    for(const [f,j] of [[1.2,1],[.94,2],[.65,3]]) {
      const a=w*f*dy/r,b=w*f*dx/r;
      polygon([[x,y],[mx+a,my-b],[X,Y],[mx-a,my+b]],K[j]);
    }
    line(x+.24*dx,y+.24*dy,X,Y,K[4]);
  }
  // Each fork has a stable path for two or three frames. Branches only split
  // on the outward stroke, leaving a thin, cool filament as the charge drains.
  function fork(x,y,X,Y,age,K,jag=7,seed=0) {
    if(age<0 || age>=1)return;
    const dx=X-x,dy=Y-y,l=hypot(dx,dy)||1,n=max(4,round(l/8));
    const salt=seed+floor(age*3)*13;
    let px=x,py=y;
    for(let i=1;i<=n;i++) {
      const p=i/n, off=i===n?0:(.18+.82*hash2(i,4,salt))*jag*(i%2?1:-1);
      const nx=x+dx*p-dy*off/l,ny=y+dy*p+dx*off/l;
      if(i%3===2 && age<.54) {
        const bx=nx-dy*off*1.9/l,by=ny+dx*off*1.9/l;
        line(nx,ny,bx,by,K[2]);
        line(bx,by,bx+dx*.11,by+dy*.11,K[3]);
      }
      if(age<.37)line(px,py,nx,ny,K[1],4);
      if(age<.69)line(px,py,nx,ny,K[2],age<.25?3:2);
      line(px,py,nx,ny,K[age<.6?4:3],age<.21?2:1);
      px=nx;py=ny;
    }
  }
  // Effects work in card units. Only the last drawing operation rounds
  // to a pixel, so crests and particles stay together at mobile scales.
  function local(x,y,s,K,dir=1) {
    const p=(i,j)=>[x+s*i,y+s*j*dir];
    const poly=(color,...points)=>polygon(points.map(q=>p(...q)),color);
    const bar=(i,j,m,n,color,w=1)=>line(...p(i,j),...p(m,n),color,w*s);
    const ray=(i,j,m,n,w,b=K)=>streak(...p(i,j),...p(m,n),w*s,b);
    const star=(i,j,r,b=K)=>glint(...p(i,j),r*s,b);
    const orb=(i,j,rx,ry,color,w=0)=>oval(...p(i,j),rx*s,ry*s,color,w*s);
    return {x,y,s,K,dir,p,poly,bar,ray,star,orb};
  }
  return {dot,rect,line,oval,polygon,glint,arc,streak,fork,local};
})();
