// Happy Village · Panneaux (sac, demandes, encyclopédie) et horloge
// ---------- Panneaux ----------
// boutons du coin et fenêtres (sac, demandes, encyclopédie, succès)
const fenOuverte = () => [...document.querySelectorAll('.fen')].some(f=>f.style.display==='block');
const introOuverte=()=>document.getElementById('p-intro').style.display==='block';
function ouvrirPop(nom){
  if(introOuverte()) return;
  const p=document.getElementById('p-'+nom), deja=p.style.display==='block';
  fermerPops(); if(deja || dialogue) return;
  if(nom==='sac') majSac(); if(nom==='quetes') majQuetes(); if(nom==='ency') majEncy(); if(nom==='succes') majSucces();
  p.style.display='block'; p.querySelector('.ferme').focus();
}
function fermerPops(){ document.querySelectorAll('.pop').forEach(p=>p.style.display='none'); cv.focus(); }
document.querySelectorAll('.pop .ferme').forEach(b=>b.onclick=fermerPops);
document.getElementById('b-sac').onclick=()=>ouvrirPop('sac');
document.getElementById('b-quetes').onclick=()=>ouvrirPop('quetes');
document.getElementById('b-ency').onclick=()=>ouvrirPop('ency');
document.getElementById('b-succes').onclick=()=>ouvrirPop('succes');
const elSac=document.getElementById('sac'), elNom=document.getElementById('nom-objet');
function majSac(){
  const noms=Object.keys(S.sac).filter(n=>S.sac[n]>0);
  const cases=[];
  document.getElementById('sac-places').textContent=`${noms.length}/${CAPACITE_SAC}`+(noms.length>CAPACITE_SAC?' · ton sac déborde !':noms.length===CAPACITE_SAC?' · plein':'');
  document.getElementById('sac-places').className=noms.length>=CAPACITE_SAC?'plein':'';
  for(let i=0;i<Math.max(CAPACITE_SAC,noms.length);i++){ const n=noms[i]; cases.push(n?`<button class="case${sel===n?' sel':''}" data-n="${n}" aria-label="${n}, ${S.sac[n]}"><canvas width="64" height="64"></canvas><i>${S.sac[n]}</i>${ITEMS[n]&&ITEMS[n].usure?`<b class="usure" style="width:${Math.round(usureRestante(n)/ITEMS[n].usure*80)}%"></b>`:''}</button>`:'<div class="case"></div>'); }
  elSac.innerHTML=cases.join('');
  elSac.querySelectorAll('button').forEach(b=>{ const c=b.querySelector('canvas').getContext('2d'); c.scale(2,2); icone(c,b.dataset.n,0,0,32);
    b.onclick=()=>{ const n=b.dataset.n, it=ITEMS[n]; const choisi = (it.c==='graine'||it.c==='deco'||it.c==='papier') && sel!==n; sel = choisi ? n : null; majSac();
      elNom.textContent = n+(it.usure?` · encore ${usureRestante(n)}/${it.usure} utilisations`:'')+' · vaut '+it.v+' écus' + ((it.c==='graine'||it.c==='deco'||it.c==='papier')?'':' · à vendre chez Pépin');
      if(choisi){ fermerPops(); toast(n+' en main : '+(it.c==='graine'?'agis sur l\'herbe pour planter !':it.c==='papier'?'appuie sur E dans ta tente pour le poser !':'agis sur le sol pour poser (dehors ou dans ta tente) !')); } }; });
  if(!noms.length) elNom.textContent='Ton sac est vide. Va explorer !';
  else if(!elNom.textContent || elNom.textContent.startsWith('Ton sac est vide')) elNom.textContent='Clique sur des graines ou un objet de déco pour le prendre en main.';
  const mini=document.querySelector('#b-sac canvas'), mc=mini.getContext('2d'); mc.setTransform(1,0,0,1,0,0); mc.clearRect(0,0,48,48);
  mini.style.display = sel ? 'block' : 'none'; if(sel) icone(mc,sel,4,4,40);
}
function majQuetes(){
  document.getElementById('quetes').innerHTML=residents().map(h=>{ const q=S.quetes[h.id], a=S.amitie[h.id]||0;
    const pret=q && !q.fait && (S.sac[q.n]||0)>=q.k;
    const txt=!q?'…':q.fait?'Merci ! À demain.':`${q.k} × ${q.n} (${Math.min(S.sac[q.n]||0,q.k)}/${q.k})`+(pret?` <span class="pret">· prêt, va ${fem(h)?'la':'le'} voir !</span>`:'');
    const [ha,hz]=HORAIRES[h.id], ici=chezSoi(h);
    return `<div class="quete"><span><b>${h.nom}</b> · ${q&&q.fait?'demande remplie':'récompense '+(q?recompense(q):0)+' écus'}<br>${txt}<br><small>À la maison de ${fmtH(ha)} à ${fmtH(hz)}${ici?' · <span class="pret">chez '+(fem(h)?'elle':'lui')+' en ce moment</span>':''}<br>Anniversaire le ${dateAnniv(h)}${estLeJour(h)?` · <span class="pret">c'est aujourd'hui ! Fête chez ${fem(h)?'elle':'lui'} de ${HORAIRE_FETE[0]}h à ${HORAIRE_FETE[1]}h</span>`:estLeJour(h,1)?' · c\'est demain !':''}${(()=>{ const v=invitationDuJour(); return v&&v.h.id===h.id&&S.invitJour!==aujourdhui()&&heure()<v.a?`<br><span class="pret">T'invite chez ${fem(h)?'elle':'lui'} de ${fmtH(v.de)} à ${fmtH(v.a)}</span>`:''; })()}${pensif(h)?`<br><span class="triste">Tu ne passes plus ${fem(h)?'la':'le'} voir… ${fem(h)?'elle':'il'} pense à quitter l'île !</span>`:''}<br>Adore ${h.fleurTxt}${S.fleurJour[h.id]===aujourdhui()?' · fleur offerte aujourd\'hui':''}</small></span><span class="coeurs" aria-label="amitié ${String(Math.min(a,5)).replace('.',',')} sur 5">${'♥'.repeat(Math.min(Math.floor(a),5))}${'♡'.repeat(Math.max(0,5-Math.floor(a)))}${a<5?`<span class="jauge"><i style="width:${Math.round(a%1*100)}%"></i></span>`:''}</span></div>`; }).join('');
  majPastille();
}
function majPastille(){ const n=residents().filter(h=>{ const q=S.quetes[h.id]; return q && !q.fait && (S.sac[q.n]||0)>=q.k; }).length;
  const p=document.getElementById('pastille-q'); p.textContent=n; p.style.display=n?'grid':'none'; }
