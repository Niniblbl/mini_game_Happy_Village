// Happy Village · Règles de placement, intérieurs (tente, maisons, musée), entrer et sortir
// ---------- Jeu ----------
const J={x:0,y:0,dir:0,bouge:false,pas:0};  // dir : 0 bas, 1 droite, 2 haut, 3 gauche
const touches={};
let peche=null, insectes=[], messages=[], dialogue=null, sel=null;
const habs = HABITANTS.map(h=>({...h, x:(h.maison[0]+1.5)*T, y:(h.maison[1]+3)*T, dir:0, pas:0, cible:null, pause:0}));

const dims=d=>[d.w||(FOOT[d.n]||[1,1])[0], d.h||(FOOT[d.n]||[1,1])[1]];
const couvre=(d,tx,ty)=>{ const [w,h]=dims(d); return tx>=d.x && tx<d.x+w && ty>=d.y && ty<d.y+h; };
const traversable=d=>!!(d.ns || (ITEMS[d.n]&&ITEMS[d.n].ns));
// Index de l'objet sous la case (les meubles passent avant les tapis)
const objetSous=(liste,tx,ty)=>{ const i=liste.findIndex(d=>couvre(d,tx,ty)&&!traversable(d)); return i>=0?i:liste.findIndex(d=>couvre(d,tx,ty)); };
// Emplacement d'un meuble posé devant le joueur : il s'étend en s'éloignant de lui
function emplacement(n,tx,ty){ const [w,h]=FOOT[n]||[1,1]; return {x:J.dir===3?tx-w+1:tx, y:J.dir===2?ty-h+1:ty, w, h}; }
function chevauche(e,n,liste){ const tapis=!!(ITEMS[n]&&ITEMS[n].ns);
  for(let y=e.y;y<e.y+e.h;y++) for(let x=e.x;x<e.x+e.w;x++){
    if(liste.some(d=>couvre(d,x,y) && traversable(d)===tapis)) return true;
    if(Math.floor(J.x/T)===x && Math.floor((J.y-2)/T)===y && !tapis) return true; }
  return false; }
const pleine=(x,y)=>{
  const tx=Math.floor(x/T), ty=Math.floor(y/T);
  if(tx<0||ty<0||tx>=W||ty>=H) return true;
  const k=id(tx,ty), s=sol[k];
  if(s===0||s===3||bati[k]) return true;
  const o=objet[k]; if(o && o.k!=='fleur') return true;
  return S.deco.some(d=>couvre(d,tx,ty)&&!traversable(d));
};
const bloque=(x,y)=>pleine(x-8,y-5)||pleine(x+8,y-5)||pleine(x-8,y+2)||pleine(x+8,y+2);

function pleineInt(px,py,porte){
  const tx=Math.floor(px/T), ty=Math.floor(py/T);
  if(tx<0||tx>=PW||ty<2) return true;
  if(ty>=PH-1) return !(porte && ty===PH-1 && (tx===PD||tx===PD+1));
  return meublesPiece().some(d=>couvre(d,tx,ty)&&!traversable(d));
}
const bloqueInt=(x,y,porte=true)=>pleineInt(x-8,y-5,porte)||pleineInt(x+8,y-5,porte)||pleineInt(x-8,y+2,porte)||pleineInt(x+8,y+2,porte);
const meublesPiece=()=>scene==='tente'?S.tente:PIECES[scene].meubles;

