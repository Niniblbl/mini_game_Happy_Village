// Happy Village · Mise à jour et rendu de chaque image
// ---------- Mise à jour ----------
let dernier=performance.now(), minuteur=0;
function maj(dt,t){
  // déplacement
  let dx=0, dy=0;
  if(!dialogue && !peche && !fenOuverte()){
    if(touches.g) dx-=1; if(touches.d) dx+=1; if(touches.h) dy-=1; if(touches.b) dy+=1;
  }
  if(J.pose && (dx||dy)) seLever();
  J.bouge=!!(dx||dy);
  if(J.bouge){
    const v=(touches.vite?190:120)*dt, n=Math.hypot(dx,dy);
    J.dir = Math.abs(dx)>Math.abs(dy) ? (dx>0?1:3) : (dy>0?0:2);
    const nx=J.x+dx/n*v, ny=J.y+dy/n*v, bl=scene==='ile'?bloque:bloqueInt;
    if(!bl(nx,J.y)) J.x=nx; if(!bl(J.x,ny)) J.y=ny;
    J.pas+=dt*12;
    if(scene!=='ile' && J.y>(PH-1)*T+8){ sortir(); return; }
  }
  // habitant chez lui (on est dans sa maison)
  const hi=habs.find(x=>x.id===scene);
  if(hi && hi.dedans && !(dialogue && dialogue.qui && dialogue.qui.id===hi.id)){
    if(hi.ipause>0) hi.ipause-=dt;
    else { if(!hi.icible) hi.icible=[(1+alea()*10)*T,(3+alea()*5)*T];
      const ex=hi.icible[0]-hi.ix, ey=hi.icible[1]-hi.iy, d=Math.hypot(ex,ey);
      if(d<4){ hi.icible=null; hi.ipause=1+alea()*3; }
      else { const v=34*dt, nx=hi.ix+ex/d*v, ny=hi.iy+ey/d*v;
        if(bloqueInt(nx,ny,false) || Math.hypot(nx-J.x,ny-J.y)<22){ hi.icible=null; hi.ipause=.5; }
        else { hi.ix=nx; hi.iy=ny; hi.ipas+=dt*10; hi.idir=Math.abs(ex)>Math.abs(ey)?(ex>0?1:3):(ey>0?0:2); } } }
  }
  // habitants
  majDiscussions(dt);
  habs.forEach(h=>{
    if(absent(h) || (dialogue && dialogue.qui && dialogue.qui.id===h.id)) return;
    if(h.pause>0){ h.pause-=dt; return; }
    if(!h.cible){ h.cible=cibleBalade(h); }
    const ex=h.cible[0]-h.x, ey=h.cible[1]-h.y, d=Math.hypot(ex,ey);
    if(d<4){ h.cible=null; h.pause=1+alea()*4; return; }
    const v=38*dt, nx=h.x+ex/d*v, ny=h.y+ey/d*v;
    if(bloque(nx,ny) || Math.hypot(nx-J.x,ny-J.y)<22){ h.cible=null; h.pause=.5; return; }
    h.x=nx; h.y=ny; h.pas+=dt*10; h.dir=Math.abs(ex)>Math.abs(ey)?(ex>0?1:3):(ey>0?0:2);
  });
  // pêche
  if(peche && peche.phase==='attente' && t>peche.t){ peche.phase='touche'; peche.fin=t+750; bip(1200,.05,'square'); }
  if(peche && peche.phase==='touche' && t>peche.fin){ peche=null; toast('Il s\'est échappé… Sois plus rapide !'); bip(200,.15); }
  // insectes (dehors seulement)
  const nuit=obscurite()>.3;
  if(scene==='ile'){
  insectes=insectes.filter(b=>{ const it=ITEMS[b.n], lent=it.sol?.12:1; b.t+=dt; b.x+=b.vx*dt*lent; b.y+=b.vy*dt*lent+(it.sol?0:Math.sin(b.t*3+b.ph)*.4); if(alea()<.02){ b.vx=(alea()-.5)*60; b.vy=(alea()-.5)*40; }
    return Math.hypot(b.x-J.x,b.y-J.y)<700 && (it.nuit&&it.jour || (it.nuit?nuit:!nuit)) && (!it.h || dansHeures(it.h)) && creaturePossible(it) && b.t<90; });
  if(insectes.length<6 && alea()<dt*.6){
    const cand=Object.keys(ITEMS).filter(n=>ITEMS[n].c==='insecte' && (nuit?ITEMS[n].nuit:ITEMS[n].jour) && (!ITEMS[n].h || dansHeures(ITEMS[n].h)) && creaturePossible(ITEMS[n]));
    let tot=cand.reduce((s,n)=>s+ITEMS[n].p,0), r=alea()*tot, n=cand[0]; for(const m of cand){ r-=ITEMS[m].p; if(r<=0){n=m;break;} }
    for(let e=0;e<20;e++){ const x=J.x+(alea()-.5)*800, y=J.y+(alea()-.5)*500, k=id(Math.floor(x/T),Math.floor(y/T));
      const pres=ITEMS[n].mare?sol[k]===3||sol[k+1]===3||sol[k-1]===3:sol[k]===2;
      if(pres && Math.hypot(x-J.x,y-J.y)>200){ insectes.push({n,x,y,vx:(alea()-.5)*40,vy:(alea()-.5)*30,t:0,ph:alea()*6}); break; } }
  }
  }
  // repousse et coquillages
  minuteur+=dt;
  if(minuteur>5){ minuteur=0;
    let change=false;
    for(const k in S.arbres){ const a=S.arbres[k]; if(a.n<3 && Date.now()-a.t>150000){ a.n=3; change=true; } }
    const coqs=S.sol.filter(o=>ITEMS[o.n].c==='mer').length;
    if(coqs<8 && alea()<.45){
      for(let e=0;e<40;e++){ const x=Math.floor(alea()*W), y=Math.floor(alea()*H), k=id(x,y);
        if(sol[k]===1 && !objet[k]){ const r=alea(), n=r<.55?'Coquillage':r<.75?'Étoile de mer':r<.9?'Conque':'Corail'; S.sol.push({n,x:x*T+8+alea()*16,y:y*T+10+alea()*14}); change=true; break; } }
    }
    nouvelleJournee(); majHud();
    S.joueur=posIle();
    if(change) sauver(); else sauverDiscret();
  }
}

