/* ===== SCHÉMAS DE LA BOUCHE =====
 l : langue vue de profil, 5 points (pointe, lame, avant du dos, arrière du dos, racine)
 m : ouverture de la mâchoire ; p : projection des lèvres ; u/b : bord de la lèvre du haut / du bas
 r : recul de la lèvre du bas (f, v) ; v : voile du palais (0 relevé, 1 abaissé)
 f : lèvres de face [demi-largeur, demi-hauteur, épaisseur haut, épaisseur bas, dents haut, dents bas, langue basse, langue haute] */
const cfg=(l,m,p,u,b,v,f,r=0)=>({l,m,p,u,b,v,f,r});
const LG={repos:[97,148,118,137,150,130,187,130,216,172],
 tdn:[94,124,113,128,148,132,187,134,216,172],l:[94,124,112,136,148,138,187,132,216,172],
 s:[93,146,107,116,142,113,187,124,216,172],ch:[108,130,125,104,152,104,188,120,216,172],
 k:[100,154,122,146,158,118,197,103,219,166],gn:[96,150,116,122,148,93,186,106,216,170],
 r:[97,152,120,146,158,134,206,119,224,164],j:[96,150,115,121,143,100,184,114,216,170],
 w:[108,154,130,146,162,124,198,109,220,168],i:[96,150,115,123,143,102,184,116,216,170],
 e:[96,152,115,130,145,110,185,121,216,170],E:[97,156,117,140,147,121,186,128,216,172],
 a:[99,166,120,158,150,145,187,142,219,176],u:[110,154,132,146,163,122,198,110,220,168],
 o:[106,158,128,150,161,132,197,116,221,170],O:[103,162,126,154,159,139,196,126,222,174],
 an:[104,166,127,160,160,150,199,138,226,178],on:[107,158,129,150,162,130,199,117,222,170],
 in:[98,162,118,148,148,130,187,135,218,174],x:[98,154,118,142,150,126,187,127,216,172]};
const F={repos:[34,1.500,9,11,0,0,0,0],ferme:[34,.2,8,10,0,0,0,0],fv:[36,6,9,7,13,0,0,0],tdn:[34,10,9,11,9,0,0,1],l:[34,13,9,11,8,0,0,1],
 s:[42,8,7,9,8,8,0,0],ch:[19,11,15,17,7,7,0,0],k:[34,12,9,11,8,0,1,0],r:[34,11,9,11,8,0,1,0],i:[44,8,7,9,7,3,1,0],e:[40,11,8,10,7,2,1,0],E:[37,17,9,11,7,0,1,0],
 a:[35,26,9,12,7,3,1,0],y:[10,6,16,18,0,0,0,0],u:[9,6,17,19,0,0,0,0],eu:[14,9,15,17,0,0,0,0],oe:[19,15,14,16,3,0,1,0],o:[12,10,16,18,0,0,0,0],O:[19,17,14,16,3,0,1,0],x:[25,11,11,13,4,0,1,0],an:[27,21,11,14,4,0,1,0],in:[38,20,9,11,7,0,1,0]};
const REPOS=cfg(LG.repos,2,0,142,147,1,F.repos);
const SONS={
 p:cfg(LG.repos,4,0,144,144,0,F.ferme),m:cfg(LG.repos,4,0,144,144,1,F.ferme),
 f:cfg(LG.repos,5,0,136,144,0,F.fv,16),t:cfg(LG.tdn,4,0,136,156,0,F.tdn),n:cfg(LG.tdn,4,0,136,156,1,F.tdn),
 s:cfg(LG.s,0,-3,135,152,0,F.s),'ʃ':cfg(LG.ch,1,12,134,153,0,F.ch),k:cfg(LG.k,6,0,136,158,0,F.k),
 'ɲ':cfg(LG.gn,4,0,136,156,1,F.k),l:cfg(LG.l,7,0,136,159,0,F.l),'ʁ':cfg(LG.r,6,0,136,158,0,F.r),
 j:cfg(LG.j,2,-3,136,154,0,F.i),w:cfg(LG.w,2,13,140,149,0,F.u),'ɥ':cfg(LG.j,2,12,140,149,0,F.y),
 a:cfg(LG.a,22,0,134,176,0,F.a),i:cfg(LG.i,2,-3,136,154,0,F.i),y:cfg(LG.i,2,12,140,149,0,F.y),u:cfg(LG.u,3,13,140,149,0,F.u),
 e:cfg(LG.e,6,-2,136,159,0,F.e),'ɛ':cfg(LG.E,12,0,135,166,0,F.E),o:cfg(LG.o,7,12,139,153,0,F.o),'ɔ':cfg(LG.O,13,8,137,163,0,F.O),
 'ø':cfg(LG.e,6,11,139,153,0,F.eu),'œ':cfg(LG.E,12,8,137,162,0,F.oe),'ə':cfg(LG.x,8,5,137,157,0,F.x),
 'ɑ̃':cfg(LG.an,18,4,135,170,1,F.an),'ɔ̃':cfg(LG.on,7,12,139,153,1,F.o),'ɛ̃':cfg(LG.in,16,0,135,170,1,F.in),'œ̃':cfg(LG.in,14,7,137,164,1,F.oe)};
