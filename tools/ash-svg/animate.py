# Ash as a moving SVG. In this folder: python draw.py ash_tag.svg, then python animate.py (writes anim.svg; copy it to docs/look/ash-anim.svg)
import re,math,random,sys
import numpy as np, xml.etree.ElementTree as ET
NS='{http://www.w3.org/2000/svg}'
D=8.0;FPS=24;N=int(D*FPS);T=np.arange(N+1)/FPS
def ss(a,b,x):
    x=np.clip((x-a)/(b-a),0,1);return x*x*(3-2*x)
def keys(t,ks):
    """eased curve through (time, value, ease) marks"""
    for (a,u,_),(b,v,e) in zip(ks,ks[1:]):
        if t<=b:
            x=(t-a)/(b-a)
            x={'s':x*x*(3-2*x),'in':x**2.2,'out':1-(1-x)**2.4}[e];return u+(v-u)*x
    return ks[-1][1]
class S: pass
def state(t):
    s=S();s.t=t;w=2*math.pi
    s.b=.5-.5*math.cos(w*t/4);s.blag=.5-.5*math.cos(w*(t-.35)/4)
    s.q=keys(t,[(0,0,''),(2.7,0,'s'),(3.0,-.07,'s'),(3.75,1.03,'s'),(4.1,1,'s'),(5.15,1,'s'),(5.5,1.1,'s'),(5.71,-.12,'in'),(6.0,-.1,'out'),(6.9,0,'s'),(8,0,'s')])
    s.f=keys(t,[(0,0,''),(3.5,0,'s'),(3.95,1.15,'out'),(4.3,.9,'s'),(5.2,1,'s'),(5.5,1.25,'s'),(5.75,1.1,'s'),(6.5,0,'out'),(8,0,'s')])
    s.g=keys(t,[(0,0,''),(3.55,0,'s'),(3.95,.45,'out'),(5.1,.12,'s'),(5.52,.1,'s'),(5.85,1,'out'),(7.7,0,'s'),(8,0,'s')])
    s.sink=keys(t,[(0,0,''),(2.7,0,'s'),(3.0,5,'s'),(3.8,-1,'s'),(5.15,0,'s'),(5.5,-5,'s'),(5.74,30,'in'),(6.05,26,'s'),(7.1,0,'s'),(8,0,'s')])
    s.lean=keys(t,[(0,0,''),(2.7,0,'s'),(3.0,5,'s'),(3.8,-6,'s'),(5.15,-5,'s'),(5.5,-24,'s'),(5.74,34,'in'),(6.1,28,'s'),(7.2,0,'s'),(8,0,'s')])+1.6*math.sin(w*t/8)
    s.head=keys(t,[(0,0,''),(2.7,0,'s'),(3.1,4,'s'),(3.9,-3,'s'),(5.15,-2,'s'),(5.5,-4,'s'),(5.78,6,'in'),(6.2,5,'s'),(7.3,0,'s'),(8,0,'s')])+.7*math.sin(w*t/4-.9)
    s.look=keys(t,[(0,0,''),(3.2,0,'s'),(3.6,1.6,'s'),(5.2,1.6,'s'),(5.4,0,'s'),(8,0,'s')])
    s.blink=max(0,*(1-abs(t-c)/.11 for c in (1.35,3.12,6.75)));s.blink=min(1,s.blink*1.5)
    return s
ST=[state(t) for t in T]
def rot(P,c,a):
    a=np.radians(a);x,y=P[:,0]-c[0],P[:,1]-c[1];ca,sa=np.cos(a),np.sin(a)
    return np.stack([c[0]+x*ca-y*sa,c[1]+x*sa+y*ca],1)
def breathe(P0,P,s):
    """whole body: feet stay put, everything above rises, sinks and leans together"""
    y=P0[:,1];w=1-ss(430,1015,y)**.9
    r=P.copy()
    r[:,1]+=-4.5*s.b*(1-ss(430,640,y))+s.sink*w
    r[:,0]+=s.lean*w**1.5+(P0[:,0]-460)*.012*s.b*np.exp(-((y-450)/90)**2)+s.sink*.22*np.sign(P0[:,0]-475)*np.exp(-((y-830)/110)**2)
    return r
