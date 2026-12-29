// Happy Village · La vie entre habitants : ils discutent quand ils se croisent, fêtent leur anniversaire et t'invitent chez eux
// ---------- Anniversaires ----------
const ANNIVERSAIRES={moka:[3,21], brioche:[2,14], gaston:[12,30], cannelle:[10,3], pistache:[7,8], glacon:[1,15], praline:[5,12], biscotte:[9,22], minuit:[10,31]};        // [mois, jour]
const MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const dateAnniv=h=>`${ANNIVERSAIRES[h.id][1]} ${MOIS[ANNIVERSAIRES[h.id][0]-1]}`;
const estLeJour=(h,dec=0)=>{ const d=new Date(); d.setDate(d.getDate()+dec); const [m,j]=ANNIVERSAIRES[h.id]; return d.getMonth()+1===m && d.getDate()===j; };
const HORAIRE_FETE=[10,20];
// accords : habitants (Gaston est le seul garçon) et personnage du joueur
const fem=h=>!['gaston','pistache','glacon','minuit'].includes(h.id);
const eJ=()=>S.tenue&&S.tenue.genre==='m'?'':'e';
// l'habitant dont c'est l'anniversaire aujourd'hui, si la fête a lieu en ce moment
const fete=()=>{ const h=heure(); if(h<HORAIRE_FETE[0]||h>=HORAIRE_FETE[1]) return null; return habs.find(x=>resident(x)&&estLeJour(x))||null; };
const aLaFete=h=>{ const f=fete(); return !!f && f.id!==h.id; };       // invité chez celui qui fête

// ---------- Invitations ----------
// certains jours, un habitant qui t'apprécie t'invite chez lui à une heure où il n'est d'habitude pas là
const CRENEAUX=[[9,10.5],[19,20.5],[20,21.5]];
function invitationDuJour(){
  const j=aujourdhui(); if(hash01('invit'+j)>.6) return null;
  const amis=residents().filter(h=>(S.amitie[h.id]||0)>=1 && !estLeJour(h)); if(!amis.length) return null;
  const h=amis[Math.floor(hash01('qui'+j)*amis.length)], [ha,hz]=HORAIRES[h.id], libres=CRENEAUX.filter(([a,b])=>b<=ha||a>=hz); if(!libres.length) return null;
  const c=libres[Math.floor(hash01('quand'+j)*libres.length)];
  return {h, de:c[0], a:c[1], quoi:['une tisane','des crêpes','un jeu de cartes','regarder les étoiles','une part de tarte'][Math.floor(hash01('quoi'+j)*5)]};
}
const invite=h=>{ const v=invitationDuJour(), x=heure(); return !!v && v.h.id===h.id && x>=v.de && x<v.a; };

