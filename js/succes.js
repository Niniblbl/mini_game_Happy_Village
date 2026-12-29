// Happy Village · Carnet de succès : compteurs, récompenses en écus et fenêtre du carnet
// st : compteur dans S.stats ; val : valeur calculée à partir de l'état ; but : objectif ; rec : écus gagnés
const SUCCES=[
  {id:'peche1',  nom:'Première prise',        desc:'Pêcher un poisson',                     st:'poissons', but:1,  rec:100},
  {id:'peche20', nom:'Pêcheur confirmé',      desc:'Pêcher 20 poissons',                    st:'poissons', but:20, rec:500},
  {id:'peche60', nom:'Maître pêcheur',        desc:'Pêcher 60 poissons',                    st:'poissons', but:60, rec:1500},
  {id:'ins1',    nom:'Filet agile',           desc:'Attraper un insecte',                   st:'insectes', but:1,  rec:100},
  {id:'ins20',   nom:'Chasseur de papillons', desc:'Attraper 20 insectes',                  st:'insectes', but:20, rec:500},
  {id:'ins60',   nom:'Entomologiste',         desc:'Attraper 60 insectes',                  st:'insectes', but:60, rec:1500},
  {id:'rare',    nom:'Coup de chance',        desc:'Attraper une créature rare',            st:'rares',    but:1,  rec:500},
  {id:'pluie',   nom:'Même pas peur',         desc:'Attraper une créature sous la pluie ou la neige', st:'intemperies', but:1, rec:200},
  {id:'saisons', nom:'Toutes saisons',        desc:'Attraper une créature à chaque saison', val:()=>Object.keys(S.saisonsVues||{}).length, but:4, rec:2000},
  {id:'fruits',  nom:'Croqueur de pommes',    desc:'Faire tomber 20 fruits',                st:'fruits',   but:20, rec:300},
  {id:'plage',   nom:'Trésors de la plage',   desc:'Ramasser 30 objets sur la plage',       st:'ramasses', but:30, rec:300},
  {id:'fleurs',  nom:'Main verte',            desc:'Cueillir 5 fleurs',                     st:'fleursCueillies', but:5, rec:300},
  {id:'bouquet', nom:'Bouquet d\'amitié',     desc:'Offrir 5 fleurs',                       st:'fleursOffertes', but:5, rec:400},
  {id:'dem5',    nom:'Serviable',             desc:'Remplir 5 demandes',                    st:'demandes', but:5,  rec:400},
  {id:'dem20',   nom:'Pilier du village',     desc:'Remplir 20 demandes',                   st:'demandes', but:20, rec:1200},
  {id:'amis',    nom:'Ami de tous',           desc:'3 ♥ avec chaque habitant',              val:()=>residents().length&&residents().every(h=>(S.amitie[h.id]||0)>=3)?3:Math.min(2,residents().filter(h=>(S.amitie[h.id]||0)>=3).length), but:3, rec:800},
  {id:'meilleur',nom:'Meilleurs amis',        desc:'5 ♥ avec un habitant',                  val:()=>Math.max(0,...HABITANTS.map(h=>S.amitie[h.id]||0)), but:5, rec:800},
  {id:'vente',   nom:'Commerçant',            desc:'Gagner 5 000 écus en vendant',          st:'ventes',   but:5000, rec:500},
  {id:'deco',    nom:'Décorateur',            desc:'Poser 10 meubles ou décorations',       st:'meubles',  but:10, rec:400},
  {id:'mode',    nom:'Fashionista',           desc:'Avoir 8 vêtements dans sa garde-robe',  val:()=>Object.keys(S.garderobe).length, but:8, rec:600},
  {id:'fete',    nom:'Invité d\'honneur',     desc:'Aller à une fête d\'anniversaire',      st:'fetes',    but:1,  rec:300},
  {id:'invit',   nom:'Bon voisin',            desc:'Répondre à 3 invitations',              st:'invitations', but:3, rec:400},
  {id:'lettre',  nom:'Message reçu',          desc:'Lire une bouteille à la mer',           st:'bouteilles', but:1, rec:100},
  {id:'lettres', nom:'Collectionneur de mots',desc:'Lire 10 bouteilles à la mer',           st:'bouteilles', but:10, rec:500},
  {id:'papier',  nom:'Nouvelle déco',         desc:'Poser un papier peint dans sa tente',   st:'papiers',  but:1,  rec:200},
  {id:'pause',   nom:'Petite pause',          desc:'S\'asseoir quelque part',               st:'assis',    but:1,  rec:50},
  {id:'dodo',    nom:'Bonne nuit',            desc:'S\'allonger dans son lit',              st:'dodo',     but:1,  rec:50},
  {id:'ency20',  nom:'Collectionneur',        desc:'Découvrir 20 créatures',                val:()=>ENCY.filter(n=>S.ency[n]).length, but:20, rec:800},
  {id:'musee10', nom:'Conservateur en herbe', desc:'Donner 10 créatures au musée',          val:()=>ENCY.filter(n=>S.musee[n]).length, but:10, rec:600},
  {id:'musee',   nom:'Musée complet',         desc:'Remplir toutes les vitrines du musée',  val:()=>ENCY.filter(n=>S.musee[n]).length, but:ENCY.length, rec:5000}
];
SUCCES.push(
  {id:'lettre1', nom:'Cher voisin', desc:'Envoyer une lettre à un habitant', st:'lettres', but:1, rec:100},
  {id:'lettre10', nom:'Plume d\'or', desc:'Envoyer 10 lettres', st:'lettres', but:10, rec:600},
  {id:'coiffure', nom:'Nouvelle tête', desc:'S\'offrir une coupe ou une couleur chez Frisette', st:'coiffures', but:1, rec:200},
  {id:'fossile1', nom:'Archéologue en herbe', desc:'Déterrer un fossile', st:'fossiles', but:1, rec:200},
  {id:'fossile10',nom:'Paléontologue', desc:'Déterrer 10 fossiles', st:'fossiles', but:10, rec:800},
  {id:'outils', nom:'Tout en or', desc:'Avoir les trois outils dorés', val:()=>['Canne à pêche dorée','Filet doré','Pelle dorée'].filter(n=>S.sac[n]>0||S.coffre[n]>0).length, but:3, rec:3000});
