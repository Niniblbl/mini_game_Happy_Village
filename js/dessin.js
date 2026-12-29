// Happy Village · Canvas et dessin : icônes, meubles, décors muraux, bâtiments, animaux, joueur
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
  const f=fond.getContext('2d'), r=rng(7), P=pal(); saisonFond=saison();
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){
    const s=sol[id(x,y)], X=x*T, Y=y*T;
    if(s===0){ const pres=[[1,0],[-1,0],[0,1],[0,-1],[2,0],[-2,0],[0,2],[0,-2]].some(([i,j])=>{const a=x+i,b=y+j;return a>=0&&b>=0&&a<W&&b<H&&sol[id(a,b)]!==0;});
      f.fillStyle=pres?'#49c3cf':'#2ba3b8'; f.fillRect(X,Y,T,T); }
    else if(s===1){ f.fillStyle=P.sable[0]; f.fillRect(X,Y,T,T); f.fillStyle=P.sable[1]; for(let k=0;k<3;k++) f.fillRect(X+r()*30,Y+r()*30,2,2); }
    else if(s===3){ f.fillStyle='#5cc0dc'; f.fillRect(X,Y,T,T); }
    else { f.fillStyle=P.herbe[(x+y)%2]; f.fillRect(X,Y,T,T);
      f.fillStyle=P.touffe; for(let k=0;k<2;k++){ const a=X+r()*28, b=Y+r()*28; f.fillRect(a,b,2,5); f.fillRect(a+3,b+1,2,4); } }
  }
  // bords de la mare
  f.strokeStyle=P.bord||'#cfe9a8'; f.lineWidth=3;
  for(let y=0;y<H;y++) for(let x=0;x<W;x++) if(sol[id(x,y)]===3){
    const X=x*T,Y=y*T;
    if(sol[id(x,y-1)]!==3){f.beginPath();f.moveTo(X,Y+1);f.lineTo(X+T,Y+1);f.stroke();}
    if(sol[id(x,y+1)]!==3){f.beginPath();f.moveTo(X,Y+T-1);f.lineTo(X+T,Y+T-1);f.stroke();}
    if(sol[id(x-1,y)]!==3){f.beginPath();f.moveTo(X+1,Y);f.lineTo(X+1,Y+T);f.stroke();}
    if(sol[id(x+1,y)]!==3){f.beginPath();f.moveTo(X+T-1,Y);f.lineTo(X+T-1,Y+T);f.stroke();}
  }
  // chemin de la tente à la boutique et aux maisons
  // pavés de la place du marché
  for(let j=MARCHE.y;j<MARCHE.y+MARCHE.h;j++) for(let i=MARCHE.x;i<MARCHE.x+MARCHE.w;i++){ const X=i*T, Y=j*T;
    f.fillStyle=(i+j)%2?'#e4dac8':'#dcd0bb'; f.fillRect(X,Y,T,T); f.strokeStyle='rgba(140,120,90,.35)'; f.lineWidth=1.5; f.strokeRect(X+1,Y+1,T/2-1,T/2-1); f.strokeRect(X+T/2,Y+T/2,T/2-1,T/2-1); }
  f.strokeStyle='#b8a888'; f.lineWidth=3; f.strokeRect(MARCHE.x*T,MARCHE.y*T,MARCHE.w*T,MARCHE.h*T);
  f.fillStyle=P.chemin;
  const chemin=(a,b,c,d)=>{ for(let x=Math.min(a,c);x<=Math.max(a,c);x++) f.fillRect(x*T+8,b*T+8,T-16+8,T-16); for(let y=Math.min(b,d);y<=Math.max(b,d);y++) f.fillRect(c*T+8,y*T+8,T-16,T-16+8); };
  CHEMINS.forEach(c=>chemin(...c));
  // en automne, des feuilles mortes ; en hiver, rien ne fleurit
  if(saison()==='automne') fleursSauvages.forEach(([x,y],i)=>{ f.fillStyle=['#d9782f','#c2582c','#eba13c'][i%3]; f.beginPath(); f.ellipse(x,y,4,2.2,i,0,7); f.fill(); f.beginPath(); f.ellipse(x+5,y+3,3.5,2,i+1,0,7); f.fill(); });
  if(saison()==='printemps'||saison()==='ete') fleursSauvages.forEach(([x,y,c])=>{ f.fillStyle=c; for(let k=0;k<5;k++){const a=k*1.256; f.beginPath(); f.arc(x+Math.cos(a)*3,y+Math.sin(a)*3,2.2,0,7); f.fill();} f.fillStyle='#ffcf33'; f.beginPath(); f.arc(x,y,1.6,0,7); f.fill(); });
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
  else if(n==='Escargot'){ c.fillStyle='#d9b98a'; c.beginPath(); c.ellipse(17,24,13,4,0,0,7); c.fill(); c.stroke(); c.fillRect(27,13,2,9); c.fillRect(24,15,2,8);
    rond(13,15,9,col); c.strokeStyle='#6e4520'; c.lineWidth=2; c.beginPath(); c.arc(13,15,4.5,0,5); c.stroke(); }
  else if(n==='Puce des neiges'){ c.fillStyle='#e8f2fa'; c.beginPath(); c.arc(16,16,13,0,7); c.fill(); c.fillStyle=col; c.beginPath(); c.ellipse(16,17,7,5,0,0,7); c.fill(); c.stroke(); c.strokeStyle=col; c.lineWidth=1.5; c.beginPath(); c.moveTo(10,14); c.lineTo(6,9); c.moveTo(22,14); c.lineTo(26,9); c.stroke(); }
  else if(n==='Abeille'){ c.fillStyle='#ffffffcc'; c.beginPath(); c.ellipse(11,9,6,5,-.4,0,7); c.ellipse(21,9,6,5,.4,0,7); c.fill(); c.stroke();
    c.fillStyle=col; c.beginPath(); c.ellipse(16,19,9,7,0,0,7); c.fill(); c.stroke(); c.fillStyle='#3b2a1a'; c.fillRect(13,12,3,14); c.fillRect(19,13,2.5,12); }
  else if(it.c==='insecte'){ c.fillStyle=col; [[-1],[1]].forEach(([d])=>{c.beginPath();c.ellipse(16+d*7,11,7,6,0,0,7);c.fill();c.stroke();c.beginPath();c.ellipse(16+d*6,21,5,4.5,0,0,7);c.fill();c.stroke();}); c.fillStyle='#3b2a1a'; c.fillRect(14.8,7,2.4,20); }
  else if(n==='Coquillage'){ c.fillStyle=col; c.beginPath(); c.moveTo(16,27); c.lineTo(4,12); c.quadraticCurveTo(16,0,28,12); c.closePath(); c.fill(); c.stroke(); c.strokeStyle='#d99a85'; for(let k=-2;k<=2;k++){c.beginPath();c.moveTo(16,26);c.lineTo(16+k*5,8+Math.abs(k)*2);c.stroke();} }
  else if(n==='Conque'){ c.fillStyle=col; c.beginPath(); c.moveTo(4,22); c.quadraticCurveTo(8,4,26,8); c.quadraticCurveTo(30,22,14,28); c.closePath(); c.fill(); c.stroke(); c.fillStyle='#fde3d3'; c.beginPath(); c.ellipse(17,17,5,7,.6,0,7); c.fill(); }
  else if(n==='Étoile de mer'){ c.fillStyle=col; c.beginPath(); for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5, r=k%2?6:14; c.lineTo(16+Math.cos(a)*r,17+Math.sin(a)*r);} c.closePath(); c.fill(); c.stroke(); }
  else if(n==='Corail'){ c.strokeStyle=col; c.lineWidth=4; c.lineCap='round'; c.beginPath(); c.moveTo(16,29); c.lineTo(16,8); c.moveTo(16,18); c.lineTo(8,10); c.moveTo(16,15); c.lineTo(25,7); c.moveTo(10,12); c.lineTo(6,5); c.stroke(); }
  else if(n==='Graines'){ c.fillStyle='#e9d3a1'; c.beginPath(); c.moveTo(8,10); c.lineTo(24,10); c.lineTo(27,28); c.lineTo(5,28); c.closePath(); c.fill(); c.stroke(); c.fillStyle='#ff8fb1'; c.beginPath(); c.arc(16,19,4,0,7); c.fill(); c.fillStyle=col; c.fillRect(9,7,14,4); }
  else if(n==='Lanterne'){ c.fillStyle='#5b4a3a'; c.fillRect(14,3,4,4); c.fillStyle=col; c.fillRect(9,8,14,16); c.strokeRect(9,8,14,16); c.fillStyle='#5b4a3a'; c.fillRect(7,24,18,4); }
  else if(n==='Banc'){ c.fillStyle=col; c.fillRect(3,12,26,6); c.fillRect(3,20,26,4); c.fillStyle='#5b3a22'; c.fillRect(5,24,3,6); c.fillRect(24,24,3,6); }
  else if(n==='Théière'){ rond(15,19,9,col); c.fillStyle=col; c.fillRect(23,14,7,3); c.fillRect(12,8,6,3); c.strokeStyle='#5c8f81'; c.beginPath(); c.arc(5,19,4,1.6,4.7); c.stroke(); }
  else if(it.c==='lettre'){ c.fillStyle='#fffaf0'; c.beginPath(); c.roundRect(4,9,24,17,2); c.fill(); c.stroke(); c.beginPath(); c.moveTo(4,10); c.lineTo(16,19); c.lineTo(28,10); c.stroke(); c.fillStyle='#ff7a59'; coeur(c,16,21,3.2); c.fill(); }
  else if(it.c==='outil'){ const b=it.base||n, or=it.dore, m=or?'#e9b52a':'#8a8f99', bois=or?'#d9a51f':'#8a5a3c';
    if(b==='Canne à pêche'){ c.strokeStyle=bois; c.lineWidth=3; c.lineCap='round'; c.beginPath(); c.moveTo(6,28); c.lineTo(26,5); c.stroke(); c.strokeStyle='#ffffffcc'; c.lineWidth=1; c.beginPath(); c.moveTo(26,5); c.lineTo(27,22); c.stroke(); c.fillStyle='#ff5a4b'; c.beginPath(); c.arc(27,24,3,0,7); c.fill(); c.fillStyle=m; c.beginPath(); c.arc(10,23,3.5,0,7); c.fill(); }
    if(b==='Filet'){ c.strokeStyle=bois; c.lineWidth=3; c.lineCap='round'; c.beginPath(); c.moveTo(5,29); c.lineTo(15,17); c.stroke(); c.fillStyle=or?'#fff3c4':'#f3f0e6'; c.strokeStyle=m; c.lineWidth=2; c.beginPath(); c.arc(21,11,8,0,7); c.fill(); c.stroke();
      c.strokeStyle='rgba(120,110,90,.5)'; c.lineWidth=1; c.beginPath(); for(let k=-6;k<=6;k+=4){ c.moveTo(21+k,4); c.lineTo(21+k,18); c.moveTo(14,11+k); c.lineTo(28,11+k); } c.stroke(); }
    if(b==='Pelle'){ c.strokeStyle=bois; c.lineWidth=3; c.lineCap='round'; c.beginPath(); c.moveTo(9,4); c.lineTo(18,20); c.stroke(); c.fillStyle=bois; c.fillRect(5,2,8,3); c.fillStyle=m; c.beginPath(); c.moveTo(15,18); c.lineTo(24,14); c.lineTo(28,24); c.quadraticCurveTo(22,32,17,28); c.closePath(); c.fill(); c.strokeStyle='rgba(60,40,20,.5)'; c.lineWidth=1; c.stroke(); }
    if(or){ c.fillStyle='#fff8c0'; [[5,8],[28,30],[3,20]].forEach(([a,bb])=>{ c.beginPath(); c.arc(a,bb,1.6,0,7); c.fill(); }); } }
  else if(it.c==='fossile'){ c.fillStyle='#d9cdb0'; c.beginPath(); c.ellipse(16,18,13,11,0,0,7); c.fill(); c.strokeStyle='rgba(90,70,40,.55)'; c.lineWidth=1.5; c.stroke(); c.fillStyle=col; c.strokeStyle='#6e5a3c';
    if(n==='Ammonite'){ c.beginPath(); c.arc(16,18,8,0,7); c.fill(); c.lineWidth=1.6; c.beginPath(); for(let a=0;a<12;a+=.2){ const r=7.5-a*.55; c.lineTo(16+Math.cos(a)*r,18+Math.sin(a)*r); } c.stroke(); }
    if(n==='Trilobite'){ c.beginPath(); c.ellipse(16,18,6.5,9,0,0,7); c.fill(); c.lineWidth=1.2; for(let k=-5;k<=7;k+=3){ c.beginPath(); c.moveTo(10,18+k); c.lineTo(22,18+k); c.stroke(); } c.beginPath(); c.moveTo(16,9); c.lineTo(16,27); c.stroke(); }
    if(n==='Dent de requin'){ c.beginPath(); c.moveTo(9,13); c.lineTo(23,13); c.lineTo(16,28); c.closePath(); c.fill(); c.stroke(); c.fillStyle='#b8a58a'; c.fillRect(9,11,14,4); }
    if(n==='Fougère fossile'){ c.lineWidth=1.4; c.beginPath(); c.moveTo(16,8); c.lineTo(16,28); for(let k=0;k<6;k++){ const y=11+k*3; c.moveTo(16,y); c.lineTo(10+k*.6,y-2); c.moveTo(16,y); c.lineTo(22-k*.6,y-2); } c.stroke(); }
    if(n==='Œuf de dinosaure'){ c.beginPath(); c.ellipse(16,17,7,9.5,0,0,7); c.fill(); c.stroke(); c.fillStyle='rgba(110,90,60,.35)'; [[13,13],[18,19],[14,21],[19,13]].forEach(([a,b])=>{ c.beginPath(); c.arc(a,b,1.4,0,7); c.fill(); }); }
    if(n==='Coquille fossile'){ c.beginPath(); c.moveTo(16,27); c.lineTo(7,15); c.quadraticCurveTo(16,4,25,15); c.closePath(); c.fill(); c.stroke(); c.lineWidth=1.1; for(let k=-2;k<=2;k++){ c.beginPath(); c.moveTo(16,26); c.lineTo(16+k*4,10+Math.abs(k)*1.5); c.stroke(); } }
    if(n==='Feuille de ginkgo'){ c.beginPath(); c.moveTo(16,27); c.lineTo(16,19); c.moveTo(16,19); c.quadraticCurveTo(5,16,7,9); c.quadraticCurveTo(16,5,25,9); c.quadraticCurveTo(27,16,16,19); c.fill(); c.stroke(); c.lineWidth=1; for(let k=-3;k<=3;k++){ c.beginPath(); c.moveTo(16,19); c.lineTo(16+k*3,9); c.stroke(); } }
    if(n==='Oursin fossile'){ c.beginPath(); c.arc(16,18,8.5,0,7); c.fill(); c.stroke(); c.fillStyle='#6e5a3c'; for(let k=0;k<5;k++){ const a=k*1.256-1.57; for(let r=2;r<8;r+=2){ c.beginPath(); c.arc(16+Math.cos(a)*r,18+Math.sin(a)*r,.9,0,7); c.fill(); } } }
    if(n==='Poisson fossile'){ c.lineWidth=1.5; c.beginPath(); c.ellipse(15,18,9,5,0,0,7); c.stroke(); c.beginPath(); c.moveTo(6,18); c.lineTo(24,18); for(let k=0;k<5;k++){ c.moveTo(9+k*3,13.5); c.lineTo(9+k*3,22.5); } c.moveTo(24,18); c.lineTo(28,14); c.moveTo(24,18); c.lineTo(28,22); c.stroke(); c.fillStyle='#6e5a3c'; c.beginPath(); c.arc(9,17,1.3,0,7); c.fill(); }
    if(n==='Ambre'){ c.fillStyle='rgba(240,160,50,.9)'; c.beginPath(); c.moveTo(16,7); c.quadraticCurveTo(26,16,22,25); c.quadraticCurveTo(16,30,10,25); c.quadraticCurveTo(6,16,16,7); c.fill(); c.stroke(); c.fillStyle='#5b3a24'; c.beginPath(); c.ellipse(16,19,2,3,0,0,7); c.fill(); c.strokeStyle='#5b3a24'; c.lineWidth=.8; c.beginPath(); c.moveTo(14,18); c.lineTo(11,16); c.moveTo(18,18); c.lineTo(21,16); c.moveTo(14,20); c.lineTo(11,22); c.moveTo(18,20); c.lineTo(21,22); c.stroke(); c.fillStyle='rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(13,13,1.5,3,-.4,0,7); c.fill(); }
    if(n==='Empreinte de dinosaure'){ c.fillStyle='#8a7050'; c.beginPath(); c.ellipse(16,22,5,4.5,0,0,7); c.fill(); [[-6,-8,-.5],[0,-10,0],[6,-8,.5]].forEach(([a,b,r])=>{ c.beginPath(); c.ellipse(16+a,20+b,2.2,5,r,0,7); c.fill(); }); }
    if(n==='Griffe de raptor'){ c.beginPath(); c.moveTo(10,26); c.quadraticCurveTo(8,10,24,7); c.quadraticCurveTo(15,13,16,26); c.closePath(); c.fill(); c.stroke(); }
    if(n==='Plume d\'archéoptéryx'){ c.beginPath(); c.moveTo(9,27); c.quadraticCurveTo(10,10,24,6); c.quadraticCurveTo(22,20,9,27); c.fill(); c.stroke(); c.lineWidth=1; c.beginPath(); c.moveTo(9,27); c.quadraticCurveTo(15,15,24,6); c.stroke(); }
    if(n==='Défense de mammouth'){ c.lineWidth=6; c.lineCap='round'; c.strokeStyle='#6e5a3c'; c.beginPath(); c.moveTo(7,24); c.quadraticCurveTo(12,6,26,9); c.stroke(); c.lineWidth=4; c.strokeStyle=col; c.beginPath(); c.moveTo(7,24); c.quadraticCurveTo(12,6,26,9); c.stroke(); }
    if(n==='Vertèbre de diplodocus'){ c.beginPath(); c.roundRect(10,15,12,10,3); c.fill(); c.stroke(); c.beginPath(); c.moveTo(13,15); c.lineTo(16,6); c.lineTo(19,15); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(10,19); c.lineTo(4,16); c.lineTo(10,22); c.moveTo(22,19); c.lineTo(28,16); c.lineTo(22,22); c.fill(); c.stroke(); }
    if(n==='Crâne de tricératops'){ c.beginPath(); c.moveTo(6,12); c.quadraticCurveTo(16,3,26,12); c.lineTo(22,24); c.quadraticCurveTo(16,30,10,24); c.closePath(); c.fill(); c.stroke(); c.fillStyle='#efe6cf'; c.beginPath(); c.moveTo(11,14); c.lineTo(8,5); c.lineTo(14,13); c.moveTo(21,14); c.lineTo(24,5); c.lineTo(18,13); c.moveTo(15,22); c.lineTo(16,16); c.lineTo(17,22); c.fill(); c.fillStyle='#6e5a3c'; c.beginPath(); c.arc(12.5,17,1.6,0,7); c.arc(19.5,17,1.6,0,7); c.fill(); } }
  else if(it.c==='papier'){ const p=PAPIERS[it.papier]; c.fillStyle=p.mur; c.beginPath(); c.roundRect(7,6,18,22,3); c.fill(); c.stroke(); c.fillStyle=p.mur2; c.fillRect(8,11,16,3); c.fillRect(8,19,16,3);
    c.fillStyle=p.mur; c.beginPath(); c.ellipse(16,6,9,3,0,0,7); c.fill(); c.stroke(); c.fillStyle='rgba(60,40,20,.35)'; c.beginPath(); c.ellipse(16,6,3,1.2,0,0,7); c.fill(); }
  else if(n==='Ballon'){ c.strokeStyle='#8a6a3a'; c.lineWidth=1.5; c.beginPath(); c.moveTo(16,22); c.quadraticCurveTo(13,26,17,31); c.stroke(); c.fillStyle=col; c.beginPath(); c.ellipse(16,13,9,11,0,0,7); c.fill(); c.strokeStyle='rgba(60,40,20,.55)'; c.stroke(); c.fillStyle='rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(12.5,9,2.5,4,-.4,0,7); c.fill(); }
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
  coffre(c,x,y,w,h,col,o){
    c.fillStyle=col; rr(c,x+3,y+6,w-6,h-8,4); c.fill();
    c.fillStyle=fonce(col,.8); rr(c,x+2,y-4,w-4,13,[8,8,2,2]); c.fill();                  // couvercle bombé
    c.fillStyle='#d9b45a'; c.fillRect(x+7,y-4,4,h-6); c.fillRect(x+w-11,y-4,4,h-6);        // ferrures
    c.fillStyle='#ffd34d'; rr(c,x+w/2-4,y+4,8,9,2); c.fill(); c.fillStyle='#8a5a36'; c.fillRect(x+w/2-1,y+7,2,4);
  },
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
    const haut=o.cat==='mer'||o.cat==='fossile';
    if(donne) icone(c,o.n,x+4,haut?y-24:y-14,w-8);
    else { c.fillStyle='rgba(59,42,26,.45)'; c.font='800 14px "Baloo 2",sans-serif'; c.textAlign='center'; c.fillText('?',x+w/2,y+(haut?-6:2)); }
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
  musee:{nom:'Musée de l\'île', w:28, h:12, mur:'#3f6f5a', mur2:'#4a7e67', motif:'colonnes', sol:'#efe8da', sol2:'#e4dbc9', plinthe:'#c9a24a',
    meubles:[], murs:[{t:'plaque',x:2.2,y:.55,txt:'Poissons'},{t:'plaque',x:8.3,y:.55,txt:'Trésors de la mer'},{t:'plaque',x:14.2,y:.55,txt:'Insectes'},{t:'plaque',x:22.4,y:.55,txt:'Fossiles'}]},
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
    murs:[{t:'canne',x:3.3,y:.15},{t:'hublot',x:6.3,y:.45},{t:'cadre',x:8.5,y:.55,col:'#9fd6ea',poisson:1}]},
  cannelle:{nom:'Chez Cannelle', mur:'#f3dcc0', mur2:'#e7b98a', motif:'feuilles', sol:'#a8754a', sol2:'#9c6a40', plinthe:'#6e4520',
    meubles:[
      {t:'etagere',x:0,y:2,w:2,h:1,col:'#7a4a2a',d:'Des romans policiers, rangés par couleur de couverture.'},
      {t:'etagere',x:2,y:2,w:2,h:1,col:'#7a4a2a',d:'Encore des livres ! Cannelle en a lu au moins cent.'},
      {t:'fauteuil',x:4,y:3,w:1,h:1,col:'#c2582c',d:'Un grand fauteuil de lecture, avec un plaid orange.'},
      {t:'lampe',x:5,y:2,w:1,h:1,col:'#ffcf7a'},
      {t:'tapis',x:3,y:4,w:4,h:3,col:'#d9782f',o:{rond:1},ns:1},
      {t:'lit',x:10,y:2,w:2,h:2,col:'#eba13c',d:'Un lit tout en feuilles d\'automne.'},
      {t:'table',x:8,y:5,w:2,h:1,col:'#8a5a36',o:{theiere:1},d:'Un thé aux épices, encore chaud.'},
      {t:'plante',x:11,y:8,w:1,h:1},{t:'plante',x:0,y:8,w:1,h:1}],
    murs:[{t:'cadre',x:4.4,y:.55,col:'#eba13c'},{t:'fenetre',x:6.6,y:.4},{t:'horloge',x:9,y:.6}]},
  pistache:{nom:'Chez Pistache', mur:'#fff3e6', mur2:'#ffb3b3', motif:'carreaux', sol:'#e9d2a2', sol2:'#e0c592', plinthe:'#c94f5f',
    meubles:[
      {t:'table',x:3,y:3,w:2,h:1,col:'#d1a06a',o:{gateau:1},d:'Une tarte aux pommes… avec beaucoup, beaucoup de pommes.'},
      {t:'chaise',x:2,y:3,w:1,h:1,col:'#c94f5f'},{t:'chaise',x:5,y:3,w:1,h:1,col:'#c94f5f'},
      {t:'etagere',x:0,y:2,w:2,h:1,col:'#c48a52',d:'Des bocaux de confiture, rangés du plus sucré au plus sucré.'},
      {t:'tapis',x:2,y:5,w:3,h:2,col:'#ff9fa8',ns:1},
      {t:'lit',x:10,y:2,w:2,h:2,col:'#ffb3c1',d:'Un lit rose avec un oreiller en forme de croissant.'},
      {t:'lampe',x:9,y:2,w:1,h:1,col:'#fff1b8'},
      {t:'plante',x:11,y:8,w:1,h:1},{t:'plante',x:0,y:8,w:1,h:1}],
    murs:[{t:'cadre',x:1.2,y:.55,col:'#ffc1c1'},{t:'fenetre',x:4.4,y:.4},{t:'horloge',x:7.5,y:.6}]},
  glacon:{nom:'Chez Glaçon', mur:'#e3f2fb', mur2:'#ffffff', motif:'nuages', sol:'#dbeaf3', sol2:'#cfe1ec', plinthe:'#5b8fc9',
    meubles:[
      {t:'aquarium',x:0,y:2,w:2,h:1,d:'Des poissons des mers froides. Glaçon les trouve très élégants.'},
      {t:'lit',x:10,y:2,w:2,h:2,col:'#8fc3ea',d:'Un lit bleu glacier, avec une bouillotte cachée dessous.'},
      {t:'tapis',x:3,y:4,w:5,h:3,col:'#9fd3ef',o:{vagues:1},ns:1},
      {t:'fauteuil',x:3,y:3,w:1,h:1,col:'#5b8fc9'},
      {t:'lampe',x:8,y:2,w:1,h:1,col:'#dff3ff',o:{nuage:1}},
      {t:'table',x:8,y:5,w:2,h:1,col:'#c9dfee',o:{bocal:1},d:'Un bocal de glaçons. Pour la déco, précise Glaçon.'},
      {t:'plante',x:11,y:8,w:1,h:1}],
    murs:[{t:'hublot',x:3.4,y:.45},{t:'nuage',x:5.6,y:.5},{t:'cadre',x:8.2,y:.55,col:'#bfe0f3',poisson:1}]},
  praline:{nom:'Chez Praline', mur:'#fff0f4', mur2:'#f7b6c8', motif:'pois', sol:'#f6e9dc', sol2:'#efdfcf', plinthe:'#d98fb0',
    meubles:[
      {t:'armoire',x:0,y:2,w:2,h:1,col:'#f2c4d4',d:'Des bobines de fil de toutes les couleurs.'},
      {t:'lit',x:10,y:2,w:2,h:2,col:'#f7b6c8',o:{coeur:1},d:'Un petit lit avec une couverture en patchwork… presque finie.'},
      {t:'tapis',x:3,y:4,w:4,h:3,col:'#f9c9d6',o:{coeur:1},ns:1},
      {t:'table',x:3,y:3,w:2,h:1,col:'#e9c8a8',o:{theiere:1},d:'Un service à thé miniature, juste à la bonne taille.'},
      {t:'chaise',x:5,y:3,w:1,h:1,col:'#d98fb0'},
      {t:'lampe',x:9,y:2,w:1,h:1,col:'#ffe3ee'},
      {t:'plante',x:2,y:2,w:1,h:1},{t:'plante',x:11,y:8,w:1,h:1}],
    murs:[{t:'coeur',x:3.4,y:.55},{t:'fenetre',x:5.6,y:.4},{t:'cadre',x:8.3,y:.55,col:'#f7b6c8'}]},
  biscotte:{nom:'Chez Biscotte', mur:'#fbf0d8', mur2:'#f0c96a', motif:'losanges', sol:'#c49464', sol2:'#b8885a', plinthe:'#8a5a36',
    meubles:[
      {t:'fauteuil',x:2,y:3,w:1,h:1,col:'#c47a3a',d:'Le fauteuil à sieste. Il est tout creusé au milieu.'},
      {t:'fauteuil',x:5,y:3,w:1,h:1,col:'#c47a3a'},
      {t:'tapis',x:2,y:4,w:4,h:3,col:'#e9b44c',o:{rond:1},ns:1},
      {t:'table',x:8,y:5,w:2,h:1,col:'#a06a3b',o:{theiere:1},d:'Un pot de miel… et une cuillère. Non, deux cuillères.'},
      {t:'lit',x:10,y:2,w:2,h:2,col:'#d9a35a',d:'Un grand lit moelleux, parfait pour hiberner.'},
      {t:'etagere',x:0,y:2,w:2,h:1,col:'#8a5a36',d:'Des pots de miel de toutes les fleurs de l\'île.'},
      {t:'lampe',x:9,y:2,w:1,h:1,col:'#ffd27a'},
      {t:'plante',x:0,y:8,w:1,h:1},{t:'plante',x:11,y:8,w:1,h:1}],
    murs:[{t:'cadre',x:3.3,y:.55,col:'#f0c96a'},{t:'fenetre',x:5.6,y:.4},{t:'horloge',x:8.2,y:.6}]},
  minuit:{nom:'Chez Minuit', mur:'#2c3e6b', mur2:'#ffe27a', motif:'etoiles', sol:'#4b4560', sol2:'#433d57', plinthe:'#1f2a4a',
    meubles:[
      {t:'lit',x:10,y:2,w:2,h:2,col:'#7a6ac9',d:'Un lit violet nuit. Minuit y dort… le jour.'},
      {t:'etagere',x:0,y:2,w:2,h:1,col:'#3b3355',d:'Des cartes du ciel et quarante-deux plumes de mouette.'},
      {t:'fauteuil',x:3,y:3,w:1,h:1,col:'#5b4a9a'},
      {t:'tapis',x:3,y:4,w:5,h:3,col:'#3d4f8a',o:{rond:1},ns:1},
      {t:'lampe',x:8,y:2,w:1,h:1,col:'#fff2a8',o:{nuage:1},d:'Une lampe en forme de lune.'},
      {t:'table',x:8,y:5,w:2,h:1,col:'#5b4a6a',o:{bocal:1},d:'Un bocal plein de lucioles qui clignotent doucement.'},
      {t:'plante',x:11,y:8,w:1,h:1},{t:'plante',x:0,y:8,w:1,h:1}],
    murs:[{t:'fenetre',x:3.5,y:.4},{t:'horloge',x:5.8,y:.6},{t:'cadre',x:8.2,y:.55,col:'#7a6ac9'}]}
};
{ const m=PIECES.musee.meubles, pos={poisson:[], insecte:[], mer:[[9,3],[10,3],[9,5],[10,5]], fossile:[]};
  for(const y of [3,5,7,9]) for(const x of [20,22,24,26]) pos.fossile.push([x,y]);
  for(const y of [3,5,7,9]) for(const x of [1,3,5,7]) pos.poisson.push([x,y]);
  for(const y of [3,5,7,9]) for(const x of [12,14,16,18]) pos.insecte.push([x,y]);
  ['poisson','insecte','mer','fossile'].forEach(cat=>ENCY.filter(n=>ITEMS[n].c===cat).forEach((n,i)=>{ const [x,y]=pos[cat][i]; m.push({t:'vitrine',x,y,w:1,h:1,o:{cat,n}}); }));
  m.push({t:'vide',x:11,y:8,w:1,h:1}); }   // place de Plume, la conservatrice