W=2*math.pi
def waves(P,s,att,L,amp,ph,per=2.0,k=5.2):
    d=np.hypot(P[:,0]-att[0],P[:,1]-att[1])/L;d=np.clip(d-.06,0,None);e=d**1.25
    a=W*s.t/per-k*d+ph;A=amp*(1+.75*s.g)
    r=P.copy()
    r[:,1]+=A*e*(np.sin(a)+.3*np.sin(2*a+P[:,1]*.012))-70*s.g*e
    r[:,0]+=A*.42*e*np.cos(a+.6)-34*s.g*e
    return r
SH,EL,WR=(574,428),(612,545),(638,646)
def armq(P,s,rigid):
    q=s.q+.012*math.sin(W*s.t/4-.5)
    u=np.array([EL[0]-SH[0],EL[1]-SH[1]],float);L=np.hypot(*u);u/=L
    pr=(P-np.array(SH))@u
    v=np.array([WR[0]-EL[0],WR[1]-EL[1]],float);v/=np.hypot(*v)
    wr=1. if rigid else 0.
    R=rot(P,WR,-77*q*wr) if rigid else P
    we=np.ones(len(P)) if rigid else ss(-26,26,(P-np.array(EL))@v)
    R=rot(R,EL,-25*q*we)
    ws=np.ones(len(P)) if rigid else ss(-20,28,pr)
    return rot(R,SH,-28*q*ws)
CR=(545.,139.5)
def warp(layer,P,s,tag=''):
    P0=P
    if layer in('arm','sword'):
        R=armq(P,s,layer=='sword')
        # carried by the shoulder, so nothing comes apart when he sinks
        c=np.array([SH],float);return R+(breathe(c,c,s)-c)
    if layer in('tailA','tailB'):
        R=waves(P,s,(392,385) if layer=='tailA' else (388,420),330,26 if layer=='tailA' else 23,0 if layer=='tailA' else 1.7)
        c=np.array([[390.,400.]]);return R+(breathe(c,c,s)-c)
    if layer=='loose':
        c=np.array([[575.,365.]]);return waves(P,s,(572,360),190,10,.8)+(breathe(c,c,s)-c)
    if layer=='narm':
        c=np.array([[360.,420.]]);w=ss(395,470,P[:,1])
        return rot(P,(358,425),w*(1.5*s.blag+.35*s.lean-3.5*s.g))+(breathe(c,c,s)-c)
    if layer=='skirt':
        y=P[:,1];w=np.clip((y-605)/240,0,None)**1.5;R=P.copy()
        a=W*s.t/4-(y-600)*.011-P[:,0]*.008
        R[:,0]+=w*((6+9*s.g)*np.sin(a)-30*s.g);R[:,1]+=w*((2.5+5*s.g)*np.sin(a*2+1)-12*s.g)
        yy=P0.copy();yy[:,1]=600+(yy[:,1]-600)*.3
        return R+(breathe(yy,yy,s)-yy)
    if layer in('head','hair','eye','lash'):
        if layer=='hair':
            dx,dy=P[:,0]-CR[0],P[:,1]-CR[1];d=np.hypot(dx,dy);e=np.clip((d-45)/150,0,None)**1.5
            back=ss(60,-120,dx);a=W*s.t/2-d*.022+dy*.012
            A=(3.2+3*back)*(1+1.1*s.g)*np.sin(a)
            nx,ny=-dy/(d+1e-6),dx/(d+1e-6);R=P.copy()
            R[:,0]+=e*(A*nx-s.g*(5+9*back));R[:,1]+=e*(A*ny-s.g*(3+9*back));P=R
        if layer=='eye':
            P=P.copy();P[:,1]=254+(P[:,1]-254)*(1-.97*s.blink);P[:,0]+=s.look*(tag=='iris')
        if layer=='lash': P=P.copy();P[:,1]+=13*s.blink
        c=np.array([[478.,330.]]);return rot(P,(474,322),s.head)+(breathe(c,c,s)-c)
    return breathe(P0,P,s)
