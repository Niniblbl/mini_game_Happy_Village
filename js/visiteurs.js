// Happy Village · Visiteurs : Gribouille le marchand de papiers peints, et la bouteille à la mer
// ---------- Papiers peints ----------
// mur : couleur de fond, mur2 : couleur du motif ; le premier est celui d'origine de la tente (pas en vente)
const PAPIERS={
  'Rayures abricot':{mur:'#ffd3b0',mur2:'#ffbf94',motif:'rayures',prix:0},
  'Rayures menthe':{mur:'#d6f2e4',mur2:'#bfe8d2',motif:'rayures',prix:900},
  'Rayures lavande':{mur:'#ece6ff',mur2:'#d6cbff',motif:'rayures',prix:900},
  'Pois cerise':{mur:'#fff0f0',mur2:'#ff8fa3',motif:'pois',prix:1000},
  'Pois citron':{mur:'#fffbe0',mur2:'#f2d23f',motif:'pois',prix:1000},
  'Vichy bleu':{mur:'#eef4ff',mur2:'#b9cdf5',motif:'carreaux',prix:1100},
  'Cœurs roses':{mur:'#ffe8f0',mur2:'#ff9fc0',motif:'coeurs',prix:1200},
  'Ciel étoilé':{mur:'#2c3e6b',mur2:'#ffe27a',motif:'etoiles',prix:1500},
  'Jardin fleuri':{mur:'#f3f8e6',mur2:'#f7a8c4',motif:'fleurs',prix:1300},
  'Briques':{mur:'#d98a64',mur2:'#c4704c',motif:'briques',prix:1100},
  'Losanges dorés':{mur:'#fff6dc',mur2:'#e9c26e',motif:'losanges',prix:1400},
  'Vagues marines':{mur:'#d9f1f7',mur2:'#8fcbe0',motif:'vagues',prix:1000},
  'Feuillage':{mur:'#e6f2d9',mur2:'#a9cf8a',motif:'feuilles',prix:1000},
  'Nuages doux':{mur:'#dcecff',mur2:'#ffffff',motif:'nuages',prix:1200},
  'Colonnade':{mur:'#efe6d4',mur2:'#e2d6bd',motif:'colonnes',prix:1300}
};
// chaque papier peint devient un objet du sac (on le pose dans la tente)
Object.entries(PAPIERS).forEach(([n,p])=>{ ITEMS['Papier peint '+n]={v:Math.max(100,Math.round(p.prix/4)),c:'papier',papier:n,col:p.mur2}; });

