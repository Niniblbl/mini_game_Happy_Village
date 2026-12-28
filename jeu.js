// Happy Village - logique du jeu (JavaScript pur, Canvas 2D)
{
// ---------- Données ----------
const ITEMS = {
  'Pomme':{v:60,c:'fruit',col:'#e0413b'}, 'Noix de coco':{v:100,c:'fruit',col:'#8a5a33'},
  'Coquillage':{v:30,c:'mer',col:'#f7c7b4'}, 'Conque':{v:120,c:'mer',col:'#f0a77f'}, 'Étoile de mer':{v:90,c:'mer',col:'#f07a52'}, 'Corail':{v:150,c:'mer',col:'#ff6f91'},
  'Sardine':{v:40,c:'poisson',col:'#8fb3c9',hab:'mer',h:[0,24],p:10}, 'Bar':{v:120,c:'poisson',col:'#7d8f9e',hab:'mer',h:[0,24],p:6},
  'Daurade':{v:200,c:'poisson',col:'#e2b74a',hab:'mer',h:[6,18],p:4}, 'Poulpe':{v:350,c:'poisson',col:'#c0607a',hab:'mer',h:[18,30],p:3},
  'Raie':{v:500,c:'poisson',col:'#6c7a86',hab:'mer',h:[16,28],p:1.5}, 'Carpe':{v:90,c:'poisson',col:'#c99a52',hab:'mare',h:[0,24],p:10},
  'Poisson-chat':{v:200,c:'poisson',col:'#5b5246',hab:'mare',h:[17,32],p:4}, 'Brochet':{v:300,c:'poisson',col:'#6f8f4a',hab:'mare',h:[0,24],p:2},
  // poissons de nuit et poissons rares à heure fixe
  'Anguille':{v:400,c:'poisson',col:'#5b6b3a',hab:'mer',h:[20,29],p:4}, 'Calmar':{v:450,c:'poisson',col:'#f0a8b0',hab:'mer',h:[19,29],p:3},
  'Écrevisse':{v:250,c:'poisson',col:'#c8553a',hab:'mare',h:[18,30],p:5},
  'Poisson-lune':{v:1200,c:'poisson',col:'#c3cad3',hab:'mer',h:[10,14],p:.8,rare:1}, 'Poisson lanterne':{v:1500,c:'poisson',col:'#2f4470',hab:'mer',h:[0,4],p:.8,rare:1},
  'Papillon blanc':{v:60,c:'insecte',col:'#ffffff',jour:1,p:10}, 'Papillon bleu':{v:250,c:'insecte',col:'#4aa3ff',jour:1,p:2},
  'Coccinelle':{v:80,c:'insecte',col:'#e23b2e',jour:1,p:6}, 'Libellule':{v:180,c:'insecte',col:'#3fc1a0',jour:1,p:4,mare:1},
  'Luciole':{v:300,c:'insecte',col:'#fff27a',nuit:1,p:8},
  // insectes de nuit et insectes rares à heure fixe
  'Phalène':{v:150,c:'insecte',col:'#d8c9a3',nuit:1,p:8}, 'Grillon':{v:180,c:'insecte',col:'#7a6230',nuit:1,p:6},
  'Scarabée lunaire':{v:1300,c:'insecte',col:'#5fd4ff',nuit:1,p:1.2,h:[22,28],rare:1}, 'Papillon arc-en-ciel':{v:1500,c:'insecte',col:'#ff7aa2',jour:1,p:1.2,h:[12,14],rare:1},
  'Graines':{v:20,c:'graine',col:'#b5874a',prix:80}, 'Lanterne':{v:300,c:'deco',col:'#ffcf5a',prix:600},
  'Banc':{v:200,c:'deco',col:'#a06a3b',prix:400}, 'Théière':{v:500,c:'deco',col:'#7bb6a4'},
  'Plante en pot':{v:500,c:'deco',col:'#4f9a4a'},
  // Fleurs cueillies dans le jardin : on les pose en vase (dehors ou dans la tente) ou on les offre aux habitants
  'Fleur rouge':{v:60,c:'deco',col:'#ff5a6b',fleur:1}, 'Fleur jaune':{v:60,c:'deco',col:'#ffd34d',fleur:1}, 'Fleur blanche':{v:60,c:'deco',col:'#ffffff',fleur:1},
  'Fleur rose':{v:60,c:'deco',col:'#ff8fb1',fleur:1}, 'Fleur violette':{v:60,c:'deco',col:'#b9a3ff',fleur:1}, 'Nénuphar en pot':{v:500,c:'deco',col:'#6fbf4f'},
  // Meubles (m = dessin utilisé, ns = on peut marcher dessus)
  'Lit':{v:600,c:'deco',m:'lit',col:'#7fb6d9',prix:1200}, 'Chaise':{v:150,c:'deco',m:'chaise',col:'#c48a52',prix:300},
  'Armoire':{v:450,c:'deco',m:'armoire',col:'#b07b4f',prix:900}, 'Table':{v:250,c:'deco',m:'table',col:'#d1a06a',prix:500},
  'Tapis':{v:200,c:'deco',m:'tapis',col:'#f2a65a',prix:400,ns:1}, 'Lampe':{v:220,c:'deco',m:'lampe',col:'#ffd27a',prix:450},
  'Étagère':{v:300,c:'deco',m:'etagere',col:'#a0704a',prix:600}, 'Fauteuil':{v:350,c:'deco',m:'fauteuil',col:'#d96f6f',prix:700}
};
// Place occupée au sol (largeur, hauteur en cases) ; 1 x 1 par défaut
const FOOT = {'Lit':[2,2],'Table':[2,1],'Tapis':[2,2],'Armoire':[2,1],'Étagère':[2,1]};
// Heures où chaque habitant est chez lui (on peut alors entrer)
const HORAIRES = {moka:[11,12.5], brioche:[15,16], gaston:[17,18.5]};
const ENCY = Object.keys(ITEMS).filter(n=>['poisson','insecte','mer'].includes(ITEMS[n].c));
const HABITANTS = [
  {id:'moka',nom:'Moka',esp:'herisson',corps:'#8a5a3c',visage:'#ecd0a8',maison:[15,9],toit:'#c9603f',mur:'#f4e2c0',cadeau:'Théière',cadeauTxt:'ma théière',fleur:'Fleur jaune',fleurTxt:'les fleurs jaunes',
   lignes:["Oh, bonjour ! Je viens de préparer du thé à la camomille.","Les journées passent si doucement ici… j'adore ça.","Tu sais que les hérissons ronflent ? Moi, jamais. Enfin… je crois."],
   nuit:["Tu ne dors pas ? Moi non plus. J'aime écouter les vagues."]},
  {id:'brioche',nom:'Brioche',esp:'lapin',corps:'#f3e3c8',visage:'#fff5e6',maison:[27,8],toit:'#6f8fd8',mur:'#fff1dc',cadeau:'Plante en pot',cadeauTxt:'ma plante en pot',fleur:'Fleur rose',fleurTxt:'les fleurs roses',
   lignes:["Coucou ! Tu as vu ? Les papillons sont de sortie !","Je m'entraîne pour faire le tour de l'île en courant. Hop hop !","Un jour, j'aurai le plus beau jardin de l'île. Tu verras !"],
   nuit:["Chut… les lucioles sont sorties. C'est magique, non ?"]},
  {id:'gaston',nom:'Gaston',esp:'grenouille',corps:'#6fbf4f',visage:'#cfeaa9',maison:[31,19],toit:'#3f8f6b',mur:'#e9f1d8',cadeau:'Nénuphar en pot',cadeauTxt:'mon nénuphar en pot',fleur:'Fleur blanche',fleurTxt:'les fleurs blanches',
   lignes:["Croâ… la mare est bien calme aujourd'hui.","Un jour, je pêcherai le brochet géant. Un jour…","Il paraît que les raies sortent en fin de journée. Croâ !"],
   nuit:["La nuit, les poissons-chats viennent près du bord. Croâ…"]}
];
const DEMANDES = [['Pomme',3],['Noix de coco',2],['Coquillage',4],['Étoile de mer',1],['Sardine',2],['Carpe',1],['Papillon blanc',1],['Coccinelle',1],['Conque',1],['Bar',1]];
const TENTE = [22,20], BOUTIQUE = [20,13];
// Vêtements : rangés dans la garde-robe (pas dans le sac), on se change devant l'armoire de sa tente.
const VETEMENTS = {
  'Pull corail':{type:'haut',col:'#ff7a59',prix:0}, 'Pull bleu ciel':{type:'haut',col:'#6fb7ff',prix:350}, 'Pull menthe':{type:'haut',col:'#5fcf9a',prix:350},
  'Pull jaune':{type:'haut',col:'#ffcf3a',prix:350}, 'Pull rose':{type:'haut',col:'#ff9fc0',prix:350}, 'Pull lavande':{type:'haut',col:'#b49cff',prix:350},
  'Pantalon bleu':{type:'bas',col:'#3d5a99',prix:0}, 'Pantalon marron':{type:'bas',col:'#7a5132',prix:300}, 'Pantalon vert':{type:'bas',col:'#3f7a4a',prix:300},
  'Pantalon gris':{type:'bas',col:'#6b6f78',prix:300}, 'Pantalon crème':{type:'bas',col:'#e9dcc0',prix:300}, 'Pantalon bordeaux':{type:'bas',col:'#8a2f45',prix:300},
  'Chapeau de paille':{type:'chapeau',prix:0},
  'Barrette cœur':{type:'chapeau',prix:1500,ami:'brioche',art:'une barrette cœur'}, 'Petit chapeau penché':{type:'chapeau',prix:1500,ami:'moka',art:'un petit chapeau penché'}, 'Bonnet grenouille':{type:'chapeau',prix:1500,ami:'gaston',art:'un bonnet grenouille'}
};
const TYPES_VET = [['haut','Pulls'],['bas','Pantalons'],['chapeau','Chapeaux']];
const ATELIER = [16,24], LAINE = {esp:'mouton',corps:'#fdf6ec',visage:'#f3d9c0'};

// ---------- Aléatoire déterministe ----------
const rng = s => () => { s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
const R = rng(20261218), alea = Math.random;

// ---------- Carte ----------
const T=32, W=48, H=36, id=(x,y)=>y*W+x;
const sol = new Uint8Array(W*H);      // 0 mer, 1 sable, 2 herbe, 3 mare
const objet = new Array(W*H).fill(null);
const bati = new Uint8Array(W*H);
for(let y=0;y<H;y++) for(let x=0;x<W;x++){
  const nx=(x-W/2+.5)/(W*.44), ny=(y-H/2+.5)/(H*.42), a=Math.atan2(ny,nx);
  const r=Math.hypot(nx,ny)*(1+.08*Math.sin(a*3+1)+.05*Math.sin(a*7+2));
  sol[id(x,y)] = r>1?0 : r>.86?1 : 2;
  const px=(x-12)/3.4, py=(y-20)/2.4;
  if(sol[id(x,y)]===2 && px*px+py*py<1) sol[id(x,y)]=3;
}
const batiments = [];
const reserve = new Set();
function poser(x,y,w,h,type,extra){
  batiments.push({x,y,w,h,type,...extra});
  for(let j=y;j<y+h;j++) for(let i=x;i<x+w;i++) bati[id(i,j)]=1;
  for(let j=y-1;j<=y+h+1;j++) for(let i=x-1;i<=x+w;i++) reserve.add(id(i,j));
}
HABITANTS.forEach(h=>poser(h.maison[0],h.maison[1],3,2,'maison',{hab:h}));
poser(TENTE[0],TENTE[1],2,2,'tente');
poser(BOUTIQUE[0],BOUTIQUE[1],4,2,'boutique');
const MUSEE = [25,24];
poser(MUSEE[0],MUSEE[1],4,3,'musee');
poser(ATELIER[0],ATELIER[1],3,2,'atelier');
// Chemins (tente -> boutique, maisons -> place) : calculés ici pour qu'aucun arbre ni rocher ne les bloque
const CHEMINS = [[22,22,24,15], [22,15,24,15], [26,27,24,22], [17,26,24,27], ...HABITANTS.map(h=>[h.maison[0]+1,h.maison[1]+2,24,17])];   // longent la tente au lieu de la traverser
CHEMINS.forEach(([a,b,c,d])=>{
  for(let x=Math.min(a,c);x<=Math.max(a,c);x++) for(let j=-1;j<=1;j++) reserve.add(id(x,b+j));
  for(let y=Math.min(b,d);y<=Math.max(b,d);y++) for(let i=-1;i<=1;i++) reserve.add(id(c+i,y));
});
const libre = (x,y)=>sol[id(x,y)]===2 && !reserve.has(id(x,y)) && !objet[id(x,y)] && !bati[id(x,y)];
const arbres=[];
for(let n=0;n<400 && arbres.length<34;n++){
  const x=1+Math.floor(R()*(W-2)), y=1+Math.floor(R()*(H-2));
  if(!libre(x,y)) continue;
  let ok=true; for(let j=-2;j<=2;j++) for(let i=-2;i<=2;i++){ const o=objet[id(x+i,y+j)]; if(o||sol[id(x+i,y+j)]===3) ok=false; }
  if(!ok) continue;
  objet[id(x,y)]={k:'arbre',i:id(x,y)}; arbres.push(id(x,y));
}
for(let n=0;n<600 && arbres.length<48;n++){
  const x=1+Math.floor(R()*(W-2)), y=1+Math.floor(R()*(H-2)), k=id(x,y);
  if(sol[k]!==1 || objet[k]) continue;
  if([[1,0],[-1,0],[0,1],[0,-1]].some(([i,j])=>sol[id(x+i,y+j)]===0) && R()<.7) continue;
  if(objet[k-1]||objet[k+1]||objet[k-W]||objet[k+W]) continue;
  objet[k]={k:'palmier',i:k}; arbres.push(k);
}
for(let n=0;n<200;n++){
  const x=Math.floor(R()*W), y=Math.floor(R()*H);
  if(libre(x,y) && R()<.5) objet[id(x,y)]={k:'rocher'};
}
const fleursSauvages=[];
for(let n=0;n<90;n++){ const x=Math.floor(R()*W), y=Math.floor(R()*H); if(libre(x,y)) fleursSauvages.push([x*T+6+R()*20, y*T+6+R()*20, ['#fff','#ffd34d','#ff8fb1','#b9a3ff'][Math.floor(R()*4)]]); }

// ---------- État du joueur ----------
let S;
const SAUV='ile-des-pommiers-v1';
const nouvelEtat = () => ({decalage:0, ecus:300, sac:{'Graines':3}, ency:{}, musee:{}, arbres:{}, sol:[], plantes:[], deco:[], tente:[], quetes:{}, amitie:{}, cadeaux:{}, garderobe:{'Pull corail':1,'Pantalon bleu':1,'Chapeau de paille':1}, tenue:{genre:'f',haut:'Pull corail',bas:'Pantalon bleu',chapeau:'Chapeau de paille'}, annonces:{}, fleurJour:{}, jour:'', joueur:[TENTE[0]*T+32, (TENTE[1]+2)*T+20]});
const aujourdhui = () => { const d=new Date(); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); };

// ---------- Canvas ----------
const cv=document.getElementById('jeu'), g=cv.getContext('2d');
let VW=960, VH=600, zoom=1;
const dpr=Math.min(2, window.devicePixelRatio||1);
const fond=document.createElement('canvas'); fond.width=W*T; fond.height=H*T;
const lumiere=document.createElement('canvas');
function redimensionner(){
  const w=innerWidth, h=innerHeight;
  zoom=Math.max(.6, Math.min(2.5, Math.min(w/960, h/600)*1.1));
  VW=Math.round(w/zoom); VH=Math.round(h/zoom);
  cv.width=Math.round(w*dpr); cv.height=Math.round(h*dpr); g.setTransform(dpr*zoom,0,0,dpr*zoom,0,0);
  lumiere.width=VW; lumiere.height=VH;
}
redimensionner(); addEventListener('resize', redimensionner);
const gl=lumiere.getContext('2d');

function dessinerFond(){
  const f=fond.getContext('2d'), r=rng(7);
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){
    const s=sol[id(x,y)], X=x*T, Y=y*T;
    if(s===0){ const pres=[[1,0],[-1,0],[0,1],[0,-1],[2,0],[-2,0],[0,2],[0,-2]].some(([i,j])=>{const a=x+i,b=y+j;return a>=0&&b>=0&&a<W&&b<H&&sol[id(a,b)]!==0;});
      f.fillStyle=pres?'#49c3cf':'#2ba3b8'; f.fillRect(X,Y,T,T); }
    else if(s===1){ f.fillStyle='#f4dc9a'; f.fillRect(X,Y,T,T); f.fillStyle='#e8cb7f'; for(let k=0;k<3;k++) f.fillRect(X+r()*30,Y+r()*30,2,2); }
    else if(s===3){ f.fillStyle='#5cc0dc'; f.fillRect(X,Y,T,T); }
    else { f.fillStyle=(x+y)%2?'#80c560':'#79bd5a'; f.fillRect(X,Y,T,T);
      f.fillStyle='#6aae4d'; for(let k=0;k<2;k++){ const a=X+r()*28, b=Y+r()*28; f.fillRect(a,b,2,5); f.fillRect(a+3,b+1,2,4); } }
  }
  // bords de la mare
  f.strokeStyle='#cfe9a8'; f.lineWidth=3;
  for(let y=0;y<H;y++) for(let x=0;x<W;x++) if(sol[id(x,y)]===3){
    const X=x*T,Y=y*T;
    if(sol[id(x,y-1)]!==3){f.beginPath();f.moveTo(X,Y+1);f.lineTo(X+T,Y+1);f.stroke();}
    if(sol[id(x,y+1)]!==3){f.beginPath();f.moveTo(X,Y+T-1);f.lineTo(X+T,Y+T-1);f.stroke();}
    if(sol[id(x-1,y)]!==3){f.beginPath();f.moveTo(X+1,Y);f.lineTo(X+1,Y+T);f.stroke();}
    if(sol[id(x+1,y)]!==3){f.beginPath();f.moveTo(X+T-1,Y);f.lineTo(X+T-1,Y+T);f.stroke();}
  }
  // chemin de la tente à la boutique et aux maisons
  f.fillStyle='rgba(222,196,130,.75)';
  const chemin=(a,b,c,d)=>{ for(let x=Math.min(a,c);x<=Math.max(a,c);x++) f.fillRect(x*T+8,b*T+8,T-16+8,T-16); for(let y=Math.min(b,d);y<=Math.max(b,d);y++) f.fillRect(c*T+8,y*T+8,T-16,T-16+8); };
  CHEMINS.forEach(c=>chemin(...c));
  fleursSauvages.forEach(([x,y,c])=>{ f.fillStyle=c; for(let k=0;k<5;k++){const a=k*1.256; f.beginPath(); f.arc(x+Math.cos(a)*3,y+Math.sin(a)*3,2.2,0,7); f.fill();} f.fillStyle='#ffcf33'; f.beginPath(); f.arc(x,y,1.6,0,7); f.fill(); });
}
const cotes=[]; for(let y=0;y<H;y++) for(let x=0;x<W;x++) if(sol[id(x,y)]===0 && [[1,0],[-1,0],[0,1],[0,-1]].some(([i,j])=>sol[id(x+i,y+j)]===1)) cotes.push([x,y]);

