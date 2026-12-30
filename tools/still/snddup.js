// sounds with the same name in two files (the one loaded last wins, everywhere): node tools/still/snddup.js   Names that are no sounds (tick, paint, path ...) turn up too
const fs=require('fs'),path=require('path');const html=fs.readFileSync('index.html','utf8');const L=[...html.matchAll(/<script src="([^"?]+)/g)].map(m=>m[1]).filter(f=>!/portraits|skit-art|effect-clips/.test(f));
const D=Object.create(null);for(const f of L){let s;try{s=fs.readFileSync(f,'utf8')}catch(e){continue}
 // sound definitions: name(S, t...) as a method, or SOUNDS.name =
 for(const m of s.matchAll(/(?:^|[{,;\n])\s*(\w+)\s*\(S(?:,\s*t\b[^)]*)?\)\s*\{/g))(D[m[1]]=D[m[1]]||[]).push(f);
 for(const m of s.matchAll(/(?:^|[{,\n])\s*(\w+):\s*(?:function\s*)?\(S,\s*t\b[^)]*\)\s*(?:=>)?/g))(D[m[1]]=D[m[1]]||[]).push(f);
 for(const m of s.matchAll(/SOUNDS\.(\w+)\s*=/g))(D[m[1]]=D[m[1]]||[]).push(f+'*');}
let n=0;for(const k in D){n++;const u=[...new Set(D[k])];if(u.length>1)console.log(k+': '+u.join(' , '))}console.log(n+' sounds');
