# assignments in my files to names other files declare with const
import re,glob,io
names={}
for f in glob.glob('js/**/*.js',recursive=True):
    if 'portraits' in f or 'skit-art' in f: continue
    for m in re.finditer(r'^(?:const|let|function|class)\s+([A-Za-z_$][\w$]*)',io.open(f,encoding='utf-8').read(),re.M):
        kw=m.group(0).split()[0]; names.setdefault(m.group(1),[]).append((kw,f))
    for l in io.open(f,encoding='utf-8'):
        if l.startswith('const '):
            for m in re.finditer(r'(?:const |, )([A-Za-z_$][\w$]*) = ',l): names.setdefault(m.group(1),[]).append(('const?',f))
for f in glob.glob('js/foes/re-*.js'):
    s=io.open(f,encoding='utf-8').read()
    for m in re.finditer(r'(?<![\w$.])(?<!const )(?<!let )(?<!var )([A-Za-z_$][\w$]*) = (?!=)',s):
        n=m.group(1)
        if s[:m.start()].rstrip()[-1:] not in ";{})": continue
        for kw,g in names.get(n,[]):
            if kw=='const' and g!=f:
                line=s.count('\n',0,m.start())+1; ls=s.rfind('\n',0,m.start())+1; ctx=s[max(ls,m.start()-60):m.end()+20]
                if len(n)>3: print(f,line,n,'<-',g,'|',ctx.replace('\n',' '))