// ---------- Icônes ----------
function icone(c,n,x,y,s){
  const it=ITEMS[n]; if(!it) return; c.save(); c.translate(x,y); c.scale(s/32,s/32);
  const col=it.col; c.lineWidth=2; c.strokeStyle='rgba(60,40,20,.55)';
  const rond=(a,b,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(a,b,r,0,7);c.fill();c.stroke();};
  if(n==='Pomme'){ rond(16,18,10,col); c.fillStyle='#5aa83c'; c.beginPath(); c.ellipse(20,7,5,2.5,-.5,0,7); c.fill(); c.fillStyle='#fff8'; c.beginPath(); c.arc(12,14,3,0,7); c.fill(); }
  else if(n==='Noix de coco'){ rond(16,17,11,col); c.fillStyle='#4a2f1a'; [[12,12],[18,11],[15,16]].forEach(([a,b])=>{c.beginPath();c.arc(a,b,1.6,0,7);c.fill();}); }
  else if(n==='Anguille'){ c.strokeStyle=col; c.lineWidth=6; c.lineCap='round'; c.beginPath(); c.moveTo(3,20); c.bezierCurveTo(10,8,16,28,29,12); c.stroke(); c.fillStyle='#222'; c.beginPath(); c.arc(27,12,1.5,0,7); c.fill(); }
  else if(n==='Calmar'){ c.fillStyle=col; c.beginPath(); c.moveTo(16,2); c.lineTo(23,16); c.lineTo(9,16); c.closePath(); c.fill(); c.stroke(); c.fillRect(10,15,12,6); for(let k=0;k<5;k++) c.fillRect(9+k*3,20,2,9); c.fillStyle='#222'; c.fillRect(12,16,2,2); c.fillRect(18,16,2,2); }
  else if(n==='Écrevisse'){ c.fillStyle=col; c.beginPath(); c.ellipse(16,19,5,9,0,0,7); c.fill(); c.stroke(); [[-1],[1]].forEach(([d])=>{ c.beginPath(); c.ellipse(16+d*9,7,4,5,d*.4,0,7); c.fill(); c.stroke(); c.fillRect(16+d*4-1,10,2,4); }); c.fillStyle='#222'; c.fillRect(13,12,2,2); c.fillRect(17,12,2,2); }
  else if(n==='Poisson-lune'){ c.fillStyle=col; c.beginPath(); c.ellipse(15,16,10,12,0,0,7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(14,4); c.lineTo(18,0); c.lineTo(20,6); c.fill(); c.beginPath(); c.moveTo(14,28); c.lineTo(18,32); c.lineTo(20,26); c.fill(); c.fillRect(24,13,5,6); c.fillStyle='#222'; c.beginPath(); c.arc(9,13,1.8,0,7); c.fill(); }
  else if(n==='Poisson lanterne'){ c.fillStyle='#fff27a44'; c.beginPath(); c.arc(9,4,6,0,7); c.fill(); c.fillStyle=col; c.beginPath(); c.ellipse(16,19,11,8,0,0,7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(26,19); c.lineTo(31,13); c.lineTo(31,25); c.fill(); c.strokeStyle='#9aa6c0'; c.beginPath(); c.moveTo(11,12); c.quadraticCurveTo(8,4,9,5); c.stroke(); c.fillStyle='#fff27a'; c.beginPath(); c.arc(9,4,2.8,0,7); c.fill(); c.fillStyle='#fff'; c.beginPath(); c.arc(9,18,2.2,0,7); c.fill(); }
  else if(it.c==='poisson'){ c.fillStyle=col; c.beginPath(); c.ellipse(15,16,11,6.5,0,0,7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(25,16); c.lineTo(31,10); c.lineTo(31,22); c.closePath(); c.fill(); c.stroke(); c.fillStyle='#222'; c.beginPath(); c.arc(9,14.5,1.6,0,7); c.fill();
    if(n==='Poulpe'){ c.clearRect(0,0,32,32); rond(16,13,9,col); c.fillStyle=col; for(let k=0;k<4;k++){c.fillRect(8+k*5,18,3,10);} c.fillStyle='#222'; c.fillRect(12,12,2,2); c.fillRect(18,12,2,2); }
    if(n==='Raie'){ c.clearRect(0,0,32,32); c.fillStyle=col; c.beginPath(); c.moveTo(16,6); c.lineTo(30,16); c.lineTo(16,22); c.lineTo(2,16); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(16,22); c.lineTo(17,31); c.strokeStyle=col; c.stroke(); } }
  else if(n==='Coccinelle'){ rond(16,17,9,col); c.fillStyle='#222'; c.beginPath(); c.arc(16,9,4,0,7); c.fill(); [[12,15],[20,15],[13,21],[19,21]].forEach(([a,b])=>{c.beginPath();c.arc(a,b,1.8,0,7);c.fill();}); c.fillRect(15.4,10,1.2,16); }
  else if(n==='Luciole'){ c.fillStyle='#fff6a855'; c.beginPath(); c.arc(16,18,13,0,7); c.fill(); rond(16,18,6,col); c.fillStyle='#5b4a2a'; c.beginPath(); c.ellipse(16,10,3,5,0,0,7); c.fill(); }
  else if(n==='Libellule'){ c.fillStyle='#bdeeff99'; [[-1,8],[1,8]].forEach(([d])=>{c.beginPath();c.ellipse(16+d*8,11,8,3,d*.3,0,7);c.fill();c.beginPath();c.ellipse(16+d*8,17,7,2.5,-d*.3,0,7);c.fill();}); c.fillStyle=col; c.fillRect(14.5,6,3,22); }
  else if(n==='Grillon'){ c.fillStyle=col; c.beginPath(); c.ellipse(16,18,6,10,0,0,7); c.fill(); c.stroke(); c.strokeStyle=col; c.lineWidth=2.5; c.beginPath(); c.moveTo(11,20); c.lineTo(4,14); c.lineTo(3,28); c.moveTo(21,20); c.lineTo(28,14); c.lineTo(29,28); c.moveTo(14,8); c.lineTo(8,1); c.moveTo(18,8); c.lineTo(24,1); c.stroke(); }
  else if(n==='Scarabée lunaire'){ c.fillStyle='#5fd4ff33'; c.beginPath(); c.arc(16,17,15,0,7); c.fill(); rond(16,18,9,col); c.fillStyle='#1f4f7a'; c.beginPath(); c.arc(16,9,4,0,7); c.fill(); c.fillRect(15.4,10,1.2,16); c.fillStyle='#fff8d6'; c.beginPath(); c.arc(20,20,4,0,7); c.fill(); c.fillStyle=col; c.beginPath(); c.arc(22,19,3.4,0,7); c.fill(); }
  else if(n==='Papillon arc-en-ciel'){ [['#ff7aa2',-1,11],['#ffd34d',1,11],['#7fd3ff',-1,21],['#9fe08a',1,21]].forEach(([cc,d,y])=>{ c.fillStyle=cc; c.beginPath(); c.ellipse(16+d*7,y,y<15?7:5,y<15?6:4.5,0,0,7); c.fill(); c.stroke(); }); c.fillStyle='#3b2a1a'; c.fillRect(14.8,7,2.4,20); }
  else if(it.c==='insecte'){ c.fillStyle=col; [[-1],[1]].forEach(([d])=>{c.beginPath();c.ellipse(16+d*7,11,7,6,0,0,7);c.fill();c.stroke();c.beginPath();c.ellipse(16+d*6,21,5,4.5,0,0,7);c.fill();c.stroke();}); c.fillStyle='#3b2a1a'; c.fillRect(14.8,7,2.4,20); }
  else if(n==='Coquillage'){ c.fillStyle=col; c.beginPath(); c.moveTo(16,27); c.lineTo(4,12); c.quadraticCurveTo(16,0,28,12); c.closePath(); c.fill(); c.stroke(); c.strokeStyle='#d99a85'; for(let k=-2;k<=2;k++){c.beginPath();c.moveTo(16,26);c.lineTo(16+k*5,8+Math.abs(k)*2);c.stroke();} }
  else if(n==='Conque'){ c.fillStyle=col; c.beginPath(); c.moveTo(4,22); c.quadraticCurveTo(8,4,26,8); c.quadraticCurveTo(30,22,14,28); c.closePath(); c.fill(); c.stroke(); c.fillStyle='#fde3d3'; c.beginPath(); c.ellipse(17,17,5,7,.6,0,7); c.fill(); }
  else if(n==='Étoile de mer'){ c.fillStyle=col; c.beginPath(); for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5, r=k%2?6:14; c.lineTo(16+Math.cos(a)*r,17+Math.sin(a)*r);} c.closePath(); c.fill(); c.stroke(); }
  else if(n==='Corail'){ c.strokeStyle=col; c.lineWidth=4; c.lineCap='round'; c.beginPath(); c.moveTo(16,29); c.lineTo(16,8); c.moveTo(16,18); c.lineTo(8,10); c.moveTo(16,15); c.lineTo(25,7); c.moveTo(10,12); c.lineTo(6,5); c.stroke(); }
  else if(n==='Graines'){ c.fillStyle='#e9d3a1'; c.beginPath(); c.moveTo(8,10); c.lineTo(24,10); c.lineTo(27,28); c.lineTo(5,28); c.closePath(); c.fill(); c.stroke(); c.fillStyle='#ff8fb1'; c.beginPath(); c.arc(16,19,4,0,7); c.fill(); c.fillStyle=col; c.fillRect(9,7,14,4); }
  else if(n==='Lanterne'){ c.fillStyle='#5b4a3a'; c.fillRect(14,3,4,4); c.fillStyle=col; c.fillRect(9,8,14,16); c.strokeRect(9,8,14,16); c.fillStyle='#5b4a3a'; c.fillRect(7,24,18,4); }
  else if(n==='Banc'){ c.fillStyle=col; c.fillRect(3,12,26,6); c.fillRect(3,20,26,4); c.fillStyle='#5b3a22'; c.fillRect(5,24,3,6); c.fillRect(24,24,3,6); }
  else if(n==='Théière'){ rond(15,19,9,col); c.fillStyle=col; c.fillRect(23,14,7,3); c.fillRect(12,8,6,3); c.strokeStyle='#5c8f81'; c.beginPath(); c.arc(5,19,4,1.6,4.7); c.stroke(); }
  else if(it.fleur){ c.strokeStyle='#4f9a3a'; c.lineWidth=2; c.beginPath(); c.moveTo(16,22); c.lineTo(16,10); c.moveTo(16,18); c.lineTo(10,13); c.moveTo(16,17); c.lineTo(22,12); c.stroke();
    c.fillStyle='#5cae45'; c.beginPath(); c.ellipse(12,17,3,1.6,-.6,0,7); c.fill();
    [[16,8,4.2],[10,12,3.2],[22,11,3.2]].forEach(([a,b,r])=>{ c.fillStyle=col; for(let k=0;k<5;k++){ const an=k*1.256; c.beginPath(); c.arc(a+Math.cos(an)*r*.8,b+Math.sin(an)*r*.8,r*.6,0,7); c.fill(); } c.fillStyle='#ffcf33'; c.beginPath(); c.arc(a,b,r*.4,0,7); c.fill(); });
    c.strokeStyle='rgba(60,40,20,.55)'; c.lineWidth=2; c.fillStyle='#8fc7dd'; c.beginPath(); c.moveTo(11,21); c.lineTo(21,21); c.lineTo(19,30); c.lineTo(13,30); c.closePath(); c.fill(); c.stroke(); }
  else if(n==='Plante en pot'){ c.fillStyle='#c46a3c'; c.fillRect(9,19,14,10); c.fillStyle=col; [[16,9],[11,13],[21,13],[16,15]].forEach(([a,b])=>{c.beginPath();c.ellipse(a,b,4,6,0,0,7);c.fill();}); }
  else if(it.m){ const [fw,fh]=FOOT[n]||[1,1], k=26/(Math.max(fw,fh*1.4)*T); c.translate(16-fw*T*k/2, 30-fh*T*k); c.scale(k,k); MEUBLE[it.m](c,0,0,fw*T,fh*T,col,{}); }
  else if(n==='Nénuphar en pot'){ c.fillStyle='#7aa7c7'; c.fillRect(7,18,18,10); c.fillStyle=col; c.beginPath(); c.arc(16,15,8,0,6); c.lineTo(16,15); c.fill(); c.fillStyle='#ff9fc0'; c.beginPath(); c.arc(16,13,3,0,7); c.fill(); }
  c.restore();
}

// ---------- Meubles ----------
const fonce=(hex,f=.78)=>{ const v=parseInt(hex.slice(1),16); return `rgb(${(v>>16)*f|0},${((v>>8)&255)*f|0},${(v&255)*f|0})`; };
const rr=(c,x,y,w,h,r)=>{ c.beginPath(); c.roundRect(x,y,w,h,r); };
const coeur=(c,cx,cy,s)=>{ c.beginPath(); c.moveTo(cx,cy+s*.5); c.bezierCurveTo(cx-s*1.1,cy-s*.1,cx-s*.5,cy-s*.85,cx,cy-s*.35); c.bezierCurveTo(cx+s*.5,cy-s*.85,cx+s*1.1,cy-s*.1,cx,cy+s*.5); c.closePath(); };
const nuage=(c,x,y,s,col)=>{ c.fillStyle=col; [[-.5,0,.42],[0,-.22,.55],[.55,0,.4],[0,.12,.42]].forEach(([a,b,r])=>{ c.beginPath(); c.arc(x+a*s,y+b*s,r*s,0,7); c.fill(); }); };
const MEUBLE = {
  lit(c,x,y,w,h,col,o){
    c.fillStyle='#8a5a3c'; rr(c,x+3,y-14,w-6,20,6); c.fill();
    if(o.coeur){ c.fillStyle=col; coeur(c,x+w/2,y-5,9); c.fill(); }
    c.fillStyle='#a8744a'; c.fillRect(x+3,y+2,w-6,h-4);
    c.fillStyle='#fffaf0'; c.fillRect(x+6,y+4,w-12,h-10);
    c.fillStyle='#ffffff'; rr(c,x+w/2-15,y+7,30,12,6); c.fill();
    c.fillStyle=col; c.fillRect(x+6,y+h*.42,w-12,h*.58-6);
    c.fillStyle=fonce(col,.88); c.fillRect(x+6,y+h*.42,w-12,5);
    if(o.coeur){ c.fillStyle='#fff'; [[.3,.66],[.7,.66],[.5,.82]].forEach(([a,b])=>{ coeur(c,x+w*a,y+h*b,6); c.fill(); }); }
  },
  chaise(c,x,y,w,h,col){
    const m=x+w/2; c.fillStyle=fonce(col,.7); c.fillRect(m-10,y+10,3,h-12); c.fillRect(m+7,y+10,3,h-12);
    c.fillStyle=fonce(col,.85); rr(c,m-11,y-16,22,20,4); c.fill();
    c.fillStyle=col; rr(c,m-12,y+2,24,11,4); c.fill();
  },
  armoire(c,x,y,w,h,col){
    c.fillStyle=fonce(col,.75); rr(c,x+2,y-38,w-4,h+36,4); c.fill();
    c.fillStyle=col; c.fillRect(x+6,y-34,w/2-8,h+26); c.fillRect(x+w/2+2,y-34,w/2-8,h+26);
    c.fillStyle='#f2d38a'; c.beginPath(); c.arc(x+w/2-6,y-8,2.5,0,7); c.arc(x+w/2+6,y-8,2.5,0,7); c.fill();
  },
  table(c,x,y,w,h,col,o){
    c.fillStyle=fonce(col,.65); c.fillRect(x+7,y+6,4,h-6); c.fillRect(x+w-11,y+6,4,h-6);
    c.fillStyle=fonce(col,.85); rr(c,x+2,y-2,w-4,14,4); c.fill();
    c.fillStyle=col; rr(c,x+2,y-6,w-4,12,4); c.fill();
    const m=x+w/2;
    if(o.theiere){ c.fillStyle='#7bb6a4'; c.beginPath(); c.arc(m-6,y-12,7,0,7); c.fill(); c.fillRect(m+1,y-15,6,2.5); c.fillRect(m-9,y-21,6,3);
      c.fillStyle='#fff'; [m+12,m+20].forEach(a=>{ c.beginPath(); c.arc(a,y-8,3.5,0,7); c.fill(); }); }
    if(o.gateau){ c.fillStyle='#ffc1d3'; c.fillRect(m-11,y-18,22,12); c.fillStyle='#fff'; c.fillRect(m-11,y-20,22,4); c.fillStyle='#e0413b'; c.beginPath(); c.arc(m,y-22,3,0,7); c.fill(); }
    if(o.bocal){ c.fillStyle='rgba(150,220,245,.8)'; c.beginPath(); c.arc(m,y-14,10,0,7); c.fill(); c.fillStyle='#ff8a3d'; c.beginPath(); c.ellipse(m+1,y-13,4,2.5,0,0,7); c.fill(); c.beginPath(); c.moveTo(m+4,y-13); c.lineTo(m+8,y-16); c.lineTo(m+8,y-10); c.fill(); }
  },
  tapis(c,x,y,w,h,col,o){
    c.fillStyle=col;
    if(o.coeur){ coeur(c,x+w/2,y+h*.45,Math.min(w,h)*.62); c.fill(); c.strokeStyle='rgba(255,255,255,.7)'; c.lineWidth=3; coeur(c,x+w/2,y+h*.45,Math.min(w,h)*.48); c.stroke(); return; }
    if(o.rond){ c.beginPath(); c.ellipse(x+w/2,y+h/2,w/2-2,h/2-2,0,0,7); c.fill(); c.strokeStyle=fonce(col,.8); c.lineWidth=3; c.beginPath(); c.ellipse(x+w/2,y+h/2,w/2-9,h/2-9,0,0,7); c.stroke(); return; }
    rr(c,x+3,y+3,w-6,h-6,8); c.fill(); c.strokeStyle='rgba(255,255,255,.6)'; c.lineWidth=2; rr(c,x+8,y+8,w-16,h-16,5); c.stroke();
    if(o.vagues){ c.strokeStyle='rgba(255,255,255,.75)'; for(let j=1;j<4;j++){ c.beginPath(); for(let i=0;i<=8;i++){ const a=x+10+i*(w-20)/8, b=y+j*h/4+Math.sin(i*1.6)*3; i?c.lineTo(a,b):c.moveTo(a,b); } c.stroke(); } }
  },
  lampe(c,x,y,w,h,col,o){
    const m=x+w/2; c.fillStyle='#8a6a4a'; c.fillRect(m-7,y+h-9,14,5); c.fillRect(m-1.5,y-12,3,h-4);
    if(o.nuage){ nuage(c,m,y-18,14,col); return; }
    c.fillStyle=col; c.beginPath(); c.moveTo(m-12,y-8); c.lineTo(m+12,y-8); c.lineTo(m+7,y-26); c.lineTo(m-7,y-26); c.closePath(); c.fill();
  },
  etagere(c,x,y,w,h,col){
    c.fillStyle=fonce(col,.75); rr(c,x+2,y-38,w-4,h+36,4); c.fill();
    const livres=['#e0413b','#4aa3ff','#ffd34d','#6fbf4f','#c0607a','#ff9b6a'];
    for(let k=0;k<3;k++){ c.fillStyle=fonce(col,.55); c.fillRect(x+6,y-34+k*15,w-12,12);
      for(let i=0;i<(w-14)/6;i++){ c.fillStyle=livres[(i*2+k)%6]; c.fillRect(x+7+i*6,y-33+k*15+(i%3?1:3),5,(i%3?10:8)); } }
  },
  fauteuil(c,x,y,w,h,col){
    c.fillStyle=fonce(col,.8); rr(c,x+2,y-12,w-4,h+8,9); c.fill();
    c.fillStyle=col; rr(c,x+7,y-2,w-14,h-8,6); c.fill();
    c.fillStyle=fonce(col,.9); rr(c,x+1,y-2,8,h-4,4); c.fill(); rr(c,x+w-9,y-2,8,h-4,4); c.fill();
  },
  plante(c,x,y,w,h){
    const m=x+w/2; c.fillStyle='#c46a3c'; c.fillRect(m-8,y+h-16,16,13); c.fillStyle='#a8552e'; c.fillRect(m-9,y+h-18,18,4);
    c.fillStyle='#4f9a4a'; [[0,-28,5,10],[-8,-20,5,9],[8,-20,5,9],[-4,-12,5,8],[5,-12,5,8]].forEach(([a,b,rx,ry])=>{ c.beginPath(); c.ellipse(m+a,y+h+b,rx,ry,a*.05,0,7); c.fill(); });
  },
  aquarium(c,x,y,w,h){
    c.fillStyle='#6b4a2a'; c.fillRect(x+3,y+4,w-6,h-6);
    c.fillStyle='rgba(120,210,235,.9)'; c.fillRect(x+5,y-26,w-10,30); c.strokeStyle='#e8f6fb'; c.lineWidth=2; c.strokeRect(x+5,y-26,w-10,30);
    c.fillStyle='#3f9f5a'; [[12,-4],[w-16,-4]].forEach(([a,b])=>{ c.beginPath(); c.ellipse(x+a,y+b-6,3,9,0,0,7); c.fill(); });
    [['#ff8a3d',w*.35,-14],['#ffd34d',w*.62,-8],['#ff6f91',w*.5,-20]].forEach(([col,a,b])=>{ c.fillStyle=col; c.beginPath(); c.ellipse(x+a,y+b,5,3,0,0,7); c.fill(); c.beginPath(); c.moveTo(x+a+4,y+b); c.lineTo(x+a+8,y+b-3); c.lineTo(x+a+8,y+b+3); c.fill(); });
    c.fillStyle='rgba(255,255,255,.8)'; [[.3,-22],[.33,-17]].forEach(([a,b])=>{ c.beginPath(); c.arc(x+w*a,y+b,1.8,0,7); c.fill(); });
  },
  nenuphar(c,x,y,w,h){ icone(c,'Nénuphar en pot',x+2,y-10,w-4); },
  vide(){},
  // Vitrines du musée : aquarium (poissons), cloche de verre (insectes), socle (trésors de la mer)
  vitrine(c,x,y,w,h,col,o){
    const donne=S.musee && S.musee[o.n];
    if(o.cat==='poisson'){ c.fillStyle='#6b4a2a'; c.fillRect(x+2,y+8,w-4,h-10); c.fillStyle='rgba(120,210,235,.85)'; c.fillRect(x+1,y-16,w-2,26); c.strokeStyle='#e8f6fb'; c.lineWidth=2; c.strokeRect(x+1,y-16,w-2,26); }
    else if(o.cat==='insecte'){ c.fillStyle='#8a5a3c'; c.fillRect(x+3,y+4,w-6,h-6); c.fillStyle='rgba(225,245,255,.55)'; c.beginPath(); c.arc(x+w/2,y+4,13,Math.PI,0); c.fill(); c.strokeStyle='rgba(255,255,255,.9)'; c.lineWidth=1.5; c.stroke(); }
    else { c.fillStyle='#d9d2c3'; c.fillRect(x+6,y+2,w-12,h-4); c.fillStyle='#ebe5d8'; c.fillRect(x+3,y-2,w-6,6); }
    if(donne) icone(c,o.n,x+4,o.cat==='mer'?y-24:y-14,w-8);
    else { c.fillStyle='rgba(59,42,26,.45)'; c.font='800 14px "Baloo 2",sans-serif'; c.textAlign='center'; c.fillText('?',x+w/2,y+(o.cat==='mer'?-6:2)); }
  }
};
// Décorations murales (coordonnées en cases dans la zone du mur)
const MURAL = {
  plaque(c,x,y,o){ c.font='800 15px "Baloo 2",sans-serif'; const w=c.measureText(o.txt).width+28; c.fillStyle='#c9a24a'; c.beginPath(); c.roundRect(x,y,w,30,6); c.fill();
    c.fillStyle='#fff8e6'; c.beginPath(); c.roundRect(x+3,y+3,w-6,24,4); c.fill(); c.fillStyle='#3b2a1a'; c.textAlign='left'; c.fillText(o.txt,x+14,y+21); },
  cadre(c,x,y,o){ c.fillStyle=o.col||'#e9c890'; c.fillRect(x,y,34,26); c.fillStyle=o.poisson?'#7fd3ee':'#bfe6f5'; c.fillRect(x+4,y+4,26,18);
    if(o.poisson){ c.fillStyle='#ff8a3d'; c.beginPath(); c.ellipse(x+16,y+13,7,4,0,0,7); c.fill(); c.beginPath(); c.moveTo(x+22,y+13); c.lineTo(x+27,y+9); c.lineTo(x+27,y+17); c.fill(); }
    else { c.fillStyle='#7cc25d'; c.beginPath(); c.moveTo(x+4,y+22); c.lineTo(x+14,y+10); c.lineTo(x+22,y+18); c.lineTo(x+30,y+12); c.lineTo(x+30,y+22); c.fill(); } },
  fenetre(c,x,y){ c.fillStyle='#fff8e6'; c.fillRect(x,y,46,34); c.fillStyle='#9fd6ea'; c.fillRect(x+4,y+4,38,26); c.fillStyle='#fff8e6'; c.fillRect(x+21,y+4,4,26); c.fillRect(x+4,y+15,38,4); nuage(c,x+12,y+10,6,'#fff'); },
  horloge(c,x,y){ c.fillStyle='#8a5a3c'; c.beginPath(); c.arc(x+14,y+14,14,0,7); c.fill(); c.fillStyle='#fff8e6'; c.beginPath(); c.arc(x+14,y+14,11,0,7); c.fill();
    const hh=heure(), a=(hh%12)/12*Math.PI*2, b=(hh%1)*Math.PI*2; c.strokeStyle='#3b2a1a'; c.lineWidth=2;
    c.beginPath(); c.moveTo(x+14,y+14); c.lineTo(x+14+Math.sin(a)*6,y+14-Math.cos(a)*6); c.moveTo(x+14,y+14); c.lineTo(x+14+Math.sin(b)*9,y+14-Math.cos(b)*9); c.stroke(); },
  nuage(c,x,y){ nuage(c,x+16,y+14,16,'#ffffff'); },
  coeur(c,x,y){ c.fillStyle='#ff7aa2'; coeur(c,x+16,y+16,16); c.fill(); c.fillStyle='#ffd0de'; coeur(c,x+16,y+16,9); c.fill(); },
  arcenciel(c,x,y){ c.lineWidth=5; ['#ff8fa3','#ffc27a','#fff08a','#9fe0a8','#9fc8ff','#c9a8ff'].forEach((col,i)=>{ c.strokeStyle=col; c.beginPath(); c.arc(x+40,y+40,36-i*5,Math.PI,0); c.stroke(); }); nuage(c,x+6,y+38,9,'#fff'); nuage(c,x+74,y+38,9,'#fff'); },
  canne(c,x,y){ c.strokeStyle='#8a5a3c'; c.lineWidth=4; c.lineCap='round'; c.beginPath(); c.moveTo(x,y+48); c.lineTo(x+60,y+6); c.stroke();
    c.strokeStyle='rgba(255,255,255,.9)'; c.lineWidth=1; c.beginPath(); c.moveTo(x+60,y+6); c.lineTo(x+64,y+40); c.stroke(); c.fillStyle='#ff5a4b'; c.beginPath(); c.arc(x+64,y+42,3.5,0,7); c.fill(); c.fillStyle='#5b5b5b'; c.beginPath(); c.arc(x+12,y+40,5,0,7); c.fill(); },
  hublot(c,x,y){ c.fillStyle='#c9a24a'; c.beginPath(); c.arc(x+20,y+20,20,0,7); c.fill(); c.fillStyle='#3fa7c9'; c.beginPath(); c.arc(x+20,y+20,14,0,7); c.fill();
    c.fillStyle='#ffd34d'; c.beginPath(); c.ellipse(x+18,y+22,5,3,0,0,7); c.fill(); c.fillStyle='rgba(255,255,255,.6)'; c.beginPath(); c.arc(x+14,y+14,4,0,7); c.fill(); }
};
const PIECES = {
  musee:{nom:'Musée de l\'île', w:20, h:12, mur:'#3f6f5a', mur2:'#4a7e67', motif:'colonnes', sol:'#efe8da', sol2:'#e4dbc9', plinthe:'#c9a24a',
    meubles:[], murs:[{t:'plaque',x:2.2,y:.55,txt:'Poissons'},{t:'plaque',x:8.3,y:.55,txt:'Trésors de la mer'},{t:'plaque',x:14.2,y:.55,txt:'Insectes'}]},
  tente:{nom:'Ta tente', mur:'#ffd3b0', mur2:'#ffbf94', motif:'rayures', sol:'#e9d2a2', sol2:'#e0c592', plinthe:'#c98a5a', meubles:[], murs:[]},
  moka:{nom:'Chez Moka', mur:'#dbe9c9', mur2:'#b9d49e', motif:'feuilles', sol:'#bf9466', sol2:'#b2875a', plinthe:'#7a5132',
    meubles:[
      {t:'etagere',x:0,y:2,w:2,h:1,col:'#8a5a3c',d:'Des livres sur les plantes et le thé. Moka les a tous lus.'},
      {t:'fauteuil',x:2,y:3,w:1,h:1,col:'#7a9a5a',d:'Le fauteuil préféré de Moka. Il est encore tout chaud.'},
      {t:'tapis',x:3,y:4,w:5,h:3,col:'#d98b5f',o:{rond:1},ns:1},
      {t:'table',x:4,y:5,w:2,h:1,col:'#a06a3b',o:{theiere:1},d:'Une théière de camomille, encore tiède.'},
      {t:'chaise',x:6,y:5,w:1,h:1,col:'#a06a3b'},
      {t:'lampe',x:8,y:2,w:1,h:1,col:'#ffcf7a'},
      {t:'lit',x:9,y:2,w:2,h:2,col:'#8fb37a',d:'Un lit douillet avec une couverture tricotée main.'},
      {t:'plante',x:11,y:2,w:1,h:1},{t:'plante',x:0,y:8,w:1,h:1},{t:'plante',x:11,y:7,w:1,h:1}],
    murs:[{t:'cadre',x:3.3,y:.5,col:'#e9c890'},{t:'fenetre',x:5.3,y:.4},{t:'horloge',x:7.6,y:.6}]},
  brioche:{nom:'Chez Brioche', mur:'#ffe3ee', mur2:'#ffffff', motif:'nuages', sol:'#fff3f7', sol2:'#ffe6ef', plinthe:'#f2a7c1',
    meubles:[
      {t:'lit',x:0,y:2,w:2,h:2,col:'#ff9fc0',o:{coeur:1},d:'Un lit rose couvert de cœurs. Tout doux !'},
      {t:'armoire',x:2,y:2,w:2,h:1,col:'#ffd0e2',d:'Pleine de rubans et de chaussettes à cœurs.'},
      {t:'tapis',x:4,y:4,w:4,h:3,col:'#ffb3cc',o:{coeur:1},ns:1},
      {t:'table',x:9,y:3,w:2,h:1,col:'#ffffff',o:{gateau:1},d:'Un gâteau aux fraises. Brioche en garde une part pour toi !'},
      {t:'chaise',x:9,y:4,w:1,h:1,col:'#ffb0c8'},{t:'chaise',x:10,y:4,w:1,h:1,col:'#b8dcff'},
      {t:'lampe',x:11,y:2,w:1,h:1,col:'#fff7c2',o:{nuage:1},d:'Une lampe nuage qui brille tout doucement.'},
      {t:'plante',x:11,y:8,w:1,h:1}],
    murs:[{t:'nuage',x:1.4,y:.6},{t:'arcenciel',x:4.8,y:.25},{t:'coeur',x:8.2,y:.6},{t:'nuage',x:10.1,y:.4}]},
  gaston:{nom:'Chez Gaston', mur:'#c9ebf3', mur2:'#9fd3e3', motif:'vagues', sol:'#dccda5', sol2:'#d0c096', plinthe:'#5b8fa3',
    meubles:[
      {t:'aquarium',x:0,y:2,w:2,h:1,d:'Un aquarium plein de petits poissons. Gaston leur parle le soir.'},
      {t:'etagere',x:2,y:2,w:2,h:1,col:'#5b8fa3',d:'Des livres de pêche et une collection de coquillages.'},
      {t:'chaise',x:4,y:3,w:1,h:1,col:'#8a6a4a'},
      {t:'table',x:5,y:3,w:2,h:1,col:'#8a6a4a',o:{bocal:1},d:'Un bocal avec Bulle, le poisson rouge de Gaston.'},
      {t:'tapis',x:4,y:4,w:4,h:3,col:'#5cb4d6',o:{vagues:1},ns:1},
      {t:'lit',x:10,y:2,w:2,h:2,col:'#6fbf4f',d:'Un lit vert nénuphar. Croâ !'},
      {t:'nenuphar',x:8,y:7,w:1,h:1},{t:'plante',x:0,y:8,w:1,h:1}],
    murs:[{t:'canne',x:3.3,y:.15},{t:'hublot',x:6.3,y:.45},{t:'cadre',x:8.5,y:.55,col:'#9fd6ea',poisson:1}]}
};
{ const m=PIECES.musee.meubles, pos={poisson:[], insecte:[], mer:[[9,3],[10,3],[9,5],[10,5]]};
  for(const y of [3,5,7,9]) for(const x of [1,3,5,7]) pos.poisson.push([x,y]);
  for(const y of [3,5,7,9]) for(const x of [12,14,16,18]) pos.insecte.push([x,y]);
  ['poisson','insecte','mer'].forEach(cat=>ENCY.filter(n=>ITEMS[n].c===cat).forEach((n,i)=>{ const [x,y]=pos[cat][i]; m.push({t:'vitrine',x,y,w:1,h:1,o:{cat,n}}); }));
  m.push({t:'vide',x:11,y:8,w:1,h:1}); }   // place de Plume, la conservatrice
const PLUME={id:'plume',nom:'Plume',esp:'chouette',corps:'#8a7560',visage:'#efe2c8',x:11.5*T,y:9*T-2,dir:0,pas:0};
let PW=12, PH=10, PD=5;   // pièce : largeur, hauteur (murs sur les 2 premières rangées), 1re colonne de la porte (2 cases, en bas au milieu)

// ---------- Dessin des éléments ----------
function ombre(x,y,r){ g.fillStyle='rgba(20,40,20,.22)'; g.beginPath(); g.ellipse(x,y,r,r*.4,0,0,7); g.fill(); }
function dArbre(k){
  const x=(k%W)*T+16, y=Math.floor(k/W)*T+28, st=S.arbres[k]||{n:3};
  ombre(x,y,15); g.fillStyle='#7a5132'; g.fillRect(x-4,y-18,8,18);
  g.fillStyle='#3f8f3a'; g.beginPath(); g.arc(x,y-34,20,0,7); g.fill();
  g.fillStyle='#4fa847'; g.beginPath(); g.arc(x-8,y-38,13,0,7); g.arc(x+8,y-40,12,0,7); g.fill();
  g.fillStyle='#66bd56'; g.beginPath(); g.arc(x-4,y-44,8,0,7); g.fill();
  const pos=[[-10,-30],[9,-34],[-1,-46]];
  for(let i=0;i<st.n;i++){ g.fillStyle='#e0413b'; g.beginPath(); g.arc(x+pos[i][0],y+pos[i][1],4.5,0,7); g.fill(); }
}
function dPalmier(k){
  const x=(k%W)*T+16, y=Math.floor(k/W)*T+28, st=S.arbres[k]||{n:3};
  ombre(x+4,y,13); g.strokeStyle='#9c6b3f'; g.lineWidth=7; g.lineCap='round';
  g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x+2,y-24,x+8,y-44); g.stroke();
  g.fillStyle='#3e9a4c';
  for(let a=0;a<6;a++){ const an=a*Math.PI/3+.3; g.beginPath(); g.ellipse(x+8+Math.cos(an)*13,y-46+Math.sin(an)*7,14,4.5,an,0,7); g.fill(); }
  for(let i=0;i<Math.min(st.n,2);i++){ g.fillStyle='#8a5a33'; g.beginPath(); g.arc(x+4+i*8,y-40,4.5,0,7); g.fill(); }
}
function dRocher(k){ const x=(k%W)*T+16, y=Math.floor(k/W)*T+26; ombre(x,y,13); g.fillStyle='#9aa1a6'; g.beginPath(); g.ellipse(x,y-7,14,10,0,0,7); g.fill(); g.fillStyle='#b9c0c4'; g.beginPath(); g.ellipse(x-4,y-11,6,4,0,0,7); g.fill(); }
function dBatiment(b,nuit){
  const X=b.x*T, Y=b.y*T, w=b.w*T, h=b.h*T;
  if(b.type==='maison'){
    ombre(X+w/2,Y+h,w/2);
    g.fillStyle=b.hab.mur; g.fillRect(X+6,Y+10,w-12,h-10);
    g.fillStyle=b.hab.toit; g.beginPath(); g.moveTo(X-2,Y+18); g.lineTo(X+w/2,Y-22); g.lineTo(X+w+2,Y+18); g.closePath(); g.fill();
    g.fillStyle='#7a5132'; g.fillRect(X+w/2-9,Y+h-28,18,28);
    g.fillStyle=nuit>.25?'#ffd56b':'#9fd6ea'; g.fillRect(X+14,Y+26,16,14); g.fillRect(X+w-30,Y+26,16,14);
    g.fillStyle='#3b2a1a'; g.font='700 12px "Baloo 2",sans-serif'; g.textAlign='center';
    g.fillStyle='#fff8e6'; g.fillRect(X+w/2-26,Y+h+2,52,16); g.fillStyle='#3b2a1a'; g.fillText(b.hab.nom,X+w/2,Y+h+14);
  } else if(b.type==='musee'){
    ombre(X+w/2,Y+h,w/2+4);
    g.fillStyle='#e9e2d2'; g.fillRect(X+4,Y+20,w-8,h-26);
    g.fillStyle='#d9cfba'; g.fillRect(X,Y+h-10,w,10); g.fillRect(X+4,Y+h-16,w-8,6);
    g.fillStyle='#f6f1e4'; for(let i=0;i<4;i++) g.fillRect(X+14+i*(w-40)/3,Y+24,10,h-40);
    g.fillStyle='#cfc4ab'; g.beginPath(); g.moveTo(X-4,Y+22); g.lineTo(X+w/2,Y-14); g.lineTo(X+w+4,Y+22); g.closePath(); g.fill();
    g.fillStyle='#e9e2d2'; g.beginPath(); g.moveTo(X+14,Y+18); g.lineTo(X+w/2,Y-4); g.lineTo(X+w-14,Y+18); g.closePath(); g.fill();
    g.fillStyle='#c9a24a'; g.beginPath(); g.arc(X+w/2,Y+10,5,0,7); g.fill();
    g.fillStyle='#5b3a2a'; g.beginPath(); g.roundRect(X+w/2-11,Y+h-40,22,30,[11,11,0,0]); g.fill();
    g.fillStyle=nuit>.25?'#ffd56b':'#9fd6ea'; g.fillRect(X+w/2-30,Y+h-38,10,16); g.fillRect(X+w/2+20,Y+h-38,10,16);
    g.fillStyle='#fff8e6'; g.fillRect(X+w/2-30,Y+h+2,60,16); g.fillStyle='#3b2a1a'; g.font='700 12px "Baloo 2",sans-serif'; g.textAlign='center'; g.fillText('Musée',X+w/2,Y+h+14);
  } else if(b.type==='atelier'){
    const ouv=atelierOuvert();
    ombre(X+w/2,Y+h,w/2);
    g.fillStyle='#f3c6d9'; g.fillRect(X+4,Y+22,w-8,h-22);
    for(let i=0;i<6;i++){ g.fillStyle=i%2?'#fff':'#b49cff'; g.fillRect(X+i*w/6,Y,w/6,22); }
    g.fillStyle='#b49cff'; for(let i=0;i<6;i++){ if(i%2) continue; g.beginPath(); g.arc(X+i*w/6+w/12,Y+22,w/12,0,Math.PI); g.fill(); }
    if(ouv){ g.fillStyle='#7a4a6a'; g.fillRect(X+10,Y+22,w-20,14);
      ['#6fb7ff','#5fcf9a','#ffcf3a','#ff9fc0'].forEach((cl,i)=>{ g.fillStyle=cl; g.fillRect(X+16+i*17,Y+25,11,9); });
      dAnimal(X+w/2,Y+34,LAINE,0,0); }
    else { g.fillStyle='#b07b4f'; g.fillRect(X+10,Y+22,w-20,14); g.strokeStyle='#8a5a36'; g.lineWidth=1.5; for(let i=1;i<5;i++){ g.beginPath(); g.moveTo(X+10+i*(w-20)/5,Y+22); g.lineTo(X+10+i*(w-20)/5,Y+36); g.stroke(); } }
    g.fillStyle='#e9c890'; g.fillRect(X,Y+34,w,12);
    if(!ouv){ g.fillStyle='#fff8e6'; g.beginPath(); g.roundRect(X+w/2-22,Y+38,44,16,4); g.fill(); g.fillStyle='#d8434e'; g.font='800 11px "Baloo 2",sans-serif'; g.textAlign='center'; g.fillText('Fermé',X+w/2,Y+50); }
    g.fillStyle='#fff8e6'; g.fillRect(X+w/2-34,Y+h+2,68,16); g.fillStyle='#3b2a1a'; g.font='700 12px "Baloo 2",sans-serif'; g.textAlign='center'; g.fillText('Atelier',X+w/2,Y+h+14);
  } else if(b.type==='tente'){
    ombre(X+w/2,Y+h,w/2);
    g.fillStyle='#ff9b6a'; g.beginPath(); g.moveTo(X,Y+h); g.lineTo(X+w/2,Y+4); g.lineTo(X+w,Y+h); g.closePath(); g.fill();
    g.fillStyle='#e0714a'; g.beginPath(); g.moveTo(X+w/2,Y+4); g.lineTo(X+w/2+12,Y+h); g.lineTo(X+w/2-12,Y+h); g.closePath(); g.fill();
    g.fillStyle='#5b3a2a'; g.beginPath(); g.moveTo(X+w/2,Y+h-26); g.lineTo(X+w/2+9,Y+h); g.lineTo(X+w/2-9,Y+h); g.closePath(); g.fill();
  } else {
    ombre(X+w/2,Y+h,w/2);
    g.fillStyle='#c68a52'; g.fillRect(X+4,Y+22,w-8,h-22);
    g.fillStyle='#e9c890'; g.fillRect(X,Y+34,w,12);
    for(let i=0;i<8;i++){ g.fillStyle=i%2?'#fff':'#ff7a59'; g.fillRect(X+i*w/8,Y,w/8,22); }
    g.fillStyle='#ff7a59'; for(let i=0;i<8;i++){ g.beginPath(); g.arc(X+i*w/8+w/16,Y+22,w/16,0,Math.PI); g.fill(); }
    dAnimal(X+w/2,Y+34,{esp:'ecureuil',corps:'#d9823b',visage:'#f6d3a6'},0,0);
    g.fillStyle='#fff8e6'; g.fillRect(X+w/2-34,Y+h+2,68,16); g.fillStyle='#3b2a1a'; g.font='700 12px "Baloo 2",sans-serif'; g.textAlign='center'; g.fillText('Boutique',X+w/2,Y+h+14);
  }
}
function dAnimal(x,y,a,dir,pas){
  ombre(x,y,11);
  const b=Math.sin(pas)*2;
  if(a.esp==='herisson'){ g.fillStyle='#5e3a24'; for(let i=0;i<7;i++){const an=Math.PI+.2+i*.45; g.beginPath(); g.moveTo(x+Math.cos(an)*8,y-16+Math.sin(an)*8); g.lineTo(x+Math.cos(an)*19,y-18+Math.sin(an)*16); g.lineTo(x+Math.cos(an+.4)*8,y-16+Math.sin(an+.4)*8); g.fill();} }
  if(a.esp==='ecureuil'){ g.fillStyle=a.corps; g.beginPath(); g.ellipse(x+12,y-22,7,13,.4,0,7); g.fill(); }
  g.fillStyle=a.corps; g.beginPath(); g.ellipse(x,y-9+b*.3,9,9,0,0,7); g.fill();
  g.fillStyle=a.corps; g.fillRect(x-7,y-3,4,4+Math.max(0,b)); g.fillRect(x+3,y-3,4,4+Math.max(0,-b));
  if(a.esp==='chouette'){ g.fillStyle=a.corps; g.beginPath(); g.ellipse(x,y-16,12,15,0,0,7); g.fill();
    [-1,1].forEach(d=>{ g.beginPath(); g.moveTo(x+d*4,y-29); g.lineTo(x+d*10,y-38); g.lineTo(x+d*11,y-26); g.fill(); });
    g.fillStyle=a.visage; g.beginPath(); g.ellipse(x,y-20,9,8,0,0,7); g.fill();
    [-1,1].forEach(d=>{ g.fillStyle='#fff'; g.beginPath(); g.arc(x+d*4,y-21,4,0,7); g.fill(); g.fillStyle='#2a1d14'; g.beginPath(); g.arc(x+d*4,y-21,2,0,7); g.fill(); });
    g.fillStyle='#e8a33d'; g.beginPath(); g.moveTo(x-2,y-17); g.lineTo(x+2,y-17); g.lineTo(x,y-13); g.fill();
    g.fillStyle='#3b2a1a'; g.fillRect(x-5,y-2,3,3); g.fillRect(x+2,y-2,3,3); return; }
  if(a.esp==='mouton'){ g.fillStyle=a.corps; for(let k=0;k<9;k++){ const an=k*.7; g.beginPath(); g.arc(x+Math.cos(an)*11,y-23+Math.sin(an)*10,5.5,0,7); g.fill(); } g.beginPath(); g.ellipse(x,y-10,11,9,0,0,7); g.fill(); g.fillStyle='#c9a98a'; [-1,1].forEach(d=>{ g.beginPath(); g.ellipse(x+d*12,y-25,5,2.5,d*.4,0,7); g.fill(); }); }
  if(a.esp==='lapin'){ [-5,5].forEach(d=>{ g.fillStyle=a.corps; g.beginPath(); g.ellipse(x+d,y-38,4,11,d*.04,0,7); g.fill(); g.fillStyle='#f6b7c3'; g.beginPath(); g.ellipse(x+d,y-37,2,7,0,0,7); g.fill(); }); }
  if(a.esp==='ecureuil'){ [-6,6].forEach(d=>{ g.fillStyle=a.corps; g.beginPath(); g.moveTo(x+d-3,y-29); g.lineTo(x+d,y-37); g.lineTo(x+d+3,y-29); g.fill(); }); }
  g.fillStyle=a.esp==='grenouille'?a.corps:a.visage; g.beginPath(); g.arc(x,y-22,a.esp==='mouton'?8.5:10,0,7); g.fill();
  if(a.esp==='mouton'){ g.fillStyle=a.corps; [-4,0,4].forEach(d=>{ g.beginPath(); g.arc(x+d,y-31,4,0,7); g.fill(); }); }
  if(a.esp==='grenouille'){ [-6,6].forEach(d=>{ g.fillStyle=a.corps; g.beginPath(); g.arc(x+d,y-30,5,0,7); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.arc(x+d,y-30,3.5,0,7); g.fill(); g.fillStyle='#222'; g.beginPath(); g.arc(x+d+(dir===1?1:dir===3?-1:0),y-30+(dir===0?1:0),1.8,0,7); g.fill(); });
    if(dir!==2){ g.strokeStyle='#2f6b2a'; g.lineWidth=1.5; g.beginPath(); g.arc(x,y-21,5,.2,Math.PI-.2); g.stroke(); } return; }
  if(dir===2) return;
  const ox=dir===1?3:dir===3?-3:0;
  g.fillStyle='#2a1d14'; g.beginPath(); g.arc(x-4+ox,y-23,1.8,0,7); g.arc(x+4+ox,y-23,1.8,0,7); g.fill();
  g.fillStyle=a.esp==='herisson'?'#3b2a1a':'#e98fa0'; g.beginPath(); g.arc(x+ox,y-19,1.8,0,7); g.fill();
  g.fillStyle='#f6a0a066'; g.beginPath(); g.arc(x-7+ox,y-19,2.5,0,7); g.arc(x+7+ox,y-19,2.5,0,7); g.fill();
}
function dJoueur(p,tn=S.tenue,c=g){
  const x=p.x, y=p.y, b=p.bouge?Math.sin(p.pas)*2:0, vh=VETEMENTS[tn.haut]||VETEMENTS['Pull corail'], vb=VETEMENTS[tn.bas]||VETEMENTS['Pantalon bleu'];
  if(!p.assis){ c.fillStyle='rgba(20,40,20,.22)'; c.beginPath(); c.ellipse(x,y,11,4.4,0,0,7); c.fill(); }
  c.fillStyle=vb.col;
  if(p.assis){ c.fillRect(x-8,y-7,16,5); c.fillRect(x-7,y-3,5,7); c.fillRect(x+2,y-3,5,7); c.fillStyle='#5b3a24'; c.fillRect(x-7,y+3,5,2); c.fillRect(x+2,y+3,5,2); }   // genoux pliés, pieds qui pendent
  else { c.fillRect(x-7,y-6,5,6+Math.max(0,b)); c.fillRect(x+2,y-6,5,6+Math.max(0,-b)); }
  c.fillStyle=vh.col; c.beginPath(); c.ellipse(x,y-12,10,9,0,0,7); c.fill();
  c.fillStyle='rgba(255,255,255,.28)'; c.fillRect(x-8,y-7,16,2.5);                  // côtes du pull
  const fille=tn.genre!=='m', cheveux='#5b3a24';
  if(fille){ c.fillStyle=cheveux; c.beginPath(); c.roundRect(x-12.5,y-31,25,p.dir===2?18:15,6); c.fill(); }      // cheveux longs, derrière la tête
  c.fillStyle='#ffd9b8'; c.beginPath(); c.arc(x,y-27,11,0,7); c.fill();
  c.fillStyle=cheveux; c.beginPath(); c.arc(x,y-30,11.5,Math.PI,0); c.fill();
  if(p.dir===2){ c.beginPath(); c.arc(x,y-28,11.5,0,7); c.fill(); }
  else { const ox=p.dir===1?3:p.dir===3?-3:0;
    if(fille){ c.fillStyle=cheveux; c.beginPath(); c.ellipse(x-4+ox,y-33,6,3,.3,0,7); c.ellipse(x+5+ox,y-33,5,2.6,-.3,0,7); c.fill(); }   // frange
    else { c.fillStyle=cheveux; c.beginPath(); c.moveTo(x-11,y-31); c.lineTo(x-5,y-34); c.lineTo(x-1,y-30); c.lineTo(x+4,y-34); c.lineTo(x+11,y-31); c.lineTo(x+11,y-35); c.lineTo(x-11,y-35); c.fill(); }   // mèches courtes
    c.fillStyle='#2a1d14'; c.beginPath(); c.arc(x-4+ox,y-25,1.8,0,7); c.arc(x+4+ox,y-25,1.8,0,7); c.fill();
    c.fillStyle='#ffb3a066'; c.beginPath(); c.arc(x-7+ox,y-21,2.5,0,7); c.arc(x+7+ox,y-21,2.5,0,7); c.fill(); }
  dChapeau(c,x,y,tn.chapeau,p.dir);
}
function dChapeau(c,x,y,n,dir){
  if(n==='Chapeau de paille'){ c.fillStyle='#f6d98c'; c.beginPath(); c.ellipse(x,y-38,15,4,0,0,7); c.fill(); c.fillRect(x-8,y-46,16,8); }
  if(n==='Barrette cœur'){ const s=dir===3?-1:1; c.fillStyle='#ff5f8f'; coeur(c,x+8*s,y-35,6); c.fill(); c.fillStyle='#ffd0de'; coeur(c,x+8*s-1.5,y-36,2.5); c.fill(); }
  if(n==='Petit chapeau penché'){ c.save(); c.translate(x+4,y-39); c.rotate(.38);
    c.fillStyle='#5f8a45'; c.beginPath(); c.ellipse(0,0,11,3,0,0,7); c.fill(); c.beginPath(); c.roundRect(-6.5,-10,13,10,[5,5,0,0]); c.fill();
    c.fillStyle='#e8b04a'; c.fillRect(-6.5,-3.5,13,3); c.fillStyle='#8fcf6a'; c.beginPath(); c.ellipse(7,-6,2.5,5,.7,0,7); c.fill(); c.restore(); }
  if(n==='Bonnet grenouille'){ c.fillStyle='#6fbf4f'; c.beginPath(); c.arc(x,y-30,12.5,Math.PI,0); c.fill(); c.fillStyle='#4f9a3a'; c.fillRect(x-12.5,y-32,25,4);
    [-6,6].forEach(d=>{ c.fillStyle='#6fbf4f'; c.beginPath(); c.arc(x+d,y-42,5.5,0,7); c.fill(); c.fillStyle='#fff'; c.beginPath(); c.arc(x+d,y-42,3.8,0,7); c.fill();
      if(dir!==2){ c.fillStyle='#222'; c.beginPath(); c.arc(x+d,y-41.5,1.9,0,7); c.fill(); } }); }
}
function apercu(cvs,tn,dir=0){ const c=cvs.getContext('2d'), k=cvs.width/48; c.setTransform(k,0,0,k,0,0); c.clearRect(0,0,48,56); dJoueur({x:24,y:52,dir,bouge:false,pas:0},tn,c); }
function dPlante(p){
  const st=Math.min(3, Math.floor((Date.now()-p.t)/40000));
  const x=p.x*T+16, y=p.y*T+24;
  g.strokeStyle='#4f9a3a'; g.lineWidth=2; g.beginPath(); g.moveTo(x,y); g.lineTo(x,y-4-st*4); g.stroke();
  if(st===0){ g.fillStyle='#6b4a2a'; g.beginPath(); g.ellipse(x,y,6,2.5,0,0,7); g.fill(); return; }
  g.fillStyle='#5cae45'; g.beginPath(); g.ellipse(x-4,y-4,4,2,-.5,0,7); g.ellipse(x+4,y-5,4,2,.5,0,7); g.fill();
  if(st>=2){ const r=st===3?4:2.5, c=p.c; g.fillStyle=c; for(let k=0;k<5;k++){const a=k*1.256; g.beginPath(); g.arc(x+Math.cos(a)*r,y-4-st*4+Math.sin(a)*r,r*.8,0,7); g.fill();} g.fillStyle='#ffcf33'; g.beginPath(); g.arc(x,y-4-st*4,r*.6,0,7); g.fill(); }
}
function dDeco(d){
  const it=ITEMS[d.n];
  if(it && it.m){ const [w,h]=dims(d); if(!it.ns) ombre(d.x*T+w*T/2,(d.y+h)*T-2,w*T*.45); MEUBLE[it.m](g,d.x*T,d.y*T,w*T,h*T,it.col,{}); return; }
  const x=d.x*T+16, y=d.y*T+28, taille={'Banc':58,'Lanterne':50}[d.n]||40;
  ombre(x,y,taille*.42); icone(g,d.n,x-taille/2,y-taille*.92,taille);
}
function dMeublePiece(m){ if(!m.ns) ombre(m.x*T+m.w*T/2,(m.y+m.h)*T-2,m.w*T*.45); MEUBLE[m.t](g,m.x*T,m.y*T,m.w*T,m.h*T,m.col||'#a0704a',m.o||{}); }
function renduInterieur(t){
  const p=PIECES[scene], RW=PW*T, RH=PH*T;
  const k=Math.min(2.2,(VW-24)/RW,(VH-30)/(RH+24)), ox=(VW-RW*k)/2, oy=(VH-RH*k)/2+12;
  g.fillStyle='#3a2a22'; g.fillRect(0,0,VW,VH);
  g.save(); g.translate(ox,oy); g.scale(k,k);
  // sol
  for(let y=2;y<PH-1;y++) for(let x=0;x<PW;x++){ g.fillStyle=(y+(x>>1))%2?p.sol:p.sol2; g.fillRect(x*T,y*T,T,T); }
  g.strokeStyle='rgba(0,0,0,.06)'; g.lineWidth=1; for(let y=2;y<PH-1;y++){ g.beginPath(); g.moveTo(0,y*T); g.lineTo(RW,y*T); g.stroke(); }
  // porte et paillasson
  g.fillStyle=p.sol; g.fillRect(PD*T,(PH-1)*T,2*T,T*.6);
  g.fillStyle='#c0603a'; g.beginPath(); g.roundRect(PD*T+6,(PH-1)*T+2,2*T-12,15,5); g.fill();
  g.fillStyle='#fff8e6'; g.font='700 11px "Baloo 2",sans-serif'; g.textAlign='center'; g.fillText('sortie',(PD+1)*T,(PH-1)*T+13);
  // mur et motif
  g.fillStyle=p.mur; g.fillRect(0,0,RW,2*T);
  g.save(); g.beginPath(); g.rect(0,0,RW,2*T); g.clip();
  if(p.motif==='rayures') for(let x=0;x<RW;x+=24){ g.fillStyle=p.mur2; g.fillRect(x,0,12,2*T); }
  if(p.motif==='feuilles') for(let y=10;y<2*T;y+=22) for(let x=(y%44?8:20);x<RW;x+=26){ g.fillStyle=p.mur2; g.beginPath(); g.ellipse(x,y,3.5,6,.6,0,7); g.fill(); }
  if(p.motif==='nuages') for(let y=12;y<2*T;y+=28) for(let x=(y%56?10:28);x<RW;x+=44) nuage(g,x,y,6,p.mur2);
  if(p.motif==='colonnes'){ for(let x=24;x<RW;x+=64){ g.fillStyle=p.mur2; g.fillRect(x,0,16,2*T); } g.fillStyle='#c9a24a'; g.fillRect(0,6,RW,4); }
  if(p.motif==='vagues'){ g.strokeStyle=p.mur2; g.lineWidth=3; for(let y=12;y<2*T;y+=16){ g.beginPath(); for(let x=0;x<=RW;x+=8) g.lineTo(x,y+Math.sin(x/12)*3); g.stroke(); } }
  g.restore();
  p.murs.forEach(m=>MURAL[m.t](g,m.x*T,m.y*T,m));
  g.fillStyle=p.plinthe; g.fillRect(0,2*T-6,RW,8);
  // tapis, puis meubles, habitant et joueur triés par profondeur
  const liste=[], meubles=scene==='tente'?S.tente:p.meubles;
  meubles.filter(traversable).forEach(m=>scene==='tente'?dDeco(m):dMeublePiece(m));
  meubles.filter(m=>!traversable(m)).forEach(m=>liste.push({y:(m.y+dims(m)[1])*T-4,f:()=>scene==='tente'?dDeco(m):dMeublePiece(m)}));
  if(scene==='musee') liste.push({y:PLUME.y,f:()=>{ dAnimal(PLUME.x,PLUME.y,PLUME,0,0); g.font='700 13px "Baloo 2",sans-serif'; g.textAlign='center'; const w=g.measureText('Plume').width+14; g.fillStyle='#fff8e6'; g.fillRect(PLUME.x-w/2,PLUME.y-62,w,18); g.fillStyle='#3b2a1a'; g.fillText('Plume',PLUME.x,PLUME.y-49); }});
  const h=habs.find(x=>x.id===scene);
  if(h && h.dedans) liste.push({y:h.iy,f:()=>{ dAnimal(h.ix,h.iy,h,h.idir,h.ipas); g.font='700 13px "Baloo 2",sans-serif'; g.textAlign='center'; const w=g.measureText(h.nom).width+14; g.fillStyle='#fff8e6'; g.fillRect(h.ix-w/2,h.iy-62,w,18); g.fillStyle='#3b2a1a'; g.fillText(h.nom,h.ix,h.iy-49); }});
  liste.push(J.pose?{y:J.pose.cle,f:dPose}:{y:J.y,f:()=>dJoueur(J)});
  liste.sort((a,b)=>a.y-b.y).forEach(e=>e.f());
  // murs latéraux
  g.strokeStyle=fonce(p.plinthe,.8); g.lineWidth=6; g.beginPath(); g.moveTo(0,(PH-1)*T); g.lineTo(0,0); g.lineTo(RW,0); g.lineTo(RW,(PH-1)*T); g.lineTo((PD+2)*T,(PH-1)*T); g.moveTo(PD*T,(PH-1)*T); g.lineTo(0,(PH-1)*T); g.stroke();
  dAide(RW);
  g.restore();
  // nom de la pièce
  g.font='800 20px "Baloo 2",sans-serif'; g.textAlign='center'; const w=g.measureText(p.nom).width+32;
  const yb=Math.min(VH-36, oy+(PH-.4)*T*k+8);
  g.fillStyle='#fff8e6'; g.beginPath(); g.roundRect(VW/2-w/2,yb,w,30,15); g.fill(); g.fillStyle='#3b2a1a'; g.fillText(p.nom,VW/2,yb+22);
}
function dInsecte(b,t){
  const it=ITEMS[b.n], bat=Math.abs(Math.sin(t*14+b.ph));
  if(b.n==='Luciole'){ g.fillStyle='#fff27a'; g.beginPath(); g.arc(b.x,b.y,2.5,0,7); g.fill(); return; }
  if(b.n==='Scarabée lunaire'){ g.fillStyle='#5fd4ff55'; g.beginPath(); g.arc(b.x,b.y,8,0,7); g.fill(); g.fillStyle=it.col; g.beginPath(); g.arc(b.x,b.y,4,0,7); g.fill(); return; }
  if(b.n==='Grillon'){ g.fillStyle=it.col; g.beginPath(); g.ellipse(b.x,b.y,3,5,0,0,7); g.fill(); g.strokeStyle=it.col; g.lineWidth=1.5; g.beginPath(); g.moveTo(b.x-2,b.y+1); g.lineTo(b.x-6,b.y-3); g.moveTo(b.x+2,b.y+1); g.lineTo(b.x+6,b.y-3); g.stroke(); return; }
  if(b.n==='Papillon arc-en-ciel'){ const c2=['#ff7aa2','#ffd34d','#7fd3ff','#9fe08a']; [[-1,0],[1,1]].forEach(([d,k])=>{ g.fillStyle=c2[(k+Math.floor(t*3))%4]; g.beginPath(); g.ellipse(b.x+d*4,b.y,7*bat+1,4.5,0,0,7); g.fill(); }); g.fillStyle='#3b2a1a'; g.fillRect(b.x-1,b.y-4,2,8); return; }
  g.fillStyle=it.col; g.strokeStyle='rgba(40,30,20,.4)'; g.lineWidth=1;
  if(b.n==='Coccinelle'){ g.beginPath(); g.arc(b.x,b.y,4,0,7); g.fill(); g.fillStyle='#222'; g.fillRect(b.x-.5,b.y-4,1,8); return; }
  const w=b.n==='Libellule'?9:6;
  g.beginPath(); g.ellipse(b.x-w*.6,b.y,w*bat+1,4,0,0,7); g.ellipse(b.x+w*.6,b.y,w*bat+1,4,0,0,7); g.fill(); g.stroke();
  g.fillStyle='#3b2a1a'; g.fillRect(b.x-1,b.y-4,2,8);
}

// ---------- Jeu ----------
const J={x:0,y:0,dir:0,bouge:false,pas:0};  // dir : 0 bas, 1 droite, 2 haut, 3 gauche
const touches={};
let peche=null, insectes=[], messages=[], dialogue=null, choix=-1, sel=null;
const habs = HABITANTS.map(h=>({...h, x:(h.maison[0]+1.5)*T, y:(h.maison[1]+3)*T, dir:0, pas:0, cible:null, pause:0}));

const dims=d=>[d.w||(FOOT[d.n]||[1,1])[0], d.h||(FOOT[d.n]||[1,1])[1]];
const couvre=(d,tx,ty)=>{ const [w,h]=dims(d); return tx>=d.x && tx<d.x+w && ty>=d.y && ty<d.y+h; };
const traversable=d=>!!(d.ns || (ITEMS[d.n]&&ITEMS[d.n].ns));
// Index de l'objet sous la case (les meubles passent avant les tapis)
const objetSous=(liste,tx,ty)=>{ const i=liste.findIndex(d=>couvre(d,tx,ty)&&!traversable(d)); return i>=0?i:liste.findIndex(d=>couvre(d,tx,ty)); };
// Emplacement d'un meuble posé devant le joueur : il s'étend en s'éloignant de lui
function emplacement(n,tx,ty){ const [w,h]=FOOT[n]||[1,1]; return {x:J.dir===3?tx-w+1:tx, y:J.dir===2?ty-h+1:ty, w, h}; }
function chevauche(e,n,liste){ const tapis=!!(ITEMS[n]&&ITEMS[n].ns);
  for(let y=e.y;y<e.y+e.h;y++) for(let x=e.x;x<e.x+e.w;x++){
    if(liste.some(d=>couvre(d,x,y) && traversable(d)===tapis)) return true;
    if(Math.floor(J.x/T)===x && Math.floor((J.y-2)/T)===y && !tapis) return true; }
  return false; }
const pleine=(x,y)=>{
  const tx=Math.floor(x/T), ty=Math.floor(y/T);
  if(tx<0||ty<0||tx>=W||ty>=H) return true;
  const k=id(tx,ty), s=sol[k];
  if(s===0||s===3||bati[k]) return true;
  const o=objet[k]; if(o && o.k!=='fleur') return true;
  return S.deco.some(d=>couvre(d,tx,ty)&&!traversable(d));
};
const bloque=(x,y)=>pleine(x-8,y-5)||pleine(x+8,y-5)||pleine(x-8,y+2)||pleine(x+8,y+2);

function pleineInt(px,py,porte){
  const tx=Math.floor(px/T), ty=Math.floor(py/T);
  if(tx<0||tx>=PW||ty<2) return true;
  if(ty>=PH-1) return !(porte && ty===PH-1 && (tx===PD||tx===PD+1));
  return meublesPiece().some(d=>couvre(d,tx,ty)&&!traversable(d));
}
const bloqueInt=(x,y,porte=true)=>pleineInt(x-8,y-5,porte)||pleineInt(x+8,y-5,porte)||pleineInt(x-8,y+2,porte)||pleineInt(x+8,y+2,porte);
const meublesPiece=()=>scene==='tente'?S.tente:PIECES[scene].meubles;

// ---------- Entrer / sortir ----------
let scene='ile', retour=null;
const chezSoi=h=>{ const [a,b]=HORAIRES[h.id], x=heure(); return x>=a && x<b; };
const absent=h=>h.dedans || chezSoi(h);
const fmtH=x=>Math.floor(x)+'h'+String(Math.round(x%1*60)).padStart(2,'0');
const posIle=()=>scene==='ile'?[J.x,J.y]:[retour.x,retour.y];
function entrer(id){ J.pose=null;
  const p=PIECES[id]; PW=p.w||12; PH=p.h||10; PD=Math.floor(PW/2)-1;
  retour={x:J.x,y:J.y}; scene=id; peche=null; J.x=(PD+1)*T; J.y=(PH-1)*T-8; J.dir=2;
  const h=habs.find(x=>x.id===id);
  if(h){ h.dedans=true; h.ix=8.5*T; h.iy=5*T+20; h.icible=null; h.ipause=1.5; h.idir=0; h.ipas=0; toast(`${h.nom} : « Oh, de la visite ! Entre, entre ! »`); }
  else if(id==='musee') toast('Plume : « Hou hou ! Bienvenue au musée de l\'île ! »');
  else toast(S.tente.length?'Ta tente, ton petit nid douillet.':'Ta tente est encore vide… Pépin vend des meubles !');
  bip(600,.06,'triangle'); bip(800,.08,'triangle');
}
function sortir(){ J.pose=null;
  const h=habs.find(x=>x.id===scene); if(h){ h.dedans=false; h.x=(h.maison[0]+1.5)*T; h.y=(h.maison[1]+3)*T; }
  scene='ile'; J.x=retour.x; J.y=retour.y; J.dir=0; bip(500,.06,'triangle'); sauver();
}

function toast(t){ messages.push({t, fin:performance.now()+2600}); }
let ctxAudio=null;
function bip(f,d=.08,type='sine'){ try{ ctxAudio=ctxAudio||new AudioContext(); const o=ctxAudio.createOscillator(), v=ctxAudio.createGain(); o.type=type; o.frequency.value=f; v.gain.value=.06; v.gain.exponentialRampToValueAtTime(.001,ctxAudio.currentTime+d); o.connect(v).connect(ctxAudio.destination); o.start(); o.stop(ctxAudio.currentTime+d); }catch(e){} }

function ajouter(n,q=1){ S.sac[n]=(S.sac[n]||0)+q; if(ENCY.includes(n) && !S.ency[n]){ S.ency[n]=1; toast('Nouveau dans l\'encyclopédie : '+n+' !'); } majSac(); majEncy(); majQuetes(); sauver(); }
function retirer(n,q=1){ S.sac[n]-=q; if(S.sac[n]<=0){ delete S.sac[n]; if(sel===n) sel=null; } majSac(); majQuetes(); sauver(); }

// L'heure du jeu = heure réelle + un décalage choisi sur l'horloge. Le jour, lui, suit toujours la vraie date.
function heureReelle(){ const d=new Date(); return d.getHours()+d.getMinutes()/60+d.getSeconds()/3600; }
function heure(){ return ((heureReelle()+((S&&S.decalage)||0))%24+24)%24; }
const fmtHeure=x=>String(Math.floor(x)).padStart(2,'0')+':'+String(Math.floor(x%1*60)).padStart(2,'0');
function dansHeures([a,b]){ const x=heure(); return (x>=a&&x<b)||(x+24>=a&&x+24<b); }
function obscurite(){ const h=heure(); return h<5||h>=21?.6 : h<7?.6*(7-h)/2 : h>=19?.6*(h-19)/2 : 0; }

function nouvelleJournee(){
  const j=aujourdhui(); if(S.jour===j) return;
  S.jour=j;
  HABITANTS.forEach(h=>{ const q=S.quetes[h.id]; if(!q||q.fait){ const [n,k]=DEMANDES[Math.floor(alea()*DEMANDES.length)]; S.quetes[h.id]={n,k,fait:false}; } });
  majQuetes(); sauver();
}

function quetePour(h){ return S.quetes[h.id]; }
function recompense(q){ return Math.round(ITEMS[q.n].v*q.k*1.5/10)*10+50; }

function parler(h){
  const nuit=obscurite()>.3, q=quetePour(h), lignes=[];
  lignes.push(nuit? h.nuit[0] : h.lignes[Math.floor(alea()*h.lignes.length)]);
  if(q && !q.fait){
    if((S.sac[q.n]||0)>=q.k){
      lignes.push({t:`Oh ! Tu as ${q.k} × ${q.n} ? C'est exactement ce qu'il me fallait !`, choix:['Les donner','Pas encore'], f:i=>{
        if(i!==0) return ['D\'accord, prends ton temps !'];
        retirer(q.n,q.k); const r=recompense(q); S.ecus+=r; q.fait=true; bip(880); bip(1320,.15);
        const suite=[`Merci mille fois ! Tiens, ${r} écus pour toi.`];
        gagnerAmitie(h,1,suite); majHud(); return suite; }});
    } else lignes.push(`Dis, tu pourrais m'apporter ${q.k} × ${q.n} ? Je te donnerai ${recompense(q)} écus.`);
  } else lignes.push('Merci encore pour tout à l\'heure. Reviens demain, j\'aurai peut-être besoin de toi !');
  // une fleur par jour et par habitant fait un peu monter l'amitié (un peu plus si c'est sa couleur préférée)
  // toutes les couleurs qu'on possède (celle qu'on tient en main d'abord) : on choisit laquelle offrir
  const fleurs=Object.keys(S.sac).filter(n=>ITEMS[n]&&ITEMS[n].fleur&&S.sac[n]>0).sort((a,b)=>(b===sel)-(a===sel));
  if(fleurs.length && S.fleurJour[h.id]!==aujourdhui()) lignes.push({t:fleurs.length>1?'Oh, toutes ces fleurs ! Tu veux m\'en offrir une ?':`Oh, une ${fleurs[0].toLowerCase()} ! C'est pour moi ?`,
    choix:[...fleurs.map(n=>({t:fleurs.length>1?n:'L\'offrir', col:ITEMS[n].col})), fleurs.length>1?'Aucune':'La garder'], f:i=>{
    if(i>=fleurs.length) return [fleurs.length>1?'D\'accord, elles sont très jolies quand même !':'D\'accord, elle est très jolie quand même !'];
    const fl=fleurs[i]; retirer(fl); S.fleurJour[h.id]=aujourdhui(); const fav=fl===h.fleur; bip(990); bip(1320,.12);
    const suite=[fav?`Ma couleur préférée ! Merci, ça me touche beaucoup !`:'Merci, elle est jolie ! Je vais la mettre dans un vase.'];
    gagnerAmitie(h,fav?.5:.25,suite); return suite; }});
  ouvrirDialogue(h.nom, lignes, h);
}
function gagnerAmitie(h,n,suite){
  S.amitie[h.id]=Math.round(((S.amitie[h.id]||0)+n)*100)/100;
  if(S.amitie[h.id]>=3 && !S.cadeaux[h.id]){ S.cadeaux[h.id]=1; ajouter(h.cadeau); suite.push(`On est de vrais amis maintenant… Je t'offre ${h.cadeauTxt} !`); }
  if(S.amitie[h.id]>=3 && !S.annonces.atelier){ S.annonces.atelier=1; suite.push('Oh, et tu sais quoi ? Laine ouvre enfin son atelier de couture, à l\'ouest du musée. Va y faire un tour !'); }
  const chap=Object.keys(VETEMENTS).find(v=>VETEMENTS[v].ami===h.id);
  if(S.amitie[h.id]>=5 && !S.annonces[h.id]){ S.annonces[h.id]=1; suite.push(`On est meilleurs amis pour la vie ! J'ai demandé à Laine de te coudre quelque chose rien que pour toi : ${VETEMENTS[chap].art}. Passe le chercher à l'atelier !`); }
  majQuetes(); sauver();
}

function ouvrirDialogue(nom, lignes, qui){ dialogue={nom, lignes:[...lignes], qui}; montrerLigne(); }
const bulle=document.getElementById('bulle');
function montrerLigne(){
  const l=dialogue.lignes.shift();
  if(l===undefined){ fermerDialogue(); return; }
  const obj=typeof l==='string'?{t:l}:l;
  bulle.style.display='block';
  bulle.querySelector('.nom').textContent=dialogue.nom;
  bulle.querySelector('.txt').textContent=obj.t;
  const c=bulle.querySelector('.choix'); c.innerHTML='';
  bulle.querySelector('.suite').textContent=obj.choix?'':'Espace ▸';
  dialogue.attente=obj.choix?obj:null;
  if(obj.choix) obj.choix.forEach((ch,i)=>{ const b=document.createElement('button'), o=typeof ch==='string'?{t:ch}:ch;
    if(o.col){ const pt=document.createElement('span'); pt.className='pastille-c'; pt.style.background=o.col; b.appendChild(pt); }
    b.appendChild(document.createTextNode(o.t)); b.onclick=()=>repondre(i); c.appendChild(b); });
  bip(520,.04,'triangle');
}
function repondre(i){ const o=dialogue.attente; dialogue.attente=null; const suite=o.f(i)||[]; dialogue.lignes.unshift(...suite); montrerLigne(); cv.focus(); }
function fermerDialogue(){ dialogue=null; bulle.style.display='none'; cv.focus(); }

// ---------- Boutique ----------
const fen=document.getElementById('boutique');
function ouvrirBoutique(){
  const achats=Object.keys(ITEMS).filter(n=>ITEMS[n].prix);
  const ventes=Object.keys(S.sac).filter(n=>S.sac[n]>0);
  fen.innerHTML=`<button class="ferme" id="b-ferme">Fermer</button><h2>Boutique de Pépin</h2>
  <p>« Bienvenue, bienvenue ! Je rachète tout ce que tu trouves sur l'île. » — Tu as <b>${S.ecus}</b> écus.</p><p class="info" aria-live="polite"></p>
  <div class="cols"><div><h3>Acheter</h3>${achats.map(n=>`<div class="ligne"><canvas width="64" height="64" data-i="${n}" style="width:32px"></canvas><span>${n}</span><button data-a="${n}">${ITEMS[n].prix} écus</button></div>`).join('')}</div>
  <div><h3>Vendre</h3>${ventes.length?ventes.map(n=>`<div class="ligne"><canvas width="64" height="64" data-i="${n}" style="width:32px"></canvas><span>${n} × ${S.sac[n]}</span><button data-v="${n}">${ITEMS[n].v} écus</button><button data-t="${n}">Tout</button></div>`).join(''):'<p>Ton sac est vide.</p>'}</div></div>`;
  fen.querySelectorAll('canvas').forEach(c=>{ const x=c.getContext('2d'); x.scale(2,2); icone(x,c.dataset.i,0,0,32); });
  fen.style.display='block';
  fen.querySelector('#b-ferme').onclick=fermerBoutique;
  fen.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{ const n=b.dataset.a; if(S.ecus<ITEMS[n].prix){ infoFen('Pas assez d\'écus…'); bip(200); return; } S.ecus-=ITEMS[n].prix; ajouter(n); bip(990); majHud(); ouvrirBoutique(); infoFen(n+' acheté(e) ! Il est dans ton sac.'); });
  fen.querySelectorAll('[data-v],[data-t]').forEach(b=>b.onclick=()=>{ const n=b.dataset.v||b.dataset.t, q=b.dataset.t?S.sac[n]:1; S.ecus+=ITEMS[n].v*q; retirer(n,q); bip(1180); majHud(); ouvrirBoutique(); infoFen(`Vendu : ${n}${q>1?' × '+q:''} pour ${ITEMS[n].v*q} écus.`); });
  fen.querySelector('#b-ferme').focus();
}
function fermerBoutique(){ fen.style.display='none'; cv.focus(); }
function infoFen(t){ const p=fen.querySelector('.info'); if(p) p.textContent=t; }
const atelierOuvert=()=>HABITANTS.some(h=>(S.amitie[h.id]||0)>=3);
const amiDe=id=>HABITANTS.find(h=>h.id===id);
const armoireChezSoi=()=>S.tente.some(d=>d.n==='Armoire');
function ouvrirAtelier(){
  const ligne=n=>{ const v=VETEMENTS[n], a=v.ami&&amiDe(v.ami), dispo=!a||(S.amitie[v.ami]||0)>=5;
    const bouton=S.garderobe[n]?'<button disabled>Dans ta garde-robe</button>':!dispo?`<button disabled>5 ♥ avec ${a.nom}</button>`:`<button data-vet="${n}">${v.prix} écus</button>`;
    return `<div class="ligne${dispo?'':' verrou'}"><canvas width="96" height="112" data-vet-ap="${n}" style="width:48px"></canvas><span>${dispo||S.garderobe[n]?n:'Création secrète'}${a?`<br><small>Spécial ${a.nom}</small>`:''}</span>${bouton}</div>`; };
  fen.innerHTML=`<button class="ferme" id="b-ferme">Fermer</button><h2>Atelier de Laine</h2>
  <p>« Bêêê-nvenue ! Tout est cousu main. Les vêtements partent dans ta garde-robe : change-toi devant l'armoire de ta tente. » — Tu as <b>${S.ecus}</b> écus.</p><p class="info" aria-live="polite"></p>
  <div class="cols">${TYPES_VET.map(([t,nom])=>`<div><h3>${nom}</h3>${Object.keys(VETEMENTS).filter(n=>VETEMENTS[n].type===t && VETEMENTS[n].prix).map(ligne).join('')}</div>`).join('')}</div>`;
  fen.querySelectorAll('[data-vet-ap]').forEach(cvs=>{ const n=cvs.dataset.vetAp, v=VETEMENTS[n], a=v.ami&&amiDe(v.ami);
    if(a && (S.amitie[v.ami]||0)<5 && !S.garderobe[n]){ const c=cvs.getContext('2d'); c.setTransform(2,0,0,2,0,0); c.fillStyle='#e9c26e'; c.font='800 26px "Baloo 2",sans-serif'; c.textAlign='center'; c.fillText('?',24,38); return; }
    apercu(cvs,{...S.tenue,[v.type]:n}); });
  fen.style.display='block';
  fen.querySelector('#b-ferme').onclick=fermerBoutique;
  fen.querySelectorAll('[data-vet]').forEach(b=>b.onclick=()=>{ const n=b.dataset.vet;
    if(S.ecus<VETEMENTS[n].prix){ infoFen('Pas assez d\'écus…'); bip(200); return; }
    S.ecus-=VETEMENTS[n].prix; S.garderobe[n]=1; bip(990); bip(1320,.1); majHud(); sauver();
    ouvrirAtelier(); infoFen(n+' rangé(e) dans ta garde-robe !'+(armoireChezSoi()?' Change-toi devant ton armoire.':' Il te faut une armoire dans ta tente : Pépin en vend.')); });
  fen.querySelector('#b-ferme').focus();
}
// ---------- Armoire : se changer ----------
function ouvrirArmoire(idx){
  fen.innerHTML=`<button class="ferme" id="b-ferme">Fermer</button><h2>Ton armoire</h2><p class="info" aria-live="polite">Choisis ta tenue : elle change tout de suite.</p>
  <div class="armoire"><canvas id="ap-grand" width="192" height="224"></canvas><div><h3>Personnage</h3><div class="habits">${[['f','Féminin'],['m','Masculin']].map(([n,nom])=>`<button class="habit${(S.tenue.genre||'f')===n?' on':''}" data-t="genre" data-n="${n}"><canvas width="96" height="112"></canvas><span>${nom}</span></button>`).join('')}</div>${TYPES_VET.map(([t,nom])=>{
    const liste=Object.keys(VETEMENTS).filter(n=>VETEMENTS[n].type===t && S.garderobe[n]);
    if(t==='chapeau') liste.push('');
    return `<h3>${nom}</h3><div class="habits">${liste.map(n=>`<button class="habit${S.tenue[t]===n?' on':''}" data-t="${t}" data-n="${n}"><canvas width="96" height="112"></canvas><span>${n||'Sans chapeau'}</span></button>`).join('')}</div>`; }).join('')}
    <p><small>Envie d'autres vêtements ? ${atelierOuvert()?'Passe à l\'atelier de Laine !':'L\'atelier de Laine ouvrira quand tu seras très ami(e) avec un habitant.'}</small></p>
    <button id="b-ranger-armoire" class="secondaire">Ranger l'armoire dans le sac</button></div></div>`;
  apercu(fen.querySelector('#ap-grand'),S.tenue);
  fen.querySelectorAll('.habit').forEach(b=>{ apercu(b.querySelector('canvas'),{...S.tenue,[b.dataset.t]:b.dataset.n});
    b.onclick=()=>{ S.tenue[b.dataset.t]=b.dataset.n; bip(700,.05,'triangle'); sauver(); ouvrirArmoire(idx); fen.querySelector(`.habit[data-t="${b.dataset.t}"][data-n="${b.dataset.n}"]`).focus(); }; });
  fen.querySelector('#b-ranger-armoire').onclick=()=>{ const d=S.tente.splice(idx,1)[0]; ajouter(d.n); fermerBoutique(); toast('Rangé dans le sac : '+d.n); };
  fen.style.display='block';
  fen.querySelector('#b-ferme').onclick=fermerBoutique;
  if(!document.activeElement||!fen.contains(document.activeElement)) fen.querySelector('#b-ferme').focus();
}
const fenOuverte = () => [...document.querySelectorAll('.fen')].some(f=>f.style.display==='block');
const introOuverte=()=>document.getElementById('p-intro').style.display==='block';
function ouvrirPop(nom){
  if(introOuverte()) return;
  const p=document.getElementById('p-'+nom), deja=p.style.display==='block';
  fermerPops(); if(deja || dialogue) return;
  if(nom==='sac') majSac(); if(nom==='quetes') majQuetes(); if(nom==='ency') majEncy();
  p.style.display='block'; p.querySelector('.ferme').focus();
}
function fermerPops(){ document.querySelectorAll('.pop').forEach(p=>p.style.display='none'); cv.focus(); }
document.querySelectorAll('.pop .ferme').forEach(b=>b.onclick=fermerPops);
document.getElementById('b-sac').onclick=()=>ouvrirPop('sac');
document.getElementById('b-quetes').onclick=()=>ouvrirPop('quetes');
document.getElementById('b-ency').onclick=()=>ouvrirPop('ency');

