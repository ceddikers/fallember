// Exercise the actual offline dashboard in an isolated Chrome profile.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {execFileSync}=require('node:child_process'),{pathToFileURL}=require('node:url');
const file=path.resolve(__dirname,'../../docs/balance/dashboard.html');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'hyuu-dash-')),temp=path.join(dir,'check.html');
const chrome=process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe';
function verify(){
  const check=(pass,reason)=>{if(!pass)throw Error(reason);};
  function set(control,v){
    control.value=v;control.dispatchEvent(new Event('change'));
  }
  function visit(t){
    document.querySelector('button[data-tab="'+t+'"]').click();
    check(visible.length>0 && document.querySelector('tbody tr'),'empty '+t);
    document.querySelector('th button').click();
    check(sort===cols[0],'sort '+t);
  }
  try {
    for(const key of Object.keys(tabs))visit(key);
    visit('campaign');set(areaBox,'2');set(variantBox,'break6');
    check(document.querySelectorAll('article strong').length===2,'cards');
    set(document.querySelector('#filters select'),'paired');
    check(visible.length===2&&visible.every(r=>String(r.area)==='2'),'pair');
    document.querySelector('#clear').click();visit('bosses');
    const search=document.querySelector('input[type=search]');
    search.value='whaler';search.dispatchEvent(new Event('input'));
    check(visible.length&&visible.every(r=>JSON.stringify(r).toLowerCase().includes('whaler')),'search');
    visit('skills');set(document.querySelector('#filters select'),'Sophie');
    check(visible.length>10&&visible.every(r=>r.character==='Sophie'),'Sophie');
    let downloaded;
    HTMLAnchorElement.prototype.click=function(){downloaded=this.download;};
    document.getElementById('csv').click();check(downloaded==='hyuugame-skills.csv','CSV');
    check(document.documentElement.scrollWidth<=innerWidth+1,'viewport overflow');
    document.body.replaceChildren(document.createTextNode('PASS '+Object.keys(tabs).length+' sections at '+innerWidth+'px'));
  }catch(e){document.body.textContent='FAIL '+e.message;}
}
try{
  const html=fs.readFileSync(file,'utf8').replace('</body>',()=>'<script>('+verify.toString()+')()</script></body>');
  fs.writeFileSync(temp,html);
  for(const size of ['1280,800','412,844']){
    const out=execFileSync(chrome,['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--disable-background-networking',
      '--user-data-dir='+dir,'--window-size='+size,'--dump-dom',pathToFileURL(temp).href],{encoding:'utf8',stdio:['ignore','pipe','ignore'],maxBuffer:50000000,timeout:120000});
    const result=out.match(/<body>([^<]+)/)?.[1];
    if(!result?.startsWith('PASS'))throw Error(result||'Failed to render dashboard');
    console.log(result);
  }
}finally{
  if(path.dirname(dir)===path.resolve(os.tmpdir())&&path.basename(dir).startsWith('hyuu-dash-'))
    fs.rmSync(dir,{recursive:true,force:true,maxRetries:15,retryDelay:250});
}
