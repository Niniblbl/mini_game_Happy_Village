// Happy Village · Saisons (d'après la vraie date), météo (par tranche de 6 h de l'horloge du jeu) et prix du jour
const NOMS_SAISON={printemps:'Printemps',ete:'Été',automne:'Automne',hiver:'Hiver'};
const NOMS_METEO={soleil:'Soleil',nuages:'Nuageux',pluie:'Pluie',neige:'Neige',arcenciel:'Arc-en-ciel'};

// Saison de l'hémisphère nord, d'après le mois réel
function saison(d=new Date()){ const m=d.getMonth(); return m<2||m===11?'hiver':m<5?'printemps':m<8?'ete':'automne'; }

// Petit hachage déterministe : la même date donne toujours la même météo et le même prix du jour
function hash01(s){ let h=2166136261; for(const c of s){ h^=c.charCodeAt(0); h=Math.imul(h,16777619); } h^=h>>>15; h=Math.imul(h,2246822507); h^=h>>>13; return (h>>>0)/4294967296; }

// Météo d'une tranche de 6 h (0 : nuit, 1 : matin, 2 : après-midi, 3 : soirée)
function meteoBrute(jour,bloc){
  const sa=saison(), r=hash01(jour+'#'+bloc), p={printemps:.32,ete:.18,automne:.38,hiver:.42}[sa];
  if(r<p) return sa==='hiver' && hash01(jour+'n'+bloc)<.8 ? 'neige' : 'pluie';
  return r<p+.25 ? 'nuages' : 'soleil';
}
// L'arc-en-ciel apparaît le jour, juste après une tranche de pluie
function meteo(){
  const j=aujourdhui(), b=Math.floor(heure()/6), m=meteoBrute(j,b);
  if((m==='soleil'||m==='nuages') && (b===1||b===2) && meteoBrute(j,b-1)==='pluie') return 'arcenciel';
  return m;
}
const mouille=()=>{ const m=meteo(); return m==='pluie'||m==='neige'; };

// Une créature est-elle de sortie (saison, météo, et pas de papillons sous la pluie) ?
function creaturePossible(it){
  return (!it.sai || it.sai.includes(saison())) && (!it.meteo || it.meteo.includes(meteo())) && !(it.sec && mouille());
}
// Texte des conditions d'apparition, pour l'encyclopédie
function conditionsTxt(it){
  const p=[];
  if(it.c==='fossile') return 'à déterrer avec une pelle';
  if(it.sai) p.push(it.sai.map(s=>NOMS_SAISON[s]).join(', '));
  if(it.meteo) p.push(it.meteo.map(m=>NOMS_METEO[m].toLowerCase()).join(', ')+' seulement');
  if(it.h && !(it.h[0]===0&&it.h[1]===24)) p.push(`${fmtH(it.h[0]%24)}–${fmtH(it.h[1]%24)}`);
  else if(it.c==='insecte'){ if(it.jour&&!it.nuit) p.push('le jour'); if(it.nuit&&!it.jour) p.push('la nuit'); }
  if(it.sec) p.push('pas sous la pluie');
  return p.join(' · ');
}

// ---------- Couleurs de saison ----------
const PALETTES={
  printemps:{herbe:['#86cc62','#7fc55c'],touffe:'#6db34f',sable:['#f4dc9a','#e8cb7f'],chemin:'rgba(222,196,130,.75)',feuilles:['#4a9a40','#5cb24f','#74c763']},
  ete:      {herbe:['#80c560','#79bd5a'],touffe:'#6aae4d',sable:['#f4dc9a','#e8cb7f'],chemin:'rgba(222,196,130,.75)',feuilles:['#3f8f3a','#4fa847','#66bd56']},
  automne:  {herbe:['#b3bf63','#adb95e'],touffe:'#98a64e',sable:['#f1d79a','#e2c27c'],chemin:'rgba(210,178,118,.8)',feuilles:['#c2582c','#d9782f','#eba13c']},
  hiver:    {herbe:['#eef4f8','#eaf1f6'],touffe:'#d9e4ec',bord:'#ffffff',sable:['#efe5c9','#e2d6b5'],chemin:'rgba(200,190,172,.8)',feuilles:['#2f6f45','#3b8052','#4b8f60'],neige:1}
};
const pal=()=>PALETTES[saison()];
let saisonFond=null;

// Bonhomme de neige : seulement en hiver, sur une case libre près de la place
function majBonhomme(){
  if(BONHOMME<0) return;
  const occupe=S.deco.some(d=>couvre(d,BONHOMME%W,Math.floor(BONHOMME/W))) || S.plantes.some(p=>id(p.x,p.y)===BONHOMME);
  if(saison()==='hiver' && !occupe){ if(!objet[BONHOMME]) objet[BONHOMME]={k:'bonhomme'}; }
  else if(objet[BONHOMME] && objet[BONHOMME].k==='bonhomme') objet[BONHOMME]=undefined;
}
function dBonhomme(k){
  const x=(k%W)*T+16, y=Math.floor(k/W)*T+28;
  ombre(x,y,13);
  g.fillStyle='#ffffff'; g.strokeStyle='#c9d6e0'; g.lineWidth=2;
  g.beginPath(); g.arc(x,y-11,12,0,7); g.fill(); g.stroke();
  g.beginPath(); g.arc(x,y-29,9,0,7); g.fill(); g.stroke();
  g.fillStyle='#2a1d14'; g.beginPath(); g.arc(x-3,y-31,1.4,0,7); g.arc(x+3,y-31,1.4,0,7); g.arc(x,y-14,1.3,0,7); g.arc(x,y-8,1.3,0,7); g.fill();
  g.fillStyle='#ff8a3a'; g.beginPath(); g.moveTo(x,y-29); g.lineTo(x+8,y-27.5); g.lineTo(x,y-26.5); g.fill();
  g.fillStyle='#d8434e'; g.fillRect(x-9,y-22,18,4); g.fillRect(x+3,y-22,4,10);                // écharpe
  g.strokeStyle='#7a5132'; g.lineWidth=2; g.beginPath(); g.moveTo(x-11,y-14); g.lineTo(x-20,y-22); g.moveTo(x+11,y-14); g.lineTo(x+20,y-22); g.stroke();
}