// ---------- Actions ----------
function devant(dist=24){ const d=[[0,1],[1,0],[0,-1],[-1,0]][J.dir]; return [J.x+d[0]*dist, J.y-6+d[1]*dist]; }
function agir(){
  if(fenOuverte()) return;
  if(dialogue){ if(!dialogue.attente) montrerLigne(); return; }
  if(peche){ if(peche.phase==='touche'){ attraperPoisson(); } else { peche=null; toast('Tu as remonté ta ligne.'); } return; }
  if(J.pose){ seLever(); return; }
  if(scene!=='ile'){ agirInterieur(); return; }
  const [fx,fy]=devant();
  const h=habs.find(h=>!absent(h) && (Math.hypot(h.x-fx,h.y-fy)<26 || Math.hypot(h.x-J.x,h.y-J.y)<30));
  if(h){ h.dir=[2,3,0,1][J.dir]; parler(h); return; }
  const bq=batiments.find(b=>b.type==='boutique'), porte=[(bq.x+2)*T, (bq.y+2)*T+8];
  if(Math.hypot(fx-porte[0],fy-porte[1])<44){ ouvrirBoutique(); return; }
  const at=batiments.find(b=>b.type==='atelier');
  if(Math.hypot(fx-(at.x+1.5)*T,fy-((at.y+2)*T+8))<40){
    if(atelierOuvert()) ouvrirAtelier(); else { toast('Fermé… Une affichette : « Ouverture dès 3 ♥ avec un habitant ! »'); bip(260,.08,'triangle'); }
    return; }
  const tn=batiments.find(b=>b.type==='tente');
  if(Math.hypot(fx-(tn.x+1)*T,fy-(tn.y+2)*T)<30){ entrer('tente'); return; }
  const mu=batiments.find(b=>b.type==='musee');
  if(Math.hypot(fx-(mu.x+2)*T,fy-(mu.y+mu.h)*T)<32){ entrer('musee'); return; }
  for(const b of batiments) if(b.type==='maison' && Math.hypot(fx-(b.x+1.5)*T, fy-(b.y+b.h)*T)<30){
    const hb=habs.find(x=>x.id===b.hab.id), [a,z]=HORAIRES[hb.id];
    if(chezSoi(hb)) entrer(hb.id); else { toast(`Toc toc… ${hb.nom} n'est pas là. À la maison de ${fmtH(a)} à ${fmtH(z)}.`); bip(260,.08,'triangle'); }
    return; }
  const gi=S.sol.findIndex(o=>Math.hypot(o.x-fx,o.y-fy)<22 || Math.hypot(o.x-J.x,o.y-(J.y-4))<18);
  if(gi>=0){ const o=S.sol.splice(gi,1)[0]; ajouter(o.n); toast('Tu as ramassé : '+o.n); bip(760); bip(1020,.06); return; }
  const bi=insectes.findIndex(b=>Math.hypot(b.x-fx,b.y-fy)<34);
  if(bi>=0){ const b=insectes[bi]; const rare=ITEMS[b.n].p<3; if(alea()<(rare?.6:.85)){ insectes.splice(bi,1); ajouter(b.n); toast((ITEMS[b.n].rare?'Incroyable, une créature rare ! ':'')+'Attrapé : '+b.n+' !'); if(ITEMS[b.n].rare) bip(1560,.25); bip(660); bip(990,.12); } else { b.vx*=3; b.vy=-60; toast('Raté… il s\'est envolé !'); bip(220); } return; }
  const tx=Math.floor(fx/T), ty=Math.floor(fy/T), k=id(tx,ty), o=objet[k];
  if(o && (o.k==='arbre'||o.k==='palmier')){
    const st=S.arbres[k]||{n:3};
    if(st.n>0){ const n=o.k==='arbre'?'Pomme':'Noix de coco', q=Math.min(st.n,o.k==='arbre'?3:2);
      const cases=caseslibresAutour(tx,ty).slice(0,q);
      if(!cases.length){ toast('Les fruits ne peuvent tomber nulle part ici…'); }
      else { cases.forEach(([a,b],i)=>S.sol.push({n, x:a*T+16+(i%2?5:-5), y:b*T+18}));
        S.arbres[k]={n:0,t:Date.now()}; toast('Ça tombe de l\'arbre !'); bip(330,.1,'triangle'); sauver(); }
    } else toast('Plus rien pour l\'instant. Ça repousse vite !');
    secousse=performance.now(); arbreSecoue=k; return;
  }
  if(o && o.k==='rocher'){ toast('Un gros rocher tout lisse.'); return; }
  const di=objetSous(S.deco,tx,ty);
  if(di>=0 && SIEGES[S.deco[di].n]){ asseoir(siegeDevant()||{d:S.deco[di],kind:SIEGES[S.deco[di].n]}); return; }
  if(di>=0 && !sel){ const d=S.deco.splice(di,1)[0]; ajouter(d.n); toast('Rangé dans le sac : '+d.n); return; }
  const pi=S.plantes.findIndex(p=>p.x===tx&&p.y===ty);
  if(pi>=0){ const p=S.plantes[pi];
    if(Date.now()-p.t<120000){ toast('Elle pousse… patience !'); return; }
    const n=FLEUR_DE[p.c]||'Fleur rose'; S.plantes.splice(pi,1); ajouter(n); toast(`Tu as cueilli une ${n.toLowerCase()} !`); toast('Pose-la en vase ou offre-la à un habitant.'); bip(880,.06); bip(1180,.08); return; }
  if(sol[k]===0||sol[k]===3){ commencerPeche(fx,fy,sol[k]===0?'mer':'mare'); return; }
  if(sel && ITEMS[sel].c==='deco'){
    const n=sel, e=emplacement(n,tx,ty);
    let ok=!chevauche(e,n,S.deco);
    for(let y=e.y;y<e.y+e.h && ok;y++) for(let x=e.x;x<e.x+e.w;x++){ const q=id(x,y); if(x<0||y<0||x>=W||y>=H||sol[q]!==2||bati[q]||objet[q]||S.plantes.some(p=>p.x===x&&p.y===y)) ok=false; }
    if(ok){ S.deco.push({...e,n}); retirer(n); toast(n+' posé(e) !'); bip(620); } else { toast('Pas assez de place ici.'); bip(220); }
    return;
  }
  if(sel && sol[k]===2 && !bati[k] && !o && objetSous(S.deco,tx,ty)<0){
    if(sel==='Graines'){ S.plantes.push({x:tx,y:ty,t:Date.now(),c:['#ff5a6b','#ffd34d','#ffffff','#ff8fb1','#b9a3ff'][Math.floor(alea()*5)]}); retirer('Graines'); toast('Graine plantée. Reviens dans quelques minutes !'); bip(520); return; }
  }
}
function parlerMusee(){
  const dons=Object.keys(S.sac).filter(n=>ENCY.includes(n) && S.sac[n]>0 && !S.musee[n]);
  const nb=ENCY.filter(n=>S.musee[n]).length, lignes=["Hou hou ! Je suis Plume, la conservatrice du musée."];
  if(dons.length) lignes.push({t:`Oh ! Le musée n'a pas encore : ${dons.join(', ')}. Tu veux ${dons.length>1?'les':'le'} donner pour ${dons.length>1?'les ':'l\''}exposer ?`, choix:['Tout donner','Plus tard'], f:i=>{
    if(i!==0) return ['Pas de souci, reviens quand tu veux !'];
    dons.forEach(n=>{ S.musee[n]=1; retirer(n); }); bip(880); bip(1320,.15); majEncy(); sauver();
    const total=ENCY.filter(n=>S.musee[n]).length;
    return [`Merci ! C'est exposé dès maintenant. Le musée compte ${total} pièce${total>1?'s':''} sur ${ENCY.length}.`]; }});
  else lignes.push(nb?`Le musée expose ${nb} pièce${nb>1?'s':''} sur ${ENCY.length}. Reviens quand tu auras trouvé une nouvelle créature !`:'Le musée est encore vide… Apporte-moi des poissons, des insectes ou des trésors de la mer !');
  ouvrirDialogue('Plume', lignes, PLUME);
}
function agirInterieur(){
  const [fx,fy]=devant(), h=habs.find(x=>x.id===scene);
  if(scene==='musee'){
    if(Math.hypot(PLUME.x-fx,PLUME.y-fy)<28 || Math.hypot(PLUME.x-J.x,PLUME.y-J.y)<34){ parlerMusee(); return; }
    if(fy>(PH-1)*T-6 && fx>PD*T && fx<(PD+2)*T){ sortir(); return; }
    const v=PIECES.musee.meubles.find(d=>d.t==='vitrine' && couvre(d,Math.floor(fx/T),Math.floor(fy/T)));
    if(v) toast(S.musee[v.o.n]?`${v.o.n} · ${{poisson:'poisson',insecte:'insecte',mer:'trésor de la mer'}[v.o.cat]}, vaut ${ITEMS[v.o.n].v} écus chez Pépin`:'Une vitrine vide… une créature reste à découvrir.');
    else if(sel) toast(sel==='Graines'?'Les graines, ça se plante dehors !':'Garde tes meubles pour ta tente !');
    return;
  }
  if(h && h.dedans && (Math.hypot(h.ix-fx,h.iy-fy)<26 || Math.hypot(h.ix-J.x,h.iy-J.y)<30)){ h.idir=[2,3,0,1][J.dir]; parler(h); return; }
  if(fy>(PH-1)*T-6 && fx>PD*T && fx<(PD+2)*T){ sortir(); return; }
  const tx=Math.floor(fx/T), ty=Math.floor(fy/T);
  if(scene==='tente'){
    const di=objetSous(S.tente,tx,ty), ai=armoireDevant();
    // face à l'armoire, E ouvre toujours la garde-robe (même avec un objet en main) ; on la range depuis la garde-robe
    if(ai>=0 && (di<0 || di===ai)){ ouvrirArmoire(ai); return; }
    if(di>=0 && SIEGES[S.tente[di].n]){ asseoir({d:S.tente[di],kind:SIEGES[S.tente[di].n]}); return; }
    if(di>=0 && !sel){ const d=S.tente.splice(di,1)[0]; ajouter(d.n); toast('Rangé dans le sac : '+d.n); return; }
    if(sel && ITEMS[sel].c==='deco'){
      const n=sel, e=emplacement(n,tx,ty);
      let ok=!chevauche(e,n,S.tente);
      for(let y=e.y;y<e.y+e.h;y++) for(let x=e.x;x<e.x+e.w;x++) if(x<0||x>=PW||y<2||y>=PH-1||(y===PH-2&&(x===PD||x===PD+1))) ok=false;
      if(ok){ S.tente.push({...e,n}); retirer(n); toast(n+' installé(e) !'); bip(620); } else { toast('Pas assez de place ici.'); bip(220); }
      return; }
    if(sel==='Graines') toast('Les graines, ça se plante dehors !');
    return;
  }
  const m=PIECES[scene].meubles.find(d=>couvre(d,tx,ty));
  if(m && (m.t==='chaise'||m.t==='fauteuil')){ asseoir({d:m,kind:m.t}); return; }
  if(m && m.t==='lit'){ toast(`C'est le lit de ${h.nom}, on ne s'y couche pas !`); return; }
  if(sel){ toast(`On ne décore pas chez ${h.nom} ! Garde ça pour ta tente.`); return; }
  if(m) toast(m.d || `C'est à ${h.nom}. On ne touche pas à la déco !`);
}
// Armoire que le joueur regarde (la case devant lui, ou juste au-dessus quand il est de profil : l'armoire est haute)
function armoireDevant(){
  if(scene!=='tente') return -1;
  const [fx,fy]=devant(), cases=[[Math.floor(fx/T),Math.floor(fy/T)]];
  if(J.dir===1||J.dir===3) cases.push([Math.floor(fx/T),Math.floor((fy-14)/T)]);
  for(const [a,b] of cases){ const i=S.tente.findIndex(d=>d.n==='Armoire'&&couvre(d,a,b)); if(i>=0) return i; }
  return -1;
}
// Cases où un fruit peut tomber autour d'un arbre : sable ou herbe, sans arbre, rocher, bâtiment ni meuble (jamais dans l'eau)
function caseslibresAutour(tx,ty){
  return [[0,1],[-1,1],[1,1],[-1,0],[1,0],[0,2],[-1,-1],[1,-1],[0,-1]].map(([i,j])=>[tx+i,ty+j]).filter(([x,y])=>{
    if(x<0||y<0||x>=W||y>=H) return false; const k=id(x,y);
    return (sol[k]===1||sol[k]===2) && !objet[k] && !bati[k] && !S.deco.some(d=>couvre(d,x,y)&&!traversable(d)); });
}
const FLEUR_DE={'#ff5a6b':'Fleur rouge','#ffd34d':'Fleur jaune','#ffffff':'Fleur blanche','#ff8fb1':'Fleur rose','#b9a3ff':'Fleur violette'};
// ---------- S'asseoir et s'allonger ----------
const SIEGES={Chaise:'chaise',Fauteuil:'fauteuil',Banc:'banc',Lit:'lit'};
const tactile=matchMedia('(pointer:coarse)').matches;
// siège (ou lit) que le joueur regarde : {d, kind, rangeable} ou null
function siegeDevant(){
  const [fx,fy]=devant(), tx=Math.floor(fx/T), ty=Math.floor(fy/T);
  const liste=scene==='tente'?S.tente:scene==='ile'?S.deco:null;
  if(liste){ const i=objetSous(liste,tx,ty); if(i>=0 && SIEGES[liste[i].n]) return {d:liste[i],kind:SIEGES[liste[i].n],rangeable:true}; return null; }
  const p=PIECES[scene], m=p&&p.meubles&&p.meubles.find(d=>couvre(d,tx,ty));
  return m && (m.t==='chaise'||m.t==='fauteuil') ? {d:m,kind:m.t,rangeable:false} : null;
}
function asseoir({d,kind}){
  const [w,h]=dims(d), X=d.x*T, Y=d.y*T, cle=(d.y+h)*T-4+.5;
  if(kind==='lit') J.pose={type:'allonge',X,Y,w:w*T,h:h*T,col:(ITEMS[d.n]||{}).col||d.col||'#7fb6d9',cle,t0:performance.now()};
  else J.pose={type:'assis',sx:X+w*T/2,sy:Y+{chaise:7,fauteuil:9,banc:13}[kind],cle};
  bip(kind==='lit'?330:520,.06,'triangle');
}
function seLever(){ J.pose=null; J.dir=0; }
function ranger(){
  if(fenOuverte()||dialogue||peche||introOuverte()) return;
  if(J.pose){ toast('Lève-toi d\'abord !'); return; }
  const [fx,fy]=devant(), tx=Math.floor(fx/T), ty=Math.floor(fy/T), liste=scene==='tente'?S.tente:scene==='ile'?S.deco:null;
  const i=liste?objetSous(liste,tx,ty):-1;
  if(i<0){ toast(liste?'Rien à ranger ici.':'Ce n\'est pas chez toi, on ne range rien !'); return; }
  const d=liste.splice(i,1)[0]; ajouter(d.n); toast('Rangé dans le sac : '+d.n); bip(500,.06); sauver();
}
// le joueur assis ou allongé
function dPose(){
  const p=J.pose;
  if(p.type==='assis'){ dJoueur({x:p.sx,y:p.sy+7,dir:0,bouge:false,pas:0,assis:true}); return; }
  const tn=S.tenue, fille=tn.genre!=='m', hx=p.X+p.w/2, hy=p.Y+15, cheveux='#5b3a24';
  if(fille){ g.fillStyle=cheveux; g.beginPath(); g.ellipse(hx,hy+1,15,12,0,0,7); g.fill(); }        // cheveux étalés sur l'oreiller
  g.fillStyle='#ffd9b8'; g.beginPath(); g.arc(hx,hy+2,10,0,7); g.fill();
  g.fillStyle=cheveux; g.beginPath(); g.arc(hx,hy-1,10.5,Math.PI,0); g.fill();
  g.strokeStyle='#2a1d14'; g.lineWidth=1.5; [-4,4].forEach(o=>{ g.beginPath(); g.arc(hx+o,hy+3,2,.15*Math.PI,.85*Math.PI); g.stroke(); });   // yeux fermés
  g.fillStyle='#ffb3a066'; g.beginPath(); g.arc(hx-7,hy+7,2.3,0,7); g.arc(hx+7,hy+7,2.3,0,7); g.fill();
  // couverture remontée jusqu'au menton, avec la forme du corps
  const by=p.Y+p.h*.42-6; g.fillStyle=p.col; g.beginPath(); g.roundRect(p.X+6,by,p.w-12,p.Y+p.h-6-by,6); g.fill();
  g.fillStyle='rgba(255,255,255,.22)'; g.beginPath(); g.ellipse(hx,by+(p.Y+p.h-6-by)*.48,p.w*.24,(p.Y+p.h-6-by)*.36,0,0,7); g.fill();
  g.fillStyle=fonce(p.col,.85); g.fillRect(p.X+6,by,p.w-12,5);
  // des petits « z » qui montent
  const t=(performance.now()-p.t0)/1000; g.fillStyle='#3b2a1a'; g.textAlign='center';
  for(let k=0;k<3;k++){ const a=((t*.6+k/3)%1); g.globalAlpha=1-a; g.font=`800 ${10+a*8}px "Baloo 2",sans-serif`; g.fillText('z',hx+14+a*14,hy-8-a*26); }
  g.globalAlpha=1;
}
// petite bulle d'aide au-dessus du joueur (armoire, sièges, se lever)
function texteAide(){
  if(fenOuverte()||dialogue||peche||introOuverte()) return '';
  if(J.pose) return 'E : se lever';
  if(armoireDevant()>=0) return 'E : se changer';
  const s=siegeDevant(); if(!s) return '';
  return (s.kind==='lit'?'E : s\'allonger':'E : s\'asseoir')+(s.rangeable?(tactile?' · appui long : ranger':' · R : ranger'):'');
}
function dAide(largeur){
  const txt=texteAide(); if(!txt) return;
  g.font='700 13px "Baloo 2",sans-serif'; g.textAlign='center';
  const w=g.measureText(txt).width+18, px=J.pose?(J.pose.sx||J.pose.X+J.pose.w/2):J.x, py=J.pose?(J.pose.sy||J.pose.Y)-50:J.y-58;
  const bx=largeur?Math.max(w/2+4,Math.min(largeur-w/2-4,px)):px;
  g.fillStyle='#fff8e6'; g.beginPath(); g.roundRect(bx-w/2,py-16,w,22,11); g.fill(); g.strokeStyle='#e9c26e'; g.lineWidth=2; g.stroke(); g.fillStyle='#3b2a1a'; g.fillText(txt,bx,py);
}
let secousse=0, arbreSecoue=-1;

