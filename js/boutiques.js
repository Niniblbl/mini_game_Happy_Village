// Happy Village · Boutique de Pépin, atelier de Laine et armoire
// ---------- Boutique ----------
const fen=document.getElementById('boutique');
function ouvrirBoutique(){
  const achats=Object.keys(ITEMS).filter(n=>ITEMS[n].prix && debloque(n)), bloques=Object.keys(DORES).filter(n=>!debloque(n));
  const ventes=Object.keys(S.sac).filter(n=>S.sac[n]>0);
  fen.innerHTML=`<button class="ferme" id="b-ferme">Fermer</button><h2>Boutique de Pépin</h2>
  <p>« Bienvenue, bienvenue ! Je rachète tout ce que tu trouves sur l'île. » — Tu as <b>${S.ecus}</b> écus.</p>
  <p class="prix-jour"><canvas width="64" height="64" data-i="${prixDuJour()}" style="width:32px"></canvas><span>Prix du jour : <b>${prixDuJour()}</b> racheté(e) deux fois plus cher, <b>${prixVente(prixDuJour())} écus</b> pièce !</span></p><p class="info" aria-live="polite"></p>
  <div class="cols"><div><h3>Acheter</h3>${achats.map(n=>`<div class="ligne"><canvas width="64" height="64" data-i="${n}" style="width:32px"></canvas><span>${n}${ITEMS[n].usure?`<br><small>${ITEMS[n].usure} utilisations</small>`:''}</span><button data-a="${n}">${ITEMS[n].prix} écus</button></div>`).join('')}${bloques.map(n=>`<div class="ligne verrou"><canvas width="64" height="64" data-i="${n}" style="width:32px;opacity:.35"></canvas><span>${n}<br><small>Bientôt : après ${DORES[n][2]} (${Math.min(S.stats[DORES[n][0]]||0,DORES[n][1])}/${DORES[n][1]})</small></span><button disabled>Bloqué</button></div>`).join('')}</div>
  <div><h3>Vendre</h3>${ventes.length?ventes.map(n=>`<div class="ligne"><canvas width="64" height="64" data-i="${n}" style="width:32px"></canvas><span>${n} × ${S.sac[n]}${n===prixDuJour()?' <b class="bonus">×2</b>':''}</span><button data-v="${n}">${prixVente(n)} écus</button><button data-t="${n}">Tout</button></div>`).join(''):'<p>Ton sac est vide.</p>'}</div></div>`;
  fen.querySelectorAll('canvas').forEach(c=>{ const x=c.getContext('2d'); x.scale(2,2); icone(x,c.dataset.i,0,0,32); });
  fen.style.display='block';
  fen.querySelector('#b-ferme').onclick=fermerBoutique;
  fen.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{ const n=b.dataset.a; if(S.ecus<ITEMS[n].prix){ infoFen('Pas assez d\'écus…'); bip(200); return; } if(!peutPrendre(n)){ infoFen('Ton sac est plein ! Vends quelque chose ou range des objets dans un coffre.'); bip(180); return; } S.ecus-=ITEMS[n].prix; ajouter(n); bip(990); majHud(); ouvrirBoutique(); infoFen(n+' acheté(e) ! Il est dans ton sac.'); });
  fen.querySelectorAll('[data-v],[data-t]').forEach(b=>b.onclick=()=>{ const n=b.dataset.v||b.dataset.t, q=b.dataset.t?S.sac[n]:1; const gain=prixVente(n)*q; S.ecus+=gain; retirer(n,q); bip(1180); majHud(); ouvrirBoutique(); infoFen(`Vendu : ${n}${q>1?' × '+q:''} pour ${gain} écus.`); compter('ventes',gain); });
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
  <div class="armoire"><canvas id="ap-grand" width="192" height="224"></canvas><div><h3>Personnage</h3><div class="habits">${[['f','Féminin'],['m','Masculin']].map(([n,nom])=>`<button class="habit${(S.tenue.genre||'f')===n?' on':''}" data-t="genre" data-n="${n}"><canvas width="96" height="112"></canvas><span>${nom}</span></button>`).join('')}</div>
    <h3>Coiffure</h3><div class="habits">${Object.keys(COIFFURES).filter(n=>!COIFFURES[n]||S.coiffures[n]).map(n=>`<button class="habit${coiffureDe(S.tenue)===n?' on':''}" data-t="coiffure" data-n="${n}"><canvas width="96" height="112"></canvas><span>${n}</span></button>`).join('')}</div>
    <h3>Couleur des cheveux</h3><div class="habits">${Object.keys(COULEURS_CHEVEUX).filter(n=>!COULEURS_CHEVEUX[n][1]||S.couleurs[n]).map(n=>`<button class="habit${(S.tenue.cheveux||'Brun')===n?' on':''}" data-t="cheveux" data-n="${n}"><canvas width="96" height="112"></canvas><span>${n}</span></button>`).join('')}</div>${TYPES_VET.map(([t,nom])=>{
    const liste=Object.keys(VETEMENTS).filter(n=>VETEMENTS[n].type===t && S.garderobe[n]);
    if(t==='chapeau') liste.push('');
    return `<h3>${nom}</h3><div class="habits">${liste.map(n=>`<button class="habit${S.tenue[t]===n?' on':''}" data-t="${t}" data-n="${n}"><canvas width="96" height="112"></canvas><span>${n||'Sans chapeau'}</span></button>`).join('')}</div>`; }).join('')}
    <p><small>Envie d'autres vêtements ? ${atelierOuvert()?'Passe à l\'atelier de Laine !':'L\'atelier de Laine ouvrira quand tu seras très ami(e) avec un habitant.'}</small></p>
    <button id="b-ranger-armoire" class="secondaire">Ranger l'armoire dans le sac</button></div></div>`;
  apercu(fen.querySelector('#ap-grand'),S.tenue);
  fen.querySelectorAll('.habit').forEach(b=>{ apercu(b.querySelector('canvas'),{...S.tenue,[b.dataset.t]:b.dataset.n});
    b.onclick=()=>{ S.tenue[b.dataset.t]=b.dataset.n; bip(700,.05,'triangle'); sauver(); ouvrirArmoire(idx); fen.querySelector(`.habit[data-t="${b.dataset.t}"][data-n="${b.dataset.n}"]`).focus(); }; });
  fen.querySelector('#b-ranger-armoire').onclick=()=>{ if(!peutPrendre('Armoire')){ infoFen('Ton sac est plein, l\'armoire ne rentre pas.'); return; } const d=S.tente.splice(idx,1)[0]; ajouter(d.n); fermerBoutique(); toast('Rangé dans le sac : '+d.n); };
  fen.style.display='block';
  fen.querySelector('#b-ferme').onclick=fermerBoutique;
  if(!document.activeElement||!fen.contains(document.activeElement)) fen.querySelector('#b-ferme').focus();
}

