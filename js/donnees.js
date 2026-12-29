// Happy Village · Données du jeu : objets, créatures, habitants, vêtements, aléatoire
// ---------- Données ----------
const ITEMS = {
  'Pomme':{v:60,c:'fruit',col:'#e0413b'}, 'Noix de coco':{v:100,c:'fruit',col:'#8a5a33'},
  'Coquillage':{v:30,c:'mer',col:'#f7c7b4'}, 'Conque':{v:120,c:'mer',col:'#f0a77f'}, 'Étoile de mer':{v:90,c:'mer',col:'#f07a52'}, 'Corail':{v:150,c:'mer',col:'#ff6f91'},
  'Sardine':{v:40,c:'poisson',col:'#8fb3c9',hab:'mer',h:[0,24],p:10}, 'Bar':{v:120,c:'poisson',col:'#7d8f9e',hab:'mer',h:[0,24],p:6},
  'Daurade':{v:200,c:'poisson',col:'#e2b74a',hab:'mer',h:[6,18],p:4}, 'Poulpe':{v:350,c:'poisson',col:'#c0607a',hab:'mer',h:[18,30],p:3},
  'Raie':{v:500,c:'poisson',col:'#6c7a86',hab:'mer',h:[16,28],p:1.5}, 'Carpe':{v:90,c:'poisson',col:'#c99a52',hab:'mare',h:[0,24],p:10},
  'Poisson-chat':{v:200,c:'poisson',col:'#5b5246',hab:'mare',h:[17,32],p:4}, 'Brochet':{v:300,c:'poisson',col:'#6f8f4a',hab:'mare',h:[0,24],p:2},
  // poissons de nuit et poissons rares à heure fixe
  'Anguille':{v:400,c:'poisson',col:'#5b6b3a',hab:'mer',h:[20,29],p:4}, 'Calmar':{v:450,c:'poisson',col:'#f0a8b0',hab:'mer',h:[19,29],p:3},
  'Écrevisse':{v:250,c:'poisson',col:'#c8553a',hab:'mare',h:[18,30],p:5},
  'Poisson-lune':{v:1200,c:'poisson',col:'#c3cad3',hab:'mer',h:[10,14],p:.8,rare:1}, 'Poisson lanterne':{v:1500,c:'poisson',col:'#2f4470',hab:'mer',h:[0,4],p:.8,rare:1},
  // poissons de saison et de pluie (sai : saisons, meteo : temps qu'il doit faire)
  'Saumon':{v:700,c:'poisson',col:'#f08a6a',hab:'mer',h:[0,24],p:4,sai:['automne']}, 'Cabillaud':{v:400,c:'poisson',col:'#b9b08a',hab:'mer',h:[0,24],p:5,sai:['hiver']},
  'Esturgeon':{v:2000,c:'poisson',col:'#6f8189',hab:'mer',h:[0,24],p:.9,meteo:['pluie'],rare:1},
  'Papillon blanc':{v:60,c:'insecte',col:'#ffffff',jour:1,p:10,sec:1}, 'Papillon bleu':{v:250,c:'insecte',col:'#4aa3ff',jour:1,p:2,sec:1},
  'Coccinelle':{v:80,c:'insecte',col:'#e23b2e',jour:1,p:6}, 'Libellule':{v:180,c:'insecte',col:'#3fc1a0',jour:1,p:4,mare:1,sec:1},
  'Luciole':{v:300,c:'insecte',col:'#fff27a',nuit:1,p:8},
  // insectes de nuit et insectes rares à heure fixe
  'Phalène':{v:150,c:'insecte',col:'#d8c9a3',nuit:1,p:8}, 'Grillon':{v:180,c:'insecte',col:'#7a6230',nuit:1,p:6},
  'Scarabée lunaire':{v:1300,c:'insecte',col:'#5fd4ff',nuit:1,p:1.2,h:[22,28],rare:1}, 'Papillon arc-en-ciel':{v:1500,c:'insecte',col:'#ff7aa2',jour:1,p:1.2,h:[12,14],rare:1,sec:1},
  // insectes de saison et de météo (sol : reste au sol, sec : ne sort pas sous la pluie ou la neige)
  'Escargot':{v:150,c:'insecte',col:'#a8743f',jour:1,nuit:1,p:7,meteo:['pluie'],sol:1}, 'Puce des neiges':{v:300,c:'insecte',col:'#3d4f66',jour:1,nuit:1,p:5,meteo:['neige'],sol:1},
  'Abeille':{v:180,c:'insecte',col:'#ffc83a',jour:1,p:6,sai:['printemps','ete'],sec:1}, 'Papillon citron':{v:200,c:'insecte',col:'#f5e663',jour:1,p:5,sai:['printemps'],sec:1},
  'Cigale':{v:250,c:'insecte',col:'#7d8a4a',jour:1,p:5,sai:['ete'],sec:1}, 'Mante religieuse':{v:450,c:'insecte',col:'#7cc24a',jour:1,p:3,sai:['ete','automne']},
  'Papillon morpho':{v:1000,c:'insecte',col:'#2f7bff',jour:1,p:1.2,sai:['ete'],sec:1,rare:1},
  'Graines':{v:20,c:'graine',col:'#b5874a',prix:80}, 'Lanterne':{v:300,c:'deco',col:'#ffcf5a',prix:600},
  'Banc':{v:200,c:'deco',col:'#a06a3b',prix:400}, 'Théière':{v:500,c:'deco',col:'#7bb6a4'},
  'Plante en pot':{v:500,c:'deco',col:'#4f9a4a'},
  'Ballon':{v:200,c:'deco',col:'#ff7a59'},   // souvenir d'une fête d'anniversaire
  // Fleurs cueillies dans le jardin : on les pose en vase (dehors ou dans la tente) ou on les offre aux habitants
  'Fleur rouge':{v:60,c:'deco',col:'#ff5a6b',fleur:1}, 'Fleur jaune':{v:60,c:'deco',col:'#ffd34d',fleur:1}, 'Fleur blanche':{v:60,c:'deco',col:'#ffffff',fleur:1},
  'Fleur rose':{v:60,c:'deco',col:'#ff8fb1',fleur:1}, 'Fleur violette':{v:60,c:'deco',col:'#b9a3ff',fleur:1}, 'Nénuphar en pot':{v:500,c:'deco',col:'#6fbf4f'},
  // Meubles (m = dessin utilisé, ns = on peut marcher dessus)
  'Lit':{v:600,c:'deco',m:'lit',col:'#7fb6d9',prix:1200}, 'Chaise':{v:150,c:'deco',m:'chaise',col:'#c48a52',prix:300},
  'Armoire':{v:450,c:'deco',m:'armoire',col:'#b07b4f',prix:900}, 'Coffre':{v:250,c:'deco',m:'coffre',col:'#a0683a',prix:1000}, 'Table':{v:250,c:'deco',m:'table',col:'#d1a06a',prix:500},
  'Tapis':{v:200,c:'deco',m:'tapis',col:'#f2a65a',prix:400,ns:1}, 'Lampe':{v:220,c:'deco',m:'lampe',col:'#ffd27a',prix:450},
  'Étagère':{v:300,c:'deco',m:'etagere',col:'#a0704a',prix:600}, 'Fauteuil':{v:350,c:'deco',m:'fauteuil',col:'#d96f6f',prix:700}
};
// Place occupée au sol (largeur, hauteur en cases) ; 1 x 1 par défaut
const FOOT = {'Lit':[2,2],'Table':[2,1],'Tapis':[2,2],'Armoire':[2,1],'Étagère':[2,1]};
// Heures où chaque habitant est chez lui (on peut alors entrer)
const HORAIRES = {moka:[11,12.5], brioche:[15,16], gaston:[17,18.5]};
const ENCY = Object.keys(ITEMS).filter(n=>['poisson','insecte','mer'].includes(ITEMS[n].c));
const HABITANTS = [
  {id:'moka',nom:'Moka',esp:'herisson',corps:'#8a5a3c',visage:'#ecd0a8',maison:[15,9],toit:'#c9603f',mur:'#f4e2c0',cadeau:'Théière',cadeauTxt:'ma théière',fleur:'Fleur jaune',fleurTxt:'les fleurs jaunes',
   lignes:["Oh, bonjour ! Je viens de préparer du thé à la camomille.","Les journées passent si doucement ici… j'adore ça.","Tu sais que les hérissons ronflent ? Moi, jamais. Enfin… je crois."],
   nuit:["Tu ne dors pas ? Moi non plus. J'aime écouter les vagues."]},
  {id:'brioche',nom:'Brioche',esp:'lapin',corps:'#f3e3c8',visage:'#fff5e6',maison:[27,8],toit:'#6f8fd8',mur:'#fff1dc',cadeau:'Plante en pot',cadeauTxt:'ma plante en pot',fleur:'Fleur rose',fleurTxt:'les fleurs roses',
   lignes:["Coucou ! Tu as vu ? Les papillons sont de sortie !","Je m'entraîne pour faire le tour de l'île en courant. Hop hop !","Un jour, j'aurai le plus beau jardin de l'île. Tu verras !"],
   nuit:["Chut… les lucioles sont sorties. C'est magique, non ?"]},
  {id:'gaston',nom:'Gaston',esp:'grenouille',corps:'#6fbf4f',visage:'#cfeaa9',maison:[31,19],toit:'#3f8f6b',mur:'#e9f1d8',cadeau:'Nénuphar en pot',cadeauTxt:'mon nénuphar en pot',fleur:'Fleur blanche',fleurTxt:'les fleurs blanches',
   lignes:["Croâ… la mare est bien calme aujourd'hui.","Un jour, je pêcherai le brochet géant. Un jour…","Il paraît que les raies sortent en fin de journée. Croâ !"],
   nuit:["La nuit, les poissons-chats viennent près du bord. Croâ…"]}
];
const DEMANDES = [['Pomme',3],['Noix de coco',2],['Coquillage',4],['Étoile de mer',1],['Sardine',2],['Carpe',1],['Papillon blanc',1],['Coccinelle',1],['Conque',1],['Bar',1]];
const TENTE = [22,20], BOUTIQUE = [20,13];
// Vêtements : rangés dans la garde-robe (pas dans le sac), on se change devant l'armoire de sa tente.
const VETEMENTS = {
  'Pull corail':{type:'haut',col:'#ff7a59',prix:0}, 'Pull bleu ciel':{type:'haut',col:'#6fb7ff',prix:350}, 'Pull menthe':{type:'haut',col:'#5fcf9a',prix:350},
  'Pull jaune':{type:'haut',col:'#ffcf3a',prix:350}, 'Pull rose':{type:'haut',col:'#ff9fc0',prix:350}, 'Pull lavande':{type:'haut',col:'#b49cff',prix:350},
  'Pantalon bleu':{type:'bas',col:'#3d5a99',prix:0}, 'Pantalon marron':{type:'bas',col:'#7a5132',prix:300}, 'Pantalon vert':{type:'bas',col:'#3f7a4a',prix:300},
  'Pantalon gris':{type:'bas',col:'#6b6f78',prix:300}, 'Pantalon crème':{type:'bas',col:'#e9dcc0',prix:300}, 'Pantalon bordeaux':{type:'bas',col:'#8a2f45',prix:300},
  'Chapeau de paille':{type:'chapeau',prix:0},
  'Barrette cœur':{type:'chapeau',prix:1500,ami:'brioche',art:'une barrette cœur'}, 'Petit chapeau penché':{type:'chapeau',prix:1500,ami:'moka',art:'un petit chapeau penché'}, 'Bonnet grenouille':{type:'chapeau',prix:1500,ami:'gaston',art:'un bonnet grenouille'}
};
const TYPES_VET = [['haut','Pulls'],['bas','Pantalons'],['chapeau','Chapeaux']];
const ATELIER = [16,24], LAINE = {esp:'mouton',corps:'#fdf6ec',visage:'#f3d9c0'};

// ---------- Aléatoire déterministe ----------
const rng = s => () => { s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
const R = rng(20261218), alea = Math.random;