function commencerPeche(x,y,hab){ peche={phase:'attente', x, y, hab, t:performance.now()+1500+alea()*3500}; toast('Tu lances ta ligne… attends que ça morde !'); bip(300,.12,'triangle'); }
function attraperPoisson(){
  const h=heure(), liste=Object.keys(ITEMS).filter(n=>{ const it=ITEMS[n]; if(it.hab!==peche.hab) return false; const [a,b]=it.h; return (h>=a&&h<b)||(h+24>=a&&h+24<b); });
  let tot=liste.reduce((s,n)=>s+ITEMS[n].p,0), r=alea()*tot, n=liste[0];
  for(const m of liste){ r-=ITEMS[m].p; if(r<=0){ n=m; break; } }
  peche=null; ajouter(n); toast((ITEMS[n].rare?'Incroyable, un poisson rare ! ':'')+`Tu as pêché : ${n} !`); if(ITEMS[n].rare) bip(1560,.25); bip(660); bip(880,.1); bip(1320,.2);
}

// ---------- Mise à jour ----------
let dernier=performance.now(), minuteur=0;
function maj(dt,t){
  // déplacement
  let dx=0, dy=0;
  if(!dialogue && !peche && !fenOuverte()){
    if(touches.g) dx-=1; if(touches.d) dx+=1; if(touches.h) dy-=1; if(touches.b) dy+=1;
  }
  if(J.pose && (dx||dy)) seLever();
  J.bouge=!!(dx||dy);
  if(J.bouge){
    const v=(touches.vite?190:120)*dt, n=Math.hypot(dx,dy);
    J.dir = Math.abs(dx)>Math.abs(dy) ? (dx>0?1:3) : (dy>0?0:2);
    const nx=J.x+dx/n*v, ny=J.y+dy/n*v, bl=scene==='ile'?bloque:bloqueInt;
    if(!bl(nx,J.y)) J.x=nx; if(!bl(J.x,ny)) J.y=ny;
    J.pas+=dt*12;
    if(scene!=='ile' && J.y>(PH-1)*T+8){ sortir(); return; }
  }
  // habitant chez lui (on est dans sa maison)
  const hi=habs.find(x=>x.id===scene);
  if(hi && hi.dedans && !(dialogue && dialogue.qui && dialogue.qui.id===hi.id)){
    if(hi.ipause>0) hi.ipause-=dt;
    else { if(!hi.icible) hi.icible=[(1+alea()*10)*T,(3+alea()*5)*T];
      const ex=hi.icible[0]-hi.ix, ey=hi.icible[1]-hi.iy, d=Math.hypot(ex,ey);
      if(d<4){ hi.icible=null; hi.ipause=1+alea()*3; }
      else { const v=34*dt, nx=hi.ix+ex/d*v, ny=hi.iy+ey/d*v;
        if(bloqueInt(nx,ny,false) || Math.hypot(nx-J.x,ny-J.y)<22){ hi.icible=null; hi.ipause=.5; }
        else { hi.ix=nx; hi.iy=ny; hi.ipas+=dt*10; hi.idir=Math.abs(ex)>Math.abs(ey)?(ex>0?1:3):(ey>0?0:2); } } }
  }
  // habitants
  habs.forEach(h=>{
    if(absent(h) || (dialogue && dialogue.qui && dialogue.qui.id===h.id)) return;
    if(h.pause>0){ h.pause-=dt; return; }
    if(!h.cible){ h.cible=[(h.maison[0]+1.5+(alea()*8-4))*T, (h.maison[1]+3+(alea()*6-2))*T]; }
    const ex=h.cible[0]-h.x, ey=h.cible[1]-h.y, d=Math.hypot(ex,ey);
    if(d<4){ h.cible=null; h.pause=1+alea()*4; return; }
    const v=38*dt, nx=h.x+ex/d*v, ny=h.y+ey/d*v;
    if(bloque(nx,ny) || Math.hypot(nx-J.x,ny-J.y)<22){ h.cible=null; h.pause=.5; return; }
    h.x=nx; h.y=ny; h.pas+=dt*10; h.dir=Math.abs(ex)>Math.abs(ey)?(ex>0?1:3):(ey>0?0:2);
  });
  // pêche
  if(peche && peche.phase==='attente' && t>peche.t){ peche.phase='touche'; peche.fin=t+750; bip(1200,.05,'square'); }
  if(peche && peche.phase==='touche' && t>peche.fin){ peche=null; toast('Il s\'est échappé… Sois plus rapide !'); bip(200,.15); }
  // insectes (dehors seulement)
  const nuit=obscurite()>.3;
  if(scene==='ile'){
  insectes=insectes.filter(b=>{ b.t+=dt; b.x+=b.vx*dt; b.y+=b.vy*dt+Math.sin(b.t*3+b.ph)*.4; if(alea()<.02){ b.vx=(alea()-.5)*60; b.vy=(alea()-.5)*40; }
    return Math.hypot(b.x-J.x,b.y-J.y)<700 && (ITEMS[b.n].nuit?nuit:!nuit) && (!ITEMS[b.n].h || dansHeures(ITEMS[b.n].h)) && b.t<90; });
  if(insectes.length<6 && alea()<dt*.6){
    const cand=Object.keys(ITEMS).filter(n=>ITEMS[n].c==='insecte' && (nuit?ITEMS[n].nuit:ITEMS[n].jour) && (!ITEMS[n].h || dansHeures(ITEMS[n].h)));
    let tot=cand.reduce((s,n)=>s+ITEMS[n].p,0), r=alea()*tot, n=cand[0]; for(const m of cand){ r-=ITEMS[m].p; if(r<=0){n=m;break;} }
    for(let e=0;e<20;e++){ const x=J.x+(alea()-.5)*800, y=J.y+(alea()-.5)*500, k=id(Math.floor(x/T),Math.floor(y/T));
      const pres=ITEMS[n].mare?sol[k]===3||sol[k+1]===3||sol[k-1]===3:sol[k]===2;
      if(pres && Math.hypot(x-J.x,y-J.y)>200){ insectes.push({n,x,y,vx:(alea()-.5)*40,vy:(alea()-.5)*30,t:0,ph:alea()*6}); break; } }
  }
  }
  // repousse et coquillages
  minuteur+=dt;
  if(minuteur>5){ minuteur=0;
    let change=false;
    for(const k in S.arbres){ const a=S.arbres[k]; if(a.n<3 && Date.now()-a.t>150000){ a.n=3; change=true; } }
    const coqs=S.sol.filter(o=>ITEMS[o.n].c==='mer').length;
    if(coqs<8 && alea()<.45){
      for(let e=0;e<40;e++){ const x=Math.floor(alea()*W), y=Math.floor(alea()*H), k=id(x,y);
        if(sol[k]===1 && !objet[k]){ const r=alea(), n=r<.55?'Coquillage':r<.75?'Étoile de mer':r<.9?'Conque':'Corail'; S.sol.push({n,x:x*T+8+alea()*16,y:y*T+10+alea()*14}); change=true; break; } }
    }
    nouvelleJournee(); majHud();
    S.joueur=posIle();
    if(change) sauver(); else sauverDiscret();
  }
}