// ---------- Discussions entre habitants ----------
// A et B sont remplacés par les noms ; les répliques alternent
function sujets(a,b){
  const m=meteo(), sa=saison(), l=[
    ['Tu as vu la mer ce matin ? Elle brillait !', 'Oui ! On aurait dit des paillettes.'],
    [`Ta maison sent bon, ${b.nom} !`, 'C\'est le gâteau d\'hier, il en reste.'],
    ['J\'ai cru voir un poisson-lune hier…', 'Un poisson-lune ? Tu as rêvé, je pense !'],
    ['Tu as bien dormi ?', 'Comme un loir. Enfin, comme un loir qui ronfle.'],
    [`${b.nom}, tu me prêtes ton arrosoir ?`, 'Bien sûr ! Rends-le-moi avant ce soir.'],
    ['Pépin a reçu de nouvelles graines.', 'Je vais planter des fleurs partout !'],
    [`Tu es allé${fem(b)?'e':''} au musée ?`, 'Oui ! Plume m\'a tout expliqué, pendant une heure.'],
    ['Quelle belle journée pour une balade !', 'On fait le tour de l\'île ?']
  ];
  if(m==='pluie') l.push(['Encore de la pluie…', 'C\'est parfait pour les escargots !']);
  if(m==='neige') l.push(['Tu as vu toute cette neige ?', 'On fait une bataille de boules de neige ?']);
  if(m==='arcenciel') l.push(['Regarde, un arc-en-ciel !', 'Fais vite un vœu !']);
  if(sa==='automne') l.push(['Les feuilles deviennent toutes orange.', 'C\'est ma saison préférée.']);
  if(sa==='printemps') l.push(['Les pommiers sont en fleurs !', 'Ça sent si bon partout.']);
  if(sa==='ete') l.push(['Il fait chaud aujourd\'hui !', 'Vivement la baignade.']);
  if(sa==='hiver') l.push(['Brrr, j\'ai froid aux oreilles.', 'Je te tricote une écharpe ?']);
  residents().forEach(h=>{ if(estLeJour(h,1)) l.push([`Demain, c'est l'anniversaire de ${h.id===b.id?'quelqu\'un…':h.nom} !`, h.id===b.id?'Chut, c\'est une surprise !':'Je lui prépare un cadeau !']); });
  const v=invitationDuJour(); if(v && v.h.id===a.id && heure()<v.a) l.push([`J'ai invité ${eJ()?'notre voisine':'notre voisin'} pour ${v.quoi} ce soir.`, 'Quelle bonne idée !']);
  return l[Math.floor(alea()*l.length)];
}
let conversation=null, pauseDiscussion=0;
function majDiscussions(dt){
  if(conversation){
    const c=conversation; c.t+=dt;
    const fini=absent(c.a)||absent(c.b)||(dialogue&&dialogue.qui&&(dialogue.qui.id===c.a.id||dialogue.qui.id===c.b.id));
    if(c.t>c.lignes.length*2.8 || fini){ c.a.pause=c.b.pause=0; c.a.cible=c.b.cible=null; conversation=null; pauseDiscussion=25+alea()*20; }
    else { c.a.pause=c.b.pause=1; }
    return;
  }
  if(pauseDiscussion>0){ pauseDiscussion-=dt; return; }
  const libres=habs.filter(h=>!absent(h) && !(dialogue&&dialogue.qui&&dialogue.qui.id===h.id));
  for(let i=0;i<libres.length;i++) for(let j=i+1;j<libres.length;j++){
    const a=libres[i], b=libres[j];
    if(Math.hypot(a.x-b.x,a.y-b.y)<60){
      a.dir=b.x>a.x?1:3; b.dir=a.x>b.x?1:3;
      conversation={a,b,lignes:sujets(a,b),t:0}; return;
    }
  }
}
// bulle de la réplique en cours, au-dessus de celui qui parle
function dDiscussion(){
  const c=conversation; if(!c || scene!=='ile') return;
  const i=Math.min(Math.floor(c.t/2.8),c.lignes.length-1), qui=i%2?c.b:c.a, txt=c.lignes[i];
  g.font='700 12px "Baloo 2",sans-serif'; g.textAlign='center';
  const w=g.measureText(txt).width+16, x=qui.x, y=qui.y-58;
  g.fillStyle='#ffffff'; g.strokeStyle='#e9c26e'; g.lineWidth=2;
  g.beginPath(); g.roundRect(x-w/2,y-16,w,22,10); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(x-5,y+6); g.lineTo(x,y+12); g.lineTo(x+5,y+6); g.fill();
  g.fillStyle='#3b2a1a'; g.fillText(txt,x,y);
}
// les habitants vont aussi se promener sur la place (pour s'y croiser)
const PLACE=[MARCHE.x+3.5, MARCHE.y+3.2];   // les habitants se croisent sur la place du marché
function cibleBalade(h){
  if(alea()<.35) return [(PLACE[0]+alea()*6-3)*T,(PLACE[1]+alea()*4-2)*T];
  return [(h.maison[0]+1.5+(alea()*8-4))*T,(h.maison[1]+3+(alea()*6-2))*T];
}

