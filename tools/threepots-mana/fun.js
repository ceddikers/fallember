// fun.js <secs> <workers> <out.json> [set]: which amounts of mana make the best games? Plays each version of the rules with both sides thinking ahead, and measures what fun usually comes with.
//   set: all (every version below), or a list of names. Put it beside the tools folder patch.py has been run on (see docs/plan/80-three-pots-mana.md)
const {Worker,isMainThread,workerData,parentPort}=require('worker_threads'),fs=require('fs');
const SHAPES={'1 to 5':[1,1,5],'1 to 6':[1,1,6],'2 to 6':[2,1,5],'2 to 7':[2,1,6],'3 to 6':[3,1,4],'3 to 7':[3,1,5],'3 to 8':[3,1,6],'3 to 9':[3,1,7],'4 to 7':[4,1,4],'4 to 8':[4,1,5],'5 to 8':[5,1,4],'3 to 6, then 6':[3,1,6,6],'2 4 6 8':[2,2,4],'3 5 7 9':[3,2,4]};
const at=(s,n)=>Math.min(s[3]||99,s[0]+s[1]*(n-1)),sum=s=>{let t=0;for(let n=1;n<=s[2];n++)t+=at(s,n);return t;};
const make=(name,tight,x={})=>{const s=SHAPES[name],T=sum(s);return {start:s[0],up:s[1],turns:s[2],cap:s[3]||0,many:true,move:1,lead:1,off:1.2,k:tight*T/7/3.2,min:1,max:Math.min(9,at(s,s[2])),...x};};
const V={today:null};for(const n in SHAPES){V[n+' | tight']=make(n,1.1);V[n+' | loose']=make(n,0.88);}
if(process.env.MORE)Object.assign(V,JSON.parse(process.env.MORE));
if(isMainThread){const secs=+process.argv[2],nw=+process.argv[3],out=process.argv[4],pick=process.argv[5]&&process.argv[5]!=='all'?process.argv[5].split(';'):Object.keys(V);const R={};for(const n of pick)R[n]=[];
 // (one process has one version of the rules, so each worker takes a version, plays it for a while, and takes the next)
 const slice=Math.max(12,Math.min(40,secs/6)),t0=Date.now();let q=0;const run=async()=>{while(Date.now()-t0<secs*1000){const n=pick[q++%pick.length];await new Promise(ok=>{const w=new Worker(__filename,{workerData:{secs:slice,seed:q*13+(+process.env.SEED||0)},env:{...process.env,MANA:V[n]?JSON.stringify(V[n]):''}});w.on('message',m=>R[n].push(...m));w.on('exit',ok);w.on('error',e=>{console.log(n,e.message);ok();});});}};
 Promise.all([...Array(nw)].map(run)).then(()=>{fs.writeFileSync(out,JSON.stringify({V,R}));console.log('games',Object.values(R).reduce((s,r)=>s+r.length,0));process.exit(0);});
}else{const {secs,seed}=workerData,L=require('./tools/threepots-lab-core.js'),{P,DEFS,CARDS,C,TP,B}=L;require('os').setPriority(15);L.seed(seed*131+7);const W=P.worthOf,t0=Date.now(),R=[],M=C.MANA,TH=+process.env.TH||80;
 const pool=CARDS.filter(c=>!DEFS[c].only),by=(lo,hi,n)=>P.shuffle(pool.filter(c=>W(c)>=lo&&W(c)<hi)).slice(0,n),h=d=>P.shuffle(d).slice(0,7),best=pool.slice().sort((a,b)=>W(b)-W(a)).slice(0,24);
 while(Date.now()-t0<secs*1000){const u=Math.random(),kind=u<.55?'game':u<.75?'skill':'deck',f=Math.random()<.5?0:1;let a,b;
  if(kind==='deck'){a=h(P.shuffle(best).slice(0,12));b=h([...by(0,2.6,2),...by(2.6,3.9,2),...by(3.9,4.6,4),...by(4.6,5.3,2),...by(5.3,9,2)]);}else{const tilt=()=>{const k=(Math.random()-.5)*1.2;return L.draw(pool,7,c=>Math.exp(k*(W(c)-4.4)));};a=tilt();b=tilt();}
  const g={kind,p:[],hard:0,dec:0,acts:0,turns:0,dead:0,big:0,left:0,got:0,cards:0};let did=0,cards=0;
  const mind=who=>(S,w)=>{const J=B.start(S,w,who);J.step();const a=J.pick(),Q=[...J.root.kids.values()].filter(k=>k.n);if(Q.length>1){const x=Q.reduce((x,y)=>y.n>x.n?y:x),v=Math.max(0,Math.min(1,x.w/x.n));g.p.push([w?1-v:v,S.tn?S.tn[w]:0]);g.dec++;if(J.close()>.5)g.hard++;}return a;};
  const good=mind({think:TH}),weak=mind({think:40,slip:.12,rash:.5});
  L.game.stats=M&&{end(S,w){if(S.quiet)return;const got=M.start+M.up*(S.tn[w]-1);if(S.hands[w].length||did){g.turns++;if(!did)g.dead++;if(cards>1)g.big++;g.got+=got;g.left+=Math.min(got,S.mana[w]);}did=0;cards=0;}};
  const d=L.game(a,b,f,good,kind==='skill'?weak:good,null,(S,w,x)=>{g.acts++;if(x.t==='play'){cards++;did++;g.cards++;}else if(x.t!=='stand')did++;});
  g.d=d;g.f=f;R.push(g);}
 parentPort.postMessage(R);}