// ---------- Rendu ----------
function rendu(t){
  if(scene!=='ile'){ renduInterieur(t); dessinerMessages(); return; }
  const cx=W*T<VW?(W*T-VW)/2:Math.max(0,Math.min(W*T-VW, J.x-VW/2)), cy=H*T<VH?(H*T-VH)/2:Math.max(0,Math.min(H*T-VH, J.y-VH/2));
  g.save(); g.fillStyle='#2ba3b8'; g.fillRect(0,0,VW,VH); g.translate(-Math.round(cx),-Math.round(cy));
  g.drawImage(fond,0,0);
  // écume et reflets
  const s=t/1000;
  g.strokeStyle='rgba(255,255,255,.75)'; g.lineWidth=2;
  cotes.forEach(([x,y])=>{ if(x*T<cx-T||x*T>cx+VW||y*T<cy-T||y*T>cy+VH) return; const o=Math.sin(s*1.6+x*.7+y*.5)*3; g.beginPath(); g.moveTo(x*T+4,y*T+16+o); g.quadraticCurveTo(x*T+16,y*T+10+o,x*T+28,y*T+16+o); g.stroke(); });
  g.strokeStyle='rgba(255,255,255,.35)';
  for(let i=0;i<40;i++){ const x=((i*197+s*14)%(W*T)), y=(i*131)%(H*T); const k=id(Math.floor(x/T),Math.floor(y/T)); if(sol[k]===0||sol[k]===3){ g.beginPath(); g.moveTo(x,y); g.lineTo(x+10,y); g.stroke(); } }
  // éléments au sol
  S.plantes.forEach(dPlante);
  S.deco.filter(traversable).forEach(dDeco);
  S.sol.forEach(o=>{ ombre(o.x,o.y+6,7); icone(g,o.n,o.x-11,o.y-14,22); });
  // pêche
  if(peche){ const dip=peche.phase==='touche'?4:Math.sin(s*4)*1.5;
    g.strokeStyle='rgba(255,255,255,.7)'; g.lineWidth=1; g.beginPath(); g.moveTo(J.x,J.y-30); g.quadraticCurveTo((J.x+peche.x)/2,Math.min(J.y,peche.y)-30,peche.x,peche.y); g.stroke();
    g.fillStyle='#fff'; g.beginPath(); g.arc(peche.x,peche.y+dip,4,0,7); g.fill(); g.fillStyle='#ff5a4b'; g.beginPath(); g.arc(peche.x,peche.y+dip-1,4,Math.PI,0); g.fill();
    if(peche.phase==='touche'){ g.fillStyle='#fff8e6'; g.beginPath(); g.arc(J.x,J.y-62,13,0,7); g.fill(); g.fillStyle='#ff5a4b'; g.font='800 22px "Baloo 2",sans-serif'; g.textAlign='center'; g.fillText('!',J.x,J.y-54); }
  }
  // tri par profondeur
  const liste=[];
  const tx0=Math.floor(cx/T)-2, tx1=Math.ceil((cx+VW)/T)+2, ty0=Math.floor(cy/T)-1, ty1=Math.ceil((cy+VH)/T)+3;
  for(let y=Math.max(0,ty0);y<Math.min(H,ty1);y++) for(let x=Math.max(0,tx0);x<Math.min(W,tx1);x++){ const o=objet[id(x,y)]; if(o) liste.push({y:y*T+28,f:()=>{ const k=id(x,y); let sx=0; if(k===arbreSecoue && t-secousse<300) sx=Math.sin((t-secousse)/20)*3; g.save(); g.translate(sx,0); o.k==='arbre'?dArbre(k):o.k==='palmier'?dPalmier(k):dRocher(k); g.restore(); }}); }
  const nuit=obscurite();
  batiments.forEach(b=>liste.push({y:(b.y+b.h)*T,f:()=>dBatiment(b,nuit)}));
  S.deco.filter(d=>!traversable(d)).forEach(d=>liste.push({y:(d.y+dims(d)[1])*T-4,f:()=>dDeco(d)}));
  habs.filter(h=>!absent(h)).forEach(h=>liste.push({y:h.y,f:()=>{ dAnimal(h.x,h.y,h,h.dir,h.pas); if(Math.hypot(h.x-J.x,h.y-J.y)<70){ g.font='700 13px "Baloo 2",sans-serif'; g.textAlign='center'; const w=g.measureText(h.nom).width+14; g.fillStyle='#fff8e6'; g.fillRect(h.x-w/2,h.y-62,w,18); g.fillStyle='#3b2a1a'; g.fillText(h.nom,h.x,h.y-49); } }}));
  liste.push(J.pose?{y:J.pose.cle,f:dPose}:{y:J.y,f:()=>dJoueur(J)});
  liste.sort((a,b)=>a.y-b.y).forEach(e=>e.f());
  dAide(0);
  insectes.forEach(b=>dInsecte(b,s));
  g.restore();
  // nuit et lumières
  if(nuit>0){
    gl.globalCompositeOperation='source-over'; gl.clearRect(0,0,VW,VH);
    gl.fillStyle=`rgba(16,22,70,${nuit})`; gl.fillRect(0,0,VW,VH);
    gl.globalCompositeOperation='destination-out';
    const trou=(x,y,r,f=1)=>{ const gr=gl.createRadialGradient(x-cx,y-cy,0,x-cx,y-cy,r); gr.addColorStop(0,`rgba(0,0,0,${f})`); gr.addColorStop(1,'rgba(0,0,0,0)'); gl.fillStyle=gr; gl.beginPath(); gl.arc(x-cx,y-cy,r,0,7); gl.fill(); };
    trou(J.x,J.y-16,110,.75);
    batiments.forEach(b=>{ if(b.type==='musee'){ trou((b.x+1.4)*T,(b.y+2.2)*T,50,.8); trou((b.x+2.6)*T,(b.y+2.2)*T,50,.8); } if(b.type==='maison'){ trou(b.x*T+22,b.y*T+33,60,.8); trou((b.x+b.w)*T-22,b.y*T+33,60,.8); } if(b.type==='boutique') trou((b.x+2)*T,(b.y+1)*T,120,.7); });
    S.deco.forEach(d=>{ if(d.n==='Lanterne') trou(d.x*T+16,d.y*T+4,140,.95); if(d.n==='Lampe') trou(d.x*T+16,d.y*T-12,90,.85); });
    insectes.forEach(b=>{ if(b.n==='Luciole') trou(b.x,b.y,26,.9); if(b.n==='Scarabée lunaire') trou(b.x,b.y,34,.9); });
    g.drawImage(lumiere,0,0,VW,VH);
    // étoiles
    g.fillStyle=`rgba(255,255,230,${nuit})`; for(let i=0;i<30;i++){ const x=(i*233)%VW, y=(i*97)%VH; if(sol[id(Math.floor((x+cx)/T),Math.floor((y+cy)/T))]===0 && Math.sin(s*2+i)>.2) g.fillRect(x,y,2,2); }
  }
  dessinerMessages();
}
function dessinerMessages(){
  const now=performance.now(); messages=messages.filter(m=>m.fin>now).slice(-3);
  const bas=(dialogue||fenOuverte())?VH*.5:VH-48;     // au-dessus de la bulle de dialogue quand elle est ouverte
  messages.forEach((m,i)=>{ g.font='700 17px "Baloo 2",sans-serif'; g.textAlign='center'; const w=g.measureText(m.t).width+30, y=bas-(messages.length-1-i)*38;
    g.fillStyle='rgba(255,248,230,.95)'; g.beginPath(); g.roundRect(VW/2-w/2,y,w,30,15); g.fill(); g.fillStyle='#3b2a1a'; g.fillText(m.t,VW/2,y+21); });
}

