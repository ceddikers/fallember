'use strict';
// node tools/threepots-fields-slots.js [deals per comparison] [seed] [workers]
// Prespecified, same-cost pairs. Draw 19 shared allies without either candidate.
// Each alternative faces the same opponent with the same shuffle, in both orders.
const {Worker, isMainThread, parentPort, workerData}=require('node:worker_threads');
const {random,sample,measure,tableGame:F}=require('./threepots-fields-audit');
const pairs=[['bCold','b2'],['xBell','c2'],['xSkiff','c3'],['l5','xEel'],
             ['xHost','xSaint'],['xBath','xRing'],['xGlass','c4']];

function trial(pair,seed,deals) {
  if (F.cards[pair[0]].cost!==F.cards[pair[1]].cost) throw Error('Costs differ');
  let sum=0, squares=0, flips=0;
  const scores=[0,0];
  for (let i=0;i<deals;i++) {
    const deal=(seed+Math.imul(i,0x9e3779b1))>>>0;
    const rng=random(deal^0x2967045);
    let allies;
    do { allies=sample(rng).slice(1); } while (pair.some(id=>allies.includes(id)));
    const opponent=sample(rng);
    let delta=0;
    for (const first of [0,1]) {
      const [a,b]=pair.map(id=>measure(F,'live',['A','B'],[[id,...allies],opponent],first,deal,{}).a);
      scores[0]+=a; scores[1]+=b;
      flips+=+(a!==b);
      delta+=(a-b)/2;
    }
    sum+=delta;
    squares+=delta*delta;
  }
  const gap=sum/deals;
  const margin=1.96*Math.sqrt(Math.max(0,squares/deals-gap*gap)/(deals-1));
  return {pair,seed,deals,scores,flips,gap,margin};
}
if (!isMainThread) parentPort.postMessage(trial(...workerData));
else {
  const deals=Number(process.argv[2]||500), seed=Number(process.argv[3]||773119);
  const workers=Number(process.argv[4]||Math.min(4,require('node:os').availableParallelism()));
  if (!Number.isSafeInteger(workers)||workers<1||workers>32) throw Error('Invalid worker count');
  if (!Number.isSafeInteger(deals)||deals<2||!Number.isSafeInteger(seed)) throw Error('Invalid parameters');
  // Use common random numbers across the tests too. Inference is within each pair.
  const queue=pairs.slice();
  function next() {
    const pair=queue.shift();
    if (!pair) return;
    const w=new Worker(__filename,{workerData:[pair,seed,deals]});
    w.once('message',result=>console.log(JSON.stringify(result)));
    w.once('exit',code=>{if (code) process.exitCode=1; else next();});
  }
  for(let i=0;i<Math.min(workers,pairs.length);i++) next();
}