// ---------- Coffre : stocker ce qu'on a en poche ----------
// tous les coffres partagent le même contenu (S.coffre), qu'ils soient dans la tente ou dehors
const CAPACITE_COFFRE=40;
const sortesCoffre=()=>Object.keys(S.coffre).filter(n=>S.coffre[n]>0).length;
function coffreDevant(){
  const liste=scene==='tente'?S.tente:scene==='ile'?S.deco:null; if(!liste) return -1;
  const [fx,fy]=devant(), i=objetSous(liste,Math.floor(fx/T),Math.floor(fy/T));
  return i>=0 && liste[i].n==='Coffre' ? i : -1;
}
function ouvrirCoffre(){
  S.coffre=S.coffre||{};
  const sac=Object.keys(S.sac).filter(n=>S.sac[n]>0), cof=Object.keys(S.coffre).filter(n=>S.coffre[n]>0).sort();
  const ligne=(n,q,sens)=>`<div class="ligne"><canvas width="64" height="64" data-i="${n}" style="width:32px"></canvas><span>${n} × ${q}</span><span class="btns"><button data-${sens}="${n}" data-q="1">${sens==='ranger'?'1 →':'← 1'}</button>${q>1?`<button data-${sens}="${n}" data-q="tout">${sens==='ranger'?'Tout →':'← Tout'}</button>`:''}</span></div>`;
  fen.innerHTML=`<button class="ferme" id="b-ferme">Fermer</button><h2>Ton coffre</h2>
  <p>Range ici ce que tu veux garder sans le porter sur toi. Tous tes coffres partagent le même contenu.</p><p class="info" aria-live="polite"></p>
  <div class="cols coffre"><div><h3>Ton sac <small>(${sortesSac()}/${CAPACITE_SAC})</small></h3>${sac.length?sac.map(n=>ligne(n,S.sac[n],'ranger')).join(''):'<p><small>Ton sac est vide.</small></p>'}</div>
  <div><h3>Le coffre <small>(${sortesCoffre()}/${CAPACITE_COFFRE})</small></h3>${cof.length?cof.map(n=>ligne(n,S.coffre[n],'prendre')).join(''):'<p><small>Le coffre est vide.</small></p>'}</div></div>`;
  fen.querySelectorAll('canvas[data-i]').forEach(c=>{ const x=c.getContext('2d'); x.scale(2,2); icone(x,c.dataset.i,0,0,32); });
  fen.style.display='block'; fen.querySelector('#b-ferme').onclick=fermerBoutique;
  fen.querySelectorAll('[data-ranger]').forEach(b=>b.onclick=()=>{ const n=b.dataset.ranger, q=b.dataset.q==='tout'?S.sac[n]:1;
    if(!(S.coffre[n]>0) && sortesCoffre()>=CAPACITE_COFFRE){ infoFen('Le coffre est plein !'); bip(180); return; }
    retirer(n,q); S.coffre[n]=(S.coffre[n]||0)+q; bip(620,.05); sauver(); ouvrirCoffre(); infoFen(`Rangé dans le coffre : ${n}${q>1?' × '+q:''}.`); });
  fen.querySelectorAll('[data-prendre]').forEach(b=>b.onclick=()=>{ const n=b.dataset.prendre, q=b.dataset.q==='tout'?S.coffre[n]:1;
    if(!peutPrendre(n)){ infoFen('Ton sac est plein ! Range d\'abord quelque chose dans le coffre.'); bip(180); return; }
    S.coffre[n]-=q; if(S.coffre[n]<=0) delete S.coffre[n]; ajouter(n,q); bip(820,.05); sauver(); ouvrirCoffre(); infoFen(`Pris dans le coffre : ${n}${q>1?' × '+q:''}.`); });
  const premier=fen.querySelector('.ligne button')||fen.querySelector('#b-ferme'); premier.focus();
}