// ---------- Fête d'anniversaire (décor et invités dans la maison) ----------
const PLACES_INVITES=[[3.5,7.2],[10.5,7.2],[8.5,7.6],[1.5,6.4],[10.5,5.6],[2.5,5.2]];
function invitesFete(){ const f=fete(); if(!f || scene!==f.id) return []; return residents().filter(h=>h.id!==f.id).slice(0,PLACES_INVITES.length).map((h,i)=>({h,x:PLACES_INVITES[i][0]*T,y:PLACES_INVITES[i][1]*T})); }
function dDecorFete(){
  // guirlande de fanions sur le mur, ballons et gâteau
  const cols=['#ff7a59','#ffd34d','#6fb7ff','#5fcf9a','#ff9fc0','#b49cff'];
  const RW=PW*T;
  g.strokeStyle='#8a6a3a'; g.lineWidth=1.5; g.beginPath(); for(let x=0;x<=RW;x+=8) g.lineTo(x,14+Math.sin(x/RW*Math.PI)*16); g.stroke();
  for(let x=10,i=0;x<RW-8;x+=26,i++){ const y=14+Math.sin(x/RW*Math.PI)*16; g.fillStyle=cols[i%cols.length]; g.beginPath(); g.moveTo(x,y); g.lineTo(x+14,y+1); g.lineTo(x+7,y+15); g.closePath(); g.fill(); }
}
// ballons qui flottent devant le mur (dessinés après les meubles pour rester visibles)
function dBallons(){
  [[2.4,1.5,'#ff7a59'],[3.1,1.2,'#6fb7ff'],[PW-3.3,1.4,'#ffd34d'],[PW-2.6,1.1,'#ff9fc0']].forEach(([bx,by,c])=>{ const X=bx*T, Y=by*T+Math.sin(performance.now()/700+bx)*3;
    g.strokeStyle='#8a6a3a'; g.lineWidth=1; g.beginPath(); g.moveTo(X,Y+11); g.quadraticCurveTo(X-3,Y+24,X+1,Y+34); g.stroke();
    g.fillStyle=c; g.beginPath(); g.ellipse(X,Y,9,11,0,0,7); g.fill(); g.fillStyle='rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(X-3,Y-4,2.5,4,-.4,0,7); g.fill(); });
}
function dGateauFete(){
  dBallons();
  const t=PIECES[scene].meubles.find(m=>m.t==='table'); if(!t) return;
  const x=(t.x+t.w/2)*T, y=t.y*T+6;
  g.fillStyle='#fff3e0'; g.beginPath(); g.roundRect(x-14,y-14,28,16,4); g.fill();
  g.fillStyle='#ff9fc0'; g.fillRect(x-14,y-14,28,5);
  g.fillStyle='#ffffff'; for(let i=0;i<5;i++){ g.beginPath(); g.arc(x-11+i*5.5,y-9,2,0,Math.PI); g.fill(); }
  [-7,0,7].forEach(d=>{ g.fillStyle=['#6fb7ff','#ffd34d','#5fcf9a'][(d+7)/7]; g.fillRect(x+d-1,y-24,2.5,10); const fl=Math.sin(performance.now()/120+d)*1.2; g.fillStyle='#ffb43a'; g.beginPath(); g.ellipse(x+d+.2,y-27+fl*.3,2,3.5,0,0,7); g.fill(); });
}
// parler à un invité de la fête
function parlerInvite(h){
  const f=fete();
  ouvrirDialogue(h.nom,[['Quelle belle fête, hein ?','Tu as goûté le gâteau ? Il est délicieux !','J\'ai apporté un petit cadeau, j\'espère qu\'il va plaire !'][Math.floor(alea()*3)],
    `Joyeux anniversaire à ${f.nom} !`],h);
}
// répliques en plus quand on parle à un habitant (anniversaire, veille, invitation) ; renvoie des lignes et applique les cadeaux
function lignesVie(h){
  const l=[], j=aujourdhui(), v=invitationDuJour();
  if(estLeJour(h)){
    if(scene===h.id && fete() && S.feteJour!==j){
      S.feteJour=j; ajouter('Ballon'); compter('fetes');
      const suite=[]; gagnerAmitie(h,.5,suite);
      l.push(`Tu es venu${eJ()} à ma fête ! Je suis si content${fem(h)?'e':''} que tu sois là.`, 'Tiens, un ballon pour toi, en souvenir de cette journée !', ...suite);
    } else if(scene!==h.id) l.push(`C'est mon anniversaire aujourd'hui ! Viens à ma fête, chez moi, entre ${HORAIRE_FETE[0]}h et ${HORAIRE_FETE[1]}h !`);
    else l.push(`Merci encore d'être venu${eJ()} à ma fête !`);
  } else if(estLeJour(h,1)) l.push(`Psst… Demain, c'est mon anniversaire ! Je fais une fête chez moi, entre ${HORAIRE_FETE[0]}h et ${HORAIRE_FETE[1]}h. Tu viendras ?`);
  if(v && v.h.id===h.id && !estLeJour(h)){
    if(scene===h.id && invite(h) && S.invitJour!==j){
      S.invitJour=j; ajouter('Graines',2);
      const suite=[]; gagnerAmitie(h,.25,suite); compter('invitations');
      l.push(`Tu es venu${eJ()} ! Installe-toi, c'est l'heure ${v.quoi.startsWith('regarder')?'de '+v.quoi:'pour '+v.quoi} !`, 'Tiens, des graines de fleurs de mon jardin, pour te remercier !', ...suite);
    } else if(scene!==h.id && S.invitJour!==j && heure()<v.a) l.push(`Dis, ça te dirait de passer chez moi entre ${fmtH(v.de)} et ${fmtH(v.a)} ? On pourrait ${v.quoi.startsWith('regarder')?v.quoi:'partager '+v.quoi} !`);
  }
  return l;
}
