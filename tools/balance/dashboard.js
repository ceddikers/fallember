// Generate an offline single file. Always use the local, versioned results.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../docs/balance');
const read=f=>JSON.parse(fs.readFileSync(path.join(root,f+'.json'),'utf8'));
const d=read('campaign');
d.focus=read('focus');
d.openers=read('openers');
d.retest=read('retest');
d.campaign.sort((a,b)=>(b.test==='base')-(a.test==='base'));
for(const section of ['skills','foes','builds']){
  d[section]=read(section+'/'+section);
  assert(Array.isArray(d[section])&&d[section].length,section);
}
d.bosses=d.foes.filter(x=>['boss','optional','duel'].includes(x.type.toLowerCase()));
assert(d.bosses.length);
const template=fs.readFileSync(path.join(__dirname,'dashboard.html'),'utf8');
const html=template.replace('__DATA__',()=>JSON.stringify(d).replaceAll('<','\\u003c'));
fs.writeFileSync(path.join(root,'dashboard.html'),html);
console.log(Object.entries(d).map(([k,v])=>[k,v.length]));