// motif d'un mur (sert aux murs des maisons, de la tente et aux aperçus du marchand)
function dMotif(c,L,Hm,p){
  c.fillStyle=p.mur; c.fillRect(0,0,L,Hm);
  c.save(); c.beginPath(); c.rect(0,0,L,Hm); c.clip(); c.fillStyle=p.mur2; c.strokeStyle=p.mur2;
  const m=p.motif;
  if(m==='rayures') for(let x=0;x<L;x+=24) c.fillRect(x,0,12,Hm);
  if(m==='feuilles') for(let y=10;y<Hm;y+=22) for(let x=(y%44?8:20);x<L;x+=26){ c.beginPath(); c.ellipse(x,y,3.5,6,.6,0,7); c.fill(); }
  if(m==='nuages') for(let y=12;y<Hm;y+=28) for(let x=(y%56?10:28);x<L;x+=44) nuage(c,x,y,6,p.mur2);
  if(m==='colonnes'){ for(let x=24;x<L;x+=64) c.fillRect(x,0,16,Hm); c.fillStyle='#c9a24a'; c.fillRect(0,6,L,4); }
  if(m==='vagues'){ c.lineWidth=3; for(let y=12;y<Hm;y+=16){ c.beginPath(); for(let x=0;x<=L;x+=8) c.lineTo(x,y+Math.sin(x/12)*3); c.stroke(); } }
  if(m==='pois') for(let y=10;y<Hm;y+=20) for(let x=(y%40?10:20);x<L;x+=20){ c.beginPath(); c.arc(x,y,3.5,0,7); c.fill(); }
  if(m==='carreaux'){ c.globalAlpha=.55; for(let x=0;x<L;x+=24) c.fillRect(x,0,12,Hm); for(let y=0;y<Hm;y+=24) c.fillRect(0,y,L,12); c.globalAlpha=1; }
  if(m==='coeurs') for(let y=14;y<Hm;y+=26) for(let x=(y%52?12:25);x<L;x+=26){ coeur(c,x,y,5); c.fill(); }
  if(m==='etoiles') for(let y=9;y<Hm;y+=21) for(let x=(y%42?9:20);x<L;x+=23){ const r=(x*7+y*3)%3?2.2:3.6; c.beginPath(); for(let k=0;k<10;k++){ const a=k*Math.PI/5-Math.PI/2, rr=k%2?r*.45:r; c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr); } c.fill(); }
  if(m==='fleurs') for(let y=13;y<Hm;y+=26) for(let x=(y%52?12:25);x<L;x+=26){ for(let k=0;k<5;k++){ const a=k*1.256; c.beginPath(); c.arc(x+Math.cos(a)*3.2,y+Math.sin(a)*3.2,2.4,0,7); c.fill(); } c.fillStyle='#ffd34d'; c.beginPath(); c.arc(x,y,1.8,0,7); c.fill(); c.fillStyle=p.mur2; }
  if(m==='briques'){ c.lineWidth=2; for(let y=0;y<Hm;y+=14){ c.beginPath(); c.moveTo(0,y); c.lineTo(L,y); c.stroke(); for(let x=(y/14%2?0:16);x<L;x+=32){ c.beginPath(); c.moveTo(x,y); c.lineTo(x,y+14); c.stroke(); } } }
  if(m==='losanges') for(let y=0;y<Hm+16;y+=24) for(let x=(y%48?0:16);x<L+16;x+=32){ c.beginPath(); c.moveTo(x,y-8); c.lineTo(x+7,y); c.lineTo(x,y+8); c.lineTo(x-7,y); c.closePath(); c.fill(); }
  c.restore();
}
// papier peint actuel de la tente
const murTente=()=>({...PIECES.tente, ...(PAPIERS[S.papier]||{})});
function poserPapier(n){
  const ancien=S.papier||'Rayures abricot', nom=ITEMS[n].papier;
  if(nom===ancien){ toast('C\'est déjà ce papier peint !'); return; }
  retirer(n); ajouter('Papier peint '+ancien); S.papier=nom;
  toast(`Nouveau papier peint : ${nom} !`); toast(`L'ancien (${ancien}) est rangé dans ton sac.`); bip(660,.06); bip(990,.1); compter('papiers'); sauver();
}

