// Happy Village · Carte de l'île, bâtiments, chemins et état du joueur
// ---------- Carte ----------
// l'île a été agrandie (72 × 52) pour accueillir jusqu'à 9 habitants ; DECALAGE sert à migrer les anciennes sauvegardes (48 × 36)
const T=32, W=72, H=52, id=(x,y)=>y*W+x, DECALAGE=[12,8];
const sol = new Uint8Array(W*H);      // 0 mer, 1 sable, 2 herbe, 3 mare
const objet = new Array(W*H).fill(null);
const bati = new Uint8Array(W*H);
for(let y=0;y<H;y++) for(let x=0;x<W;x++){
  const nx=(x-W/2+.5)/(W*.44), ny=(y-H/2+.5)/(H*.42), a=Math.atan2(ny,nx);
  const r=Math.hypot(nx,ny)*(1+.08*Math.sin(a*3+1)+.05*Math.sin(a*7+2));
  sol[id(x,y)] = r>1?0 : r>.86?1 : 2;
  const px=(x-24)/3.4, py=(y-28)/2.4;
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
const MUSEE = [37,32];
poser(MUSEE[0],MUSEE[1],4,3,'musee');
poser(ATELIER[0],ATELIER[1],3,2,'atelier');
// place du marché : les marchands de passage s'y installent (un seul par jour)
const MARCHE={x:38,y:20,w:7,h:5};
for(let j=MARCHE.y-1;j<=MARCHE.y+MARCHE.h;j++) for(let i=MARCHE.x-1;i<=MARCHE.x+MARCHE.w;i++) reserve.add(id(i,j));
poser(42,21,2,2,'fontaine');
// Chemins (tente -> boutique, maisons -> place) : calculés ici pour qu'aucun arbre ni rocher ne les bloque
const CHEMINS = [[34,30,36,23], [34,23,36,23], [38,35,36,30], [29,34,36,35], ...HABITANTS.map(h=>[h.maison[0]+1,h.maison[1]+2,36,25])];   // longent la tente au lieu de la traverser
CHEMINS.forEach(([a,b,c,d])=>{
  for(let x=Math.min(a,c);x<=Math.max(a,c);x++) for(let j=-1;j<=1;j++) reserve.add(id(x,b+j));
  for(let y=Math.min(b,d);y<=Math.max(b,d);y++) for(let i=-1;i<=1;i++) reserve.add(id(c+i,y));
});
const libre = (x,y)=>sol[id(x,y)]===2 && !reserve.has(id(x,y)) && !objet[id(x,y)] && !bati[id(x,y)];
const arbres=[];
for(let n=0;n<900 && arbres.length<72;n++){
  const x=1+Math.floor(R()*(W-2)), y=1+Math.floor(R()*(H-2));
  if(!libre(x,y)) continue;
  let ok=true; for(let j=-2;j<=2;j++) for(let i=-2;i<=2;i++){ const o=objet[id(x+i,y+j)]; if(o||sol[id(x+i,y+j)]===3) ok=false; }
  if(!ok) continue;
  objet[id(x,y)]={k:'arbre',i:id(x,y)}; arbres.push(id(x,y));
}
for(let n=0;n<1300 && arbres.length<100;n++){
  const x=1+Math.floor(R()*(W-2)), y=1+Math.floor(R()*(H-2)), k=id(x,y);
  if(sol[k]!==1 || objet[k]) continue;
  if([[1,0],[-1,0],[0,1],[0,-1]].some(([i,j])=>sol[id(x+i,y+j)]===0) && R()<.7) continue;
  if(objet[k-1]||objet[k+1]||objet[k-W]||objet[k+W]) continue;
  objet[k]={k:'palmier',i:k}; arbres.push(k);
}
for(let n=0;n<430;n++){
  const x=Math.floor(R()*W), y=Math.floor(R()*H);
  if(libre(x,y) && R()<.5) objet[id(x,y)]={k:'rocher'};
}
// Case du bonhomme de neige (hiver) : la première case libre autour de la place
const BONHOMME=(()=>{ for(let r=1;r<6;r++) for(let j=-r;j<=r;j++) for(let i=-r;i<=r;i++){ const x=39+i, y=28+j; if(x>=0&&y>=0&&x<W&&y<H&&libre(x,y)) return id(x,y); } return -1; })();
const fleursSauvages=[];
for(let n=0;n<190;n++){ const x=Math.floor(R()*W), y=Math.floor(R()*H); if(libre(x,y)) fleursSauvages.push([x*T+6+R()*20, y*T+6+R()*20, ['#fff','#ffd34d','#ff8fb1','#b9a3ff'][Math.floor(R()*4)]]); }

// ---------- État du joueur ----------
let S;
const SAUV='ile-des-pommiers-v1';
const nouvelEtat = () => ({decalage:0, ecus:300, sac:{'Graines':3}, ency:{}, musee:{}, arbres:{}, sol:[], plantes:[], deco:[], tente:[], quetes:{}, amitie:{}, cadeaux:{}, usure:{}, garderobe:{'Pull corail':1,'Pantalon bleu':1,'Chapeau de paille':1}, tenue:{genre:'f',haut:'Pull corail',bas:'Pantalon bleu',chapeau:'Chapeau de paille'}, annonces:{}, fleurJour:{}, residents:[...RESIDENTS_DEPART], vu:{}, arrivees:0, jour:'', joueur:[TENTE[0]*T+32, (TENTE[1]+2)*T+20]});
const aujourdhui = () => { const d=new Date(); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); };
