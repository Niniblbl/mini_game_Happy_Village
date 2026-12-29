// Happy Village · Outils (canne à pêche, filet, pelle) qui s'usent, versions dorées, et fossiles à déterrer
// ---------- Outils ----------
// base : outil de base ; la version dorée dure bien plus longtemps et a un petit bonus
const OUTILS={
  'Canne à pêche':{art:'Ta canne à pêche', casse:'s\'est cassée', autre:'une autre'},
  'Filet':{art:'Ton filet', casse:'s\'est déchiré', autre:'un autre'},
  'Pelle':{art:'Ta pelle', casse:'s\'est cassée', autre:'une autre'},
  'Canne à pêche dorée':{art:'Ta canne à pêche dorée', casse:'s\'est cassée', autre:'une autre'},
  'Filet doré':{art:'Ton filet doré', casse:'s\'est déchiré', autre:'un autre'},
  'Pelle dorée':{art:'Ta pelle dorée', casse:'s\'est cassée', autre:'une autre'}
};
// meilleur outil possédé pour une base ('Canne à pêche', 'Filet', 'Pelle'), ou null
function outil(base){ const dore=Object.keys(ITEMS).find(n=>ITEMS[n].base===base); return S.sac[dore]>0?dore:S.sac[base]>0?base:null; }
const usureRestante=n=>S.usure[n]===undefined?ITEMS[n].usure:S.usure[n];
// une utilisation réussie use l'outil ; il casse quand il n'a plus d'utilisations
function utiliser(base){
  const n=outil(base); if(!n) return;
  const r=usureRestante(n)-1;
  if(r<=0){ delete S.usure[n]; retirer(n,1); toast(`${OUTILS[n].art} ${OUTILS[n].casse} ! Pépin en vend ${OUTILS[n].autre}.`); bip(160,.2,'sawtooth'); }
  else { S.usure[n]=r; if(r===5) toast(`${OUTILS[n].art} commence à s'user : plus que 5 utilisations.`); }
  majSac();
}
// une version dorée se débloque après un certain nombre de prises
const DORES={'Canne à pêche dorée':['poissons',50,'50 poissons pêchés'], 'Filet doré':['insectes',50,'50 insectes attrapés'], 'Pelle dorée':['fossiles',15,'15 fossiles déterrés']};
const debloque=n=>!DORES[n] || (S.stats[DORES[n][0]]||0)>=DORES[n][1];
function verifierDores(){
  Object.keys(DORES).forEach(n=>{ if(debloque(n) && !S.annonces['dore_'+n]){ S.annonces['dore_'+n]=1; toast(`Bravo ! Pépin vend maintenant ${n==='Filet doré'?'un filet doré':'une '+n.toLowerCase()} !`); bip(1046,.1); bip(1568,.2); } });
}

// ---------- Fossiles ----------
// chaque jour, quelques fissures apparaissent dans l'herbe : on y déterre un fossile avec une pelle
const FOSSILES=()=>Object.keys(ITEMS).filter(n=>ITEMS[n].c==='fossile');
function fouillesDuJour(){
  const j=aujourdhui();
  if(!S.fouilles || S.fouilles.jour!==j) S.fouilles={jour:j, faits:[]};
  if(!fouillesDuJour.cache || fouillesDuJour.cache.jour!==j){
    const cand=[]; for(let y=2;y<H-2;y++) for(let x=2;x<W-2;x++){ const k=id(x,y); if(sol[k]===2 && !objet[k] && !bati[k] && !reserve.has(k)) cand.push(k); }
    const choisies=cand.map(k=>[hash01(j+'fouille'+k),k]).sort((a,b)=>a[0]-b[0]).slice(0,5).map(x=>x[1]);
    fouillesDuJour.cache={jour:j, cases:choisies};
  }
  return fouillesDuJour.cache.cases.filter(k=>!S.fouilles.faits.includes(k) && !S.deco.some(d=>couvre(d,k%W,Math.floor(k/W))) && !S.plantes.some(p=>id(p.x,p.y)===k));
}
function dFouille(k){
  const x=(k%W)*T+16, y=Math.floor(k/W)*T+18;
  g.strokeStyle='rgba(90,60,30,.75)'; g.lineWidth=2.2; g.lineCap='round';
  g.beginPath(); g.moveTo(x-7,y-4); g.lineTo(x-1,y); g.lineTo(x-4,y+5); g.moveTo(x-1,y); g.lineTo(x+6,y-2); g.lineTo(x+8,y+4); g.moveTo(x+6,y-2); g.lineTo(x+4,y-7); g.stroke();
}
function agirFouille(fx,fy){
  const k=id(Math.floor(fx/T),Math.floor(fy/T));
  if(!fouillesDuJour().includes(k)) return false;
  const pelle=outil('Pelle');
  if(!pelle){ toast('On dirait que quelque chose est enterré ici… Il te faudrait une pelle. Pépin en vend !'); bip(260,.08,'triangle'); return true; }
  // fossile tiré au hasard (les rares sortent moins souvent)
  const l=FOSSILES(), tot=l.reduce((s,n)=>s+ITEMS[n].p,0); let r=alea()*tot, n=l[0];
  for(const m of l){ r-=ITEMS[m].p; if(r<=0){ n=m; break; } }
  if(!peutPrendre(n)){ sacPlein('Le fossile reste enterré.'); return true; }
  S.fouilles.faits.push(k); ajouter(n); compter('fossiles'); utiliser('Pelle');
  toast((ITEMS[n].rare?'Incroyable ! ':'')+`Tu as déterré : ${n} !`); bip(392,.08,'triangle'); bip(523,.1,'triangle'); bip(784,.15);
  sauver(); return true;
}
