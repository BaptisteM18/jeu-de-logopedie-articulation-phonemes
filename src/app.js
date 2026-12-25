/* ===== APPLICATION ===== */
const $=(s,r=document)=>r.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const CLE='biendit.v1';
const DEF={reg:{niv:'m',pos:'i',nb:'10',coul:true,cache:false,hp:true},partie:null,histo:[],photos:{},perso:[]};
let D;try{D={...DEF,...JSON.parse(localStorage.getItem(CLE)||'{}')};D.reg={...DEF.reg,...D.reg}}catch{D=structuredClone(DEF)}
const save=()=>{try{localStorage.setItem(CLE,JSON.stringify(D));return true}catch{return false}};
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const POS={i:'Initiale',m:'Médiane',f:'Finale',t:'Toutes'};
const PETITS=new Set('le la les l un une des de du d à au aux et est sont a ont dans sur sous avec son sa ses mon ma il elle en y j je se s par pour vers près ai suis qui'.split(' '));
const ph=s=>PHONEMES.find(p=>p.s==s);

/* --- Préparation des données : tout vient de la transcription API --- */
// "ch:ʃ a:a t:" -> [{g:'ch',p:['ʃ']},...]
const lire=s=>s.split(' ').map(x=>{const k=x.lastIndexOf(':');return{g:x.slice(0,k),p:x.slice(k+1)?x.slice(k+1).split('+'):[]}});
const positions=(sons,s)=>{const r=new Set();sons.forEach((x,i)=>{if(x==s){if(i==0)r.add('i');if(i==sons.length-1)r.add('f');if(i>0&&i<sons.length-1)r.add('m')}});return r};
const ITEMS={};
for(const [t,api,seg,img] of MOTS){const l=lire(seg);ITEMS['m:'+t]={id:'m:'+t,niv:'m',t,api,seg:[l],img,sons:l.flatMap(x=>x.p)}}
for(const [t,seg,sc] of PHRASES){
  const l=seg.split('|').map(x=>x[0]=='_'?[{g:x.slice(1),p:[]}]:lire(x.replace(/^~/,'')));
  const mots=seg.split('|').filter(x=>x[0]!='_').map(x=>({petit:x[0]=='~',sons:lire(x.replace(/^~/,'')).flatMap(y=>y.p),un:/^~un:/i.test(x)}));
  ITEMS['p:'+t]={id:'p:'+t,niv:'p',t,seg:l,sc,mots};
}
function contient(it,s,pos){
  if(it.perso)return it.s==s&&(pos=='t'||it.pos==pos);
  if(it.niv=='m'){const p=positions(it.sons,s);return pos=='t'?p.size>0:p.has(pos)}
  // phrase : au moins 2 mots avec le son, dont un dans la position choisie (les petits mots ne comptent pas)
  const m=it.mots.filter(w=>w.sons.includes(s)&&(!w.petit||(s=='œ̃'&&w.un)));
  return m.length>1&&(pos=='t'||m.some(w=>positions(w.sons,s).has(pos)));
}
const tous=()=>[...Object.values(ITEMS),...D.perso];
const trouve=id=>ITEMS[id]||D.perso.find(x=>x.id==id);
const banque=(s,niv,pos)=>tous().filter(x=>x.niv==niv&&contient(x,s,pos));

/* --- Rendu des images et du texte --- */
function image(it){
  const ph=D.photos[it.id];
  if(ph)return `<img src="${esc(ph)}" alt="${esc(it.t)}">`;
  if(it.niv=='p')return it.sc?scene(it.sc):'';
  const i=it.img||'';
  return `<svg class="mot" viewBox="0 0 100 100" role="img">${i[0]=='#'?art(i.slice(1)):i.startsWith('n:')?num(+i.slice(2)):EM(i,50,81,84)}</svg>`;
}
function texte(it,s){
  if(it.perso){const k=(it.gr||'').toLowerCase(),t=it.t;if(!k||!D.reg.coul)return esc(t);
    let r='',i=0,j;while((j=t.toLowerCase().indexOf(k,i))>=0){r+=esc(t.slice(i,j))+`<em>${esc(t.slice(j,j+k.length))}</em>`;i=j+k.length}return r+esc(t.slice(i))}
  return it.seg.flat().map(x=>D.reg.coul&&x.p.includes(s)?`<em>${esc(x.g)}</em>`:esc(x.g)).join('');
}
const melange=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