# ---- reading the drawing
def mat(t):
    M=np.eye(3)
    for n,a in re.findall(r'(\w+)\(([^)]*)\)',t or ''):
        a=[float(x) for x in re.split('[ ,]+',a.strip())];m=np.eye(3)
        if n=='translate': m[0,2]=a[0];m[1,2]=a[1] if len(a)>1 else 0
        if n=='scale': m[0,0]=a[0];m[1,1]=a[-1]
        if n=='rotate':
            r=math.radians(a[0]);m[:2,:2]=[[math.cos(r),-math.sin(r)],[math.sin(r),math.cos(r)]]
            if len(a)==3: m=mat(f'translate({a[1]},{a[2]})')@m@mat(f'translate({-a[1]},{-a[2]})')
        M=M@m
    return M
def path(d):
    out=[];cx=cy=0;cmd='';tk=re.findall(r'[A-Za-z]|-?\d*\.?\d+',d);i=0
    n={'M':2,'L':2,'Q':4,'C':6,'H':1,'V':1}
    while i<len(tk):
        if tk[i].isalpha(): cmd=tk[i];i+=1
        if cmd=='Z': out.append(('Z',[]));continue
        v=[float(x) for x in tk[i:i+n[cmd]]];i+=n[cmd]
        if cmd=='H': v=[v[0],cy]
        if cmd=='V': v=[cx,v[0]]
        out.append(({'H':'L','V':'L'}.get(cmd,cmd),v));cx,cy=v[-2:]
        if cmd=='M': cmd='L'
    return out
def shape(e):
    t=e.tag.replace(NS,'');g=lambda k:float(e.get(k,0))
    if t=='path': return path(e.get('d'))
    if t=='rect':
        x,y,w,h=g('x'),g('y'),g('width'),g('height');r=min(g('rx'),w/2,h/2)
        if not r: return path(f'M{x},{y} H{x+w} V{y+h} H{x}Z')
        return path(f'M{x+r},{y} H{x+w-r} Q{x+w},{y} {x+w},{y+r} V{y+h-r} Q{x+w},{y+h} {x+w-r},{y+h} H{x+r} Q{x},{y+h} {x},{y+h-r} V{y+r} Q{x},{y} {x+r},{y}Z')
    if t in('circle','ellipse'):
        x,y=g('cx'),g('cy');a=g('r') or g('rx');b=g('r') or g('ry');k=.5523
        return path(f'M{x+a},{y} C{x+a},{y+b*k} {x+a*k},{y+b} {x},{y+b} C{x-a*k},{y+b} {x-a},{y+b*k} {x-a},{y} C{x-a},{y-b*k} {x-a*k},{y-b} {x},{y-b} C{x+a*k},{y-b} {x+a},{y-b*k} {x+a},{y}Z')