for(const [a,b] of [['b','p'],['d','t'],['g','k'],['v','f'],['z','s'],['ʒ','ʃ']])SONS[a]=SONS[b];
// point de contact ou de rapprochement, à mettre en évidence
const CONTACT={p:[60,144],b:[60,144],m:[60,144],f:[81,143],v:[81,143],t:[94,120],d:[94,120],n:[94,120],l:[94,120],s:[103,113],z:[103,113],'ʃ':[121,100],'ʒ':[121,100],k:[197,101],g:[197,101],'ɲ':[148,91],'ʁ':[214,118],j:[143,95],'ɥ':[143,95],w:[199,105]};
const OCCL='pbtdkgmnɲ',NASAL=['m','n','ɲ','ɑ̃','ɔ̃','ɛ̃','œ̃'],SOURD='ptkfsʃ';
const mix=(a,b,t)=>typeof a=='number'?a+(b-a)*t:Array.isArray(a)?a.map((x,i)=>mix(x,b[i],t)):Object.fromEntries(Object.keys(a).map(k=>[k,mix(a[k],b[k],t)]));
function lisse(p){let d=`M${p[0]}`;for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],e=p[i+2]||c,k=6;
  d+=`C${b[0]+(c[0]-a[0])/k} ${b[1]+(c[1]-a[1])/k} ${c[0]-(e[0]-b[0])/k} ${c[1]-(e[1]-b[1])/k} ${c}`}return d}