// ---------- Gribouille, le marchand de passage ----------
const GRIBOUILLE={id:'gribouille',nom:'Gribouille',esp:'raton',corps:'#9aa0a8',visage:'#d5d8dc',masque:'#3d4048'};
// emplacement des marchands de passage, sur la place du marché
const POS_MARCHAND=[(MARCHE.x+1.5)*T, (MARCHE.y+2)*T+20];
const POS_GRIBOUILLE=POS_MARCHAND;
// un seul marchand de passage par jour : Gribouille, Frisette ou personne (on rencontre chacun dès sa première venue)
function marchandDuJour(){
  const j=aujourdhui();
  if(S.gribouilleJour===j) return 'gribouille';
  if(S.frisetteJour===j) return 'frisette';
  if(!S.gribouilleJour) return 'gribouille';
  if(!S.frisetteJour && S.gribouilleJour!==j) return 'frisette';
  const r=hash01('marchand'+j); return r<.35?'gribouille':r<.7?'frisette':null;
}
// passe certains jours (toujours le premier jour où le jeu le connaît), de 9 h à 19 h
const gribouilleLa=()=>{ const h=heure(); return h>=9 && h<19 && marchandDuJour()==='gribouille'; };
// les 5 papiers du jour, tirés au hasard (mais les mêmes toute la journée)
function papiersDuJour(){
  const l=Object.keys(PAPIERS).filter(n=>PAPIERS[n].prix), j=aujourdhui();
  return l.map(n=>[hash01(j+'papier'+n),n]).sort((a,b)=>a[0]-b[0]).slice(0,5).map(x=>x[1]);
}
function dCharrette(){
  const x=POS_GRIBOUILLE[0]+22, y=POS_GRIBOUILLE[1]-4;
  ombre(x+8,y+6,24);
  g.fillStyle='#8a5a36'; g.fillRect(x-14,y-18,44,16);
  g.fillStyle='#6e4520'; g.beginPath(); g.arc(x-6,y,6,0,7); g.arc(x+22,y,6,0,7); g.fill();
  g.fillStyle='#c79a63'; g.beginPath(); g.arc(x-6,y,2.5,0,7); g.arc(x+22,y,2.5,0,7); g.fill();
  // rouleaux de papier peint du jour
  papiersDuJour().forEach((n,i)=>{ const p=PAPIERS[n], rx=x-10+i*8.5, ry=y-28; g.fillStyle=p.mur; g.fillRect(rx,ry,7,14); g.fillStyle=p.mur2; g.fillRect(rx,ry+3,7,3); g.fillRect(rx,ry+9,7,2); g.strokeStyle='rgba(60,40,20,.4)'; g.lineWidth=1; g.strokeRect(rx,ry,7,14); });
}
function dGribouille(){
  dCharrette();
  dAnimal(POS_GRIBOUILLE[0],POS_GRIBOUILLE[1],GRIBOUILLE,0,0);
  if(Math.hypot(POS_GRIBOUILLE[0]-J.x,POS_GRIBOUILLE[1]-J.y)<90){ g.font='700 13px "Baloo 2",sans-serif'; g.textAlign='center'; const w=g.measureText('Gribouille').width+14;
    g.fillStyle='#fff8e6'; g.beginPath(); g.roundRect(POS_GRIBOUILLE[0]-w/2,POS_GRIBOUILLE[1]-62,w,20,10); g.fill(); g.fillStyle='#3b2a1a'; g.fillText('Gribouille',POS_GRIBOUILLE[0],POS_GRIBOUILLE[1]-47); }
}
function ouvrirGribouille(){
  S.gribouilleJour=aujourdhui();
  const liste=papiersDuJour();
  fen.innerHTML=`<button class="ferme" id="b-ferme">Fermer</button><h2>La charrette de Gribouille</h2>
  <p>« Psst ! Je ne fais que passer… J'ai des papiers peints de toute l'île, cinq différents à chaque visite. Pose-les dans ta tente ! » — Tu as <b>${S.ecus}</b> écus.</p><p class="info" aria-live="polite"></p>
  <div class="papiers">${liste.map(n=>`<div class="papier"><canvas width="160" height="96" data-p="${n}"></canvas><span>${n}${S.sac['Papier peint '+n]||S.papier===n?' <small>(déjà à toi)</small>':''}</span><button data-acheter="${n}">${PAPIERS[n].prix} écus</button></div>`).join('')}</div>`;
  fen.querySelectorAll('canvas[data-p]').forEach(cv2=>{ const c=cv2.getContext('2d'); c.scale(2,2); dMotif(c,80,48,PAPIERS[cv2.dataset.p]); });
  fen.style.display='block'; fen.querySelector('#b-ferme').onclick=fermerBoutique; fen.querySelector('#b-ferme').focus();
  fen.querySelectorAll('[data-acheter]').forEach(b=>b.onclick=()=>{ const n=b.dataset.acheter, prix=PAPIERS[n].prix;
    if(S.ecus<prix){ infoFen('Pas assez d\'écus…'); bip(200); return; }
    if(!peutPrendre('Papier peint '+n)){ infoFen('Ton sac est plein ! Vends quelque chose ou range des objets dans un coffre.'); bip(180); return; }
    S.ecus-=prix; ajouter('Papier peint '+n); bip(990); majHud(); sauver(); ouvrirGribouille(); infoFen(`${n} est dans ton sac. Prends-le en main dans ta tente et appuie sur E pour le poser !`); });
}