// ---------- Entrer / sortir ----------
let scene='ile', retour=null;
// chez soi : à ses horaires, le jour de sa fête, ou quand il nous a invités
// habitant installé sur l'île (les autres ont seulement un terrain libre)
const resident=h=>S.residents.includes(h.id);
const residents=()=>habs.filter(resident);
const chezSoi=h=>{ if(!resident(h)) return false; const [a,b]=HORAIRES[h.id], x=heure(); const f=fete(); return (x>=a && x<b && !(f && f.id!==h.id)) || (f && f.id===h.id) || invite(h); };
const absent=h=>!resident(h) || h.dedans || chezSoi(h) || aLaFete(h);
const fmtH=x=>Math.floor(x)+'h'+String(Math.round(x%1*60)).padStart(2,'0');
const posIle=()=>scene==='ile'?[J.x,J.y]:[retour.x,retour.y];
function entrer(id){ J.pose=null;
  const p=PIECES[id]; PW=p.w||12; PH=p.h||10; PD=Math.floor(PW/2)-1;
  retour={x:J.x,y:J.y}; scene=id; peche=null; J.x=(PD+1)*T; J.y=(PH-1)*T-8; J.dir=2;
  const h=habs.find(x=>x.id===id);
  // l'habitant apparaît sur une case libre de sa maison (jamais dans un meuble)
  const place=[[8.5,5.6],[8.5,6.6],[6.5,6.6],[9.5,7.6],[3.5,7.6],[2.5,6.6]].map(([a,b])=>[a*T,b*T+20]).find(([a,b])=>!bloqueInt(a,b,false))||[8.5*T,7*T];
  if(h){ h.dedans=true; h.ix=place[0]; h.iy=place[1]; h.icible=null; h.ipause=1.5; h.idir=0; h.ipas=0; toast(`${h.nom} : « Oh, de la visite ! Entre, entre ! »`); }
  else if(id==='musee') toast('Plume : « Hou hou ! Bienvenue au musée de l\'île ! »');
  else toast(S.tente.length?'Ta tente, ton petit nid douillet.':'Ta tente est encore vide… Pépin vend des meubles !');
  bip(600,.06,'triangle'); bip(800,.08,'triangle');
}
function sortir(){ J.pose=null;
  const h=habs.find(x=>x.id===scene); if(h){ h.dedans=false; h.x=(h.maison[0]+1.5)*T; h.y=(h.maison[1]+3)*T; }
  scene='ile'; J.x=retour.x; J.y=retour.y; J.dir=0; bip(500,.06,'triangle'); sauver();
}

function toast(t){ messages.push({t, fin:performance.now()+2600}); }
let ctxAudio=null;
function bip(f,d=.08,type='sine'){ try{ ctxAudio=ctxAudio||new AudioContext(); const o=ctxAudio.createOscillator(), v=ctxAudio.createGain(); o.type=type; o.frequency.value=f; v.gain.value=.06; v.gain.exponentialRampToValueAtTime(.001,ctxAudio.currentTime+d); o.connect(v).connect(ctxAudio.destination); o.start(); o.stop(ctxAudio.currentTime+d); }catch(e){} }

// ---------- Place dans le sac ----------
// le sac contient 15 sortes d'objets (chaque case empile autant d'exemplaires qu'on veut)
const CAPACITE_SAC=15;
const sortesSac=()=>Object.keys(S.sac).filter(n=>S.sac[n]>0).length;
const peutPrendre=n=>S.sac[n]>0 || sortesSac()<CAPACITE_SAC;
function sacPlein(quoi){ toast('Ton sac est plein ! '+(quoi||'Vends des objets chez Pépin ou range-les dans un coffre.')); bip(180,.12,'square'); }
function ajouter(n,q=1){
  const nouveau=!(S.sac[n]>0); S.sac[n]=(S.sac[n]||0)+q; if(ENCY.includes(n) && !S.ency[n]){ S.ency[n]=1; toast('Nouveau dans l\'encyclopédie : '+n+' !'); } majSac(); majEncy(); majQuetes(); sauver();
  if(nouveau && sortesSac()===CAPACITE_SAC) toast(`Ton sac est maintenant plein (${CAPACITE_SAC}/${CAPACITE_SAC}) !`);
  else if(nouveau && sortesSac()>CAPACITE_SAC) toast('Ton sac déborde ! Range des objets dans un coffre ou vends-en chez Pépin.'); }
function retirer(n,q=1){ S.sac[n]-=q; if(S.sac[n]<=0){ delete S.sac[n]; if(sel===n) sel=null; } majSac(); majQuetes(); sauver(); }
