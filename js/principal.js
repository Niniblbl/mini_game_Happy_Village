// Happy Village · Sauvegarde, commandes clavier et tactiles, démarrage
// ---------- Sauvegarde ----------
function sauver(){ S.joueur=posIle(); try{ localStorage.setItem(SAUV, JSON.stringify(S)); }catch(e){} }
let derniereSauv=0; function sauverDiscret(){ if(performance.now()-derniereSauv>15000){ derniereSauv=performance.now(); sauver(); } }

// ---------- Commandes ----------
const CLES={ArrowLeft:'g',KeyA:'g',KeyQ:'g',ArrowRight:'d',KeyD:'d',ArrowUp:'h',KeyW:'h',KeyZ:'h',ArrowDown:'b',KeyS:'b'};
addEventListener('keydown',e=>{
  // on écrit dans un champ (lettre) : les touches du jeu ne doivent pas interférer, sauf Échap pour fermer
  if(['TEXTAREA','INPUT','SELECT'].includes(e.target.tagName) && e.code!=='Escape') return;
  if(e.target.tagName==='BUTTON' && (e.code==='Space'||e.code==='Enter')) return;
  if(CLES[e.code]){ touches[CLES[e.code]]=true; e.preventDefault(); }
  if(e.key==='Shift') touches.vite=true;
  if(e.code==='Space'||e.code==='KeyE'||e.code==='Enter'){ e.preventDefault(); if(!e.repeat) agir(); }
  if(e.code==='Escape' && introOuverte()){ document.getElementById('b-jouer').click(); return; }
  if(e.code==='Escape'){ if(fen.style.display==='block') fermerBoutique(); else if(fenOuverte()) fermerPops(); else if(dialogue && !dialogue.attente) fermerDialogue(); }
  if(document.getElementById('p-intro').style.display==='block') return;
  if(!dialogue && fen.style.display!=='block'){ if(e.code==='KeyI') ouvrirPop('sac'); if(e.code==='KeyO') ouvrirPop('quetes'); if(e.code==='KeyP') ouvrirPop('ency'); if(e.code==='KeyJ') ouvrirPop('succes');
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
  // sauvegarde d'avant l'agrandissement de l'île : on décale tout ce qui est posé dehors
  if(charge && !charge.v){ const [ox,oy]=DECALAGE;
    S.deco.forEach(d=>{ d.x+=ox; d.y+=oy; }); S.plantes.forEach(p=>{ p.x+=ox; p.y+=oy; });
    S.sol.forEach(o=>{ o.x+=ox*T; o.y+=oy*T; }); if(S.joueur) S.joueur=[S.joueur[0]+ox*T, S.joueur[1]+oy*T];
    S.arbres={}; }
  S.v=2;
  // un arbre ou un rocher ne doit pas pousser sous un objet posé ou une plante
  S.deco.forEach(d=>{ const [w,h]=dims(d); for(let j=d.y;j<d.y+h;j++) for(let i=d.x;i<d.x+w;i++){ const o=objet[id(i,j)]; if(o && o.k!=='bonhomme') objet[id(i,j)]=null; } });
  S.plantes.forEach(p=>{ objet[id(p.x,p.y)]=null; });
  S.deco=S.deco.filter(d=>{ const [w,h]=dims(d); for(let j=d.y;j<d.y+h;j++) for(let i=d.x;i<d.x+w;i++) if(bati[id(i,j)]){ S.sac[d.n]=(S.sac[d.n]||0)+1; return false; } return true; });
  S.plantes=S.plantes.filter(p=>!bati[id(p.x,p.y)]);
  // trésors de la mer seulement sur le sable, fruits sur le sable ou l'herbe (corrige aussi les coquillages décalés par l'agrandissement)
  S.sol=S.sol.filter(o=>{ const s=sol[id(Math.floor(o.x/T),Math.floor(o.y/T))]; return ITEMS[o.n] && (ITEMS[o.n].c==='mer'? s===1 : s===1||s===2); });
  [J.x,J.y]=S.joueur; if(bloque(J.x,J.y)){ J.x=TENTE[0]*T+32; J.y=(TENTE[1]+2)*T+20; }
  window.claude?.hot?.snapshot?.(()=>{ S.joueur=posIle(); return S; });
  S.stats=S.stats||{}; S.succes=S.succes||{}; S.coffre=S.coffre||{}; S.usure=S.usure||{}; S.coiffures=S.coiffures||{}; S.couleurs=S.couleurs||{};
  S.residents=S.residents||[...RESIDENTS_DEPART]; S.vu=S.vu||{}; S.arrivees=S.arrivees||0;
  // anciennes parties : chaque habitant déjà à 5 cœurs fait venir un nouvel habitant
  if(!S.arriveesMigre){ S.arriveesMigre=1; S.arrivees+=Math.min(MAX_HABITANTS-S.residents.length, S.residents.filter(i=>S.annonces[i]).length); }
  majBonhomme(); dessinerFond(); nouvelleJournee(); majSac(); majQuetes(); majEncy(); majHud(); verifierSucces();
  const intro=document.getElementById('p-intro'); intro.style.display='block';
  intro.querySelectorAll('canvas[data-i]').forEach(c=>{ c.width=c.height=68; const x=c.getContext('2d'); x.scale(2,2); icone(x,c.dataset.i,1,1,32); });
  const jouer=()=>{ intro.style.display='none'; cv.focus(); if(!charge) setTimeout(()=>ouvrirDialogue('Bienvenue',['Bienvenue à Happy Village !','Secoue les arbres et ramasse des coquillages sur la plage : Pépin, à la boutique, te les rachète.','Avec tes premiers écus, achète-lui une canne à pêche, un filet ou une pelle pour pêcher, attraper des insectes et déterrer des fossiles.','Les habitants ont souvent un petit service à te demander. Et Pépin, à la boutique, rachète tout. Bonne balade !']),300); };
  document.getElementById('b-jouer').onclick=jouer; document.getElementById('b-jouer').focus();
  requestAnimationFrame(t=>{ dernier=t; boucle(t); });
}
window.claude?.hot?.ready ? window.claude.hot.ready(demarrer) : demarrer(window.claude?.hot?.data ?? {});
