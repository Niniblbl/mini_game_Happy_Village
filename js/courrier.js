// Happy Village · Courrier : boîtes aux lettres, papier à lettres, lettres aux habitants et lettres des habitants
// ---------- Boîtes aux lettres ----------
// la nôtre, à gauche de la tente ; celle de chaque habitant, à droite de sa maison
const BOITE_TENTE=[(TENTE[0]-0.6)*T, (TENTE[1]+1.9)*T];
const boiteDe=h=>[(h.maison[0]+3.5)*T, (h.maison[1]+1.9)*T];
const courrierNonLu=()=>(S.courrier||[]).filter(l=>!l.lu).length;
function dBoite(x,y,col,drapeau,nom){
  ombre(x,y,8);
  g.fillStyle='#8a5a36'; g.fillRect(x-2,y-20,4,20);
  g.fillStyle=col; g.beginPath(); g.roundRect(x-9,y-32,18,13,[7,7,2,2]); g.fill(); g.strokeStyle='rgba(60,40,20,.45)'; g.lineWidth=1.2; g.stroke();
  g.fillStyle='rgba(0,0,0,.25)'; g.fillRect(x-5,y-27,10,2);
  // drapeau : levé quand du courrier attend
  g.fillStyle='#8a8f99'; g.fillRect(x+8,drapeau?y-40:y-30,2,drapeau?12:8);
  if(drapeau){ g.fillStyle='#d8434e'; g.fillRect(x+10,y-40,7,5); }
  const dist=Math.hypot(x-J.x,y-J.y);
  if(nom && dist<90 && dist>45){ g.font='700 11px "Baloo 2",sans-serif'; g.textAlign='center'; const w=g.measureText(nom).width+12;
    g.fillStyle='#fff8e6'; g.beginPath(); g.roundRect(x-w/2,y-58,w,17,8); g.fill(); g.fillStyle='#3b2a1a'; g.fillText(nom,x,y-45); }
}
function boitesVisibles(){
  const l=[{x:BOITE_TENTE[0],y:BOITE_TENTE[1],f:()=>dBoite(BOITE_TENTE[0],BOITE_TENTE[1],'#ff7a59',courrierNonLu()>0,'Ta boîte aux lettres')}];
  residents().forEach(h=>{ const [x,y]=boiteDe(h); l.push({x,y,h,f:()=>dBoite(x,y,h.toit,false,'Boîte de '+h.nom)}); });
  return l;
}
function agirBoite(fx,fy){
  const b=boitesVisibles().find(b=>Math.hypot(b.x-fx,b.y-10-fy)<22 || Math.hypot(b.x-J.x,b.y-J.y)<20);
  if(!b) return false;
  ouvrirCourrier(b.h?{ecrire:b.h.id}:{}); return true;
}

// ---------- Lettres ----------
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function recevoir(de,titre,texte,cadeau){
  S.courrier=S.courrier||[];
  S.courrier.unshift({de,titre,texte,jour:aujourdhui(),lu:false,cadeau:cadeau||null});
  // on garde les 30 dernières lettres (les plus anciennes déjà lues partent en premier)
  while(S.courrier.length>30){ const i=S.courrier.map(l=>l.lu).lastIndexOf(true); S.courrier.splice(i>=0?i:S.courrier.length-1,1); }
}
// réponses des habitants aux lettres envoyées la veille (ou avant), invitations d'anniversaire
function distribuerCourrier(){
  const j=aujourdhui(); S.envois=S.envois||[]; S.annivLettre=S.annivLettre||{};
  const restent=[], repondu={};
  S.envois.forEach(e=>{ const h=habs.find(x=>x.id===e.a);
    if(e.jour===j) { restent.push(e); return; }
    if(!h || !resident(h) || repondu[h.id]) return;
    // une seule réponse par habitant, qui remercie pour tous les cadeaux reçus
    repondu[h.id]=1; const dons=S.envois.filter(x=>x.a===h.id && x.jour!==j && x.cadeau).map(x=>x.cadeau.toLowerCase());
    const merci=dons.length?` Et merci pour ${dons.length>1?'tes cadeaux':'ton cadeau'} (${dons.length>1?dons.slice(0,-1).join(', ')+' et '+dons[dons.length-1]:dons[0]}) ! Je vais en prendre grand soin.`:'';
    const corps=[`Ta lettre m'a fait tellement plaisir ! Je l'ai lue trois fois.${merci}`,
                 `Quelle jolie surprise de trouver ta lettre ce matin !${merci} Passe me voir quand tu veux.`,
                 `Je garde ta lettre dans un tiroir spécial, avec mes plus beaux souvenirs.${merci}`][Math.floor(hash01(j+h.id)*3)];
    recevoir(h.id,`Réponse de ${h.nom}`,`${eJ()?'Chère amie':'Cher ami'},\n\n${corps}\n\nÀ bientôt !`,null); });
  S.envois=restent;
  // invitation la veille de l'anniversaire (ou le jour même si on n'était pas là la veille)
  const an=new Date().getFullYear();
  residents().forEach(h=>{ if((estLeJour(h,1)||estLeJour(h)) && S.annivLettre[h.id]!==an){ S.annivLettre[h.id]=an;
    recevoir(h.id,`Invitation de ${h.nom}`,`Coucou !\n\n${estLeJour(h)?'C\'est aujourd\'hui':'C\'est demain'}, le ${dateAnniv(h)}, que je fête mon anniversaire ! Je t'attends chez moi entre ${HORAIRE_FETE[0]}h et ${HORAIRE_FETE[1]}h. Il y aura du gâteau, des ballons et tout le village.\n\nViens, ça me ferait tellement plaisir !`,null); } });
  if(courrierNonLu()) setTimeout(()=>toast('Tu as du courrier dans ta boîte aux lettres, près de ta tente !'),2200);
}

