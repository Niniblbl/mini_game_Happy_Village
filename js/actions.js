// Happy Village · Actions du joueur : agir, cueillir, pêcher, s'asseoir, ranger
// ---------- Actions ----------
function devant(dist=24){ const d=[[0,1],[1,0],[0,-1],[-1,0]][J.dir]; return [J.x+d[0]*dist, J.y-6+d[1]*dist]; }
function agir(){
  if(fenOuverte()) return;
  if(dialogue){ if(!dialogue.attente) montrerLigne(); return; }
  if(peche){ if(peche.phase==='touche'){ attraperPoisson(); } else { peche=null; toast('Tu as remonté ta ligne.'); } return; }
  if(J.pose){ seLever(); return; }
  if(scene!=='ile'){ agirInterieur(); return; }
  const [fx,fy]=devant();
  if(agirVisiteurs(fx,fy)) return;
  if(agirBoite(fx,fy)) return;
  if(agirFouille(fx,fy)) return;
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
    if(!resident(hb)){ toast('Un terrain libre… Quelqu\'un viendra peut-être s\'installer ici un jour.'); return; }
    if(chezSoi(hb)) entrer(hb.id); else if(aLaFete(hb)){ toast(`Toc toc… ${hb.nom} est à la fête d'anniversaire de ${fete().nom} !`); bip(260,.08,'triangle'); } else { toast(`Toc toc… ${hb.nom} n'est pas là. À la maison de ${fmtH(a)} à ${fmtH(z)}.`); bip(260,.08,'triangle'); }
    return; }
  const gi=S.sol.findIndex(o=>Math.hypot(o.x-fx,o.y-fy)<22 || Math.hypot(o.x-J.x,o.y-(J.y-4))<18);
  if(gi>=0 && !peutPrendre(S.sol[gi].n)){ sacPlein(); return; }
  if(gi>=0){ const o=S.sol.splice(gi,1)[0]; ajouter(o.n); if(ITEMS[o.n].c==='mer') compter('ramasses'); toast('Tu as ramassé : '+o.n); bip(760); bip(1020,.06); return; }
  const bi=insectes.findIndex(b=>Math.hypot(b.x-fx,b.y-fy)<34);
  if(bi>=0 && !outil('Filet')){ toast('Il te faut un filet pour attraper les insectes. Pépin en vend !'); bip(260,.08,'triangle'); return; }
  if(bi>=0 && !peutPrendre(insectes[bi].n)){ sacPlein('Pas de place pour cet insecte.'); return; }
  if(bi>=0){ const b=insectes[bi]; const rare=ITEMS[b.n].p<3; if(outil('Filet')==='Filet doré' || alea()<(rare?.6:.85)){ insectes.splice(bi,1); ajouter(b.n); compterPrise(b.n); utiliser('Filet'); toast((ITEMS[b.n].rare?'Incroyable, une créature rare ! ':'')+'Attrapé : '+b.n+' !'); if(ITEMS[b.n].rare) bip(1560,.25); bip(660); bip(990,.12); } else { b.vx*=3; b.vy=-60; toast('Raté… il s\'est envolé !'); bip(220); } return; }
  const tx=Math.floor(fx/T), ty=Math.floor(fy/T), k=id(tx,ty), o=objet[k];
  if(o && (o.k==='arbre'||o.k==='palmier')){
    const st=S.arbres[k]||{n:3};
    if(st.n>0){ const n=o.k==='arbre'?'Pomme':'Noix de coco', q=Math.min(st.n,o.k==='arbre'?3:2);
      const cases=caseslibresAutour(tx,ty).slice(0,q);
      if(!cases.length){ toast('Les fruits ne peuvent tomber nulle part ici…'); }
      else { cases.forEach(([a,b],i)=>S.sol.push({n, x:a*T+16+(i%2?5:-5), y:b*T+18}));
        S.arbres[k]={n:0,t:Date.now()}; toast('Ça tombe de l\'arbre !'); bip(330,.1,'triangle'); compter('fruits',cases.length); sauver(); }
    } else toast('Plus rien pour l\'instant. Ça repousse vite !');
    secousse=performance.now(); arbreSecoue=k; return;
  }
  if(o && o.k==='rocher'){ toast('Un gros rocher tout lisse.'); return; }
  const fo=batiments.find(b=>b.type==='fontaine'); if(fx>=fo.x*T-6 && fx<=(fo.x+fo.w)*T+6 && fy>=fo.y*T-6 && fy<=(fo.y+fo.h)*T+10){ toast('Le clapotis de la fontaine est tout apaisant. Tu fais un petit vœu…'); bip(880,.05,'triangle'); return; }
  if(o && o.k==='bonhomme'){ toast('Un bonhomme de neige tout rond, avec une écharpe rouge !'); bip(700,.05,'triangle'); return; }
  const di=objetSous(S.deco,tx,ty);
  if(di>=0 && SIEGES[S.deco[di].n]){ asseoir(siegeDevant()||{d:S.deco[di],kind:SIEGES[S.deco[di].n]}); return; }
  if(di>=0 && S.deco[di].n==='Coffre'){ ouvrirCoffre(); return; }
  if(di>=0 && !sel && !peutPrendre(S.deco[di].n)){ sacPlein(); return; }
  if(di>=0 && !sel){ const d=S.deco.splice(di,1)[0]; ajouter(d.n); toast('Rangé dans le sac : '+d.n); return; }
  const pi=S.plantes.findIndex(p=>p.x===tx&&p.y===ty);
  if(pi>=0){ const p=S.plantes[pi];
    if(Date.now()-p.t<120000){ toast('Elle pousse… patience !'); return; }
    const n=FLEUR_DE[p.c]||'Fleur rose'; if(!peutPrendre(n)){ sacPlein('La fleur reste dans ton jardin.'); return; } S.plantes.splice(pi,1); ajouter(n); compter('fleursCueillies'); toast(`Tu as cueilli une ${n.toLowerCase()} !`); toast('Pose-la en vase ou offre-la à un habitant.'); bip(880,.06); bip(1180,.08); return; }
  if(sol[k]===0||sol[k]===3){ if(!outil('Canne à pêche')){ toast('Il te faut une canne à pêche pour pêcher. Pépin en vend !'); bip(260,.08,'triangle'); return; } commencerPeche(fx,fy,sol[k]===0?'mer':'mare'); return; }
  if(sel && ITEMS[sel].c==='deco'){
    const n=sel, e=emplacement(n,tx,ty);
    let ok=!chevauche(e,n,S.deco);
    for(let y=e.y;y<e.y+e.h && ok;y++) for(let x=e.x;x<e.x+e.w;x++){ const q=id(x,y); if(x<0||y<0||x>=W||y>=H||sol[q]!==2||bati[q]||objet[q]||S.plantes.some(p=>p.x===x&&p.y===y)) ok=false; }
    if(ok){ S.deco.push({...e,n}); retirer(n); toast(n+' posé(e) !'); bip(620); compter('meubles'); } else { toast('Pas assez de place ici.'); bip(220); }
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
  const inv=invitesFete().find(v=>Math.hypot(v.x-fx,v.y-fy)<28 || Math.hypot(v.x-J.x,v.y-J.y)<32); if(inv){ parlerInvite(inv.h); return; }
  if(scene==='tente' && sel && ITEMS[sel] && ITEMS[sel].c==='papier'){ poserPapier(sel); return; }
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
    if(di>=0 && S.tente[di].n==='Coffre'){ ouvrirCoffre(); return; }
    if(di>=0 && SIEGES[S.tente[di].n]){ asseoir({d:S.tente[di],kind:SIEGES[S.tente[di].n]}); return; }
    if(di>=0 && !sel && !peutPrendre(S.tente[di].n)){ sacPlein(); return; }
    if(di>=0 && !sel){ const d=S.tente.splice(di,1)[0]; ajouter(d.n); toast('Rangé dans le sac : '+d.n); return; }
    if(sel && ITEMS[sel].c==='deco'){
      const n=sel, e=emplacement(n,tx,ty);
      let ok=!chevauche(e,n,S.tente);
      for(let y=e.y;y<e.y+e.h;y++) for(let x=e.x;x<e.x+e.w;x++) if(x<0||x>=PW||y<2||y>=PH-1||(y===PH-2&&(x===PD||x===PD+1))) ok=false;
      if(ok){ S.tente.push({...e,n}); retirer(n); toast(n+' installé(e) !'); bip(620); compter('meubles'); } else { toast('Pas assez de place ici.'); bip(220); }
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
  bip(kind==='lit'?330:520,.06,'triangle'); compter(kind==='lit'?'dodo':'assis');
}
function seLever(){ J.pose=null; J.dir=0; }
function ranger(){
  if(fenOuverte()||dialogue||peche||introOuverte()) return;
  if(J.pose){ toast('Lève-toi d\'abord !'); return; }
  const [fx,fy]=devant(), tx=Math.floor(fx/T), ty=Math.floor(fy/T), liste=scene==='tente'?S.tente:scene==='ile'?S.deco:null;
  const i=liste?objetSous(liste,tx,ty):-1;
  if(i<0){ toast(liste?'Rien à ranger ici.':'Ce n\'est pas chez toi, on ne range rien !'); return; }
  if(!peutPrendre(liste[i].n)){ sacPlein(); return; }
  const d=liste.splice(i,1)[0]; ajouter(d.n); toast('Rangé dans le sac : '+d.n); bip(500,.06); sauver();
}
// le joueur assis ou allongé
function dPose(){
  const p=J.pose;
  if(p.type==='assis'){ dJoueur({x:p.sx,y:p.sy+7,dir:0,bouge:false,pas:0,assis:true}); return; }
  const tn=S.tenue, st=coiffureDe(tn), hx=p.X+p.w/2, hy=p.Y+15, cheveux=couleurDe(tn);
  if(!['Courts','Hérissés'].includes(st)){ g.fillStyle=cheveux; g.beginPath(); g.ellipse(hx,hy+1,15,12,0,0,7); g.fill(); }        // cheveux étalés sur l'oreiller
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
  if(scene==='ile'){ const [fx,fy]=devant(), b=boitesVisibles().find(b=>Math.hypot(b.x-fx,b.y-10-fy)<22); if(b) return b.h?'E : écrire à '+b.h.nom:'E : ouvrir ta boîte aux lettres'; }
  if(coffreDevant()>=0) return 'E : ouvrir le coffre'+(tactile?' · appui long : ranger':' · R : ranger');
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

function commencerPeche(x,y,hab){ const dore=outil('Canne à pêche')==='Canne à pêche dorée'; peche={phase:'attente', x, y, hab, t:performance.now()+(dore?900+alea()*1800:1500+alea()*3500)}; toast('Tu lances ta ligne… attends que ça morde !'); bip(300,.12,'triangle'); }
function attraperPoisson(){
  const h=heure(), liste=Object.keys(ITEMS).filter(n=>{ const it=ITEMS[n]; if(it.hab!==peche.hab) return false; const [a,b]=it.h; return ((h>=a&&h<b)||(h+24>=a&&h+24<b)) && creaturePossible(it); });
  let tot=liste.reduce((s,n)=>s+ITEMS[n].p,0), r=alea()*tot, n=liste[0];
  for(const m of liste){ r-=ITEMS[m].p; if(r<=0){ n=m; break; } }
  peche=null; if(!peutPrendre(n)){ sacPlein(`Tu relâches ${n.toLowerCase()==='raie'?'la raie':'le poisson'} dans l'eau.`); return; } ajouter(n); compterPrise(n); utiliser('Canne à pêche'); toast((ITEMS[n].rare?'Incroyable, un poisson rare ! ':'')+`Tu as pêché : ${n} !`); if(ITEMS[n].rare) bip(1560,.25); bip(660); bip(880,.1); bip(1320,.2);
}
