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
  // outils : à acheter chez Pépin, ils s'usent (usure = nombre d'utilisations) ; les dorés se débloquent plus tard
  'Canne à pêche':{v:100,c:'outil',col:'#8a5a3c',prix:400,usure:40}, 'Filet':{v:100,c:'outil',col:'#8a5a3c',prix:400,usure:40}, 'Pelle':{v:120,c:'outil',col:'#8a5a3c',prix:500,usure:30},
  'Canne à pêche dorée':{v:1250,c:'outil',col:'#e9b52a',prix:5000,usure:200,base:'Canne à pêche',dore:1},
  'Filet doré':{v:1250,c:'outil',col:'#e9b52a',prix:5000,usure:200,base:'Filet',dore:1},
  'Pelle dorée':{v:1500,c:'outil',col:'#e9b52a',prix:6000,usure:200,base:'Pelle',dore:1},
  // fossiles : déterrés avec une pelle, exposés au musée
  'Ammonite':{v:600,c:'fossile',col:'#c9a477',p:5}, 'Trilobite':{v:700,c:'fossile',col:'#8a7a66',p:5}, 'Dent de requin':{v:500,c:'fossile',col:'#efe8d6',p:6},
  'Fougère fossile':{v:400,c:'fossile',col:'#9aa68a',p:6}, 'Œuf de dinosaure':{v:1200,c:'fossile',col:'#d9cdb0',p:2}, 'Crâne de tricératops':{v:2500,c:'fossile',col:'#e3d8bf',p:1,rare:1},
  'Coquille fossile':{v:350,c:'fossile',col:'#cbb48f',p:6}, 'Feuille de ginkgo':{v:450,c:'fossile',col:'#a9b27a',p:5}, 'Oursin fossile':{v:500,c:'fossile',col:'#bfa982',p:5},
  'Poisson fossile':{v:800,c:'fossile',col:'#a89a80',p:4}, 'Ambre':{v:1100,c:'fossile',col:'#f0a032',p:3}, 'Empreinte de dinosaure':{v:900,c:'fossile',col:'#b9a07a',p:3},
  'Griffe de raptor':{v:1300,c:'fossile',col:'#e6dcc4',p:2}, 'Plume d\'archéoptéryx':{v:1600,c:'fossile',col:'#b8ab92',p:1.5}, 'Défense de mammouth':{v:1800,c:'fossile',col:'#efe6d0',p:1.5},
  'Vertèbre de diplodocus':{v:2200,c:'fossile',col:'#e0d4b8',p:1,rare:1},
  'Ballon':{v:200,c:'deco',col:'#ff7a59'},
  'Papier à lettres':{v:20,c:'lettre',col:'#fff3c4',prix:80},   // pour écrire aux habitants (boîte aux lettres près de la tente)   // souvenir d'une fête d'anniversaire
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
const HORAIRES = {moka:[11,12.5], brioche:[15,16], gaston:[17,18.5], cannelle:[9,10], pistache:[13,14], glacon:[19,20.5], praline:[10,11], biscotte:[14,15], minuit:[21,22.5]};
const ENCY = Object.keys(ITEMS).filter(n=>['poisson','insecte','mer','fossile'].includes(ITEMS[n].c));
const HABITANTS = [
  {id:'moka',nom:'Moka',esp:'herisson',corps:'#8a5a3c',visage:'#ecd0a8',maison:[27,17],toit:'#c9603f',mur:'#f4e2c0',cadeau:'Théière',cadeauTxt:'ma théière',fleur:'Fleur jaune',fleurTxt:'les fleurs jaunes',
   lignes:["Oh, bonjour ! Je viens de préparer du thé à la camomille.","Les journées passent si doucement ici… j'adore ça.","Tu sais que les hérissons ronflent ? Moi, jamais. Enfin… je crois."],
   nuit:["Tu ne dors pas ? Moi non plus. J'aime écouter les vagues."]},
  {id:'brioche',nom:'Brioche',esp:'lapin',corps:'#f3e3c8',visage:'#fff5e6',maison:[39,16],toit:'#6f8fd8',mur:'#fff1dc',cadeau:'Plante en pot',cadeauTxt:'ma plante en pot',fleur:'Fleur rose',fleurTxt:'les fleurs roses',
   lignes:["Coucou ! Tu as vu ? Les papillons sont de sortie !","Je m'entraîne pour faire le tour de l'île en courant. Hop hop !","Un jour, j'aurai le plus beau jardin de l'île. Tu verras !"],
   nuit:["Chut… les lucioles sont sorties. C'est magique, non ?"]},
  {id:'gaston',nom:'Gaston',esp:'grenouille',corps:'#6fbf4f',visage:'#cfeaa9',maison:[43,27],toit:'#3f8f6b',mur:'#e9f1d8',cadeau:'Nénuphar en pot',cadeauTxt:'mon nénuphar en pot',fleur:'Fleur blanche',fleurTxt:'les fleurs blanches',
   lignes:["Croâ… la mare est bien calme aujourd'hui.","Un jour, je pêcherai le brochet géant. Un jour…","Il paraît que les raies sortent en fin de journée. Croâ !"],
   nuit:["La nuit, les poissons-chats viennent près du bord. Croâ…"]},
  // ils emménagent plus tard, quand on devient meilleur ami avec un habitant (9 habitants au maximum)
  {id:'cannelle',nom:'Cannelle',esp:'renard',corps:'#e0823d',visage:'#fff1e0',maison:[15,22],toit:'#a8462f',mur:'#f6e7d2',cadeau:'Lanterne',cadeauTxt:'ma lanterne',fleur:'Fleur rouge',fleurTxt:'les fleurs rouges',
   lignes:["Bonjour ! Je termine un roman policier, le coupable est… non, je ne dis rien !","J'adore l'odeur des pages d'un vieux livre.","Tu as remarqué ? Les feuilles des arbres chantent quand il y a du vent."],
   nuit:["Je lis toujours un chapitre avant de dormir. Ou trois."]},
  {id:'pistache',nom:'Pistache',esp:'cochon',corps:'#f4b6c2',visage:'#ffd6de',maison:[18,34],toit:'#c94f5f',mur:'#fff3e6',cadeau:'Table',cadeauTxt:'ma petite table',fleur:'Fleur violette',fleurTxt:'les fleurs violettes',
   lignes:["Salut ! Tu sens ? J'ai fait des crêpes. Enfin… j'ai essayé.","Le secret d'une bonne tarte, c'est beaucoup de pommes. Beaucoup !","Un jour, j'ouvrirai un restaurant sur la plage. Tu seras mon premier client !"],
   nuit:["Un petit en-cas de minuit ? Non ? Tant pis, plus pour moi !"]},
  {id:'glacon',nom:'Glaçon',esp:'pingouin',corps:'#2f3a4a',visage:'#ffffff',maison:[27,12],toit:'#5b8fc9',mur:'#eaf4fb',cadeau:'Lampe',cadeauTxt:'ma lampe',fleur:'Fleur blanche',fleurTxt:'les fleurs blanches',
   lignes:["Brrr… pardon, c'est une habitude. Il ne fait même pas froid !","Je glisse sur le ventre jusqu'à la plage. Tu veux essayer ?","Un jour, j'irai voir les icebergs. Mais pas trop longtemps."],
   nuit:["La nuit, la mer est toute noire et toute calme. J'adore."]},
  {id:'praline',nom:'Praline',esp:'souris',corps:'#c9c3bd',visage:'#efe9e4',maison:[51,12],toit:'#d98fb0',mur:'#fff5f8',cadeau:'Étagère',cadeauTxt:'mon étagère',fleur:'Fleur rose',fleurTxt:'les fleurs roses',
   lignes:["Coucou ! Je couds une couverture en patchwork. Elle fait déjà la taille d'un mouchoir !","Les petites choses rendent la vie plus douce, tu ne trouves pas ?","J'ai trouvé un bouton doré par terre. C'est mon trésor !"],
   nuit:["Chut, je fais un peu de couture à la bougie."]},
  {id:'biscotte',nom:'Biscotte',esp:'ours',corps:'#a8794f',visage:'#e8c9a3',maison:[55,24],toit:'#8a5a36',mur:'#f6ead6',cadeau:'Fauteuil',cadeauTxt:'mon fauteuil',fleur:'Fleur jaune',fleurTxt:'les fleurs jaunes',
   lignes:["Bonjour bonjour ! Tu veux un peu de miel ? J'en mets partout.","Une bonne sieste après le déjeuner, c'est sacré.","Les abeilles sont mes amies. Enfin, elles ne le savent pas encore."],
   nuit:["Hmm ? Je ne dormais pas… je réfléchissais les yeux fermés."]},
  {id:'minuit',nom:'Minuit',esp:'chat',corps:'#2f2a33',visage:'#45404a',maison:[47,37],toit:'#4b3d6e',mur:'#ece6f6',cadeau:'Lampe',cadeauTxt:'ma lampe',fleur:'Fleur violette',fleurTxt:'les fleurs violettes',
   lignes:["Bonsoir… ah, c'est le jour ? Bonjour, alors.","Les étoiles me racontent des histoires. Il faut juste écouter.","Je collectionne les plumes de mouette. J'en ai quarante-deux."],
   nuit:["Ah, enfin la nuit. C'est là que tout devient intéressant."]}
];
// habitants présents sur l'île (les autres ont un terrain libre)
const RESIDENTS_DEPART=['moka','brioche','gaston'];
const MAX_HABITANTS=9;
const DEMANDES = [['Pomme',3],['Noix de coco',2],['Coquillage',4],['Étoile de mer',1],['Sardine',2],['Carpe',1],['Papillon blanc',1],['Coccinelle',1],['Conque',1],['Bar',1]];
const TENTE = [34,28], BOUTIQUE = [32,21];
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
// Coiffures et couleurs de cheveux : vendues par Frisette, la coiffeuse de passage (les gratuites sont là dès le départ)
const COIFFURES = {'Longs':0, 'Courts':0, 'Carré':700, 'Queue de cheval':700, 'Couettes':800, 'Chignon':800, 'Boucles':900, 'Hérissés':700};
const COULEURS_CHEVEUX = {'Brun':['#5b3a24',0], 'Châtain clair':['#8a5a36',500], 'Blond':['#e2b84f',600], 'Roux':['#c9562f',600], 'Noir':['#2a2230',500],
  'Rose':['#ff8fb1',800], 'Bleu':['#5b8fe0',800], 'Lavande':['#a78bfa',800], 'Menthe':['#5fcf9a',800], 'Blanc':['#ece9e2',700]};
const coiffureDe=tn=>tn.coiffure||(tn.genre==='m'?'Courts':'Longs');
const couleurDe=tn=>(COULEURS_CHEVEUX[tn.cheveux]||COULEURS_CHEVEUX.Brun)[0];
const ATELIER = [28,32], LAINE = {esp:'mouton',corps:'#fdf6ec',visage:'#f3d9c0'};

// ---------- Aléatoire déterministe ----------
const rng = s => () => { s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
const R = rng(20261218), alea = Math.random;