function majEncy(){
  const n=ENCY.filter(x=>S.ency[x]).length;
  const nm=ENCY.filter(x=>S.musee[x]).length;
  document.getElementById('ency-compte').textContent=`${n}/${ENCY.length} · ${nm} au musée`;
  document.getElementById('ency-barre').style.width=(n/ENCY.length*100)+'%';
  const el=document.getElementById('ency');
  el.innerHTML=['poisson','insecte','mer'].map(c=>`<b style="grid-column:1/-1;margin-top:6px">${{poisson:'Poissons',insecte:'Insectes',mer:'Trésors de la mer'}[c]}</b>`+ENCY.filter(x=>ITEMS[x].c===c).map(x=>`<span class="${S.ency[x]?'':'non'}"><canvas width="56" height="56" data-i="${x}" style="width:28px;height:28px"></canvas>${S.ency[x]?`<i class="nom">${x}${S.musee[x]?' <small style="opacity:.6">· musée</small>':''}${conditionsTxt(ITEMS[x])?`<small class="cond">${conditionsTxt(ITEMS[x])}</small>`:''}</i>`:'???'}</span>`).join('')).join('');
  el.querySelectorAll('canvas').forEach(c=>{ const x=c.getContext('2d'); x.scale(1.75,1.75); if(S.ency[c.dataset.i]) icone(x,c.dataset.i,0,0,32); else { x.fillStyle='#e6cf93'; x.beginPath(); x.arc(16,16,10,0,7); x.fill(); } });
}
let meteoVue=null;
function majHud(){
  document.getElementById('h-ecus').textContent=S.ecus;
  const d=new Date(); document.getElementById('h-heure').textContent=d.toLocaleDateString('fr-FR',{weekday:matchMedia('(max-width:400px)').matches?'short':'long'})+' · '+fmtHeure(heure()); dessinerHorloge();
  // saison et météo (on redessine le sol si la saison a changé)
  const m=meteo(); if(saisonFond && saisonFond!==saison()){ dessinerFond(); majBonhomme(); }
  document.getElementById('h-meteo-txt').textContent=NOMS_SAISON[saison()]+' · '+NOMS_METEO[m]; iconeMeteo(document.getElementById('ic-meteo').getContext('2d'),m);
  if(meteoVue && meteoVue!==m && scene==='ile') toast({pluie:'Il commence à pleuvoir…',neige:'Il se met à neiger !',arcenciel:'Oh, un arc-en-ciel !',soleil:'Le soleil revient.',nuages:'Quelques nuages passent.'}[m]);
  meteoVue=m;
  majQuetes();
}