// ---------- Météo à l'écran ----------
function dMeteo(t){
  const m=meteo(), s=t/1000;
  if(m==='nuages'||m==='pluie'||m==='neige'){       // ombres de nuages qui glissent
    const f=m==='nuages'?.09:.06;
    for(let i=0;i<6;i++){ const x=((i*390+s*18)%(VW+600))-300, y=((i*173)%(VH+260))-130;
      g.save(); g.translate(x,y); g.scale(1,.45); const gr=g.createRadialGradient(0,0,0,0,0,200); gr.addColorStop(0,`rgba(30,40,60,${f})`); gr.addColorStop(1,'rgba(30,40,60,0)');
      g.fillStyle=gr; g.beginPath(); g.arc(0,0,200,0,7); g.fill(); g.restore(); }
  }
  if(m==='pluie'){
    g.fillStyle='rgba(40,55,90,.16)'; g.fillRect(0,0,VW,VH);
    g.strokeStyle='rgba(205,228,255,.6)'; g.lineWidth=1.3; g.beginPath();
    for(let i=0;i<160;i++){ const x=(i*97.3+s*60)%VW, y=(i*61.7+s*540+i*13)%VH; g.moveTo(x,y); g.lineTo(x-4,y+12); }
    g.stroke();
  }
  if(m==='neige'){
    g.fillStyle='rgba(220,230,255,.10)'; g.fillRect(0,0,VW,VH); g.fillStyle='rgba(255,255,255,.92)';
    for(let i=0;i<120;i++){ const y=(i*53.1+s*(26+i%5*7))%VH, x=((i*89.7+Math.sin(s*.8+i)*14+s*8)%VW+VW)%VW; g.beginPath(); g.arc(x,y,1.2+(i%3)*.7,0,7); g.fill(); }
  }
  if(m==='arcenciel'){
    const cx=VW*.7, cy=VH*.65, r0=Math.min(VW,VH)*.6;
    ['#ff6b6b','#ffa94d','#ffe066','#8ce99a','#74c0fc','#b197fc'].forEach((c,i)=>{ g.strokeStyle=c; g.globalAlpha=.3; g.lineWidth=10; g.beginPath(); g.arc(cx,cy,r0-i*10,Math.PI*1.08,Math.PI*1.92); g.stroke(); });
    g.globalAlpha=1;
  }
}
// petite icône de météo pour le HUD
function iconeMeteo(c,m){
  c.clearRect(0,0,22,22);
  const nuage=(x,y,col)=>{ c.fillStyle=col; c.beginPath(); c.arc(x-5,y+1,4.5,0,7); c.arc(x,y-2,6,0,7); c.arc(x+6,y+1,4.5,0,7); c.fill(); c.fillRect(x-9,y+1,15,4.5); };
  if(m==='soleil'){ c.fillStyle='#ffc93a'; c.strokeStyle='#ffc93a'; c.lineWidth=2; for(let k=0;k<8;k++){ const a=k*Math.PI/4; c.beginPath(); c.moveTo(11+Math.cos(a)*7,11+Math.sin(a)*7); c.lineTo(11+Math.cos(a)*10,11+Math.sin(a)*10); c.stroke(); } c.beginPath(); c.arc(11,11,5,0,7); c.fill(); }
  if(m==='nuages'){ c.fillStyle='#ffc93a'; c.beginPath(); c.arc(14,7,5,0,7); c.fill(); nuage(10,12,'#c9d3dc'); }
  if(m==='pluie'){ nuage(11,8,'#9aa8b6'); c.strokeStyle='#4aa3ff'; c.lineWidth=2; [[7,15],[12,16],[17,15]].forEach(([x,y])=>{ c.beginPath(); c.moveTo(x,y); c.lineTo(x-2,y+5); c.stroke(); }); }
  if(m==='neige'){ nuage(11,8,'#b8c4cf'); c.fillStyle='#7fb3e0'; [[7,17],[12,19],[17,17]].forEach(([x,y])=>{ c.beginPath(); c.arc(x,y,1.8,0,7); c.fill(); }); }
  if(m==='arcenciel'){ ['#ff6b6b','#ffe066','#8ce99a','#74c0fc'].forEach((col,i)=>{ c.strokeStyle=col; c.lineWidth=2.2; c.beginPath(); c.arc(11,16,9-i*2.2,Math.PI,0); c.stroke(); }); }
}

// ---------- Prix du jour chez Pépin ----------
// Chaque jour, Pépin rachète un objet deux fois plus cher (choisi parmi ce qu'on peut trouver en cette saison)
function prixDuJour(){
  const liste=Object.keys(ITEMS).filter(n=>{ const it=ITEMS[n]; return ['poisson','insecte','mer','fruit','fossile'].includes(it.c) && !it.rare && !it.meteo && (!it.sai||it.sai.includes(saison())); });
  return liste[Math.floor(hash01('prix'+aujourdhui())*liste.length)];
}
const prixVente=n=>ITEMS[n].v*(n===prixDuJour()?2:1);
