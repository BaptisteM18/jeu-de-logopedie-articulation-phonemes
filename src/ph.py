import re;from align import *
import espeakng_loader as l
from phonemizer.backend.espeak.wrapper import EspeakWrapper as W
W.set_library(l.get_library_path());W.set_data_path(l.get_data_path())
from phonemizer import phonemize
lex={x.strip().split(' ')[0] for L in open('mots.txt') for x in L.strip().split(';')}
ws=set()
for L in open('phrases.txt'):
    t=L.split('|')[0].lower().rstrip('.')
    for w in re.findall(r"[\w-]+",t):
        if w not in lex: ws.add(w)
ws=sorted(ws);E=phonemize(ws,language='fr-be',backend='espeak')
print(' '.join(w+'='+e.strip().replace('ː','').replace('ɡ','g') for w,e in zip(ws,E)));print(len(ws))
