// score.js <files...>: what each version's games were like, and a score for fun
const fs=require('fs');const R={},V={};for(const f of process.argv.slice(2)){const j=JSON.parse(fs.readFileSync(f));Object.assign(V,j.V);for(const n in j.R)(R[n]=R[n]||[]).push(...j.R[n]);}
const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));const rows=[];
const look=(n,all)=>{const G=all.filter(g=>g.kind==='game'),K=all.filter(g=>g.kind==='skill'),D=all.filter(g=>g.kind==='deck');if(G.length<20)return null;const win=g=>g.d>0?1:g.d<0?0:.5;
 // p: side 0's chance as whoever moves sees it. Smoothed over two moves (one of each side) so that it is the table and not the seat
 const sm=g=>g.p.map((x,i)=>i?[(x[0]+g.p[i-1][0])/2,x[1]]:x),even=[...G,...D];
 const back=mean(even.map(g=>{if(!g.d)return 0;const w=g.d>0?1:0,s=sm(g).slice(1);return s.some(([p])=>(w?p:1-p)<.33)?1:0;}));                        // the winner had been well behind
 const open=mean(even.map(g=>{const s=sm(g),k=Math.floor(s.length*.75);const p=s[k]?s[k][0]:.5;return p>.2&&p<.8?1:0;}));                               // three quarters through, still open
 const close=mean(even.map(g=>Math.abs(g.d)<=4?1:0)),runaway=mean(even.map(g=>Math.abs(g.d)>=12?1:0));
 const hard=mean(even.map(g=>g.hard/Math.max(1,g.dec))),big=n==='today'?0:even.reduce((s,g)=>s+g.big,0)/even.reduce((s,g)=>s+g.turns,0),dead=n==='today'?0:even.reduce((s,g)=>s+g.dead,0)/even.reduce((s,g)=>s+g.turns,0),waste=n==='today'?0:even.reduce((s,g)=>s+g.left,0)/even.reduce((s,g)=>s+g.got,0);
 const first=mean(all.filter(g=>g.kind!=='x').map(g=>g.f?1-win(g):win(g))),skill=mean(K.map(win)),deck=mean(D.map(win)),acts=mean(even.map(g=>g.acts)),cards=mean(even.map(g=>g.cards))/2;
 return {n,N:all.length,back,open,close,runaway,hard,big,dead,waste,first,skill,deck,acts,cards};};
// each part from 0 to 1, by where a good value lies; then weighed. Going first is left out: it can be set right by itself
const P={back:[2,x=>clamp((x-.1)/.3,0,1)],open:[2,x=>clamp((x-.2)/.5,0,1)],close:[1,x=>clamp((x-.2)/.4,0,1)],hard:[2,x=>clamp((x-.2)/.35,0,1)],big:[2,x=>clamp(x/.5,0,1)],dead:[1.5,x=>clamp(1-x/.25,0,1)],waste:[1,x=>clamp(1-x/.45,0,1)],skill:[1.5,x=>clamp((x-.5)/.3,0,1)],deck:[2,x=>clamp(1-Math.abs(x-.52)/.25,0,1)],cards:[1,x=>clamp((x-4)/2.5,0,1)]};
const fun=r=>{let s=0,w=0;for(const k in P){s+=P[k][0]*P[k][1](r[k]);w+=P[k][0];}return 100*s/w;};
for(const n in R){const r=look(n,R[n]);if(!r)continue;r.fun=fun(r);
 // (how far luck could have moved the score: the same games drawn again and again)
 const B=[];for(let q=0;q<60;q++){const x=look(n,R[n].map(()=>R[n][Math.random()*R[n].length|0]));if(x)B.push(fun(x));}const m=mean(B);r.se=Math.sqrt(mean(B.map(b=>(b-m)**2)));rows.push(r);}
rows.sort((a,b)=>b.fun-a.fun);const pc=x=>(100*x).toFixed(0).padStart(6);console.log('version'.padEnd(24)+' games   FUN +-  comeb  open3/4 close runaw hard  bigturn dead waste first skill bestdeck cards acts');for(const r of rows)console.log(r.n.padEnd(24)+String(r.N).padStart(5)+r.fun.toFixed(0).padStart(7)+r.se.toFixed(0).padStart(3)+pc(r.back)+pc(r.open)+pc(r.close)+pc(r.runaway)+pc(r.hard)+pc(r.big)+pc(r.dead)+pc(r.waste)+pc(r.first)+pc(r.skill)+pc(r.deck)+r.cards.toFixed(1).padStart(6)+r.acts.toFixed(0).padStart(5));