// ---------- Rendu ----------
function rendu(t){
  if(scene!=='ile'){ renduInterieur(t); dessinerMessages(); return; }
  const cx=W*T<VW?(W*T-VW)/2:Math.max(0,Math.min(W*T-VW, J.x-VW/2)), cy=H*T<VH?(H*T-VH)/2:Math.max(0,Math.min(H*T-VH, J.y-VH/2));
  g.save(); g.fillStyle='#2ba3b8'; g.fillRect(0,0,VW,VH); g.translate(-Math.round(cx),-Math.round(cy));
  g.drawImage(fond,0,0);
  // écume et reflets
  const s=t/1000;
  g.strokeStyle='rgba(255,255,255,.75)'; g.lineWidth=2;
  cotes.forEach(([x,y])=>{ if(x*T<cx-T||x*T>cx+VW||y*T<cy-T||y*T>cy+VH) return; const o=Math.sin(s*1.6+x*.7+y*.5)*3; g.beginPath(); g.moveTo(x*T+4,y*T+16+o); g.quadraticCurveTo(x*T+16,y*T+10+o,x*T+28,y*T+16+o); g.stroke(); });
  g.strokeStyle='rgba(255,255,255,.35)';
  for(let i=0;i<40;i++){ const x=((i*197+s*14)%(W*T)), y=(i*131)%(H*T); const k=id(Math.floor(x/T),Math.floor(y/T)); if(sol[k]===0||sol[k]===3){ g.beginPath(); g.moveTo(x,y); g.lineTo(x+10,y); g.stroke(); } }
  // éléments au sol
  S.plantes.forEach(dPlante);
  S.deco.filter(traversable).forEach(dDeco);
  S.sol.forEach(o=>{ ombre(o.x,o.y+6,7); icone(g,o.n,o.x-11,o.y-14,22); });
  // pêche
  if(peche){ const dip=peche.phase==='touche'?4:Math.sin(s*4)*1.5;
    g.strokeStyle='rgba(255,255,255,.7)'; g.lineWidth=1; g.beginPath(); g.moveTo(J.x,J.y-30); g.quadraticCurveTo((J.x+peche.x)/2,Math.min(J.y,peche.y)-30,peche.x,peche.y); g.stroke();
    g.fillStyle='#fff'; g.beginPath(); g.arc(peche.x,peche.y+dip,4,0,7); g.fill(); g.fillStyle='#ff5a4b'; g.beginPath(); g.arc(peche.x,peche.y+dip-1,4,Math.PI,0); g.fill();
    if(peche.phase==='touche'){ g.fillStyle='#fff8e6'; g.beginPath(); g.arc(J.x,J.y-62,13,0,7); g.fill(); g.fillStyle='#ff5a4b'; g.font='800 22px "Baloo 2",sans-serif'; g.textAlign='center'; g.fillText('!',J.x,J.y-54); }
  }
  // tri par profondeur
  const liste=[];
  const tx0=Math.floor(cx/T)-2, tx1=Math.ceil((cx+VW)/T)+2, ty0=Math.floor(cy/T)-1, ty1=Math.ceil((cy+VH)/T)+3;
  for(let y=Math.max(0,ty0);y<Math.min(H,ty1);y++) for(let x=Math.max(0,tx0);x<Math.min(W,tx1);x++){ const o=objet[id(x,y)]; if(o) liste.push({y:y*T+28,f:()=>{ const k=id(x,y); let sx=0; if(k===arbreSecoue && t-secousse<300) sx=Math.sin((t-secousse)/20)*3; g.save(); g.translate(sx,0); o.k==='arbre'?dArbre(k):o.k==='palmier'?dPalmier(k):o.k==='bonhomme'?dBonhomme(k):dRocher(k); g.restore(); }}); }
  const nuit=obscurite();
  batiments.forEach(b=>liste.push({y:(b.y+b.h)*T,f:()=>dBatiment(b,nuit)}));
  S.deco.filter(d=>!traversable(d)).forEach(d=>liste.push({y:(d.y+dims(d)[1])*T-4,f:()=>dDeco(d)}));
  boitesVisibles().forEach(b=>liste.push({y:b.y,f:b.f}));
  fouillesDuJour().forEach(k=>liste.push({y:Math.floor(k/W)*T,f:()=>dFouille(k)}));
  if(frisetteLa()) liste.push({y:POS_FRISETTE[1],f:dFrisette});
  if(gribouilleLa()) liste.push({y:POS_GRIBOUILLE[1],f:dGribouille});
  { const kb=bouteilleDuJour(); if(kb>=0) liste.push({y:Math.floor(kb/W)*T+20,f:()=>dBouteille(kb,t)}); }
  habs.filter(h=>!absent(h)).forEach(h=>liste.push({y:h.y,f:()=>{ dAnimal(h.x,h.y,h,h.dir,h.pas); if(Math.hypot(h.x-J.x,h.y-J.y)<70){ g.font='700 13px "Baloo 2",sans-serif'; g.textAlign='center'; const w=g.measureText(h.nom).width+14; g.fillStyle='#fff8e6'; g.fillRect(h.x-w/2,h.y-62,w,18); g.fillStyle='#3b2a1a'; g.fillText(h.nom,h.x,h.y-49); } }}));
  liste.push(J.pose?{y:J.pose.cle,f:dPose}:{y:J.y,f:()=>dJoueur(J)});
  liste.sort((a,b)=>a.y-b.y).forEach(e=>e.f());
  dDiscussion();
  dAide(0);
  insectes.forEach(b=>dInsecte(b,s));
  g.restore();
  // nuit et lumières
  if(nuit>0){
    gl.globalCompositeOperation='source-over'; gl.clearRect(0,0,VW,VH);
    gl.fillStyle=`rgba(16,22,70,${nuit})`; gl.fillRect(0,0,VW,VH);
    gl.globalCompositeOperation='destination-out';
    const trou=(x,y,r,f=1)=>{ const gr=gl.createRadialGradient(x-cx,y-cy,0,x-cx,y-cy,r); gr.addColorStop(0,`rgba(0,0,0,${f})`); gr.addColorStop(1,'rgba(0,0,0,0)'); gl.fillStyle=gr; gl.beginPath(); gl.arc(x-cx,y-cy,r,0,7); gl.fill(); };
    trou(J.x,J.y-16,110,.75);
    batiments.forEach(b=>{ if(b.type==='musee'){ trou((b.x+1.4)*T,(b.y+2.2)*T,50,.8); trou((b.x+2.6)*T,(b.y+2.2)*T,50,.8); } if(b.type==='maison' && S.residents.includes(b.hab.id)){ trou(b.x*T+22,b.y*T+33,60,.8); trou((b.x+b.w)*T-22,b.y*T+33,60,.8); } if(b.type==='boutique') trou((b.x+2)*T,(b.y+1)*T,120,.7); });
    S.deco.forEach(d=>{ if(d.n==='Lanterne') trou(d.x*T+16,d.y*T+4,140,.95); if(d.n==='Lampe') trou(d.x*T+16,d.y*T-12,90,.85); });
    insectes.forEach(b=>{ if(b.n==='Luciole') trou(b.x,b.y,26,.9); if(b.n==='Scarabée lunaire') trou(b.x,b.y,34,.9); });
    g.drawImage(lumiere,0,0,VW,VH);
    // étoiles
    if(!mouille()) g.fillStyle=`rgba(255,255,230,${nuit})`; else g.fillStyle='rgba(0,0,0,0)'; for(let i=0;i<30;i++){ const x=(i*233)%VW, y=(i*97)%VH; if(sol[id(Math.floor((x+cx)/T),Math.floor((y+cy)/T))]===0 && Math.sin(s*2+i)>.2) g.fillRect(x,y,2,2); }
  }
  dMeteo(t);
  dessinerMessages();
}
function dessinerMessages(){
  const now=performance.now(); messages=messages.filter(m=>m.fin>now).slice(-3);
  const bas=(dialogue||fenOuverte())?VH*.5:VH-48;     // au-dessus de la bulle de dialogue quand elle est ouverte
  messages.forEach((m,i)=>{ g.font='700 17px "Baloo 2",sans-serif'; g.textAlign='center'; const w=g.measureText(m.t).width+30, y=bas-(messages.length-1-i)*38;
    g.fillStyle='rgba(255,248,230,.95)'; g.beginPath(); g.roundRect(VW/2-w/2,y,w,30,15); g.fill(); g.fillStyle='#3b2a1a'; g.fillText(m.t,VW/2,y+21); });
}

function boucle(t){ const dt=Math.min(.05,(t-dernier)/1000); dernier=t; maj(dt,t); rendu(t); requestAnimationFrame(boucle); }
