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
  'Papillon blanc':{v:60,c:'insecte',col:'#ffffff',jour:1,p:10}, 'Papillon bleu':{v:250,c:'insecte',col:'#4aa3ff',jour:1,p:2},
  'Coccinelle':{v:80,c:'insecte',col:'#e23b2e',jour:1,p:6}, 'Libellule':{v:180,c:'insecte',col:'#3fc1a0',jour:1,p:4,mare:1},
  'Luciole':{v:300,c:'insecte',col:'#fff27a',nuit:1,p:8},
  'Graines':{v:20,c:'graine',col:'#b5874a',prix:80}, 'Lanterne':{v:300,c:'deco',col:'#ffcf5a',prix:600},
  'Banc':{v:200,c:'deco',col:'#a06a3b',prix:400}, 'Théière':{v:500,c:'deco',col:'#7bb6a4'},
  'Plante en pot':{v:500,c:'deco',col:'#4f9a4a'}, 'Nénuphar en pot':{v:500,c:'deco',col:'#6fbf4f'}
};
const ENCY = Object.keys(ITEMS).filter(n=>['poisson','insecte','mer'].includes(ITEMS[n].c));
const HABITANTS = [
  {id:'moka',nom:'Moka',esp:'herisson',corps:'#8a5a3c',visage:'#ecd0a8',maison:[15,9],toit:'#c9603f',mur:'#f4e2c0',cadeau:'Théière',
   lignes:["Oh, bonjour ! Je viens de préparer du thé à la camomille.","Les journées passent si doucement ici… j'adore ça.","Tu sais que les hérissons ronflent ? Moi, jamais. Enfin… je crois."],
   nuit:["Tu ne dors pas ? Moi non plus. J'aime écouter les vagues."]},
  {id:'brioche',nom:'Brioche',esp:'lapin',corps:'#f3e3c8',visage:'#fff5e6',maison:[27,8],toit:'#6f8fd8',mur:'#fff1dc',cadeau:'Plante en pot',
   lignes:["Coucou ! Tu as vu ? Les papillons sont de sortie !","Je m'entraîne pour faire le tour de l'île en courant. Hop hop !","Un jour, j'aurai le plus beau jardin de l'île. Tu verras !"],
   nuit:["Chut… les lucioles sont sorties. C'est magique, non ?"]},
  {id:'gaston',nom:'Gaston',esp:'grenouille',corps:'#6fbf4f',visage:'#cfeaa9',maison:[31,19],toit:'#3f8f6b',mur:'#e9f1d8',cadeau:'Nénuphar en pot',
   lignes:["Croâ… la mare est bien calme aujourd'hui.","Un jour, je pêcherai le brochet géant. Un jour…","Il paraît que les raies sortent en fin de journée. Croâ !"],
   nuit:["La nuit, les poissons-chats viennent près du bord. Croâ…"]}
];
const DEMANDES = [['Pomme',3],['Noix de coco',2],['Coquillage',4],['Étoile de mer',1],['Sardine',2],['Carpe',1],['Papillon blanc',1],['Coccinelle',1],['Conque',1],['Bar',1]];
const TENTE = [22,20], BOUTIQUE = [20,13];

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
// Chemins (tente -> boutique, maisons -> place) : calculés ici pour qu'aucun arbre ni rocher ne les bloque
const CHEMINS = [[22,22,24,15], [22,15,24,15], ...HABITANTS.map(h=>[h.maison[0]+1,h.maison[1]+2,24,17])];   // longent la tente au lieu de la traverser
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
const nouvelEtat = () => ({ecus:300, sac:{'Graines':3}, ency:{}, arbres:{}, sol:[], plantes:[], deco:[], quetes:{}, amitie:{}, cadeaux:{}, jour:'', joueur:[TENTE[0]*T+32, (TENTE[1]+2)*T+20]});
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
  else if(it.c==='poisson'){ c.fillStyle=col; c.beginPath(); c.ellipse(15,16,11,6.5,0,0,7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(25,16); c.lineTo(31,10); c.lineTo(31,22); c.closePath(); c.fill(); c.stroke(); c.fillStyle='#222'; c.beginPath(); c.arc(9,14.5,1.6,0,7); c.fill();
    if(n==='Poulpe'){ c.clearRect(0,0,32,32); rond(16,13,9,col); c.fillStyle=col; for(let k=0;k<4;k++){c.fillRect(8+k*5,18,3,10);} c.fillStyle='#222'; c.fillRect(12,12,2,2); c.fillRect(18,12,2,2); }
    if(n==='Raie'){ c.clearRect(0,0,32,32); c.fillStyle=col; c.beginPath(); c.moveTo(16,6); c.lineTo(30,16); c.lineTo(16,22); c.lineTo(2,16); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(16,22); c.lineTo(17,31); c.strokeStyle=col; c.stroke(); } }
  else if(n==='Coccinelle'){ rond(16,17,9,col); c.fillStyle='#222'; c.beginPath(); c.arc(16,9,4,0,7); c.fill(); [[12,15],[20,15],[13,21],[19,21]].forEach(([a,b])=>{c.beginPath();c.arc(a,b,1.8,0,7);c.fill();}); c.fillRect(15.4,10,1.2,16); }
  else if(n==='Luciole'){ c.fillStyle='#fff6a855'; c.beginPath(); c.arc(16,18,13,0,7); c.fill(); rond(16,18,6,col); c.fillStyle='#5b4a2a'; c.beginPath(); c.ellipse(16,10,3,5,0,0,7); c.fill(); }
  else if(n==='Libellule'){ c.fillStyle='#bdeeff99'; [[-1,8],[1,8]].forEach(([d])=>{c.beginPath();c.ellipse(16+d*8,11,8,3,d*.3,0,7);c.fill();c.beginPath();c.ellipse(16+d*8,17,7,2.5,-d*.3,0,7);c.fill();}); c.fillStyle=col; c.fillRect(14.5,6,3,22); }
  else if(it.c==='insecte'){ c.fillStyle=col; [[-1],[1]].forEach(([d])=>{c.beginPath();c.ellipse(16+d*7,11,7,6,0,0,7);c.fill();c.stroke();c.beginPath();c.ellipse(16+d*6,21,5,4.5,0,0,7);c.fill();c.stroke();}); c.fillStyle='#3b2a1a'; c.fillRect(14.8,7,2.4,20); }
  else if(n==='Coquillage'){ c.fillStyle=col; c.beginPath(); c.moveTo(16,27); c.lineTo(4,12); c.quadraticCurveTo(16,0,28,12); c.closePath(); c.fill(); c.stroke(); c.strokeStyle='#d99a85'; for(let k=-2;k<=2;k++){c.beginPath();c.moveTo(16,26);c.lineTo(16+k*5,8+Math.abs(k)*2);c.stroke();} }
  else if(n==='Conque'){ c.fillStyle=col; c.beginPath(); c.moveTo(4,22); c.quadraticCurveTo(8,4,26,8); c.quadraticCurveTo(30,22,14,28); c.closePath(); c.fill(); c.stroke(); c.fillStyle='#fde3d3'; c.beginPath(); c.ellipse(17,17,5,7,.6,0,7); c.fill(); }
  else if(n==='Étoile de mer'){ c.fillStyle=col; c.beginPath(); for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5, r=k%2?6:14; c.lineTo(16+Math.cos(a)*r,17+Math.sin(a)*r);} c.closePath(); c.fill(); c.stroke(); }
  else if(n==='Corail'){ c.strokeStyle=col; c.lineWidth=4; c.lineCap='round'; c.beginPath(); c.moveTo(16,29); c.lineTo(16,8); c.moveTo(16,18); c.lineTo(8,10); c.moveTo(16,15); c.lineTo(25,7); c.moveTo(10,12); c.lineTo(6,5); c.stroke(); }
  else if(n==='Graines'){ c.fillStyle='#e9d3a1'; c.beginPath(); c.moveTo(8,10); c.lineTo(24,10); c.lineTo(27,28); c.lineTo(5,28); c.closePath(); c.fill(); c.stroke(); c.fillStyle='#ff8fb1'; c.beginPath(); c.arc(16,19,4,0,7); c.fill(); c.fillStyle=col; c.fillRect(9,7,14,4); }
  else if(n==='Lanterne'){ c.fillStyle='#5b4a3a'; c.fillRect(14,3,4,4); c.fillStyle=col; c.fillRect(9,8,14,16); c.strokeRect(9,8,14,16); c.fillStyle='#5b4a3a'; c.fillRect(7,24,18,4); }
  else if(n==='Banc'){ c.fillStyle=col; c.fillRect(3,12,26,6); c.fillRect(3,20,26,4); c.fillStyle='#5b3a22'; c.fillRect(5,24,3,6); c.fillRect(24,24,3,6); }
  else if(n==='Théière'){ rond(15,19,9,col); c.fillStyle=col; c.fillRect(23,14,7,3); c.fillRect(12,8,6,3); c.strokeStyle='#5c8f81'; c.beginPath(); c.arc(5,19,4,1.6,4.7); c.stroke(); }
  else if(n==='Plante en pot'){ c.fillStyle='#c46a3c'; c.fillRect(9,19,14,10); c.fillStyle=col; [[16,9],[11,13],[21,13],[16,15]].forEach(([a,b])=>{c.beginPath();c.ellipse(a,b,4,6,0,0,7);c.fill();}); }
  else if(n==='Nénuphar en pot'){ c.fillStyle='#7aa7c7'; c.fillRect(7,18,18,10); c.fillStyle=col; c.beginPath(); c.arc(16,15,8,0,6); c.lineTo(16,15); c.fill(); c.fillStyle='#ff9fc0'; c.beginPath(); c.arc(16,13,3,0,7); c.fill(); }
  c.restore();
}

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
  if(a.esp==='lapin'){ [-5,5].forEach(d=>{ g.fillStyle=a.corps; g.beginPath(); g.ellipse(x+d,y-38,4,11,d*.04,0,7); g.fill(); g.fillStyle='#f6b7c3'; g.beginPath(); g.ellipse(x+d,y-37,2,7,0,0,7); g.fill(); }); }
  if(a.esp==='ecureuil'){ [-6,6].forEach(d=>{ g.fillStyle=a.corps; g.beginPath(); g.moveTo(x+d-3,y-29); g.lineTo(x+d,y-37); g.lineTo(x+d+3,y-29); g.fill(); }); }
  g.fillStyle=a.esp==='grenouille'?a.corps:a.visage; g.beginPath(); g.arc(x,y-22,10,0,7); g.fill();
  if(a.esp==='grenouille'){ [-6,6].forEach(d=>{ g.fillStyle=a.corps; g.beginPath(); g.arc(x+d,y-30,5,0,7); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.arc(x+d,y-30,3.5,0,7); g.fill(); g.fillStyle='#222'; g.beginPath(); g.arc(x+d+(dir===1?1:dir===3?-1:0),y-30+(dir===0?1:0),1.8,0,7); g.fill(); });
    if(dir!==2){ g.strokeStyle='#2f6b2a'; g.lineWidth=1.5; g.beginPath(); g.arc(x,y-21,5,.2,Math.PI-.2); g.stroke(); } return; }
  if(dir===2) return;
  const ox=dir===1?3:dir===3?-3:0;
  g.fillStyle='#2a1d14'; g.beginPath(); g.arc(x-4+ox,y-23,1.8,0,7); g.arc(x+4+ox,y-23,1.8,0,7); g.fill();
  g.fillStyle=a.esp==='herisson'?'#3b2a1a':'#e98fa0'; g.beginPath(); g.arc(x+ox,y-19,1.8,0,7); g.fill();
  g.fillStyle='#f6a0a066'; g.beginPath(); g.arc(x-7+ox,y-19,2.5,0,7); g.arc(x+7+ox,y-19,2.5,0,7); g.fill();
}
function dJoueur(p){
  const x=p.x, y=p.y, b=p.bouge?Math.sin(p.pas)*2:0;
  ombre(x,y,11);
  g.fillStyle='#3d5a99'; g.fillRect(x-7,y-6,5,6+Math.max(0,b)); g.fillRect(x+2,y-6,5,6+Math.max(0,-b));
  g.fillStyle='#ff7a59'; g.beginPath(); g.ellipse(x,y-12,10,9,0,0,7); g.fill();
  g.fillStyle='#ffd9b8'; g.beginPath(); g.arc(x,y-27,11,0,7); g.fill();
  g.fillStyle='#5b3a24'; g.beginPath(); g.arc(x,y-30,11.5,Math.PI,0); g.fill();
  if(p.dir===2){ g.beginPath(); g.arc(x,y-28,11.5,0,7); g.fill(); }
  else { const ox=p.dir===1?3:p.dir===3?-3:0; g.fillStyle='#2a1d14'; g.beginPath(); g.arc(x-4+ox,y-25,1.8,0,7); g.arc(x+4+ox,y-25,1.8,0,7); g.fill(); g.fillStyle='#ffb3a066'; g.beginPath(); g.arc(x-7+ox,y-21,2.5,0,7); g.arc(x+7+ox,y-21,2.5,0,7); g.fill(); }
  g.fillStyle='#f6d98c'; g.beginPath(); g.ellipse(x,y-38,15,4,0,0,7); g.fill(); g.fillRect(x-8,y-46,16,8);
}
function dPlante(p){
  const st=Math.min(3, Math.floor((Date.now()-p.t)/40000));
  const x=p.x*T+16, y=p.y*T+24;
  g.strokeStyle='#4f9a3a'; g.lineWidth=2; g.beginPath(); g.moveTo(x,y); g.lineTo(x,y-4-st*4); g.stroke();
  if(st===0){ g.fillStyle='#6b4a2a'; g.beginPath(); g.ellipse(x,y,6,2.5,0,0,7); g.fill(); return; }
  g.fillStyle='#5cae45'; g.beginPath(); g.ellipse(x-4,y-4,4,2,-.5,0,7); g.ellipse(x+4,y-5,4,2,.5,0,7); g.fill();
  if(st>=2){ const r=st===3?4:2.5, c=p.c; g.fillStyle=c; for(let k=0;k<5;k++){const a=k*1.256; g.beginPath(); g.arc(x+Math.cos(a)*r,y-4-st*4+Math.sin(a)*r,r*.8,0,7); g.fill();} g.fillStyle='#ffcf33'; g.beginPath(); g.arc(x,y-4-st*4,r*.6,0,7); g.fill(); }
}
function dDeco(d){
  const x=d.x*T+16, y=d.y*T+28, taille={'Banc':58,'Lanterne':50}[d.n]||40;
  ombre(x,y,taille*.42); icone(g,d.n,x-taille/2,y-taille*.92,taille);
}
function dInsecte(b,t){
  const it=ITEMS[b.n], bat=Math.abs(Math.sin(t*14+b.ph));
  if(b.n==='Luciole'){ g.fillStyle='#fff27a'; g.beginPath(); g.arc(b.x,b.y,2.5,0,7); g.fill(); return; }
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

const pleine=(x,y)=>{
  const tx=Math.floor(x/T), ty=Math.floor(y/T);
  if(tx<0||ty<0||tx>=W||ty>=H) return true;
  const k=id(tx,ty), s=sol[k];
  if(s===0||s===3||bati[k]) return true;
  const o=objet[k]; if(o && o.k!=='fleur') return true;
  return S.deco.some(d=>d.x===tx&&d.y===ty);
};
const bloque=(x,y)=>pleine(x-8,y-5)||pleine(x+8,y-5)||pleine(x-8,y+2)||pleine(x+8,y+2);

function toast(t){ messages.push({t, fin:performance.now()+2600}); }
let ctxAudio=null;
function bip(f,d=.08,type='sine'){ try{ ctxAudio=ctxAudio||new AudioContext(); const o=ctxAudio.createOscillator(), v=ctxAudio.createGain(); o.type=type; o.frequency.value=f; v.gain.value=.06; v.gain.exponentialRampToValueAtTime(.001,ctxAudio.currentTime+d); o.connect(v).connect(ctxAudio.destination); o.start(); o.stop(ctxAudio.currentTime+d); }catch(e){} }

function ajouter(n,q=1){ S.sac[n]=(S.sac[n]||0)+q; if(ENCY.includes(n) && !S.ency[n]){ S.ency[n]=1; toast('Nouveau dans l\'encyclopédie : '+n+' !'); } majSac(); majEncy(); majQuetes(); sauver(); }
function retirer(n,q=1){ S.sac[n]-=q; if(S.sac[n]<=0){ delete S.sac[n]; if(sel===n) sel=null; } majSac(); majQuetes(); sauver(); }

function heure(){ const d=new Date(); return d.getHours()+d.getMinutes()/60; }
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
        retirer(q.n,q.k); const r=recompense(q); S.ecus+=r; q.fait=true; S.amitie[h.id]=(S.amitie[h.id]||0)+1; bip(880); bip(1320,.15);
        const suite=[`Merci mille fois ! Tiens, ${r} écus pour toi.`];
        if(S.amitie[h.id]>=3 && !S.cadeaux[h.id]){ S.cadeaux[h.id]=1; ajouter(h.cadeau); suite.push(`On est de vrais amis maintenant… Je t'offre ma ${h.cadeau.toLowerCase()} !`); }
        majQuetes(); majHud(); sauver(); return suite; }});
    } else lignes.push(`Dis, tu pourrais m'apporter ${q.k} × ${q.n} ? Je te donnerai ${recompense(q)} écus.`);
  } else lignes.push('Merci encore pour tout à l\'heure. Reviens demain, j\'aurai peut-être besoin de toi !');
  ouvrirDialogue(h.nom, lignes, h);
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
  if(obj.choix) obj.choix.forEach((t,i)=>{ const b=document.createElement('button'); b.textContent=t; b.onclick=()=>repondre(i); c.appendChild(b); });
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
  <p>« Bienvenue, bienvenue ! Je rachète tout ce que tu trouves sur l'île. » — Tu as <b>${S.ecus}</b> écus.</p>
  <div class="cols"><div><h3>Acheter</h3>${achats.map(n=>`<div class="ligne"><canvas width="64" height="64" data-i="${n}" style="width:32px"></canvas><span>${n}</span><button data-a="${n}">${ITEMS[n].prix} écus</button></div>`).join('')}</div>
  <div><h3>Vendre</h3>${ventes.length?ventes.map(n=>`<div class="ligne"><canvas width="64" height="64" data-i="${n}" style="width:32px"></canvas><span>${n} × ${S.sac[n]}</span><button data-v="${n}">${ITEMS[n].v} écus</button><button data-t="${n}">Tout</button></div>`).join(''):'<p>Ton sac est vide.</p>'}</div></div>`;
  fen.querySelectorAll('canvas').forEach(c=>{ const x=c.getContext('2d'); x.scale(2,2); icone(x,c.dataset.i,0,0,32); });
  fen.style.display='block';
  fen.querySelector('#b-ferme').onclick=fermerBoutique;
  fen.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{ const n=b.dataset.a; if(S.ecus<ITEMS[n].prix){ toast('Pas assez d\'écus…'); bip(200); return; } S.ecus-=ITEMS[n].prix; ajouter(n); bip(990); majHud(); ouvrirBoutique(); });
  fen.querySelectorAll('[data-v],[data-t]').forEach(b=>b.onclick=()=>{ const n=b.dataset.v||b.dataset.t, q=b.dataset.t?S.sac[n]:1; S.ecus+=ITEMS[n].v*q; retirer(n,q); bip(1180); majHud(); ouvrirBoutique(); });
  fen.querySelector('#b-ferme').focus();
}
function fermerBoutique(){ fen.style.display='none'; cv.focus(); }
const fenOuverte = () => [...document.querySelectorAll('.fen')].some(f=>f.style.display==='block');
function ouvrirPop(nom){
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
  const [fx,fy]=devant();
  const h=habs.find(h=>Math.hypot(h.x-fx,h.y-fy)<26 || Math.hypot(h.x-J.x,h.y-J.y)<30);
  if(h){ h.dir=[2,3,0,1][J.dir]; parler(h); return; }
  const bq=batiments.find(b=>b.type==='boutique'), porte=[(bq.x+2)*T, (bq.y+2)*T+8];
  if(Math.hypot(fx-porte[0],fy-porte[1])<44){ ouvrirBoutique(); return; }
  const tn=batiments.find(b=>b.type==='tente');
  if(Math.hypot(fx-(tn.x+1)*T,fy-(tn.y+2)*T)<30){ ouvrirDialogue('Ta tente',['Ta petite tente orange. Elle sent bon le feu de camp.','Ta partie est sauvegardée automatiquement.']); return; }
  const gi=S.sol.findIndex(o=>Math.hypot(o.x-fx,o.y-fy)<22 || Math.hypot(o.x-J.x,o.y-(J.y-4))<18);
  if(gi>=0){ const o=S.sol.splice(gi,1)[0]; ajouter(o.n); toast('Tu as ramassé : '+o.n); bip(760); bip(1020,.06); return; }
  const bi=insectes.findIndex(b=>Math.hypot(b.x-fx,b.y-fy)<34);
  if(bi>=0){ const b=insectes[bi]; const rare=ITEMS[b.n].p<3; if(alea()<(rare?.6:.85)){ insectes.splice(bi,1); ajouter(b.n); toast('Attrapé : '+b.n+' !'); bip(660); bip(990,.12); } else { b.vx*=3; b.vy=-60; toast('Raté… il s\'est envolé !'); bip(220); } return; }
  const tx=Math.floor(fx/T), ty=Math.floor(fy/T), k=id(tx,ty), o=objet[k];
  if(o && (o.k==='arbre'||o.k==='palmier')){
    const st=S.arbres[k]||{n:3};
    if(st.n>0){ const n=o.k==='arbre'?'Pomme':'Noix de coco', q=Math.min(st.n,o.k==='arbre'?3:2);
      for(let i=0;i<q;i++) S.sol.push({n, x:tx*T+16+(i-1)*14, y:ty*T+T+12+(i%2)*6});
      S.arbres[k]={n:0,t:Date.now()}; toast('Ça tombe de l\'arbre !'); bip(330,.1,'triangle'); sauver();
    } else toast('Plus rien pour l\'instant. Ça repousse vite !');
    secousse=performance.now(); arbreSecoue=k; return;
  }
  if(o && o.k==='rocher'){ toast('Un gros rocher tout lisse.'); return; }
  const di=S.deco.findIndex(d=>d.x===tx&&d.y===ty);
  if(di>=0 && !sel){ const d=S.deco.splice(di,1)[0]; ajouter(d.n); toast('Rangé dans le sac : '+d.n); return; }
  const pi=S.plantes.findIndex(p=>p.x===tx&&p.y===ty);
  if(pi>=0){ toast(Date.now()-S.plantes[pi].t>120000?'Une jolie fleur, bien épanouie.':'Elle pousse… patience !'); return; }
  if(sol[k]===0||sol[k]===3){ commencerPeche(fx,fy,sol[k]===0?'mer':'mare'); return; }
  if(sel && sol[k]===2 && !bati[k] && !o){
    if(sel==='Graines'){ S.plantes.push({x:tx,y:ty,t:Date.now(),c:['#ff5a6b','#ffd34d','#ffffff','#ff8fb1','#b9a3ff'][Math.floor(alea()*5)]}); retirer('Graines'); toast('Graine plantée. Reviens dans quelques minutes !'); bip(520); return; }
    if(ITEMS[sel].c==='deco'){ const n=sel; S.deco.push({x:tx,y:ty,n}); retirer(n); toast(n+' posé(e) !'); bip(620); return; }
  }
}
let secousse=0, arbreSecoue=-1;

function commencerPeche(x,y,hab){ peche={phase:'attente', x, y, hab, t:performance.now()+1500+alea()*3500}; toast('Tu lances ta ligne… attends que ça morde !'); bip(300,.12,'triangle'); }
function attraperPoisson(){
  const h=heure(), liste=Object.keys(ITEMS).filter(n=>{ const it=ITEMS[n]; if(it.hab!==peche.hab) return false; const [a,b]=it.h; return (h>=a&&h<b)||(h+24>=a&&h+24<b); });
  let tot=liste.reduce((s,n)=>s+ITEMS[n].p,0), r=alea()*tot, n=liste[0];
  for(const m of liste){ r-=ITEMS[m].p; if(r<=0){ n=m; break; } }
  peche=null; ajouter(n); toast(`Tu as pêché : ${n} !`); bip(660); bip(880,.1); bip(1320,.2);
}

// ---------- Mise à jour ----------
let dernier=performance.now(), minuteur=0;
function maj(dt,t){
  // déplacement
  let dx=0, dy=0;
  if(!dialogue && !peche && !fenOuverte()){
    if(touches.g) dx-=1; if(touches.d) dx+=1; if(touches.h) dy-=1; if(touches.b) dy+=1;
  }
  J.bouge=!!(dx||dy);
  if(J.bouge){
    const v=(touches.vite?190:120)*dt, n=Math.hypot(dx,dy);
    J.dir = Math.abs(dx)>Math.abs(dy) ? (dx>0?1:3) : (dy>0?0:2);
    const nx=J.x+dx/n*v, ny=J.y+dy/n*v;
    if(!bloque(nx,J.y)) J.x=nx; if(!bloque(J.x,ny)) J.y=ny;
    J.pas+=dt*12;
  }
  // habitants
  habs.forEach(h=>{
    if(dialogue && dialogue.qui && dialogue.qui.id===h.id) return;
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
  // insectes
  const nuit=obscurite()>.3;
  insectes=insectes.filter(b=>{ b.t+=dt; b.x+=b.vx*dt; b.y+=b.vy*dt+Math.sin(b.t*3+b.ph)*.4; if(alea()<.02){ b.vx=(alea()-.5)*60; b.vy=(alea()-.5)*40; }
    return Math.hypot(b.x-J.x,b.y-J.y)<700 && (ITEMS[b.n].nuit?nuit:!nuit) && b.t<90; });
  if(insectes.length<6 && alea()<dt*.6){
    const cand=Object.keys(ITEMS).filter(n=>ITEMS[n].c==='insecte' && (nuit?ITEMS[n].nuit:ITEMS[n].jour));
    let tot=cand.reduce((s,n)=>s+ITEMS[n].p,0), r=alea()*tot, n=cand[0]; for(const m of cand){ r-=ITEMS[m].p; if(r<=0){n=m;break;} }
    for(let e=0;e<20;e++){ const x=J.x+(alea()-.5)*800, y=J.y+(alea()-.5)*500, k=id(Math.floor(x/T),Math.floor(y/T));
      const pres=ITEMS[n].mare?sol[k]===3||sol[k+1]===3||sol[k-1]===3:sol[k]===2;
      if(pres && Math.hypot(x-J.x,y-J.y)>200){ insectes.push({n,x,y,vx:(alea()-.5)*40,vy:(alea()-.5)*30,t:0,ph:alea()*6}); break; } }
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
    S.joueur=[J.x,J.y];
    if(change) sauver(); else sauverDiscret();
  }
}

// ---------- Rendu ----------
function rendu(t){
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
  S.deco.forEach(d=>liste.push({y:d.y*T+28,f:()=>dDeco(d)}));
  habs.forEach(h=>liste.push({y:h.y,f:()=>{ dAnimal(h.x,h.y,h,h.dir,h.pas); if(Math.hypot(h.x-J.x,h.y-J.y)<70){ g.font='700 13px "Baloo 2",sans-serif'; g.textAlign='center'; const w=g.measureText(h.nom).width+14; g.fillStyle='#fff8e6'; g.fillRect(h.x-w/2,h.y-62,w,18); g.fillStyle='#3b2a1a'; g.fillText(h.nom,h.x,h.y-49); } }}));
  liste.push({y:J.y,f:()=>dJoueur(J)});
  liste.sort((a,b)=>a.y-b.y).forEach(e=>e.f());
  insectes.forEach(b=>dInsecte(b,s));
  g.restore();
  // nuit et lumières
  if(nuit>0){
    gl.globalCompositeOperation='source-over'; gl.clearRect(0,0,VW,VH);
    gl.fillStyle=`rgba(16,22,70,${nuit})`; gl.fillRect(0,0,VW,VH);
    gl.globalCompositeOperation='destination-out';
    const trou=(x,y,r,f=1)=>{ const gr=gl.createRadialGradient(x-cx,y-cy,0,x-cx,y-cy,r); gr.addColorStop(0,`rgba(0,0,0,${f})`); gr.addColorStop(1,'rgba(0,0,0,0)'); gl.fillStyle=gr; gl.beginPath(); gl.arc(x-cx,y-cy,r,0,7); gl.fill(); };
    trou(J.x,J.y-16,110,.75);
    batiments.forEach(b=>{ if(b.type==='maison'){ trou(b.x*T+22,b.y*T+33,60,.8); trou((b.x+b.w)*T-22,b.y*T+33,60,.8); } if(b.type==='boutique') trou((b.x+2)*T,(b.y+1)*T,120,.7); });
    S.deco.forEach(d=>{ if(d.n==='Lanterne') trou(d.x*T+16,d.y*T+4,140,.95); });
    insectes.forEach(b=>{ if(b.n==='Luciole') trou(b.x,b.y,26,.9); });
    g.drawImage(lumiere,0,0,VW,VH);
    // étoiles
    g.fillStyle=`rgba(255,255,230,${nuit})`; for(let i=0;i<30;i++){ const x=(i*233)%VW, y=(i*97)%VH; if(sol[id(Math.floor((x+cx)/T),Math.floor((y+cy)/T))]===0 && Math.sin(s*2+i)>.2) g.fillRect(x,y,2,2); }
  }
  // messages
  const now=performance.now(); messages=messages.filter(m=>m.fin>now).slice(-3);
  messages.forEach((m,i)=>{ g.font='700 17px "Baloo 2",sans-serif'; g.textAlign='center'; const w=g.measureText(m.t).width+30, y=24+i*38;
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
      if(choisi){ fermerPops(); toast(n+' en main : agis sur l\'herbe pour '+(it.c==='graine'?'planter':'poser')+' !'); } }; });
  if(!noms.length) elNom.textContent='Ton sac est vide. Va explorer !';
  else if(!elNom.textContent) elNom.textContent='Clique sur des graines ou un objet de déco pour le prendre en main.';
  const mini=document.querySelector('#b-sac canvas'), mc=mini.getContext('2d'); mc.setTransform(1,0,0,1,0,0); mc.clearRect(0,0,48,48);
  mini.style.display = sel ? 'block' : 'none'; if(sel) icone(mc,sel,4,4,40);
}
function majQuetes(){
  document.getElementById('quetes').innerHTML=HABITANTS.map(h=>{ const q=S.quetes[h.id], a=S.amitie[h.id]||0;
    const pret=q && !q.fait && (S.sac[q.n]||0)>=q.k;
    const txt=!q?'…':q.fait?'Merci ! À demain.':`${q.k} × ${q.n} (${Math.min(S.sac[q.n]||0,q.k)}/${q.k})`+(pret?' <span class="pret">· prêt, va la voir !</span>':'');
    return `<div class="quete"><span><b>${h.nom}</b> · ${q&&q.fait?'demande remplie':'récompense '+(q?recompense(q):0)+' écus'}<br>${txt}</span><span class="coeurs" aria-label="amitié ${a}">${'♥'.repeat(Math.min(a,5))}${'♡'.repeat(Math.max(0,5-a))}</span></div>`; }).join('');
  majPastille();
}
function majPastille(){ const n=HABITANTS.filter(h=>{ const q=S.quetes[h.id]; return q && !q.fait && (S.sac[q.n]||0)>=q.k; }).length;
  const p=document.getElementById('pastille-q'); p.textContent=n; p.style.display=n?'grid':'none'; }
function majEncy(){
  const n=ENCY.filter(x=>S.ency[x]).length;
  document.getElementById('ency-compte').textContent=`${n}/${ENCY.length}`;
  document.getElementById('ency-barre').style.width=(n/ENCY.length*100)+'%';
  const el=document.getElementById('ency');
  el.innerHTML=['poisson','insecte','mer'].map(c=>`<b style="grid-column:1/-1;margin-top:6px">${{poisson:'Poissons',insecte:'Insectes',mer:'Trésors de la mer'}[c]}</b>`+ENCY.filter(x=>ITEMS[x].c===c).map(x=>`<span class="${S.ency[x]?'':'non'}"><canvas width="56" height="56" data-i="${x}" style="width:28px;height:28px"></canvas>${S.ency[x]?x:'???'}</span>`).join('')).join('');
  el.querySelectorAll('canvas').forEach(c=>{ const x=c.getContext('2d'); x.scale(1.75,1.75); if(S.ency[c.dataset.i]) icone(x,c.dataset.i,0,0,32); else { x.fillStyle='#e6cf93'; x.beginPath(); x.arc(16,16,10,0,7); x.fill(); } });
}
function majHud(){
  document.getElementById('h-ecus').textContent=S.ecus;
  const d=new Date(); document.getElementById('h-heure').textContent=d.toLocaleDateString('fr-FR',{weekday:'long'})+' · '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
  majQuetes();
}

// ---------- Sauvegarde ----------
function sauver(){ S.joueur=[J.x,J.y]; try{ localStorage.setItem(SAUV, JSON.stringify(S)); }catch(e){} }
let derniereSauv=0; function sauverDiscret(){ if(performance.now()-derniereSauv>15000){ derniereSauv=performance.now(); sauver(); } }

// ---------- Commandes ----------
const CLES={ArrowLeft:'g',KeyA:'g',KeyQ:'g',ArrowRight:'d',KeyD:'d',ArrowUp:'h',KeyW:'h',KeyZ:'h',ArrowDown:'b',KeyS:'b'};
addEventListener('keydown',e=>{
  if(e.target.tagName==='BUTTON' && (e.code==='Space'||e.code==='Enter')) return;
  if(CLES[e.code]){ touches[CLES[e.code]]=true; e.preventDefault(); }
  if(e.key==='Shift') touches.vite=true;
  if(e.code==='Space'||e.code==='KeyE'||e.code==='Enter'){ e.preventDefault(); if(!e.repeat) agir(); }
  if(e.code==='Escape'){ if(fen.style.display==='block') fermerBoutique(); else if(fenOuverte()) fermerPops(); else if(dialogue && !dialogue.attente) fermerDialogue(); }
  if(document.getElementById('p-intro').style.display==='block') return;
  if(!dialogue && fen.style.display!=='block'){ if(e.code==='KeyI') ouvrirPop('sac'); if(e.code==='KeyO') ouvrirPop('quetes'); if(e.code==='KeyP') ouvrirPop('ency'); }
});
addEventListener('keyup',e=>{ if(CLES[e.code]) touches[CLES[e.code]]=false; if(e.key==='Shift') touches.vite=false; });
addEventListener('blur',()=>{ for(const k in touches) touches[k]=false; });
document.querySelectorAll('#croix button').forEach(b=>{
  const d=b.dataset.d, on=e=>{e.preventDefault(); touches[d]=true;}, off=e=>{e.preventDefault(); touches[d]=false;};
  b.addEventListener('pointerdown',on); b.addEventListener('pointerup',off); b.addEventListener('pointerleave',off); b.addEventListener('pointercancel',off);
});
document.getElementById('btn-a').addEventListener('pointerdown',e=>{ e.preventDefault(); agir(); });
cv.addEventListener('pointerdown',()=>cv.focus());

// ---------- Démarrage ----------
function demarrer(data){
  let charge=null;
  if(data && data.ecus!==undefined) charge=data;
  else { try{ charge=JSON.parse(localStorage.getItem(SAUV)||'null'); }catch(e){} }
  S=Object.assign(nouvelEtat(), charge||{});
  [J.x,J.y]=S.joueur; if(bloque(J.x,J.y)){ J.x=TENTE[0]*T+32; J.y=(TENTE[1]+2)*T+20; }
  window.claude?.hot?.snapshot?.(()=>{ S.joueur=[J.x,J.y]; return S; });
  dessinerFond(); nouvelleJournee(); majSac(); majQuetes(); majEncy(); majHud();
  const intro=document.getElementById('p-intro'); intro.style.display='block';
  const jouer=()=>{ intro.style.display='none'; cv.focus(); if(!charge) setTimeout(()=>ouvrirDialogue('Bienvenue',['Bienvenue à Happy Village !','Secoue les arbres, pêche face à l\'eau, attrape des insectes et ramasse des coquillages sur la plage.','Les habitants ont souvent un petit service à te demander. Et Pépin, à la boutique, rachète tout. Bonne balade !']),300); };
  document.getElementById('b-jouer').onclick=jouer; document.getElementById('b-jouer').focus();
  requestAnimationFrame(t=>{ dernier=t; boucle(t); });
}
window.claude?.hot?.ready ? window.claude.hot.ready(demarrer) : demarrer(window.claude?.hot?.data ?? {});
}