// ---------- Bouteille à la mer ----------
// petits messages et poèmes, tous signés « Anonyme »
const MESSAGES=[
  'Si tu lis ceci, c\'est que la mer t\'a choisi.\nPasse une douce journée.',
  'J\'ai lancé ce mot un matin de brume.\nJ\'espère qu\'il arrive un jour de soleil.',
  'Les vagues ramènent tout ce qu\'on leur confie.\nMême les sourires.',
  'Petit coquillage,\ngrand océan,\net toi qui lis :\nmerci d\'être là.',
  'Aujourd\'hui, fais une chose lentement.\nJuste une. Tu verras.',
  'Quelqu\'un, quelque part,\npense à toi en souriant.\nPeut-être moi.',
  'Le vent m\'a dit ton nom.\nJe ne l\'ai pas compris,\nmais il était joli.',
  'Une étoile est tombée dans la mer cette nuit.\nSi tu la trouves, garde-la bien.',
  'Bois un thé chaud,\nregarde le ciel,\net laisse les nuages faire le reste.',
  'Il n\'y a pas de petit bonheur.\nIl y a des bonheurs qui prennent peu de place.',
  'J\'ai écrit ce message sur une île très loin.\nOu très près. La mer ne dit jamais.',
  'Les arbres ne se pressent pas pour pousser.\nToi non plus, tu as le temps.',
  'Ce matin, une mouette m\'a volé mon croissant.\nJe lui pardonne. Elle avait l\'air si fière.',
  'Prends soin de tes fleurs,\nde tes amis,\net un peu de toi aussi.',
  'La lune passe tous les soirs\nvérifier que tout le monde dort bien.\nDors bien.',
  'Si tu as perdu quelque chose,\nla mer finit toujours\npar le rendre au rivage.',
  'Bonjour, inconnu !\nJe te souhaite une pêche miraculeuse\net des poches pleines de coquillages.',
  'Le sable garde les pas\njuste le temps qu\'il faut\npour qu\'on se souvienne du chemin.',
  'Chaque vague est une lettre.\nCelle-ci est pour toi.',
  'J\'ai rêvé d\'une île où tout le monde se dit bonjour.\nJe crois que tu y habites.',
  'Une goutte de pluie,\nune goutte de mer,\nau fond c\'est la même chanson.',
  'N\'oublie pas de lever les yeux.\nLe ciel change de tableau toutes les heures.',
  'Si tu trouves cette bouteille,\nremplis-la d\'un vœu\net rends-la aux vagues.',
  'Les lucioles m\'ont appris une chose :\nmême une toute petite lumière\nfait du bien dans le noir.'
];
// une plage où échoue la bouteille aujourd'hui (sable au bord de l'eau, change chaque jour)
const PLAGES=(()=>{ const l=[]; for(let y=1;y<H-1;y++) for(let x=1;x<W-1;x++){ const k=id(x,y); if(sol[k]===1 && !objet[k] && !bati[k] && [[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>sol[id(x+a,y+b)]===0)) l.push(k); } return l; })();
function bouteilleDuJour(){
  if(S.bouteilleJour===aujourdhui() || !PLAGES.length) return -1;
  return PLAGES[Math.floor(hash01('bouteille'+aujourdhui())*PLAGES.length)];
}
function dBouteille(k,t){
  const x=(k%W)*T+16, y=Math.floor(k/W)*T+22+Math.sin(t/500)*1.5;
  g.save(); g.translate(x,y); g.rotate(-.5);
  g.fillStyle='rgba(20,40,20,.18)'; g.beginPath(); g.ellipse(0,6,10,3,0,0,7); g.fill();
  g.fillStyle='rgba(140,210,190,.85)'; g.beginPath(); g.roundRect(-9,-5,16,10,4); g.fill(); g.fillRect(6,-2.5,6,5);
  g.fillStyle='#b07b4f'; g.fillRect(11,-3,3,6);
  g.fillStyle='#fff8e6'; g.fillRect(-6,-2.5,10,5);
  g.fillStyle='rgba(255,255,255,.6)'; g.fillRect(-7,-4,10,1.5);
  g.restore();
  // petit éclat pour qu'on la remarque
  const a=(Math.sin(t/300)+1)/2; g.fillStyle=`rgba(255,255,255,${a*.9})`; g.beginPath(); g.arc(x+8,y-10,2+a*1.5,0,7); g.fill();
}
function lireBouteille(){
  S.bouteilleJour=aujourdhui(); S.lettres=S.lettres||[];
  // un message pas encore lu (on recommence une fois qu'on les a tous lus)
  let reste=MESSAGES.map((_,i)=>i).filter(i=>!S.lettres.includes(i)); if(!reste.length){ S.lettres=[]; reste=MESSAGES.map((_,i)=>i); }
  const i=reste[Math.floor(hash01('lettre'+aujourdhui())*reste.length)]; S.lettres.push(i);
  bip(523,.1,'triangle'); bip(784,.15,'triangle'); compter('bouteilles'); sauver();
  fen.innerHTML=`<button class="ferme" id="b-ferme">Fermer</button><h2>Une bouteille à la mer</h2>
  <div class="lettre"><p>${MESSAGES[i].replace(/\n/g,'<br>')}</p><p class="signe">— Anonyme</p></div>
  <p><small>Une nouvelle bouteille s'échouera demain sur une autre plage.</small></p>`;
  fen.style.display='block'; fen.querySelector('#b-ferme').onclick=fermerBoutique; fen.querySelector('#b-ferme').focus();
}
// agir près de Gribouille ou de la bouteille (renvoie true si on a fait quelque chose)
function agirVisiteurs(fx,fy){
  if(frisetteLa() && (Math.hypot(POS_FRISETTE[0]-fx,POS_FRISETTE[1]-fy)<34 || Math.hypot(POS_FRISETTE[0]+34-fx,POS_FRISETTE[1]-12-fy)<24)){ ouvrirFrisette(); return true; }
  if(gribouilleLa() && (Math.hypot(POS_GRIBOUILLE[0]-fx,POS_GRIBOUILLE[1]-fy)<34 || Math.hypot(POS_GRIBOUILLE[0]+28-fx,POS_GRIBOUILLE[1]-10-fy)<26)){ ouvrirGribouille(); return true; }
  const k=bouteilleDuJour();
  if(k>=0){ const bx=(k%W)*T+16, by=Math.floor(k/W)*T+22; if(Math.hypot(bx-fx,by-fy)<26 || Math.hypot(bx-J.x,by-J.y)<24){ lireBouteille(); return true; } }
  return false;
}

// ---------- Frisette, la coiffeuse de passage ----------
const FRISETTE={id:'frisette',nom:'Frisette',esp:'caniche',corps:'#f6c9d8',visage:'#fff2f6'};
// son salon s'installe sur une case libre près de la place (avec la place pour le fauteuil à sa droite)
const POS_FRISETTE=POS_MARCHAND;
const frisetteLa=()=>{ const h=heure(); return h>=9 && h<19 && marchandDuJour()==='frisette'; };
function dFrisette(){
  const [x,y]=POS_FRISETTE;
  // fauteuil de coiffure et miroir sur pied
  ombre(x+34,y,14); g.fillStyle='#d8434e'; g.beginPath(); g.roundRect(x+24,y-24,20,16,5); g.fill(); g.fillRect(x+22,y-12,24,6); g.fillStyle='#8a8f99'; g.fillRect(x+32,y-6,4,6); g.fillRect(x+27,y-1,14,2);
  g.fillStyle='#8a5a36'; g.fillRect(x+51,y-30,3,30); g.fillStyle='#e9c26e'; g.beginPath(); g.ellipse(x+52.5,y-38,8,11,0,0,7); g.fill(); g.fillStyle='#cfeaf5'; g.beginPath(); g.ellipse(x+52.5,y-38,5.5,8,0,0,7); g.fill(); g.fillStyle='rgba(255,255,255,.7)'; g.fillRect(x+50,y-43,2,6);
  dAnimal(x,y,FRISETTE,0,0);
  if(Math.hypot(x-J.x,y-J.y)<90){ g.font='700 13px "Baloo 2",sans-serif'; g.textAlign='center'; const w=g.measureText('Frisette').width+14;
    g.fillStyle='#fff8e6'; g.beginPath(); g.roundRect(x-w/2,y-64,w,20,10); g.fill(); g.fillStyle='#3b2a1a'; g.fillText('Frisette',x,y-49); }
}
function ouvrirFrisette(){
  S.frisetteJour=aujourdhui(); S.coiffures=S.coiffures||{}; S.couleurs=S.couleurs||{};
  const carte=(type,n,prix,a)=>{ const deja=!prix||a[n], porte=type==='coiffure'?coiffureDe(S.tenue)===n:(S.tenue.cheveux||'Brun')===n;
    return `<div class="papier"><canvas width="96" height="112" data-${type}="${n}"></canvas><span>${n}</span>${porte?'<button disabled>C\'est ta tête !</button>':deja?`<button data-choisir-${type}="${n}">Choisir</button>`:`<button data-acheter-${type}="${n}">${prix} écus</button>`}</div>`; };
  fen.innerHTML=`<button class="ferme" id="b-ferme">Fermer</button><h2>Le salon de Frisette</h2>
  <p>« Bonjour, mon chou ! Je passe sur l'île de temps en temps avec mes ciseaux. Une nouvelle coupe ? Une jolie couleur ? Tout ce que tu achètes t'attend aussi dans ton armoire. » — Tu as <b>${S.ecus}</b> écus.</p><p class="info" aria-live="polite"></p>
  <h3>Coupes</h3><div class="papiers coupes">${Object.keys(COIFFURES).map(n=>carte('coiffure',n,COIFFURES[n],S.coiffures)).join('')}</div>
  <h3>Couleurs</h3><div class="papiers coupes">${Object.keys(COULEURS_CHEVEUX).map(n=>carte('cheveux',n,COULEURS_CHEVEUX[n][1],S.couleurs)).join('')}</div>`;
  fen.querySelectorAll('canvas[data-coiffure]').forEach(c=>apercu(c,{...S.tenue,coiffure:c.dataset.coiffure,chapeau:''}));
  fen.querySelectorAll('canvas[data-cheveux]').forEach(c=>apercu(c,{...S.tenue,cheveux:c.dataset.cheveux,chapeau:''}));
  fen.style.display='block'; fen.querySelector('#b-ferme').onclick=fermerBoutique; fen.querySelector('#b-ferme').focus();
  const appliquer=(type,n,msg)=>{ S.tenue[type]=n; bip(880,.06); bip(1175,.1); majHud(); sauver(); ouvrirFrisette(); infoFen(msg); };
  fen.querySelectorAll('[data-acheter-coiffure],[data-acheter-cheveux]').forEach(b=>b.onclick=()=>{ const type=b.dataset.acheterCoiffure?'coiffure':'cheveux', n=b.dataset.acheterCoiffure||b.dataset.acheterCheveux, prix=type==='coiffure'?COIFFURES[n]:COULEURS_CHEVEUX[n][1];
    if(S.ecus<prix){ infoFen('Pas assez d\'écus…'); bip(200); return; }
    S.ecus-=prix; (type==='coiffure'?S.coiffures:S.couleurs)[n]=1; compter('coiffures'); appliquer(type,n,`Et voilà ! ${type==='coiffure'?'Ta nouvelle coupe : '+n:'Ta nouvelle couleur : '+n.toLowerCase()} . Elle te va à merveille !`.replace(' .','.')); });
  fen.querySelectorAll('[data-choisir-coiffure],[data-choisir-cheveux]').forEach(b=>b.onclick=()=>{ const type=b.dataset.choisirCoiffure?'coiffure':'cheveux', n=b.dataset.choisirCoiffure||b.dataset.choisirCheveux; appliquer(type,n,'Un petit coup de peigne, et voilà !'); });
}
