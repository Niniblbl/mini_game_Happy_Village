// Happy Village · Heure du jeu, journée, demandes, dialogues et amitié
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
  lignes.push(...lignesVie(h));
  if(q && !q.fait){
    if((S.sac[q.n]||0)>=q.k){
      lignes.push({t:`Oh ! Tu as ${q.k} × ${q.n} ? C'est exactement ce qu'il me fallait !`, choix:['Les donner','Pas encore'], f:i=>{
        if(i!==0) return ['D\'accord, prends ton temps !'];
        retirer(q.n,q.k); const r=recompense(q); S.ecus+=r; q.fait=true; bip(880); bip(1320,.15);
        const suite=[`Merci mille fois ! Tiens, ${r} écus pour toi.`];
        compter('demandes'); gagnerAmitie(h,1,suite); majHud(); return suite; }});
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
    compter('fleursOffertes'); gagnerAmitie(h,fav?.5:.25,suite); return suite; }});
  ouvrirDialogue(h.nom, lignes, h);
}
function gagnerAmitie(h,n,suite){
  S.amitie[h.id]=Math.round(((S.amitie[h.id]||0)+n)*100)/100;
  if(S.amitie[h.id]>=3 && !S.cadeaux[h.id]){ S.cadeaux[h.id]=1; ajouter(h.cadeau); suite.push(`On est de vrais amis maintenant… Je t'offre ${h.cadeauTxt} !`); }
  if(S.amitie[h.id]>=3 && !S.annonces.atelier){ S.annonces.atelier=1; suite.push('Oh, et tu sais quoi ? Laine ouvre enfin son atelier de couture, à l\'ouest du musée. Va y faire un tour !'); }
  const chap=Object.keys(VETEMENTS).find(v=>VETEMENTS[v].ami===h.id);
  if(S.amitie[h.id]>=5 && !S.annonces[h.id]){ S.annonces[h.id]=1; suite.push(`On est meilleurs amis pour la vie ! J'ai demandé à Laine de te coudre quelque chose rien que pour toi : ${VETEMENTS[chap].art}. Passe le chercher à l'atelier !`); }
  majQuetes(); sauver(); verifierSucces();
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