fm=lambda v:('%.1f'%v).rstrip('0').rstrip('.').replace('-0.','-.') if abs(v)>=.05 else '0'
def emit(cmds,P):
    o='';k=0
    for c,v in cmds:
        o+=c+' '.join(fm(x) for x in P[k:k+len(v)//2].reshape(-1));k+=len(v)//2
    return o
def thin(F,tol):
    """keep only the frames that straight in-betweens can't give"""
    keep={0,N};st=[(0,N)]
    while st:
        a,b=st.pop()
        if b-a<2: continue
        x=(np.arange(a+1,b)-a)/(b-a);L=F[a]+(F[b]-F[a])*x[:,None,None]
        e=np.abs(F[a+1:b]-L).max((1,2));i=int(e.argmax())
        if e[i]>tol: m=a+1+i;keep.add(m);st+=[(a,m),(m,b)]
    return sorted(keep)
kt=lambda K:';'.join(('%.4f'%(k/N)).rstrip('0').rstrip('.') or '0' for k in K)
TOL={'tailA':.8,'tailB':.8,'skirt':.6,'hair':.45,'loose':.6,'sword':.6,'arm':.5}
def anim(cmds,P,layer,tag=''):
    F=np.stack([warp(layer,P,s,tag) for s in ST]);F[N]=F[0]
    if np.abs(F-F[0]).max()<.25: return emit(cmds,F[0]),''
    K=thin(F,TOL.get(layer,.4))
    return emit(cmds,F[0]),f'<animate attributeName="d" dur="{D:g}s" repeatCount="indefinite" keyTimes="{kt(K)}" values="{";".join(emit(cmds,F[k]) for k in K)}"/>'
root=ET.parse('ash_tag.svg').getroot()
clips={c.get('id'):c[0] for c in root.iter(NS+'clipPath')}
defs=[];ids={}
def pts(e,M):
    c=shape(e);P=np.array([x for _,v in c for x in v],float).reshape(-1,2)
    return c,P@M[:2,:2].T+M[:2,2]
def shared(e,M,layer):
    c,P=pts(e,M);k=(emit(c,P),layer)
    if k not in ids:
        ids[k]=f's{len(ids)}';d,a=anim(c,P,layer);defs.append(f'<path id="{ids[k]}" d="{d}">{a}</path>')
    return ids[k],k
KEEP=['fill','stroke','stroke-linecap','stroke-linejoin','opacity','class']
def walk(e,M,layer):
    t=e.tag.replace(NS,'');layer=e.get('data-l',layer);M=M@mat(e.get('transform'))
    if t=='g':
        c=e.get('clip-path');at=''
        if c:
            cid=c[5:-1];i,_=shared(clips[cid],M,layer);q=f'k{i}'
            if q not in ids: ids[q]=1;defs.append(f'<clipPath id="{q}"><use href="#{i}" clip-rule="evenodd"/></clipPath>')
            at=f' clip-path="url(#{q})"'
        inner=''.join(walk(x,M,layer) for x in e)
        return f'<g{at}>{inner}</g>' if at else inner
    a=''.join(f' {k}="{e.get(k)}"' for k in KEEP if e.get(k))
    if e.get('stroke-width'): a+=f' stroke-width="{float(e.get("stroke-width"))*math.sqrt(abs(np.linalg.det(M[:2,:2]))):.2f}"'
    c,P=pts(e,M);k=(emit(c,P),layer)
    if k in ids: return f'<use href="#{ids[k]}" fill-rule="evenodd"{a}/>'
    tag='iris' if layer=='eye' and e.get('fill')!='#e9e2ea' else ''
    d,an=anim(c,P,layer,tag);return f'<path d="{d}"{a}>{an}</path>'
# ---- background stays as drawn, a little wider
bg='';fig='';embers='';seen=False
for e in list(root)[3:]:
    raw=ET.tostring(e,encoding='unicode').replace('ns0:','').replace(' xmlns:ns0="http://www.w3.org/2000/svg"','')
    if e.get('data-l'): seen=True;fig_parts=walk(e,np.eye(3),'body');fig+='\n'+fig_parts
    elif e.get('class')=='e': embers+=raw
    elif seen: fig+='\n'+walk(e,np.eye(3),'body')
    else: bg+=raw
bg=bg.replace('width="1000" height="1250"','x="-40" width="1260" height="1250"').replace('H0Z','H-40Z').replace('1000,850 V1250','1000,850 L1090,912 1150,872 1230,905 V1250').replace('1000,965 V1250','1000,965 L1110,1000 1230,972 V1250').replace('1000,1120 V1250','1000,1120 Q1120,1150 1230,1196 V1250')
bg=bg.replace('M0,930 ','M-40,960 L0,930 ').replace('M0,1010','M-40,1025 L0,1010').replace('M0,1110','M-40,1124 L0,1110')
# ---- fire on the blade: one body, drawn fresh each frame like the game's
SW=mat('translate(650,662) rotate(50)')
def blade(p,s): return warp('sword',np.array(p,float)@SW[:2,:2].T+SW[:2,2],s)
def fire(s,k,j):
    """licks of one colour laid over each other, so they read as a single body of fire"""
    f=max(0,s.f);t=s.t;g=min(1,f*1.6)
    drag=(state(min(D,t+.02)).q-state(max(0,t-.02)).q)/.04   # the cut leaves the fire behind
    drag=max(-5,min(2,drag))*.055
    L=[]
    def lick(u,v,ang,ln,w,sw):
        d=np.array([math.cos(ang),math.sin(ang)]);n=np.array([-d[1],d[0]]);p=np.array([u,v])
        tip=p+d*ln+n*sw*ln+np.array([0,drag*ln]);mid=p+d*ln*.5-n*sw*ln*.45+np.array([0,drag*ln*.3])
        L.append([p-n*w-d*w*.5,p-n*w*1.25+d*ln*.22,mid-n*w*.75,tip,mid+n*w*.75,p+n*w*1.25+d*ln*.22,p+n*w-d*w*.5])
    # the sheath of heat round the steel, ending in a long wisp
    lick(60,0,0,(345+(95*k+20)*f)*(1+.03*math.sin(t*11+j)),(17+12*k*g)*g,.03*math.sin(t*6+j*.5))
    lick(330,0,0,(100+100*k*(1+.25*math.sin(t*8.1+1)))*g,(15+13*k)*g,.13*math.sin(t*7.3+j*.4))
    for i in range(12):
        sg=1 if i%2 else -1;z=i*2.4+j*.25
        life=.5+.5*math.sin(t*(5.2+.7*(i%4))+z*1.7)
        u=66+i*27+16*math.sin(t*2.3+z)
        ln=(34+74*k)*(.45+.75*life)*(1.1-.35*i/12)*f
        lick(u,sg*7,sg*(.52-.12*life+.08*math.sin(t*4+z)),ln,(8+9*k)*g,-sg*(.16+.1*math.sin(t*6.5+z)))
    o=''
    P=blade(np.array(L).reshape(-1,2),s).reshape(-1,7,2)
    for q in P:
        c=[f'{fm(x)},{fm(y)}' for x,y in q];o+=f'M{c[0]}C{c[1]} {c[2]} {c[3]}C{c[4]} {c[5]} {c[6]}Z'
    return o
def flow(vals,fill,tol=.8):
    F=np.stack([np.array(re.findall(r'-?\d*\.?\d+',v),float).reshape(-1,2) for v in vals]);F[N]=F[0]
    K=thin(F,tol);v=[vals[k] for k in K];v[-1]=vals[0]
    return f'<path d="{vals[0]}" fill="{fill}"><animate attributeName="d" dur="{D:g}s" repeatCount="indefinite" keyTimes="{kt(K)}" values="{";".join(v)}"/></path>'
def frames(vals,fill,extra=''):
    K=[0]
    for i in range(1,N):
        if vals[i]!=vals[i-1]: K.append(i)
    return f'<path d="{vals[0]}" fill="{fill}"{extra}><animate attributeName="d" calcMode="discrete" dur="{D:g}s" repeatCount="indefinite" keyTimes="{kt(K)}" values="{";".join(vals[k] for k in K)}"/></path>'
fl_back=''.join(flow([fire(ST[i],k,j) for i in range(N+1)],c) for j,(k,c) in enumerate([(1,'#8d1f22'),(.72,'#e0421f'),(.42,'#ff8a3a')]))
# ---- the cut: a crescent that follows the point, then thins away
fine=np.linspace(5.5,5.72,60)
def tipline(r,t): return blade([(r,0)],state(t))[0]
def arc(i,w,c):
    t=T[i];head=max(0,min(1,(t-5.5)/.21));tail=max(0,min(1,(t-5.6)/.45))**.8;tail=min(tail,head)
    q=np.linspace(tail,head,28);x=np.linspace(0,1,28);tt=5.5+.21*q
    W_=w*(head-tail)**.7
    O=[tipline(426,a) for a in tt];I=[tipline(426-W_*math.sin(math.pi*min(1,y*.93))**.8*y**.6,a) for y,a in zip(x,tt)]
    return 'M'+' '.join(f'{fm(a)},{fm(b)}' for a,b in O+I[::-1])+'Z'
slash=''.join(flow([arc(i,w,c) for i in range(N+1)],c,.4) for w,c in[(190,'#8d1f22'),(135,'#e0421f'),(80,'#ff9a4a'),(34,'#fff0d4')])
random.seed(4);sp=''
for _ in range(26):
    a=random.uniform(.45,1);t0=5.5+.21*a;o=tipline(random.uniform(250,424),t0);v=(tipline(424,t0+.004)-tipline(424,t0-.004));v/=np.hypot(*v)
    sp0=random.uniform(160,420);life=random.uniform(.5,1.1);r=random.uniform(3,8);V=v*sp0+np.array([random.uniform(-60,120),random.uniform(-160,30)]);vals=[]
    for i in range(N):
        x=(T[i]-t0)/life
        if x<=0 or x>=1: vals.append('M0,0');continue
        z=T[i]-t0;p=o+V*(1-math.exp(-2.6*z))/2.6+np.array([0,170*z*z]);R=r*(1-x)
        vals.append(f'M{fm(p[0])},{fm(p[1]-R)}l{fm(R*.7)},{fm(R)} {fm(-R*.7)},{fm(R)} {fm(-R*.7)},{fm(-R)}Z')
    sp+=frames(vals,random.choice(['#ff7a3c','#ffb060','#ffe0a0','#e0421f']))
# ---- firelight
Kt=list(range(0,N+1,3));c=[blade([(230,0)],ST[k])[0] for k in Kt]
def lit(r,o): 
    A=lambda n,v:f'<animate attributeName="{n}" dur="{D:g}s" repeatCount="indefinite" keyTimes="{kt(Kt)}" values="{";".join(v)}"/>'
    return f'<circle r="{r}" cx="0" cy="0" fill="url(#heat)" opacity="0">'+A('cx',[fm(p[0]) for p in c])+A('cy',[fm(p[1]) for p in c])+A('opacity',['%.2f'%max(0,min(1,ST[k].f*o*(1+.1*math.sin(k*1.7)))) for k in Kt])+'</circle>'
src=open('ash_tag.svg',encoding='utf-8').read()
css=re.search('<style>(.*?)</style>',src,re.S).group(1)
css='\n'.join(l for l in css.split('\n') if not re.match(r'\.tail[AB]\{|\.hair\{|@keyframes (sway|hair)',l))
css=css.replace('.tailA,.tailB,.hair,.e,.pulse{animation-timing-function:ease-in-out;animation-iteration-count:infinite}','')
grads=''.join(re.findall(r'<(?:linear|radial)Gradient.*?</(?:linear|radial)Gradient>',src,re.S))
# flames sit behind the steel: slip them in just ahead of the sword
fig=fig.replace('\n','\n',1)
parts=[p for p in fig.split('\n') if p]
order=[e.get('data-l') for e in list(root) if e.get('data-l')]
k=order.index('sword');parts[k]=fl_back+parts[k]
parts[k+1]+=''  # fist
svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="-40 0 1260 1250" role="img" aria-label="Ash raises a burning sword and cuts">
<title>Ash</title>
<style>{css}</style>
<defs>{grads}{"".join(defs)}</defs>
{bg}{lit(430,.8)}
{"".join(parts)}
{slash}{sp}{lit(330,.3)}{embers}
</svg>
'''
open('anim.svg','w',encoding='utf-8').write(svg);ET.fromstring(svg);print(len(svg)//1024,'KB',order,len(parts))
