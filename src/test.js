const {chromium,devices}=require('playwright');const path=require('path'),fs=require('fs'),assert=require('assert');
const S=path.join(__dirname,'captures')+path.sep;fs.mkdirSync(S,{recursive:true});
(async()=>{const b=await chromium.launch();const errs=[];
const mk=async o=>{const c=await b.newContext(o),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>/error|warn/.test(m.type())&&errs.push(m.text()));await p.goto(require('url').pathToFileURL(path.join(__dirname,'..','bien-dit.html')).href);return p};
const st=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('biendit.v1')));const A=(p,a)=>p.click(`[data-a=${a}]`);
let p=await mk({viewport:{width:820,height:1180}});await p.screenshot({path:S+'1.png'});
await p.click('[data-son="ʁ"]');await p.screenshot({path:S+'2.png'});await p.click('[data-nb="5"]');await A(p,'go');await p.waitForTimeout(600);await p.screenshot({path:S+'3.png'});
// rouge : jamais avant 2 autres
let g=(await st(p)).partie;const id=g.pile[0];await A(p,'rouge');g=(await st(p)).partie;assert(g.pile.indexOf(id)>=2&&g.pile.length==5);
await A(p,'annuler');g=(await st(p)).partie;assert(g.pile[0]==id&&g.res[id].n==0);
await A(p,'rouge');const nxt=(await st(p)).partie.pile[0];await A(p,'vert');g=(await st(p)).partie;assert(!g.pile.includes(nxt)&&g.pile.length==4);
await p.reload();await A(p,'reprendre');assert.equal((await st(p)).partie.pile.length,4);
while(1){g=(await st(p)).partie;if(!g)break;if(g.pile.length==1&&g.res[g.pile[0]].n<3){const l=g.pile[0];await A(p,'rouge');assert.equal((await st(p)).partie.pile[0],l)}else await A(p,'vert')}
await p.waitForTimeout(700);await p.screenshot({path:S+'4.png'});let h=(await st(p)).histo[0];assert(h.vus==5&&h.un+h.plus==5);
await A(p,'durs');await A(p,'arreter');await A(p,'stop');
// simulation aléatoire sur chaque son × niveau × position
const r=await p.evaluate(()=>0);let n=0,min=99;
await p.click('[data-son="s"]');await p.click('[data-niv="p"]');await A(p,'go');await p.waitForTimeout(600);await p.screenshot({path:S+'5.png'});
await A(p,'bouche');await p.waitForTimeout(600);await p.screenshot({path:S+'6.png'});await A(p,'animer');await p.waitForTimeout(3500);await A(p,'ferme');assert(await p.$('.jeu'));await A(p,'arreter');await A(p,'pause');
for(const s of await p.$$eval('[data-son]',e=>e.map(x=>x.dataset.son))){await p.click(`[data-son="${s}"]`);for(const v of['m','p']){await p.click(`[data-niv="${v}"]`);for(const q of await p.$$eval('[data-pos]:not([disabled])',e=>e.map(x=>x.dataset.pos))){await p.click(`[data-pos="${q}"]`);n++;const ok=await p.$eval('main',m=>+m.innerText.match(/\((\d+) dispo/)[1]);if(!ok)errs.push(s+v+q);
 await p.click('[data-nb="tous"]')}}await A(p,'bouche');await A(p,'animer');await p.waitForTimeout(80);await A(p,'ferme');await A(p,'accueil')}
console.log('créneaux',n);
// ajout perso + photo
await p.click('[data-son="ɲ"]');await p.click('[data-niv="m"]');await A(p,'banque');await A(p,'ajout');await p.fill('#aj-t','gnocchi');await p.fill('#aj-g','gn');await p.setInputFiles('#aj-f',S+'1.png');await p.waitForSelector('#aj-v img');await A(p,'enreg');await p.waitForSelector('[data-suppr]');
await p.setInputFiles('[data-photo="m:cygne"]',S+'1.png');await p.waitForSelector('[data-orig]');await p.screenshot({path:S+'7.png'});await A(p,'ferme');await p.click('[data-pos="i"]');await A(p,'go');assert((await p.innerHTML('.txt')).includes('<em>gn</em>'));await A(p,'arreter');await A(p,'pause');
await A(p,'histo');await p.waitForTimeout(500);await p.screenshot({path:S+'8.png'});await A(p,'effacer');await A(p,'effacerOui');assert(!(await st(p)));
for(const [k,o,ph] of [['i1',devices['iPhone 13'],'ʃ'],['i2',devices['iPhone 13 landscape'],'ʃ'],['i3',{viewport:{width:360,height:640},colorScheme:'dark'},'ʁ'],['i4',{viewport:{width:1180,height:820}},'k']]){const {defaultBrowserType,...x}=o;p=await mk(x);
 const W=async t=>{const w=await p.evaluate(()=>Math.max(document.documentElement.scrollWidth,...[...document.querySelectorAll('main')].map(m=>m.scrollWidth))-innerWidth);if(w>0)errs.push(k+t+' déborde '+w)};
 await p.screenshot({path:S+k+'a.png'});await W('a');await p.evaluate(()=>document.querySelectorAll('.tile').forEach(e=>{if(e.scrollWidth>e.clientWidth)console.warn('tuile',e.innerText)}));await p.click(`[data-son="${ph}"]`);await W('b');await p.screenshot({path:S+k+'b.png'});if(k!='i1')await p.click('[data-niv="p"]');await A(p,'go');await p.waitForTimeout(600);await W('c');
 for(const q of['r','v']){const bb=await (await p.$('.pt.'+q)).boundingBox();if(bb.width<72||bb.y+bb.height>p.viewportSize().height)errs.push(k+' point '+JSON.stringify(bb))}
 await p.screenshot({path:S+k+'c.png'});await A(p,'bouche');await p.waitForTimeout(600);await p.screenshot({path:S+k+'d.png'})}
console.log('erreurs',errs);await b.close()})().catch(e=>{console.error(e);process.exit(1)})
