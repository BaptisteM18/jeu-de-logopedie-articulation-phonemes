# Aligne orthographe et phonèmes (codes ASCII -> API). Tout échec est signalé.
API=dict(zip("SZNR92@AOEUHòèg","ʃ ʒ ɲ ʁ œ ø ə ɑ̃ ɔ̃ ɛ̃ œ̃ ɥ ɔ ɛ g".split()))
G={}
def a(ps,gs):
    for g in gs.split(): G.setdefault(g,set()).add(ps)
a('p','p pp b');a('b','b bb');a('t','t tt th d');a('d','d dd');a('k','c cc k qu q ck ch cqu');a('g','g gg gu c')
a('f','f ff ph');a('v','v w');a('s','s ss c ç sc t z x');a('z','z s zz x');a('S','ch sh sch');a('Z','j g ge')
a('m','m mm');a('n','n nn mn');a('N','gn');a('l','l ll');a('R','r rr rh');a('j','i y il ill ï ll');a('w','ou w');a('H','u')
a('a','a à â e');a('i','i î ï y');a('y','u û ü eu');a('u','ou où oû oo aoû');a('e','é er ez e et ai ei ée és œ es aî');a('è','è ê e ai ei et aî ay ë es est ès ey')
a('o','o ô au eau eaux aux ot');a('ò','o oo au u');a('2','eu œu eux eû œufs');a('9','eu œu œ u ue');a('@','e ai on');a('A','an am en em aon ean');a('O','on om');a('E','in im ain aim ein yn ym en ien un um');a('U','un um')
a('wa','oi oî oie');a('wE','oin');a('ks','x cc xc');a('gz','x');a('dz','zz z');a('jE','ien yen');a('Ej','eil');a('waj','oy');a('èj','ay');a('wi','ui');a('ij','i y');a('nj','ni')
a('u','ow u');a('ò','oi');a('w','hu');a('o','oo');a('f','f');a('Z','ge');a('9','eur')
SIL="f e s t d x p h - z es ent r c l b g ds ts nt".split()
def align(w,ph):
    W=w.lower();best={}
    def f(i,j):
        if i==len(W): return (0,()) if j==len(ph) else None
        if (i,j) in best: return best[i,j]
        r=None
        for n in range(1,6):
            g=W[i:i+n]
            if len(g)<n: break
            for p in G.get(g,()):
                if ph.startswith(p,j):
                    s=f(i+n,j+len(p))
                    if s and (r is None or s[0]+1<r[0]): r=(s[0]+1,((w[i:i+n],p),)+s[1])
            if g in SIL and (i>0 or g=='h'):
                s=f(i+n,j)
                if s and (r is None or s[0]+1.6<r[0]): r=(s[0]+1.6,((w[i:i+n],''),)+s[1])
        best[i,j]=r;return r
    r=f(0,0);return r and r[1]