/* --- Voix (facultative) --- */
const voix='speechSynthesis'in window;
function dire(t){try{const u=new SpeechSynthesisUtterance(t);u.lang='fr-FR';u.rate=.8;const v=speechSynthesis.getVoices().filter(v=>/^fr/i.test(v.lang));u.voice=v.find(x=>/fr.FR/i.test(x.lang))||v[0]||null;speechSynthesis.cancel();speechSynthesis.speak(u)}catch{toast('La lecture audio n’est pas disponible ici.')}}

/* --- Petits éléments d'interface --- */
function toast(t){$('.toast')?.remove();const e=document.createElement('div');e.className='toast';e.setAttribute('role','status');e.textContent=t;($('dialog[open]')||document.body).append(e);setTimeout(()=>e.remove(),1700)}
const nav=(g,t,d)=>`<nav><div>${g||''}</div><strong>${t}</strong><div>${d||''}</div></nav>`;
const seg=(n,v,o,off=[])=>`<div class="seg" role="group">${o.map(([k,l])=>`<button data-${n}="${k}" aria-pressed="${k==v}" ${off.includes(k)?'disabled':''}>${l}</button>`).join('')}</div>`;
const inter=(k,l)=>`<label class="row"><span class="g">${l}</span><input type="checkbox" role="switch" class="sw" id="o-${k}" data-opt="${k}" ${D.reg[k]?'checked':''}></label>`;
const IC={bouche:'<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M2 14C6 8 10 6 14 8.500 18 6 22 8 26 14 22 20 18 22 14 22S6 20 2 14Z"/><path d="M2 14Q14 11 26 14 14 18 2 14Z"/></svg>',
 son:'<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11V17H8L14 22V6L8 11Z" fill="currentColor"/><path d="M18 10Q21 14 18 18M21.500 7Q27 14 21.500 21"/></svg>',
 annuler:'<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M10 6L5 11 10 16M5 11H17A6 6 0 0 1 17 23H11"/></svg>'};
const app=$('#app'),dlg=$('#feuille');let choix=null,rafId=0;
const ferme=()=>dlg.close();dlg.addEventListener('close',()=>cancelAnimationFrame(rafId));
dlg.addEventListener('click',e=>{if(e.target==dlg)ferme()});
function feuille(t,h){dlg.innerHTML=`<div class="fh"><h2>${t}</h2><button class="nb" data-a="ferme">OK</button></div><div class="fc">${h}</div>`;if(!dlg.open)dlg.showModal();$('.fc',dlg).scrollTop=0}