// ---------- Fenêtre du courrier ----------
function ouvrirCourrier(opt={}){
  S.courrier=S.courrier||[];
  const ecrireA=opt.ecrire, papier=S.sac['Papier à lettres']||0;
  const nom=id=>{ const h=habs.find(x=>x.id===id); return h?h.nom:id; };
  const liste=S.courrier.length?S.courrier.map((l,i)=>`<button class="lettre-ligne${l.lu?'':' nonlu'}" data-lettre="${i}"><b>${esc(l.titre)}</b><small>${l.jour.split('-').reverse().join('/')}${l.lu?'':' · nouvelle'}</small></button>`).join(''):'<p><small>Ta boîte est vide pour l\'instant.</small></p>';
  const cadeaux=Object.keys(S.sac).filter(n=>S.sac[n]>0 && n!=='Papier à lettres' && ITEMS[n] && ITEMS[n].c!=='outil');
  fen.innerHTML=`<button class="ferme" id="b-ferme">Fermer</button><h2>${ecrireA?'Écrire à '+nom(ecrireA):'Ta boîte aux lettres'}</h2><p class="info" aria-live="polite"></p>
  <div class="cols courrier">
    ${ecrireA?'':`<div><h3>Courrier reçu</h3><div class="lettres">${liste}</div></div>`}
    <div><h3>Écrire une lettre</h3>
      ${papier?`<label>À : <select id="l-a">${residents().map(h=>`<option value="${h.id}"${h.id===ecrireA?' selected':''}>${h.nom}</option>`).join('')}</select></label>
      <textarea id="l-texte" maxlength="240" rows="5" placeholder="Écris quelques mots gentils…"></textarea>
      <label>Joindre un cadeau : <select id="l-cadeau"><option value="">Aucun</option>${cadeaux.map(n=>`<option>${esc(n)}</option>`).join('')}</select></label>
      <button id="l-envoyer">Envoyer · 1 papier à lettres (il t'en reste ${papier})</button>
      <p><small>La lettre arrive demain. Une lettre par jour et par habitant fait grandir votre amitié, un peu plus avec un cadeau.</small></p>`
      :`<p>Il te faut du <b>papier à lettres</b> pour écrire. Pépin en vend à la boutique !</p>`}
    </div></div>`;
  fen.style.display='block'; fen.querySelector('#b-ferme').onclick=fermerBoutique;
  fen.querySelectorAll('[data-lettre]').forEach(b=>b.onclick=()=>lireLettre(+b.dataset.lettre));
  const env=fen.querySelector('#l-envoyer');
  if(env) env.onclick=()=>{
    const a=fen.querySelector('#l-a').value, texte=fen.querySelector('#l-texte').value.trim(), cadeau=fen.querySelector('#l-cadeau').value, h=habs.find(x=>x.id===a);
    if(!texte){ infoFen('Écris au moins quelques mots !'); bip(200); return; }
    retirer('Papier à lettres'); if(cadeau) retirer(cadeau);
    S.envois=S.envois||[]; S.lettreJour=S.lettreJour||{};
    // l'amitié ne grandit qu'avec une lettre par jour et par habitant
    const suite=[];
    if(S.lettreJour[a]!==aujourdhui()){ S.lettreJour[a]=aujourdhui(); gagnerAmitie(h,cadeau?.5:.25,suite); }
    S.envois.push({a,jour:aujourdhui(),texte,cadeau:cadeau||null}); S.vu[a]=aujourdhui();
    compter('lettres'); bip(660,.08); bip(990,.12); sauver();
    ouvrirCourrier(opt); infoFen(`Ta lettre pour ${h.nom} est partie ! Elle arrivera demain.`);
    suite.forEach(t=>toast(t));
  };
  (fen.querySelector('#l-texte')||fen.querySelector('#b-ferme')).focus();
}
function lireLettre(i){
  const l=S.courrier[i]; l.lu=true; sauver();
  const h=habs.find(x=>x.id===l.de);
  fen.innerHTML=`<button class="ferme" id="b-ferme">Fermer</button><h2>${esc(l.titre)}</h2>
  <div class="lettre"><p>${esc(l.texte).replace(/\n/g,'<br>')}</p><p class="signe">— ${h?h.nom:esc(l.de)}</p></div>
  <p><button id="l-retour" class="secondaire">← Retour au courrier</button>${h&&resident(h)?` <button id="l-repondre">Répondre à ${h.nom}</button>`:''}</p>`;
  fen.querySelector('#b-ferme').onclick=fermerBoutique;
  fen.querySelector('#l-retour').onclick=()=>ouvrirCourrier();
  const rep=fen.querySelector('#l-repondre'); if(rep) rep.onclick=()=>ouvrirCourrier({ecrire:h.id});
  fen.querySelector('#l-retour').focus();
}