function boucle(t){ const dt=Math.min(.05,(t-dernier)/1000); dernier=t; maj(dt,t); rendu(t); requestAnimationFrame(boucle); }

// ---------- Panneaux ----------
const elSac=document.getElementById('sac'), elNom=document.getElementById('nom-objet');
function majSac(){
  const noms=Object.keys(S.sac).filter(n=>S.sac[n]>0);
  const cases=[];
  for(let i=0;i<15;i++){ const n=noms[i]; cases.push(n?`<button class="case${sel===n?' sel':''}" data-n="${n}" aria-label="${n}, ${S.sac[n]}"><canvas width="64" height="64"></canvas><i>${S.sac[n]}</i></button>`:'<div class="case"></div>'); }
  elSac.innerHTML=cases.join('');
  elSac.querySelectorAll('button').forEach(b=>{ const c=b.querySelector('canvas').getContext('2d'); c.scale(2,2); icone(c,b.dataset.n,0,0,32);
    b.onclick=()=>{ const n=b.dataset.n, it=ITEMS[n]; const choisi = (it.c==='graine'||it.c==='deco') && sel!==n; sel = choisi ? n : null; majSac();
      elNom.textContent = n+' · vaut '+it.v+' écus' + ((it.c==='graine'||it.c==='deco')?'':' · à vendre chez Pépin');
      if(choisi){ fermerPops(); toast(n+' en main : '+(it.c==='graine'?'agis sur l\'herbe pour planter !':'agis sur le sol pour poser (dehors ou dans ta tente) !')); } }; });
  if(!noms.length) elNom.textContent='Ton sac est vide. Va explorer !';
  else if(!elNom.textContent) elNom.textContent='Clique sur des graines ou un objet de déco pour le prendre en main.';
  const mini=document.querySelector('#b-sac canvas'), mc=mini.getContext('2d'); mc.setTransform(1,0,0,1,0,0); mc.clearRect(0,0,48,48);
  mini.style.display = sel ? 'block' : 'none'; if(sel) icone(mc,sel,4,4,40);
}
function majQuetes(){
  document.getElementById('quetes').innerHTML=HABITANTS.map(h=>{ const q=S.quetes[h.id], a=S.amitie[h.id]||0;
    const pret=q && !q.fait && (S.sac[q.n]||0)>=q.k;
    const txt=!q?'…':q.fait?'Merci ! À demain.':`${q.k} × ${q.n} (${Math.min(S.sac[q.n]||0,q.k)}/${q.k})`+(pret?` <span class="pret">· prêt, va ${h.id==='gaston'?'le':'la'} voir !</span>`:'');
    const [ha,hz]=HORAIRES[h.id], ici=chezSoi(h);
    return `<div class="quete"><span><b>${h.nom}</b> · ${q&&q.fait?'demande remplie':'récompense '+(q?recompense(q):0)+' écus'}<br>${txt}<br><small>À la maison de ${fmtH(ha)} à ${fmtH(hz)}${ici?' · <span class="pret">chez '+(h.id==='gaston'?'lui':'elle')+' en ce moment</span>':''}<br>Adore ${h.fleurTxt}${S.fleurJour[h.id]===aujourdhui()?' · fleur offerte aujourd\'hui':''}</small></span><span class="coeurs" aria-label="amitié ${String(Math.min(a,5)).replace('.',',')} sur 5">${'♥'.repeat(Math.min(Math.floor(a),5))}${'♡'.repeat(Math.max(0,5-Math.floor(a)))}${a<5?`<span class="jauge"><i style="width:${Math.round(a%1*100)}%"></i></span>`:''}</span></div>`; }).join('');
  majPastille();
}
function majPastille(){ const n=HABITANTS.filter(h=>{ const q=S.quetes[h.id]; return q && !q.fait && (S.sac[q.n]||0)>=q.k; }).length;
  const p=document.getElementById('pastille-q'); p.textContent=n; p.style.display=n?'grid':'none'; }