function profil(c,s,o={}){
  const L5=[];for(let i=0;i<10;i+=2)L5.push([c.l[i],c.l[i+1]]);
  const [tip,bl,fr,bk,rt]=L5,m=c.m,px=60-c.p,py=63-c.p+c.r;
  const vib=o.son&&!SOURD.includes(s),nas=NASAL.includes(s),occ=OCCL.includes(s)&&!o.relache;
  const ve=mix([234,101],[219,128],c.v),vm=mix([214,91],[211,104],c.v);
  const lang=lisse([[106,184+m*.6],[tip[0]+3,tip[1]+13],tip,bl,fr,bk,rt,[214,214],[206,238]])+`Q160 ${226+m*.5} 112 ${196+m*.6}Z`;
  const my=(c.u+c.b)/2+(c.r?-3:0);
  const oral=lisse([[227,240],[230,170],[(bk[0]+222)/2+8,(bk[1]+118)/2+4],[bk[0]-4,(bk[1]+101)/2],[fr[0],(fr[1]+93)/2],[bl[0],(bl[1]+102)/2],[96,(tip[1]+122)/2+3],[74,my],[44-c.p,my],[16,my]]);
  const nez=lisse([[227,240],[233,170],[238,120],[224,74],[165,62],[100,68],[64,92],[52,100],[36,118]]);
  const ct=CONTACT[s];
  // air bloqué derrière l'obstacle pour les occlusives
  const stop=occ&&!nas?lisse('kg'.includes(s)?[[227,240],[231,175],[222,122]]:'td'.includes(s)?[[227,240],[230,170],[214,118],[150,110],[112,113]]:[[227,240],[230,170],[214,116],[150,108],[100,132],[76,143]]):'';
  const fl=(d,k)=>`<path d="${d}" class="air" marker-end="url(#${k})"/>`,mk='fl'+(++sid);
  return `<svg viewBox="0 0 300 300" class="coupe" role="img" aria-label="Coupe de la bouche vue de côté"><defs><marker id="${mk}" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.600" markerHeight="3.600" orient="auto"><path d="M0 0L10 5 0 10Z" fill="#0a7aff"/></marker></defs>
  <path d="M108 0Q84 24 82 52Q60 70 41 90Q38 100 56 104L66 106 ${px+8} 124Q${px+10} ${c.u} 80 ${c.u}L80 ${c.b}Q${py+8} ${c.b} ${py+8} ${c.b+18}L${68} ${176+m}Q62 ${200+m} 84 ${211+m}Q118 ${222+m*.7} 136 ${246}V300H300V0Z" fill="#f8d3b4" stroke="#d9a57e" stroke-width="2"/>
  <path d="M56 100Q70 92 84 74 110 42 170 44 226 46 246 84V280H212V240Q206 228 196 236L112 ${200+m*.6} 88 ${172+m} 76 ${c.b} 76 ${c.u} 88 120 104 104 124 97 150 92 188 98 200 88 180 80 110 84 70 104Z" fill="#8c3b48"/>
  <path d="M90 ${113}Q104 96 122 90 150 82 190 92" fill="none" stroke="#fff3e2" stroke-width="9" stroke-linecap="round"/>
  <path d="M88 118Q104 101 123 95 150 87 190 97" fill="none" stroke="#e58b93" stroke-width="4" stroke-linecap="round"/>
  <path d="${lang}" fill="#ff4f8b" stroke="#c72a63" stroke-width="2.500" stroke-linejoin="round"/>
  <path d="M190 95Q${vm} ${ve}" fill="none" stroke="#d9626f" stroke-width="11" stroke-linecap="round"/><path d="M${ve}l-5 ${14}" stroke="#d9626f" stroke-width="7" stroke-linecap="round"/>
  <path d="M78 110Q86 108 91 114L85 142 79 143Q76 126 78 110Z" fill="#fff" stroke="#a9b2bd" stroke-width="1.500"/>
  <path d="M79 ${146+m}L85 ${147+m} 92 ${173+m}Q86 ${180+m} 79 ${177+m}Z" fill="#fff" stroke="#a9b2bd" stroke-width="1.500"/>
  <path d="M77 ${112}Q${px+4} 112 ${px} ${c.u-12}Q${px-3} ${c.u} ${px+7} ${c.u}Q74 ${c.u-1} 77 ${c.u-10}Z" fill="#e2566a" stroke="#b83a4e" stroke-width="1.500"/>
  <path d="M77 ${c.b+26}Q${py+3} ${c.b+25} ${py} ${c.b+13}Q${py-3} ${c.b} ${py+8} ${c.b}Q${74+c.r*.4} ${c.b+1} ${77+c.r*.1} ${c.b+11}Z" fill="#e2566a" stroke="#b83a4e" stroke-width="1.500"/>
  <path d="M214 256L238 250M214 262L238 268" stroke="#fff3e2" stroke-width="4" stroke-linecap="round"/>
  ${o.son?`<g>${occ?(nas?fl(nez,mk):fl(stop,mk)):(nas?fl(nez,mk)+(OCCL.includes(s)?'':fl(oral,mk)):fl(oral,mk))}</g>`:''}
  ${vib?`<g class="vib" fill="none" stroke="#ff9500" stroke-width="4" stroke-linecap="round"><path d="M252 246q7 12 0 24"/><path d="M263 240q11 18 0 36"/><path d="M274 234q15 24 0 48"/></g>`:''}
  ${ct&&o.son&&!o.relache?`<circle cx="${ct[0]}" cy="${ct[1]}" r="11" class="contact"/>`:''}
  <g class="etiq"><text x="118" y="36">nez</text><text x="146" y="78" class="cl">palais</text><text x="250" y="${c.v>.5?134:104}">voile</text><text x="150" y="${190+m*.3}" fill="#fff" class="lg">langue</text><text x="250" y="226">gorge</text></g></svg>`;
}
function face(c){
  const [w,h,tu,tb,du,db,lb,lh]=c.f,H=h*1.33,id='c'+(++sid);
  const q=.6+.4*Math.min(1,Math.max(0,(32-w)/14)),inn=`M${-w} 0C${-w*q} ${-H} ${w*q} ${-H} ${w} 0C${w*q} ${H} ${-w*q} ${H} ${-w} 0Z`;
  const O=w+9,U=(h+tu),D=(h+tb)*1.330;
  return `<svg viewBox="-80 -74 160 148" class="levres" role="img" aria-label="Lèvres vues de face"><defs><clipPath id="${id}"><path d="${inn}"/></clipPath></defs>
  <path d="M-80 -74H80V34Q50 74 0 74T-80 34Z" fill="#f8d3b4"/><path d="M-15 -60Q-20 -50 -10 -49M15 -60Q20 -50 10 -49M-6 -47Q0 -44 6 -47" fill="none" stroke="#d9a57e" stroke-width="3" stroke-linecap="round"/><path d="M-4 -40V-32M4 -40V-32" stroke="#e8bb97" stroke-width="2"/>
  <path d="M${-O} 0C${-O*q} ${-U*.9} ${-O*.35} ${-U*1.200} 0 ${-U}C${O*.35} ${-U*1.200} ${O*q} ${-U*.9} ${O} 0C${O*q} ${D} ${-O*q} ${D} ${-O} 0Z" fill="#e2566a" stroke="#b83a4e" stroke-width="1.500"/>
  <path d="${inn}" fill="#5a1622" stroke="#a32f43" stroke-width="1.500"/>
  <g clip-path="url(#${id})"><ellipse cx="0" cy="${h+4}" rx="${w*.72}" ry="${Math.max(0,h*.75*lb)}" fill="#ff4f8b"/>
  <ellipse cx="0" cy="${-h+du+7}" rx="${w*.42*lh}" ry="${10*lh}" fill="#ff4f8b"/>
  ${du>.5?[-3,-2,-1,0,1,2].map(i=>`<rect x="${i*12}" y="${-H}" width="12" height="${H-h+du}" rx="2.500" fill="#fff" stroke="#c9d1d9"/>`).join(''):''}
  ${db>.5?[-4,-3,-2,-1,0,1,2,3].map(i=>`<rect x="${i*10}" y="${h-db}" width="10" height="${H-h+db+4}" rx="2.500" fill="#fff" stroke="#c9d1d9"/>`).join(''):''}</g></svg>`;
}
