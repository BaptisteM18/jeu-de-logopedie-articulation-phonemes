import re
from align import *
import espeakng_loader as l
from phonemizer.backend.espeak.wrapper import EspeakWrapper as W
W.set_library(l.get_library_path());W.set_data_path(l.get_data_path())
from phonemizer import phonemize
rows=[x.strip() for L in open('mots.txt') for x in L.strip().split(';') if x.strip()]
ws=[r.split(' ') for r in rows]
E=phonemize([w[0] for w in ws],language='fr-be',backend='espeak')
seen=set()
for w,e in zip(ws,E):
    assert len(w)==3,w
    if w[0] in seen: print('DUP',w)
    seen.add(w[0])
    al=align(w[0],w[1]); 
    if not al: print('ALIGN',w)
    api=''.join(API.get(c,c) for c in w[1]); e=e.strip().replace('ː','').replace('ɡ','g').replace('-','')
    if api!=e: print(w[0],api,e,end=' ; ')
print();print(len(ws))