/* --- Mascotte : une bulle qui parle, sa bouche passe d'un son à l'autre --- */
const bec=(w,h)=>{const H=h*1.330;return `M${-w} 0C${-w*.9} ${-H} ${w*.9} ${-H} ${w} 0C${w*.9} ${H} ${-w*.9} ${H} ${-w} 0Z`};
const BECS=[[24,14],[24,14],[10,10],[10,10],[28,5],[28,5],[17,20],[17,20],[24,14]].map(x=>bec(...x));
const bulle=()=>`<svg class="bul" viewBox="0 0 240 190" aria-hidden="true"><g font-family="ui-rounded,-apple-system,sans-serif" font-weight="800" fill="#fff"><text x="6" y="58" font-size="30" opacity=".55">ch</text><text x="196" y="34" font-size="34" opacity=".7">ou</text><text x="14" y="126" font-size="24" opacity=".4">r</text><text x="222" y="104" font-size="26" opacity=".45">s</text></g>
<path d="M120 14C172 14 206 48 206 92 206 136 172 168 120 168 110 168 100 167 91 164L52 186 58 146C42 132 34 113 34 92 34 48 68 14 120 14Z" fill="#fff"/><path d="M206 92C206 136 172 168 120 168 110 168 100 167 91 164L52 186 55 166Q74 160 84 152 176 166 206 92Z" fill="#d5e7ff"/>
<circle cx="92" cy="78" r="9" fill="#17233b"/><circle cx="148" cy="78" r="9" fill="#17233b"/><circle cx="95" cy="75" r="3" fill="#fff"/><circle cx="151" cy="75" r="3" fill="#fff"/><ellipse cx="72" cy="102" rx="11" ry="7" fill="#ffb3c4"/><ellipse cx="168" cy="102" rx="11" ry="7" fill="#ffb3c4"/>
<g transform="translate(120 112)"><path d="${BECS[0]}" fill="#7d1a2c" stroke="#e2566a" stroke-width="6" stroke-linejoin="round">${calme?'':`<animate attributeName="d" dur="5s" repeatCount="indefinite" values="${BECS.join(';')}"/>`}</path></g></svg>`;

/* --- Écran 1 : accueil --- */
const ORDRE=[[0,6],[1,6],[2,3],[4,3],[3,2],[6,4],[5,6]]; // famille, nombre de colonnes sur iPad
function teinte(s){const f=s?'f'+ph(s).f:'';app.className=f;dlg.className=f}
function accueil(){
  $('#conf')?.remove();choix=null;teinte();const g=D.partie;
  app.innerHTML=`<main class="home"><header class="hero"><div class="w"><div class="top"><button data-a="histo">Séances</button></div><div class="dit"><h1>Bien dit !</h1><p>Quel son veux-tu travailler ?</p>${g?`<button class="rep" data-a="reprendre">Reprendre « ${esc(ph(g.s).g)} » (${reussis(g)} / ${g.ids.length})</button>`:''}</div>${bulle()}</div></header>
  <div class="w fams">${ORDRE.map(([i,n])=>`<section class="fam f${i}" style="--n:${n}"><h2>${FAMILLES[i]}</h2><div class="grid">${PHONEMES.filter(p=>p.f==i).map(p=>`<button class="tile" data-son="${p.s}"><b${p.g.length>4?' class="lg"':''}>${p.g}</b><span>/${p.s}/</span><span class="im">${image(ITEMS['m:'+p.k])}</span><small>${p.k}</small></button>`).join('')}</div></section>`).join('')}</div></main>`;
}

/* --- Écran 2 : réglages --- */
function reglages(s=choix){
  choix=s;const p=ph(s),r=D.reg,n=k=>banque(s,r.niv,k).length,off=['i','m','f'].filter(k=>!n(k));
  if(off.includes(r.pos))r.pos='t';
  const max=n(r.pos),haut=$('main')?.scrollTop||0,meme=$('[data-ecran=reg]');
  teinte(s);
  app.innerHTML=nav('<button class="nb" data-a="accueil">‹ Sons</button>','Exercice')+`<main data-ecran="reg"><div class="duo">
  <div class="fiche"><div class="tt"><span class="big${p.g.length>4?' lg':''}">${p.g}</span><span><b>/${p.s}/</b><br>comme dans «&nbsp;${p.k}&nbsp;»</span><span class="im">${image(ITEMS['m:'+p.k])}</span></div>
  <button class="vue" data-a="bouche"><span>${face(SONS[s])}</span><span>${profil(SONS[s],s,{son:true})}</span><i>Voir la bouche et la langue ›</i></button></div>
  <div><h3 class="lab">Niveau</h3>${seg('niv',r.niv,[['m','Mots'],['p','Phrases']])}
  <h3 class="lab">Position du son dans le mot</h3>${seg('pos',r.pos,Object.entries(POS),off)}
  ${off.map(k=>`<p class="sub" style="margin:8px 16px 0">${POS[k]} : ${ABSENT[s+':'+k]||'pas de mot adapté.'}</p>`).join('')}
  <h3 class="lab">Nombre ${r.niv=='m'?'de mots':'de phrases'} (${max} disponible${max>1?'s':''})</h3>${seg('nb',r.nb,[['5','5'],['10','10'],['tous','Tous']])}
  <h3 class="lab">Affichage</h3><div class="list">${inter('coul','Colorer le son dans le texte')}${inter('cache','Masquer le texte (enfant non lecteur)')}${voix?inter('hp','Bouton haut-parleur'):''}<button class="row act" data-a="banque"><span class="g">Images et mots personnels</span><span class="chev">›</span></button></div></div></div></main><footer><button class="btn" data-a="go">Commencer</button></footer>`;
  if(meme)$('main').scrollTop=haut;
}