// ---------- Horloge du jeu ----------
// Une horloge de 24 h : minuit en bas, 6 h à gauche, midi en haut, 18 h à droite. Chaque quart a son décor.
const elH=document.getElementById('horloge'), ch=elH.getContext('2d');
const angleDe=h=>h/24*Math.PI*2+Math.PI/2;
const QUARTS=[ {de:3,a:9,fond:'#ffd2a8',nom:'matin'}, {de:9,a:15,fond:'#9fdaf5',nom:'midi'},
               {de:15,a:21,fond:'#f6a072',nom:'apresmidi'}, {de:21,a:27,fond:'#2c427a',nom:'nuit'} ];
function soleil(c,x,y,r,col,rayons){ c.fillStyle=col; if(rayons){ c.strokeStyle=col; c.lineWidth=2; for(let k=0;k<8;k++){ const a=k*Math.PI/4; c.beginPath(); c.moveTo(x+Math.cos(a)*(r+3),y+Math.sin(a)*(r+3)); c.lineTo(x+Math.cos(a)*(r+7),y+Math.sin(a)*(r+7)); c.stroke(); } }
  c.beginPath(); c.arc(x,y,r,0,7); c.fill(); }
function dessinerHorloge(){
  const R=110, cx=110, cy=110; ch.clearRect(0,0,220,220);
  ch.fillStyle='#fff8e6'; ch.beginPath(); ch.arc(cx,cy,R,0,7); ch.fill();
  QUARTS.forEach(q=>{ ch.fillStyle=q.fond; ch.beginPath(); ch.moveTo(cx,cy); ch.arc(cx,cy,R-8,angleDe(q.de),angleDe(q.a)); ch.closePath(); ch.fill();
    const m=angleDe((q.de+q.a)/2), x=cx+Math.cos(m)*58, y=cy+Math.sin(m)*58;
    ch.save(); ch.beginPath(); ch.moveTo(cx,cy); ch.arc(cx,cy,R-8,angleDe(q.de),angleDe(q.a)); ch.closePath(); ch.clip();
    if(q.nom==='matin'){ soleil(ch,x,y+6,13,'#ffb43a',true); ch.fillStyle='#8fcf6a'; ch.fillRect(x-30,y+6,60,22); ch.fillStyle='#ffffffaa'; ch.beginPath(); ch.arc(x+14,y-16,5,0,7); ch.arc(x+21,y-16,6,0,7); ch.fill(); }
    if(q.nom==='midi'){ soleil(ch,x,y,14,'#ffd23a',true); }
    if(q.nom==='apresmidi'){ soleil(ch,x,y+6,13,'#ff7a3a',true); ch.fillStyle='#e0613f'; ch.fillRect(x-30,y+6,60,22); ch.fillStyle='#7a4a8a55'; ch.fillRect(x-30,y+3,60,3); }
    if(q.nom==='nuit'){ ch.fillStyle='#fff3c4'; ch.beginPath(); ch.arc(x,y,12,0,7); ch.fill(); ch.fillStyle=q.fond; ch.beginPath(); ch.arc(x+6,y-4,10,0,7); ch.fill();
      ch.fillStyle='#fff'; [[-20,-12],[16,10],[-14,14],[22,-14]].forEach(([a,b])=>ch.fillRect(x+a,y+b,3,3)); }
    ch.restore(); });
  // graduations toutes les 3 h et chiffres principaux
  ch.strokeStyle='#e9c26e'; ch.lineWidth=8; ch.beginPath(); ch.arc(cx,cy,R-4,0,7); ch.stroke();
  ch.fillStyle='#3b2a1a'; ch.font='800 15px "Baloo 2",sans-serif'; ch.textAlign='center'; ch.textBaseline='middle';
  [[0,'0'],[6,'6'],[12,'12'],[18,'18']].forEach(([h,t])=>{ const a=angleDe(h); ch.fillStyle='#fff8e6'; ch.beginPath(); ch.arc(cx+Math.cos(a)*(R-20),cy+Math.sin(a)*(R-20),11,0,7); ch.fill(); ch.fillStyle='#3b2a1a'; ch.fillText(t,cx+Math.cos(a)*(R-20),cy+Math.sin(a)*(R-19)); });
  // aiguille
  const a=angleDe(heure());
  ch.strokeStyle='#3b2a1a'; ch.lineWidth=7; ch.lineCap='round'; ch.beginPath(); ch.moveTo(cx,cy); ch.lineTo(cx+Math.cos(a)*(R-34),cy+Math.sin(a)*(R-34)); ch.stroke();
  ch.fillStyle='#ff7a59'; ch.beginPath(); ch.arc(cx+Math.cos(a)*(R-34),cy+Math.sin(a)*(R-34),9,0,7); ch.fill();
  ch.fillStyle='#3b2a1a'; ch.beginPath(); ch.arc(cx,cy,8,0,7); ch.fill();
}
function reglerHeure(h){ S.decalage=((h-heureReelle())%24+24)%24; majHud(); }
let tourne=false;
function heureSousPointeur(e){ const r=elH.getBoundingClientRect(), x=e.clientX-r.left-r.width/2, y=e.clientY-r.top-r.height/2;
  let h=((Math.atan2(y,x)-Math.PI/2)/(Math.PI*2)*24+48)%24; return Math.round(h*4)/4; }   // au quart d'heure près
elH.addEventListener('pointerdown',e=>{ e.preventDefault(); tourne=true; elH.setPointerCapture(e.pointerId); reglerHeure(heureSousPointeur(e)); });
elH.addEventListener('pointermove',e=>{ if(tourne) reglerHeure(heureSousPointeur(e)); });
const lacher=()=>{ if(!tourne) return; tourne=false; sauver(); toast('Il est maintenant '+fmtHeure(heure())+'.'); cv.focus(); };
elH.addEventListener('pointerup',lacher); elH.addEventListener('pointercancel',lacher);
document.getElementById('h-plus').onclick=()=>{ reglerHeure(heure()+1); sauver(); toast('Il est maintenant '+fmtHeure(heure())+'.'); cv.focus(); };
document.getElementById('h-reel').onclick=()=>{ S.decalage=0; majHud(); sauver(); toast('Retour à l\'heure réelle : '+fmtHeure(heure())+'.'); cv.focus(); };