const PLUME={id:'plume',nom:'Plume',esp:'chouette',corps:'#8a7560',visage:'#efe2c8',x:11.5*T,y:9*T-2,dir:0,pas:0};
let PW=12, PH=10, PD=5;   // pièce : largeur, hauteur (murs sur les 2 premières rangées), 1re colonne de la porte (2 cases, en bas au milieu)

// ---------- Dessin des éléments ----------
function ombre(x,y,r){ g.fillStyle='rgba(20,40,20,.22)'; g.beginPath(); g.ellipse(x,y,r,r*.4,0,0,7); g.fill(); }
function dArbre(k){
  const x=(k%W)*T+16, y=Math.floor(k/W)*T+28, st=S.arbres[k]||{n:3};
  ombre(x,y,15); g.fillStyle='#7a5132'; g.fillRect(x-4,y-18,8,18);
  const F=pal().feuilles, sa=saison();
  g.fillStyle=F[0]; g.beginPath(); g.arc(x,y-34,20,0,7); g.fill();
  g.fillStyle=F[1]; g.beginPath(); g.arc(x-8,y-38,13,0,7); g.arc(x+8,y-40,12,0,7); g.fill();
  g.fillStyle=F[2]; g.beginPath(); g.arc(x-4,y-44,8,0,7); g.fill();
  if(sa==='printemps'){ g.fillStyle='#ffc2d6'; [[-12,-40],[6,-48],[13,-32],[-3,-28],[-14,-28],[2,-38]].forEach(([a,b])=>{ g.beginPath(); g.arc(x+a,y+b,2.6,0,7); g.fill(); }); }   // fleurs de pommier
  if(sa==='hiver'){ g.fillStyle='#ffffff'; g.beginPath(); g.ellipse(x-6,y-50,9,4,-.2,0,7); g.ellipse(x+8,y-49,8,3.5,.2,0,7); g.ellipse(x-16,y-41,6,3,-.5,0,7); g.ellipse(x+17,y-40,5,2.6,.5,0,7); g.fill(); }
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
function dRocher(k){ const x=(k%W)*T+16, y=Math.floor(k/W)*T+26; ombre(x,y,13); g.fillStyle='#9aa1a6'; g.beginPath(); g.ellipse(x,y-7,14,10,0,0,7); g.fill(); g.fillStyle='#b9c0c4'; g.beginPath(); g.ellipse(x-4,y-11,6,4,0,0,7); g.fill();  if(saison()==='hiver'){ g.fillStyle='#fff'; g.beginPath(); g.ellipse(x-1,y-14,11,4.5,0,0,7); g.fill(); } }
function dBatiment(b,nuit){
  const X=b.x*T, Y=b.y*T, w=b.w*T, h=b.h*T;
  if(b.type==='fontaine'){
    const cx=X+w/2, cy=Y+h/2+6, t=performance.now()/1000;
    ombre(cx,Y+h,w/2);
    g.fillStyle='#c9c0ae'; g.beginPath(); g.ellipse(cx,cy,w/2,h/2.6,0,0,7); g.fill(); g.fillStyle='#e6dfd0'; g.beginPath(); g.ellipse(cx,cy-3,w/2-2,h/2.6-2,0,0,7); g.fill();
    g.fillStyle=saison()==='hiver'?'#cfe6f2':'#6fc3e0'; g.beginPath(); g.ellipse(cx,cy-3,w/2-7,h/2.6-7,0,0,7); g.fill();
    g.fillStyle='#d8d0bf'; g.fillRect(cx-4,cy-26,8,22); g.beginPath(); g.ellipse(cx,cy-26,11,4,0,0,7); g.fill();
    if(saison()!=='hiver'){ g.strokeStyle='rgba(200,235,255,.9)'; g.lineWidth=2; for(let k=0;k<4;k++){ const a=k*Math.PI/2+t; g.beginPath(); g.moveTo(cx,cy-30); g.quadraticCurveTo(cx+Math.cos(a)*10,cy-42,cx+Math.cos(a)*16,cy-12+Math.sin(t*3+k)*2); g.stroke(); } }
    // panneau de la place
    const px=MARCHE.x*T+6, py=MARCHE.y*T+2; g.fillStyle='#8a5a36'; g.fillRect(px+20,py-4,3,22); g.fillStyle='#fff8e6'; g.beginPath(); g.roundRect(px-8,py-20,60,18,4); g.fill(); g.strokeStyle='#8a5a36'; g.lineWidth=1.5; g.stroke();
    g.fillStyle='#3b2a1a'; g.font='700 10px "Baloo 2",sans-serif'; g.textAlign='center'; g.fillText('Place du marché',px+22,py-7);
    return; }
  if(b.type==='maison' && !S.residents.includes(b.hab.id)){
    // terrain libre : piquets, corde et panneau
    g.fillStyle='rgba(150,110,70,.18)'; g.fillRect(X+4,Y+4,w-8,h-6);
    g.fillStyle='#8a5a36'; [[X+4,Y+4],[X+w-6,Y+4],[X+4,Y+h-4],[X+w-6,Y+h-4]].forEach(([a,c])=>g.fillRect(a,c-10,3,12));
    g.strokeStyle='#e9dcc0'; g.lineWidth=1.5; g.strokeRect(X+5,Y-2,w-10,h-2);
    g.fillStyle='#8a5a36'; g.fillRect(X+w/2-1.5,Y+h-26,3,22); g.fillStyle='#fff8e6'; g.beginPath(); g.roundRect(X+w/2-28,Y+h-40,56,18,4); g.fill(); g.strokeStyle='#8a5a36'; g.stroke();
    g.fillStyle='#3b2a1a'; g.font='700 10px "Baloo 2",sans-serif'; g.textAlign='center'; g.fillText('Terrain libre',X+w/2,Y+h-27);
    return; }
  if(b.type==='maison'){
    ombre(X+w/2,Y+h,w/2);
    g.fillStyle=b.hab.mur; g.fillRect(X+6,Y+10,w-12,h-10);
    g.fillStyle=b.hab.toit; g.beginPath(); g.moveTo(X-2,Y+18); g.lineTo(X+w/2,Y-22); g.lineTo(X+w+2,Y+18); g.closePath(); g.fill();
    if(saison()==='hiver'){ g.fillStyle='#fff'; g.beginPath(); g.moveTo(X+4,Y+13); g.lineTo(X+w/2,Y-22); g.lineTo(X+w-4,Y+13); g.lineTo(X+w-12,Y+15); g.lineTo(X+w/2,Y-10); g.lineTo(X+12,Y+15); g.closePath(); g.fill(); }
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
  if(a.esp==='renard'){ g.save(); g.translate(x+12,y-12); g.rotate(.5); g.fillStyle=a.corps; g.beginPath(); g.ellipse(0,-6,6.5,12,0,0,7); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.ellipse(0,-15,4,4.5,0,0,7); g.fill(); g.restore(); }
  if(a.esp==='chat'){ g.strokeStyle=a.corps; g.lineWidth=4; g.lineCap='round'; g.beginPath(); g.moveTo(x+8,y-6); g.quadraticCurveTo(x+20,y-10,x+16,y-24); g.stroke(); }
  if(a.esp==='souris'){ g.strokeStyle='#e7a7b4'; g.lineWidth=2; g.beginPath(); g.moveTo(x+8,y-5); g.quadraticCurveTo(x+22,y-2,x+18,y-16); g.stroke(); }
  if(a.esp==='raton'){ g.save(); g.translate(x+12,y-12); g.rotate(.5); for(let i=0;i<5;i++){ g.fillStyle=i%2?a.masque:a.corps; g.beginPath(); g.ellipse(0,-i*4,5.5-i*.5,3,0,0,7); g.fill(); } g.restore(); }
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
  if(a.esp==='caniche'){ g.fillStyle=a.corps; [-1,1].forEach(d=>{ g.beginPath(); g.arc(x+d*11,y-21,5.5,0,7); g.arc(x+d*11,y-15,4.5,0,7); g.fill(); }); g.beginPath(); g.arc(x+12,y-8,4,0,7); g.fill(); }
  if(a.esp==='pingouin'){ g.fillStyle='#ffffff'; g.beginPath(); g.ellipse(x,y-8,6,7,0,0,7); g.fill(); g.fillStyle='#ffb43a'; g.fillRect(x-7,y-2,5,3); g.fillRect(x+2,y-2,5,3); }
  if(a.esp==='renard'||a.esp==='chat'){ [-6,6].forEach(d=>{ g.fillStyle=a.corps; g.beginPath(); g.moveTo(x+d-5,y-27); g.lineTo(x+d,y-38); g.lineTo(x+d+5,y-27); g.fill(); g.fillStyle=a.esp==='renard'?'#3b2a1a':'#e98fa0'; g.beginPath(); g.moveTo(x+d-2,y-30); g.lineTo(x+d,y-35); g.lineTo(x+d+2,y-30); g.fill(); }); }
  if(a.esp==='cochon'){ [-7,7].forEach(d=>{ g.fillStyle=a.corps; g.beginPath(); g.moveTo(x+d-4,y-28); g.lineTo(x+d+(d>0?3:-3),y-36); g.lineTo(x+d+4,y-28); g.fill(); }); }
  if(a.esp==='souris'){ [-8,8].forEach(d=>{ g.fillStyle=a.corps; g.beginPath(); g.arc(x+d,y-31,7,0,7); g.fill(); g.fillStyle='#f6b7c3'; g.beginPath(); g.arc(x+d,y-31,4,0,7); g.fill(); }); }
  if(a.esp==='ours'){ [-7,7].forEach(d=>{ g.fillStyle=a.corps; g.beginPath(); g.arc(x+d,y-30,5,0,7); g.fill(); g.fillStyle=a.visage; g.beginPath(); g.arc(x+d,y-30,2.5,0,7); g.fill(); }); }
  if(a.esp==='raton'){ [-6,6].forEach(d=>{ g.fillStyle=a.corps; g.beginPath(); g.moveTo(x+d-4,y-28); g.lineTo(x+d,y-36); g.lineTo(x+d+4,y-28); g.fill(); }); }
  if(a.esp==='ecureuil'){ [-6,6].forEach(d=>{ g.fillStyle=a.corps; g.beginPath(); g.moveTo(x+d-3,y-29); g.lineTo(x+d,y-37); g.lineTo(x+d+3,y-29); g.fill(); }); }
  g.fillStyle=['grenouille','pingouin','chat','ours','renard'].includes(a.esp)?a.corps:a.visage; g.beginPath(); g.arc(x,y-22,a.esp==='mouton'?8.5:10,0,7); g.fill();
  if(a.esp==='pingouin'){ g.fillStyle=a.visage; g.beginPath(); g.ellipse(x,y-20,7.5,6.5,0,0,7); g.fill(); }
  if(a.esp==='caniche'){ g.fillStyle=a.corps; [-5,0,5].forEach(d=>{ g.beginPath(); g.arc(x+d,y-32,4.5,0,7); g.fill(); }); g.beginPath(); g.arc(x,y-36,4,0,7); g.fill(); }
  if(a.esp==='renard'||a.esp==='ours'){ g.fillStyle=a.visage; g.beginPath(); g.ellipse(x,y-18,6.5,5,0,0,7); g.fill(); }
  if(a.esp==='mouton'){ g.fillStyle=a.corps; [-4,0,4].forEach(d=>{ g.beginPath(); g.arc(x+d,y-31,4,0,7); g.fill(); }); }
  if(a.esp==='grenouille'){ [-6,6].forEach(d=>{ g.fillStyle=a.corps; g.beginPath(); g.arc(x+d,y-30,5,0,7); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.arc(x+d,y-30,3.5,0,7); g.fill(); g.fillStyle='#222'; g.beginPath(); g.arc(x+d+(dir===1?1:dir===3?-1:0),y-30+(dir===0?1:0),1.8,0,7); g.fill(); });
    if(dir!==2){ g.strokeStyle='#2f6b2a'; g.lineWidth=1.5; g.beginPath(); g.arc(x,y-21,5,.2,Math.PI-.2); g.stroke(); } return; }
  if(dir===2) return;
  const ox=dir===1?3:dir===3?-3:0;
  if(a.esp==='raton'){ g.fillStyle=a.masque; g.beginPath(); g.ellipse(x-4+ox,y-23,4.5,3.2,-.2,0,7); g.ellipse(x+4+ox,y-23,4.5,3.2,.2,0,7); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.arc(x-4+ox,y-23.5,1.9,0,7); g.arc(x+4+ox,y-23.5,1.9,0,7); g.fill(); }
  g.fillStyle=a.esp==='chat'?'#ffd34d':'#2a1d14'; g.beginPath(); g.arc(x-4+ox,y-23,a.esp==='chat'?2.3:1.8,0,7); g.arc(x+4+ox,y-23,a.esp==='chat'?2.3:1.8,0,7); g.fill();
  if(a.esp==='chat'){ g.fillStyle='#2a1d14'; g.fillRect(x-4.5+ox,y-24.5,1,3); g.fillRect(x+3.5+ox,y-24.5,1,3); g.strokeStyle='rgba(255,255,255,.55)'; g.lineWidth=1; g.beginPath(); [-1,1].forEach(d=>{ g.moveTo(x+ox+d*4,y-19); g.lineTo(x+ox+d*11,y-20); g.moveTo(x+ox+d*4,y-18); g.lineTo(x+ox+d*11,y-16); }); g.stroke(); }
  if(a.esp==='pingouin'){ g.fillStyle='#ffb43a'; g.beginPath(); g.moveTo(x-3+ox,y-20); g.lineTo(x+3+ox,y-20); g.lineTo(x+ox,y-15); g.fill(); return; }
  if(a.esp==='cochon'){ g.fillStyle='#f39aac'; g.beginPath(); g.ellipse(x+ox,y-18,4.5,3.2,0,0,7); g.fill(); g.fillStyle='#b85a6e'; g.beginPath(); g.arc(x+ox-1.5,y-18,.9,0,7); g.arc(x+ox+1.5,y-18,.9,0,7); g.fill(); return; }
  g.fillStyle=a.esp==='herisson'||a.esp==='ours'||a.esp==='renard'?'#3b2a1a':'#e98fa0'; g.beginPath(); g.arc(x+ox,y-19,1.8,0,7); g.fill();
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
  const st=coiffureDe(tn), cheveux=couleurDe(tn), dir=p.dir;
  // cheveux derrière la tête
  c.fillStyle=cheveux;
  if(st==='Longs'){ c.beginPath(); c.roundRect(x-12.5,y-31,25,dir===2?18:15,6); c.fill(); }
  if(st==='Carré'){ c.beginPath(); c.roundRect(x-13,y-32,26,dir===2?14:12,5); c.fill(); }
  if(st==='Queue de cheval' && dir!==2){ const qx=dir===3?x+10:dir===1?x-10:x+10; c.beginPath(); c.ellipse(qx,y-22,4.5,9,dir===1?-.35:.35,0,7); c.fill(); }
  if(st==='Couettes') [-1,1].forEach(d=>{ c.beginPath(); c.ellipse(x+d*14,y-24,4.5,8,d*.5,0,7); c.fill(); });
  if(st==='Boucles') for(let k=0;k<9;k++){ const a=Math.PI*(.85+k*.16); c.beginPath(); c.arc(x+Math.cos(a)*12.5,y-27+Math.sin(a)*10,4.6,0,7); c.fill(); }
  c.fillStyle='#ffd9b8'; c.beginPath(); c.arc(x,y-27,11,0,7); c.fill();
  c.fillStyle=cheveux; c.beginPath(); c.arc(x,y-30,11.5,Math.PI,0); c.fill();
  if(st==='Hérissés'){ c.beginPath(); for(let i=-2;i<=2;i++){ c.moveTo(x+i*4.5-3.5,y-38); c.lineTo(x+i*4.5+(i*1.2),y-46+Math.abs(i)*2); c.lineTo(x+i*4.5+3.5,y-38); } c.fill(); }
  if(st==='Chignon'){ c.beginPath(); c.arc(x,y-41,6,0,7); c.fill(); }
  if(dir===2){ c.beginPath(); c.arc(x,y-28,11.5,0,7); c.fill();
    if(st==='Queue de cheval'){ c.beginPath(); c.ellipse(x,y-19,4.5,9,0,0,7); c.fill(); } }
  else { const ox=dir===1?3:dir===3?-3:0;
    c.fillStyle=cheveux; c.beginPath();
    if(st==='Courts'||st==='Hérissés'){ c.moveTo(x-11,y-31); c.lineTo(x-5,y-34); c.lineTo(x-1,y-30); c.lineTo(x+4,y-34); c.lineTo(x+11,y-31); c.lineTo(x+11,y-35); c.lineTo(x-11,y-35); }   // mèches courtes
    else if(st==='Carré') c.rect(x-11,y-36,22,5);                                                                       // frange droite
    else if(st==='Queue de cheval') c.ellipse(x-3+ox,y-33,8,3,.2,0,7);                                                  // mèche sur le côté
    else if(st==='Boucles'){ [-6,0,6].forEach(d=>{ c.moveTo(x+d+ox+3.5,y-33); c.arc(x+d+ox,y-33,3.5,0,7); }); }
    else { c.ellipse(x-4+ox,y-33,6,3,.3,0,7); c.ellipse(x+5+ox,y-33,5,2.6,-.3,0,7); }                                   // frange
    c.fill();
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
  const p=scene==='tente'?murTente():PIECES[scene], RW=PW*T, RH=PH*T;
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
  dMotif(g,RW,2*T,p);
  if(fete() && fete().id===scene) dDecorFete();
  p.murs.forEach(m=>MURAL[m.t](g,m.x*T,m.y*T,m));
  g.fillStyle=p.plinthe; g.fillRect(0,2*T-6,RW,8);
  // tapis, puis meubles, habitant et joueur triés par profondeur
  const liste=[], meubles=scene==='tente'?S.tente:p.meubles;
  meubles.filter(traversable).forEach(m=>scene==='tente'?dDeco(m):dMeublePiece(m));
  meubles.filter(m=>!traversable(m)).forEach(m=>liste.push({y:(m.y+dims(m)[1])*T-4,f:()=>scene==='tente'?dDeco(m):dMeublePiece(m)}));
  if(scene==='musee') liste.push({y:PLUME.y,f:()=>{ dAnimal(PLUME.x,PLUME.y,PLUME,0,0); g.font='700 13px "Baloo 2",sans-serif'; g.textAlign='center'; const w=g.measureText('Plume').width+14; g.fillStyle='#fff8e6'; g.fillRect(PLUME.x-w/2,PLUME.y-62,w,18); g.fillStyle='#3b2a1a'; g.fillText('Plume',PLUME.x,PLUME.y-49); }});
  invitesFete().forEach(v=>liste.push({y:v.y,f:()=>{ dAnimal(v.x,v.y,v.h,0,0); g.font='700 13px "Baloo 2",sans-serif'; g.textAlign='center'; const w=g.measureText(v.h.nom).width+14; g.fillStyle='#fff8e6'; g.beginPath(); g.roundRect(v.x-w/2,v.y-60,w,20,10); g.fill(); g.fillStyle='#3b2a1a'; g.fillText(v.h.nom,v.x,v.y-45); }}));
  const h=habs.find(x=>x.id===scene);
  if(h && h.dedans) liste.push({y:h.iy,f:()=>{ dAnimal(h.ix,h.iy,h,h.idir,h.ipas); g.font='700 13px "Baloo 2",sans-serif'; g.textAlign='center'; const w=g.measureText(h.nom).width+14; g.fillStyle='#fff8e6'; g.fillRect(h.ix-w/2,h.iy-62,w,18); g.fillStyle='#3b2a1a'; g.fillText(h.nom,h.ix,h.iy-49); }});
  liste.push(J.pose?{y:J.pose.cle,f:dPose}:{y:J.y,f:()=>dJoueur(J)});
  liste.sort((a,b)=>a.y-b.y).forEach(e=>e.f());
  if(fete() && fete().id===scene) dGateauFete();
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
  if(b.n==='Escargot'){ const d=b.vx<0?-1:1; g.fillStyle='#d9b98a'; g.beginPath(); g.ellipse(b.x+d*3,b.y+2,8,2.6,0,0,7); g.fill(); g.fillRect(b.x+d*9-1,b.y-3,1.5,4);
    g.fillStyle=it.col; g.beginPath(); g.arc(b.x-d,b.y-2,5,0,7); g.fill(); g.strokeStyle='#6e4520'; g.lineWidth=1.2; g.beginPath(); g.arc(b.x-d,b.y-2,2.4,0,5); g.stroke(); return; }
  if(b.n==='Puce des neiges'){ const saut=Math.abs(Math.sin(t*5+b.ph))*5; g.fillStyle=it.col; g.beginPath(); g.ellipse(b.x,b.y-saut,2.2,1.6,0,0,7); g.fill(); return; }
  if(b.n==='Abeille'){ g.fillStyle='rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(b.x-3,b.y-4,4*bat+1,3,0,0,7); g.ellipse(b.x+3,b.y-4,4*bat+1,3,0,0,7); g.fill();
    g.fillStyle=it.col; g.beginPath(); g.ellipse(b.x,b.y,5.5,4,0,0,7); g.fill(); g.fillStyle='#3b2a1a'; g.fillRect(b.x-1.5,b.y-4,2,8); g.fillRect(b.x+2,b.y-3.5,1.6,7); return; }
  if(b.n==='Scarabée lunaire'){ g.fillStyle='#5fd4ff55'; g.beginPath(); g.arc(b.x,b.y,8,0,7); g.fill(); g.fillStyle=it.col; g.beginPath(); g.arc(b.x,b.y,4,0,7); g.fill(); return; }
  if(b.n==='Grillon'){ g.fillStyle=it.col; g.beginPath(); g.ellipse(b.x,b.y,3,5,0,0,7); g.fill(); g.strokeStyle=it.col; g.lineWidth=1.5; g.beginPath(); g.moveTo(b.x-2,b.y+1); g.lineTo(b.x-6,b.y-3); g.moveTo(b.x+2,b.y+1); g.lineTo(b.x+6,b.y-3); g.stroke(); return; }
  if(b.n==='Papillon arc-en-ciel'){ const c2=['#ff7aa2','#ffd34d','#7fd3ff','#9fe08a']; [[-1,0],[1,1]].forEach(([d,k])=>{ g.fillStyle=c2[(k+Math.floor(t*3))%4]; g.beginPath(); g.ellipse(b.x+d*4,b.y,7*bat+1,4.5,0,0,7); g.fill(); }); g.fillStyle='#3b2a1a'; g.fillRect(b.x-1,b.y-4,2,8); return; }
  g.fillStyle=it.col; g.strokeStyle='rgba(40,30,20,.4)'; g.lineWidth=1;
  if(b.n==='Coccinelle'){ g.beginPath(); g.arc(b.x,b.y,4,0,7); g.fill(); g.fillStyle='#222'; g.fillRect(b.x-.5,b.y-4,1,8); return; }
  const w=b.n==='Libellule'?9:6;
  g.beginPath(); g.ellipse(b.x-w*.6,b.y,w*bat+1,4,0,0,7); g.ellipse(b.x+w*.6,b.y,w*bat+1,4,0,0,7); g.fill(); g.stroke();
  g.fillStyle='#3b2a1a'; g.fillRect(b.x-1,b.y-4,2,8);
}