/* --- Écran 3 : jeu et logique de la pile --- */
const reussis=g=>Object.values(g.res).filter(x=>x.ok).length;
let annul=[];
function lancer(ids,s,niv,pos){annul=[];D.partie={s,niv,pos,ids,pile:melange(ids),res:Object.fromEntries(ids.map(i=>[i,{n:0,ok:false}]))};save();jeu()}
function commencer(){const r=D.reg,b=melange(banque(choix,r.niv,r.pos));lancer((r.nb=='tous'?b:b.slice(0,+r.nb)).map(x=>x.id),choix,r.niv,r.pos)}
function repondre(ok){
  const g=D.partie,id=g.pile[0];if(!id)return;
  annul.push(JSON.stringify(g));envol(ok);
  g.pile.shift();g.res[id].n++;
  if(ok)g.res[id].ok=true;
  else{ // remis dans la pile, après au moins 2 autres items quand c'est possible
    const min=Math.min(2,g.pile.length);g.pile.splice(min+(Math.random()*(g.pile.length-min+1)|0),0,id)}
  save();
  if(!g.pile.length)return bilan();
  jeu();toast(ok?['Bravo !','Super !','Bien dit !','Génial !'][Math.random()*4|0]:'On réessaiera !');
}
let montre=false;
// l'ancienne carte s'envole (réussi) ou repasse sous la pile (à redire)
function envol(ok){const c=$('.carte');if(calme||!c)return;const r=c.getBoundingClientRect(),v=c.cloneNode(true);v.className='carte vol '+(ok?'':'non');Object.assign(v.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
  const b=document.createElement('div');b.className=app.className+' '+($('.jeu.mots')?'mots':'');b.setAttribute('aria-hidden','true');b.append(v);document.body.append(b);setTimeout(()=>b.remove(),500)}
function jeu(garde){
  $('#conf')?.remove();
  const g=D.partie;if(!garde)montre=false;
  g.pile=g.pile.filter(trouve);if(!g.pile.length)return bilan();
  const it=trouve(g.pile[0]),k=reussis(g),T=g.ids.length;choix=g.s;teinte(g.s);
  app.innerHTML=nav('<button class="nb" data-a="arreter">Terminer</button>',`${ph(g.s).g} <span class="sub">/${g.s}/</span>`,'<button class="nb" data-a="options">Options</button>')+
  `<main class="jeu ${it.niv=='m'?'mots':''}"><div class="prog">${T<=10?`<i class="pas">${g.ids.map((_,n)=>`<b class="${n<k?'ok':''}"></b>`).join('')}</i>`:`<i><b style="width:${100*k/T}%"></b></i>`}${k} / ${T} réussi${k>1?'s':''}</div>
  <div class="pile p${Math.min(3,g.pile.length)}"><div class="carte"><div class="im">${image(it)}</div>${D.reg.cache&&!montre?`<button class="txt cache" data-a="montrer">Toucher pour voir le texte</button>`:`<div class="txt ${it.niv=='p'?'ph':''}">${texte(it,g.s)}</div>`}</div></div>
  <div class="pts"><button class="pt r" data-a="rouge" aria-label="À réessayer"></button><div class="outils">
  <button class="rond" data-a="annuler" aria-label="Annuler" ${annul.length?'':'disabled'}>${IC.annuler}</button><button class="rond" data-a="bouche" aria-label="Voir la bouche">${IC.bouche}</button>${voix&&D.reg.hp?`<button class="rond" data-a="dire" aria-label="Écouter">${IC.son}</button>`:''}</div>
  <button class="pt v" data-a="vert" aria-label="Réussi"></button></div></main>`;
  if(garde)$('.carte').style.animation='none';
}

/* --- Écran 4 : bilan --- */
let fini=null;
function bilan(){
  $('.toast')?.remove();
  const g=D.partie;const L=g.ids.filter(trouve).map(i=>({it:trouve(i),...g.res[i]}));
  const un=L.filter(x=>x.ok&&x.n==1),plus=L.filter(x=>x.ok&&x.n>1),reste=L.filter(x=>!x.ok&&x.n>0),non=L.filter(x=>!x.ok&&!x.n),vus=L.length-non.length;
  const d=new Date();
  if(vus)D.histo.unshift({d:d.getTime(),s:g.s,niv:g.niv,pos:g.pos,vus,un:un.length,plus:plus.length,reste:reste.length});
  D.histo=D.histo.slice(0,200);fini={...g,durs:[...plus,...reste].map(x=>x.it.id)};D.partie=null;annul=[];save();
  const liste=(t,a)=>a.length?`<h3 class="lab">${t}</h3><div class="list">${a.map(x=>`<div class="row"><span class="im ${x.it.niv=='p'?'sc':''}">${image(x.it)}</span><span class="g">${esc(x.it.t)}</span>${x.n?`<span class="sub">${x.n} essai${x.n>1?'s':''}</span>`:''}</div>`).join('')}</div>`:'';
  const tout=!reste.length&&!non.length;
  const pc=vus?Math.round(100*un.length/vus):0;teinte(g.s);
  app.innerHTML=nav('','Bilan')+`<main class="fin"><div class="w n"><div class="res"><svg class="ring" viewBox="0 0 120 120" role="img" aria-label="${pc} % de réussite au premier essai"><circle cx="60" cy="60" r="50" fill="none" stroke="#ffffff33" stroke-width="13"/>${pc?`<circle cx="60" cy="60" r="50" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" pathLength="100" stroke-dasharray="${pc} 100" transform="rotate(-90 60 60)"/>`:''}<text x="60" y="70" text-anchor="middle">${pc} %</text></svg>
  <div><h1>${tout?'Bravo, tout est réussi !':'Beau travail !'}</h1><p>${ph(g.s).g} /${g.s}/, ${g.niv=='m'?'mots':'phrases'}, position ${POS[g.pos].toLowerCase()}. ${pc} % de réussite au premier essai.</p></div>
  <div class="deux"><span><b>${un.length}</b>du premier coup</span><span><b>${plus.length}</b>après plusieurs essais</span></div></div>
  <div class="stack">${fini.durs.length?`<button class="btn" data-a="durs">Rejouer les ${g.niv=='m'?'mots':'phrases'} difficiles (${fini.durs.length})</button>`:''}<button class="btn ${fini.durs.length?'sec':''}" data-a="encore">Recommencer</button><button class="btn sec" data-a="accueil">Changer de phonème</button></div>
  ${liste('À retravailler',reste)}${liste('Réussis après plusieurs essais',plus)}${liste('Réussis du premier coup',un)}${liste('Pas encore vus',non)}</div></main>`;
  if(tout&&!calme){const c=document.createElement('div');c.id='conf';c.innerHTML=Array.from({length:36},(_,i)=>`<i style="left:${Math.random()*100}%;background:${['#007aff','#34c759','#ffcc00','#ff5fa2','#af52de'][i%5]};animation-delay:${Math.random()*1.200}s"></i>`).join('');document.body.append(c);setTimeout(()=>c.remove(),5000)}
}

/* --- Feuille « bouche » --- */
function dessine(a,b,t,son,rel){const c=mix(a,b,t);$('#lev').innerHTML=face(c);$('#cou').innerHTML=profil(c,choix,{son,relache:rel})}
function bouche(){
  const p=ph(choix),v=!SOURD.includes(p.s),n=NASAL.includes(p.s);
  feuille(`${p.g} <span class="sub">/${p.s}/</span>`,`<div class="sch"><figure><figcaption>Les lèvres</figcaption><div id="lev"></div></figure><figure><figcaption>La langue, vue de côté</figcaption><div id="cou"></div></figure></div>
  <div class="cles"><span><i style="background:#ff4f8b"></i>langue</span><span><i style="background:#0a7aff"></i>air par ${n?(p.f==6?'la bouche et le nez':'le nez'):'la bouche'}</span>${CONTACT[p.s]?'<span><i style="background:#ffd60a"></i>endroit important</span>':''}<span><i style="background:${v?'#ff9500':'#c7c7cc'}"></i>${v?'la gorge vibre':'la gorge ne vibre pas'}</span></div>
  <p class="enf">${p.enfant}</p><button class="btn anim" data-a="animer">Animer</button>
  <h3 class="lab">Repère pour la logopède</h3><div class="card" style="padding:14px 16px;font-size:16px">${p.pro} Voile du palais ${n?'abaissé':'relevé'}.</div>`);
  dessine(REPOS,SONS[p.s],1,true);
}
function animer(){
  cancelAnimationFrame(rafId);const c=SONS[choix],occ='pbtdkgmnɲ'.includes(choix),x={...cfg(LG.x,9,0,135,160,NASAL.includes(choix)?1:0,F.x)};
  // repos -> position du son (-> relâchement -> position du son pour les occlusives)
  const et=[[REPOS,REPOS,500,0],[REPOS,c,1100,0],[c,c,1100,1],...(occ?[[c,x,180,1,1],[x,x,650,1,1],[x,c,600,0]]:[])];
  if(calme){dessine(REPOS,c,0);setTimeout(()=>dlg.open&&$('#lev')&&dessine(REPOS,c,1,true),1200);return}
  let i=0,t0=performance.now(),etat='';
  const pas=t=>{if(!$('#lev')||!dlg.open)return;const [a,b,d,s,r]=et[i],k=Math.min(1,(t-t0)/d),e=k*k*(3-2*k);
    // une étape immobile n'est dessinée qu'une fois, pour laisser vivre l'air et la vibration
    if(a!==b||etat!=i){dessine(a,b,e,s,r);etat=i}
    if(k>=1){i++;t0=t;if(i>=et.length)return dessine(REPOS,c,1,true)}rafId=requestAnimationFrame(pas)};
  rafId=requestAnimationFrame(pas);
}

/* --- Images et mots personnels --- */
let brouillon=null;
function banqueUI(){
  const r=D.reg,L=banque(choix,r.niv,'t'),m=r.niv=='m';brouillon=null;
  feuille('Images et mots personnels',`<p class="sub" style="margin:0 4px 12px">Son /${choix}/, ${m?'mots':'phrases'}. Les photos et les ajouts restent sur cet appareil.</p>
  <div class="list"><button class="row act" data-a="ajout"><span class="g">Ajouter ${m?'un mot':'une phrase'}</span><span class="chev">+</span></button></div>
  <h3 class="lab">${L.length} ${m?'mots':'phrases'}</h3><div class="list">${L.sort((a,b)=>!!b.perso-!!a.perso).map(it=>`<div class="row"><span class="im ${m?'':'sc'}">${image(it)}</span><span class="g">${esc(it.t)}${it.api?`<br><span class="sub">/${it.api}/</span>`:''}</span>${it.perso?`<button class="pill" data-suppr="${esc(it.id)}">Supprimer</button>`:D.photos[it.id]?`<button class="pill" data-orig="${esc(it.id)}">Rétablir</button>`:''}<label class="pill">Photo<input type="file" accept="image/*" data-photo="${esc(it.id)}" aria-label="Photo pour ${esc(it.t)}"></label></div>`).join('')}</div>`);
}
function ajoutUI(){
  const m=D.reg.niv=='m';brouillon=brouillon||{pos:D.reg.pos=='t'?'i':D.reg.pos,img:''};
  feuille(m?'Nouveau mot':'Nouvelle phrase',`<div class="list"><label class="row"><input class="champ" id="aj-t" maxlength="80" placeholder="${m?'Mot':'Phrase'}" aria-label="${m?'Mot':'Phrase'}" autocomplete="off"></label><label class="row"><input class="champ" id="aj-g" maxlength="6" placeholder="Lettres à colorer, par exemple ${esc(ph(choix).g.split(' ')[0])}" aria-label="Lettres à colorer" autocapitalize="off" autocomplete="off"></label></div>
  <h3 class="lab">Position du son /${choix}/ (à l’oreille)</h3>${seg('apos',brouillon.pos,[['i','Initiale'],['m','Médiane'],['f','Finale']])}
  <h3 class="lab">Image</h3><div class="card" style="padding:16px;display:flex;align-items:center;gap:16px"><span class="im" id="aj-v" style="width:96px;height:96px;background:var(--fill);border-radius:16px;overflow:hidden"></span><label class="pill">Choisir une photo<input type="file" accept="image/*" id="aj-f"></label></div>
  <p id="aj-e" role="alert" style="color:var(--son);min-height:24px;margin:12px 4px"></p><div class="stack" style="margin-top:0"><button class="btn" data-a="enreg">Enregistrer</button><button class="btn sec" data-a="banque">Retour</button></div>`);
}
const reduire=f=>new Promise((ok,ko)=>{const u=URL.createObjectURL(f),i=new Image;i.onload=()=>{const k=Math.min(1,560/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.8))};i.onerror=ko;i.src=u});
const PLEIN='Mémoire pleine : supprime d’anciennes photos.';
document.addEventListener('change',async e=>{
  const t=e.target;
  if(t.dataset.opt){D.reg[t.dataset.opt]=t.checked;save();if(D.partie&&$('.jeu'))jeu(true);return}
  if(t.type!='file'||!t.files[0])return;
  let img;try{img=await reduire(t.files[0])}catch{return toast('Cette image ne peut pas être lue.')}
  if(t.id=='aj-f'){if(!brouillon)return;brouillon.img=img;$('#aj-v').innerHTML=`<img src="${img}" alt="">`;return}
  const id=t.dataset.photo,av=D.photos[id];D.photos[id]=img;
  if(!save()){if(av)D.photos[id]=av;else delete D.photos[id];save();return toast(PLEIN)}
  const y=$('.fc',dlg).scrollTop;banqueUI();$('.fc',dlg).scrollTop=y;
});
function enregistrer(){
  const t=$('#aj-t').value.trim(),g=$('#aj-g').value.trim(),err=x=>$('#aj-e').textContent=x;
  if(!t)return err('Écris d’abord le texte.');if(g&&!t.toLowerCase().includes(g.toLowerCase()))return err('Ces lettres ne sont pas dans le texte.');if(!brouillon.img)return err('Choisis une photo.');
  const id='x:'+Date.now();D.perso.push({id,perso:true,niv:D.reg.niv,s:choix,pos:brouillon.pos,t,gr:g});D.photos[id]=brouillon.img;
  if(!save()){D.perso.pop();delete D.photos[id];return err(PLEIN)}banqueUI();
}

/* --- Historique --- */
function histo(){
  feuille('Séances',`${D.histo.length?`<div class="list">${D.histo.map(h=>`<div class="row"><b style="min-width:52px">/${h.s}/</b><span class="g">${h.niv=='m'?'Mots':'Phrases'}, ${POS[h.pos].toLowerCase()}<br><span class="sub">${new Date(h.d).toLocaleDateString('fr-BE',{day:'numeric',month:'long',year:'numeric'})}, ${new Date(h.d).toLocaleTimeString('fr-BE',{hour:'2-digit',minute:'2-digit'})}</span></span><span style="text-align:right"><b>${Math.round(100*h.un/h.vus)} %</b><br><span class="sub">${h.un} / ${h.vus} au 1er essai</span></span></div>`).join('')}</div>`:'<p class="sub" style="padding:24px 4px;text-align:center">Aucune séance pour l’instant. Le bilan de chaque partie apparaîtra ici.</p>'}
  <p class="sub" style="margin:16px 4px">Aucun nom d’enfant n’est demandé ni enregistré. Tout reste sur cet appareil.</p><div class="list"><button class="row danger" data-a="effacer">Tout effacer…</button></div>`);
}
const confirme=(t,p,a,l)=>feuille(t,`<p style="margin:0 4px 16px">${p}</p><div class="stack" style="margin-top:0"><button class="btn" style="background:#d70015" data-a="${a}">${l}</button><button class="btn sec" data-a="ferme">Annuler</button></div>`);

/* --- Actions --- */
const ACTIONS={accueil(){accueil()},ferme,histo,bouche,animer,banque:banqueUI,ajout:ajoutUI,enreg:enregistrer,go:commencer,rouge:()=>repondre(false),vert:()=>repondre(true),
 reprendre:()=>{annul=[];jeu()},montrer(){montre=true;jeu(true)},dire:()=>dire(trouve(D.partie.pile[0]).t),
 annuler(){if(!annul.length)return;D.partie=JSON.parse(annul.pop());save();jeu()},
 options:()=>feuille('Options',`<div class="list">${inter('coul','Colorer le son dans le texte')}${inter('cache','Masquer le texte')}${voix?inter('hp','Bouton haut-parleur'):''}</div>`),
 arreter:()=>feuille('Terminer la séance ?',`<div class="stack" style="margin-top:0"><button class="btn" data-a="stop">Voir le bilan</button><button class="btn sec" data-a="pause">Mettre en pause et revenir aux sons</button></div>`),
 stop(){ferme();if(Object.values(D.partie.res).some(x=>x.n))bilan();else{D.partie=null;save();accueil()}},pause(){ferme();accueil()},
 durs:()=>lancer(fini.durs,fini.s,fini.niv,fini.pos),encore:()=>lancer(fini.ids.filter(trouve),fini.s,fini.niv,fini.pos),
 effacer:()=>confirme('Tout effacer ?','La partie en cours, les réglages, les séances, les photos et les mots ajoutés seront supprimés définitivement.','effacerOui','Tout effacer'),
 effacerOui(){D=structuredClone(DEF);try{localStorage.removeItem(CLE)}catch{}ferme();accueil();toast('Tout est effacé.')}};
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
  if(d.a)return ACTIONS[d.a]();
  if(d.son)return reglages(d.son);
  if(d.niv||d.pos||d.nb){for(const k of['niv','pos','nb'])if(d[k])D.reg[k]=d[k];save();return reglages()}
  if(d.apos){brouillon.pos=d.apos;b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x==b));return}
  if(d.orig){delete D.photos[d.orig];save();return banqueUI()}
  if(d.suppr){D.perso=D.perso.filter(x=>x.id!=d.suppr);delete D.photos[d.suppr];save();return banqueUI()}
});
dlg.addEventListener('close',()=>{if($('[data-ecran=reg]'))reglages()});
if(D.partie&&(!ph(D.partie.s)||!D.partie.pile?.some(trouve)))D.partie=null;
accueil();