const valeurSucces=s=>s.val?s.val():(S.stats[s.st]||0);

function compter(st,n=1){ S.stats[st]=(S.stats[st]||0)+n; verifierSucces(); verifierDores(); }
// à chaque prise : rare ? sous la pluie ? saison du jour
function compterPrise(n){
  const it=ITEMS[n]; S.saisonsVues=S.saisonsVues||{}; S.saisonsVues[saison()]=1;
  if(it.rare) S.stats.rares=(S.stats.rares||0)+1;
  if(mouille()) S.stats.intemperies=(S.stats.intemperies||0)+1;
  compter(it.c==='poisson'?'poissons':'insectes');
}
function verifierSucces(){
  let gagne=false;
  SUCCES.forEach(s=>{ if(!S.succes[s.id] && valeurSucces(s)>=s.but){
    S.succes[s.id]=aujourdhui(); S.ecus+=s.rec; S.succesNouveaux=(S.succesNouveaux||0)+1; gagne=true;
    toast(`★ Succès « ${s.nom} » ! +${s.rec} écus`); } });
  if(gagne){ bip(1046,.12); bip(1318,.12); bip(1568,.2); majHud(); sauver(); }
  majPastilleSucces();
}
function majPastilleSucces(){ const p=document.getElementById('pastille-s'); if(!p) return; const n=S.succesNouveaux||0; p.textContent=n; p.style.display=n?'grid':'none'; }
function majSucces(){
  S.succesNouveaux=0; majPastilleSucces();
  const faits=SUCCES.filter(s=>S.succes[s.id]).length;
  document.getElementById('succes-compte').textContent=`${faits}/${SUCCES.length}`;
  document.getElementById('succes-barre').style.width=(faits/SUCCES.length*100)+'%';
  // les succès obtenus en dernier, puis ceux en cours, les plus avancés d'abord
  const tri=[...SUCCES].sort((a,b)=>(!!S.succes[b.id])-(!!S.succes[a.id]) || valeurSucces(b)/b.but-valeurSucces(a)/a.but);
  document.getElementById('succes').innerHTML=tri.map(s=>{ const v=Math.min(valeurSucces(s),s.but), ok=!!S.succes[s.id];
    return `<div class="succes${ok?' ok':''}"><span class="etoile" aria-hidden="true">${ok?'★':'☆'}</span><span><b>${s.nom}</b><br><small>${s.desc}</small>
      ${ok?'':`<span class="jauge"><i style="width:${Math.round(v/s.but*100)}%"></i></span><small>${v.toLocaleString('fr-FR')} / ${s.but.toLocaleString('fr-FR')}</small>`}</span>
      <span class="rec">${ok?'Obtenu':'+'+s.rec+' écus'}</span></div>`; }).join('');
}