function majEncy(){
  const n=ENCY.filter(x=>S.ency[x]).length;
  const nm=ENCY.filter(x=>S.musee[x]).length;
  document.getElementById('ency-compte').textContent=`${n}/${ENCY.length} · ${nm} au musée`;
  document.getElementById('ency-barre').style.width=(n/ENCY.length*100)+'%';
  const el=document.getElementById('ency');
  el.innerHTML=['poisson','insecte','mer'].map(c=>`<b style="grid-column:1/-1;margin-top:6px">${{poisson:'Poissons',insecte:'Insectes',mer:'Trésors de la mer'}[c]}</b>`+ENCY.filter(x=>ITEMS[x].c===c).map(x=>`<span class="${S.ency[x]?'':'non'}"><canvas width="56" height="56" data-i="${x}" style="width:28px;height:28px"></canvas>${S.ency[x]?x+(S.musee[x]?' <small style="opacity:.6">· musée</small>':''):'???'}</span>`).join('')).join('');
  el.querySelectorAll('canvas').forEach(c=>{ const x=c.getContext('2d'); x.scale(1.75,1.75); if(S.ency[c.dataset.i]) icone(x,c.dataset.i,0,0,32); else { x.fillStyle='#e6cf93'; x.beginPath(); x.arc(16,16,10,0,7); x.fill(); } });
}
function majHud(){
  document.getElementById('h-ecus').textContent=S.ecus;
  const d=new Date(); document.getElementById('h-heure').textContent=d.toLocaleDateString('fr-FR',{weekday:'long'})+' · '+fmtHeure(heure()); dessinerHorloge();
  majQuetes();
}

