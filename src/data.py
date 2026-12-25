import re,json,sys,collections
from align import *
import subprocess
out=subprocess.run([sys.executable,'ph.py'],capture_output=True,text=True,check=True).stdout.split('\n')[0]
inv=sorted(((v,k) for k,v in API.items()),key=lambda x:-len(x[0]))
D={}
for it in out.split(' '):
    w,e=it.split('=')
    for v,k in inv: e=e.replace(v,k)
    D[w]=e.replace('ɡ','g')
# corrections manuelles de la phonétisation automatique
for x in "ai=e cuisine=kHizin biscuits=biskHi eugène=2Zèn eugénie=2Zeni fruits=fRHi conduit=kOdHi construit=kOstRHi gagné=gaNe huîtres=HitR j=Z l=l monsieur=m@sj2 nuages=nHaZ parapluies=paRaplHi suis=sHi suit=sHi y=i jolie=Zòli oranges=òRAZ yéti=jeti limonade=limònad collègue=kòlèg".split():
    w,e=x.split('=');D[w]=e
WORDS=[]
for L in open('mots.txt'):
    for x in L.strip().split(';'):
        if x.strip(): t,p,im=x.strip().split(' ');WORDS.append((t,p,im));D[t.lower()]=p
FN=set("le la les l un une des de du d à au aux et est sont a ont dans sur sous avec son sa ses mon ma il elle en y j je se s par pour vers près ai suis qui y".split())
def seg(w,p):
    al=align(w,p)
    if al is None: print('ALIGN',w,p);return ''
    m=[]
    for g,q in al:
        if q=='' and m and m[-1][1]=='' : m[-1][0]+=g
        else: m.append([g,q])
    return ' '.join(g+':'+'+'.join(API.get(c,c) for c in q) for g,q in m)
def pos(p,c): return {('i' if i==0 else '')+('f' if i==len(p)-1 else '')+('m' if 0<i<len(p)-1 else '') for i,x in enumerate(p) if x==c}
PH="p b t d k g f v s z S Z m n N l R j w H a i y u e è o ò 2 9 @ A O E U".split()
cov=collections.defaultdict(list);covp=collections.defaultdict(list)
for t,p,im in WORDS:
    for c in PH:
        for q in ''.join(pos(p,c)): cov[c,q].append(t)
mots=[[t,''.join(API.get(c,c) for c in p),seg(t,p),im if im!='#' else '#'+t] for t,p,im in WORDS]
phr=[];seen=set()
for L in open('phrases.txt'):
    t,sc=L.rstrip('\n').split('|')
    if t in seen: print('DUP',t)
    seen.add(t)
    toks=re.findall(r"[\w-]+|[^\w-]+",t);s=[];cnt=[]
    for k in toks:
        if re.match(r"[\w-]",k):
            p=D[k.lower()];f=k.lower() in FN;s.append(('' if not f else '~')+seg(k,p));cnt.append((k.lower(),p,f))
        else: s.append('_'+k)
    for c in PH:
        W=[p for k,p,f in cnt if c in p and (not f or (c=='U' and k=='un'))]
        if len(W)>=2:
            for q in {x for p in W for y in pos(p,c) for x in y}: covp[c,q].append(t)
    phr.append([t,'|'.join(s),sc])
json.dump([mots,phr],open('data.json','w'),ensure_ascii=False)
for c in PH: print(API.get(c,c),*[f"{q}: {len(set(cov[c,q]))}/{len(set(covp[c,q]))}" for q in 'imf'],sep='  ')
if len(sys.argv)>1:
    for c in PH:
        for q in 'imf': 
            if len(set(cov[c,q]))<9: print(API.get(c,c),q,sorted(set(cov[c,q])))