// ---------- Horloge du jeu ----------
// Une horloge de 24 h : minuit en bas, 6 h à gauche, midi en haut, 18 h à droite. Chaque quart a son décor.
const elH=document.getElementById('horloge'), ch=elH.getContext('2d');
const angleDe=h=>h/24*Math.PI*2+Math.PI/2;
const QUARTS=[ {de:3,a:9,fond:'#ffd2a8',nom:'matin'}, {de:9,a:15,fond:'#9fdaf5',nom:'midi'},
               {de:15,a:21,fond:'#f6a072',nom:'apresmidi'}, {de:21,a:27,fond:'#2c427a',nom:'nuit'} ];
function soleil(c,x,y,r,col,rayons){ c.fillStyle=col; if(rayons){ c.strokeStyle=col; c.lineWidth=2; for(let k=0;k<8;k++){ const a=k*Math.PI/4; c.beginPath(); c.moveTo(x+Math.cos(a)*(r+3),y+Math.sin(a)*(r+3)); c.lineTo(x+Math.cos(a)*(r+7),y+Math.sin(a)*(r+7)); c.stroke(); } }
  c.beginPath(); c.arc(x,y,r,0,7); c.fill(); }
function dessinerHorloge(){
  const R=110, cx=110, cy=110; ch.clearRect(0,0,220,220);
  ch.fillStyle='#fff8e6'; ch.beginPath(); ch.arc(cx,cy,R,0,7); ch.fill();
  QUARTS.forEach(q=>{ ch.fillStyle=q.fond; ch.beginPath(); ch.moveTo(cx,cy); ch.arc(cx,cy,R-8,angleDe(q.de),angleDe(q.a)); ch.closePath(); ch.fill();
    const m=angleDe((q.de+q.a)/2), x=cx+Math.cos(m)*58, y=cy+Math.sin(m)*58;
    ch.save(); ch.beginPath(); ch.moveTo(cx,cy); ch.arc(cx,cy,R-8,angleDe(q.de),angleDe(q.a)); ch.closePath(); ch.clip();
    if(q.nom==='matin'){ soleil(ch,x,y+6,13,'#ffb43a',true); ch.fillStyle='#8fcf6a'; ch.fillRect(x-30,y+6,60,22); ch.fillStyle='#ffffffaa'; ch.beginPath(); ch.arc(x+14,y-16,5,0,7); ch.arc(x+21,y-16,6,0,7); ch.fill(); }
    if(q.nom==='midi'){ soleil(ch,x,y,14,'#ffd23a',true); }
    if(q.nom==='apresmidi'){ soleil(ch,x,y+6,13,'#ff7a3a',true); ch.fillStyle='#e0613f'; ch.fillRect(x-30,y+6,60,22); ch.fillStyle='#7a4a8a55'; ch.fillRect(x-30,y+3,60,3); }
    if(q.nom==='nuit'){ ch.fillStyle='#fff3c4'; ch.beginPath(); ch.arc(x,y,12,0,7); ch.fill(); ch.fillStyle=q.fond; ch.beginPath(); ch.arc(x+6,y-4,10,0,7); ch.fill();
      ch.fillStyle='#fff'; [[-20,-12],[16,10],[-14,14],[22,-14]].forEach(([a,b])=>ch.fillRect(x+a,y+b,3,3)); }
    ch.restore(); });
  // graduations toutes les 3 h et chiffres principaux
  ch.strokeStyle='#e9c26e'; ch.lineWidth=8; ch.beginPath(); ch.arc(cx,cy,R-4,0,7); ch.stroke();
  ch.fillStyle='#3b2a1a'; ch.font='800 15px "Baloo 2",sans-serif'; ch.textAlign='center'; ch.textBaseline='middle';
  [[0,'0'],[6,'6'],[12,'12'],[18,'18']].forEach(([h,t])=>{ const a=angleDe(h); ch.fillStyle='#fff8e6'; ch.beginPath(); ch.arc(cx+Math.cos(a)*(R-20),cy+Math.sin(a)*(R-20),11,0,7); ch.fill(); ch.fillStyle='#3b2a1a'; ch.fillText(t,cx+Math.cos(a)*(R-20),cy+Math.sin(a)*(R-19)); });
  // aiguille
  const a=angleDe(heure());
  ch.strokeStyle='#3b2a1a'; ch.lineWidth=7; ch.lineCap='round'; ch.beginPath(); ch.moveTo(cx,cy); ch.lineTo(cx+Math.cos(a)*(R-34),cy+Math.sin(a)*(R-34)); ch.stroke();
  ch.fillStyle='#ff7a59'; ch.beginPath(); ch.arc(cx+Math.cos(a)*(R-34),cy+Math.sin(a)*(R-34),9,0,7); ch.fill();
  ch.fillStyle='#3b2a1a'; ch.beginPath(); ch.arc(cx,cy,8,0,7); ch.fill();
}
function reglerHeure(h){ S.decalage=((h-heureReelle())%24+24)%24; majHud(); }
let tourne=false;
function heureSousPointeur(e){ const r=elH.getBoundingClientRect(), x=e.clientX-r.left-r.width/2, y=e.clientY-r.top-r.height/2;
  let h=((Math.atan2(y,x)-Math.PI/2)/(Math.PI*2)*24+48)%24; return Math.round(h*4)/4; }   // au quart d'heure près
elH.addEventListener('pointerdown',e=>{ e.preventDefault(); tourne=true; elH.setPointerCapture(e.pointerId); reglerHeure(heureSousPointeur(e)); });
elH.addEventListener('pointermove',e=>{ if(tourne) reglerHeure(heureSousPointeur(e)); });
const lacher=()=>{ if(!tourne) return; tourne=false; sauver(); toast('Il est maintenant '+fmtHeure(heure())+'.'); cv.focus(); };
elH.addEventListener('pointerup',lacher); elH.addEventListener('pointercancel',lacher);
document.getElementById('h-plus').onclick=()=>{ reglerHeure(heure()+1); sauver(); toast('Il est maintenant '+fmtHeure(heure())+'.'); cv.focus(); };
document.getElementById('h-reel').onclick=()=>{ S.decalage=0; majHud(); sauver(); toast('Retour à l\'heure réelle : '+fmtHeure(heure())+'.'); cv.focus(); };

// ---------- Sauvegarde ----------
function sauver(){ S.joueur=posIle(); try{ localStorage.setItem(SAUV, JSON.stringify(S)); }catch(e){} }
let derniereSauv=0; function sauverDiscret(){ if(performance.now()-derniereSauv>15000){ derniereSauv=performance.now(); sauver(); } }

// ---------- Commandes ----------
const CLES={ArrowLeft:'g',KeyA:'g',KeyQ:'g',ArrowRight:'d',KeyD:'d',ArrowUp:'h',KeyW:'h',KeyZ:'h',ArrowDown:'b',KeyS:'b'};
addEventListener('keydown',e=>{
  if(e.target.tagName==='BUTTON' && (e.code==='Space'||e.code==='Enter')) return;
  if(CLES[e.code]){ touches[CLES[e.code]]=true; e.preventDefault(); }
  if(e.key==='Shift') touches.vite=true;
  if(e.code==='Space'||e.code==='KeyE'||e.code==='Enter'){ e.preventDefault(); if(!e.repeat) agir(); }
  if(e.code==='Escape' && introOuverte()){ document.getElementById('b-jouer').click(); return; }
  if(e.code==='Escape'){ if(fen.style.display==='block') fermerBoutique(); else if(fenOuverte()) fermerPops(); else if(dialogue && !dialogue.attente) fermerDialogue(); }
  if(document.getElementById('p-intro').style.display==='block') return;
  if(!dialogue && fen.style.display!=='block'){ if(e.code==='KeyI') ouvrirPop('sac'); if(e.code==='KeyO') ouvrirPop('quetes'); if(e.code==='KeyP') ouvrirPop('ency');
    if(e.code==='KeyR' && !e.repeat) ranger();
    if(e.code==='KeyC' && !fenOuverte()){ if(scene!=='tente') toast('Pour te changer, va devant l\'armoire de ta tente.'); else { const i=S.tente.findIndex(d=>d.n==='Armoire'); if(i>=0) ouvrirArmoire(i); else toast('Il te faut une armoire : Pépin en vend.'); } } }
});
addEventListener('keyup',e=>{ if(CLES[e.code]) touches[CLES[e.code]]=false; if(e.key==='Shift') touches.vite=false; });
addEventListener('blur',()=>{ for(const k in touches) touches[k]=false; });
document.querySelectorAll('#croix button').forEach(b=>{
  const d=b.dataset.d, on=e=>{e.preventDefault(); touches[d]=true;}, off=e=>{e.preventDefault(); touches[d]=false;};
  b.addEventListener('pointerdown',on); b.addEventListener('pointerup',off); b.addEventListener('pointerleave',off); b.addEventListener('pointercancel',off);
});
// bouton A : appui court = agir, appui long = ranger le meuble devant soi
{ const a=document.getElementById('btn-a'); let minuteurA=null, longA=false;
  a.addEventListener('pointerdown',e=>{ e.preventDefault(); longA=false; minuteurA=setTimeout(()=>{ longA=true; ranger(); },450); });
  const fin=e=>{ e.preventDefault(); if(minuteurA){ clearTimeout(minuteurA); minuteurA=null; if(!longA) agir(); } };
  a.addEventListener('pointerup',fin); a.addEventListener('pointercancel',()=>{ clearTimeout(minuteurA); minuteurA=null; }); }
cv.addEventListener('pointerdown',()=>cv.focus());

// ---------- Démarrage ----------
function demarrer(data){
  let charge=null;
  if(data && data.ecus!==undefined) charge=data;
  else { try{ charge=JSON.parse(localStorage.getItem(SAUV)||'null'); }catch(e){} }
  S=Object.assign(nouvelEtat(), charge||{});
  S.deco=S.deco.filter(d=>{ const [w,h]=dims(d); for(let j=d.y;j<d.y+h;j++) for(let i=d.x;i<d.x+w;i++) if(bati[id(i,j)]){ S.sac[d.n]=(S.sac[d.n]||0)+1; return false; } return true; });
  S.plantes=S.plantes.filter(p=>!bati[id(p.x,p.y)]);
  S.sol=S.sol.filter(o=>{ const s=sol[id(Math.floor(o.x/T),Math.floor(o.y/T))]; return s===1||s===2; });
  [J.x,J.y]=S.joueur; if(bloque(J.x,J.y)){ J.x=TENTE[0]*T+32; J.y=(TENTE[1]+2)*T+20; }
  window.claude?.hot?.snapshot?.(()=>{ S.joueur=posIle(); return S; });
  dessinerFond(); nouvelleJournee(); majSac(); majQuetes(); majEncy(); majHud();
  const intro=document.getElementById('p-intro'); intro.style.display='block';
  intro.querySelectorAll('canvas[data-i]').forEach(c=>{ c.width=c.height=68; const x=c.getContext('2d'); x.scale(2,2); icone(x,c.dataset.i,1,1,32); });
  const jouer=()=>{ intro.style.display='none'; cv.focus(); if(!charge) setTimeout(()=>ouvrirDialogue('Bienvenue',['Bienvenue à Happy Village !','Secoue les arbres, pêche face à l\'eau, attrape des insectes et ramasse des coquillages sur la plage.','Les habitants ont souvent un petit service à te demander. Et Pépin, à la boutique, rachète tout. Bonne balade !']),300); };
  document.getElementById('b-jouer').onclick=jouer; document.getElementById('b-jouer').focus();
  requestAnimationFrame(t=>{ dernier=t; boucle(t); });
}
window.claude?.hot?.ready ? window.claude.hot.ready(demarrer) : demarrer(window.claude?.hot?.data ?? {});
}
