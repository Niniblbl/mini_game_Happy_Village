# Happy Village

Un petit jeu d'île douillette en vue de dessus, jouable directement dans le navigateur. On s'y promène, on secoue les arbres, on pêche, on attrape des insectes, on ramasse des coquillages et on aide les habitants du village.

**Jouer :** https://niniblbl.github.io/mini_game_Happy_Village/

Inspiré de l'ambiance des jeux de simulation de vie ; les personnages, les noms et les graphismes sont originaux.

## Fonctionnalités

- **Exploration** d'une île avec une plage, une mare, des pommiers, des palmiers et des fleurs sauvages.
- **Cueillette** : secouer les arbres pour faire tomber pommes et noix de coco, qui repoussent avec le temps.
- **Pêche** en mer ou dans la mare : il faut réagir dès que le « ! » apparaît. Certains poissons ne sortent que la nuit (anguille, calmar, écrevisse), et deux poissons rares n'apparaissent qu'à heure fixe : le poisson-lune (10h–14h) et le poisson lanterne (minuit–4h).
- **Insectes** : papillons, coccinelles et libellules le jour ; lucioles, phalènes et grillons la nuit. Deux insectes rares à heure fixe : le papillon arc-en-ciel (12h–14h) et le scarabée lunaire (22h–4h).
- **Habitants** : Moka la hérissonne, Brioche la lapine et Gaston la grenouille confient chaque jour une petite demande. Après trois services rendus, ils offrent un cadeau.
- **Boutique de Pépin** : vendre ses trouvailles, acheter des graines, une lanterne, un banc ou des meubles (lit, chaise, table, armoire, étagère, fauteuil, lampe, tapis), puis les planter ou les poser.
- **Ta tente** : on y entre par la porte. Vide au départ, elle se meuble et se décore librement.
- **Maisons des habitants** : chacun ouvre sa porte à certaines heures (Moka 11h00–12h30, Brioche 15h00–16h00, Gaston 17h00–18h30). Chaque intérieur a son thème : salon de thé cosy chez Moka, cœurs et nuages chez Brioche, pêche et aquarium chez Gaston. On peut s'y promener et parler à l'habitant, mais pas toucher à sa déco.
- **Encyclopédie** de 26 créatures : 13 poissons, 9 insectes et 4 trésors de la mer.
- **Musée** : Plume la chouette expose les créatures qu'on lui donne, dans des aquariums, des vitrines et sur des socles.
- **S'asseoir et s'allonger** : sur les chaises, fauteuils et bancs, chez soi, dehors et chez les habitants ; dans son propre lit, on s'allonge sous la couverture.
- **Fleurs** : les fleurs plantées se cueillent une fois épanouies. On les pose en vase (dehors ou dans la tente) ou on en offre une par jour à chaque habitant pour faire monter un peu l'amitié, davantage avec sa couleur préférée (jaune pour Moka, rose pour Brioche, blanche pour Gaston).
- **Atelier de couture** : fermé au début, Laine la brebis ouvre son atelier dès qu'on a 3 cœurs avec un habitant. On y achète des pulls et des pantalons de couleur, et un chapeau spécial par habitant à 5 cœurs (barrette cœur de Brioche, petit chapeau penché de Moka, bonnet grenouille de Gaston). On se change devant l'armoire de sa tente, où l'on choisit aussi un personnage féminin ou masculin.
- **Horloge du jeu** : une horloge ronde de 24 h (matin, midi, après-midi, nuit) part de l'heure réelle ; on fait tourner son aiguille pour avancer dans la journée, ou on revient à l'heure réelle. Le jour, lui, ne change qu'avec la vraie date. La nuit, les fenêtres et les lanternes s'allument.
- **Sauvegarde automatique** dans le navigateur.
- **Version mobile** avec croix directionnelle et bouton d'action.

## Commandes

| Action | Clavier |
|---|---|
| Se déplacer | Flèches, ZQSD ou WASD |
| Courir | Maj |
| Agir (secouer, pêcher, parler, ramasser, attraper) | Espace ou E |
| Entrer dans la tente ou une maison | Espace ou E face à la porte |
| Sac | I |
| Demandes des habitants | O |
| Encyclopédie | P |
| Se changer (dans la tente, avec une armoire) | E face à l'armoire, ou C |
| S'asseoir (chaise, fauteuil, banc) ou s'allonger (lit) | E face au meuble ; E ou une flèche pour se lever |
| Ranger le meuble devant soi | R (appui long sur A au tactile) |
| Fermer une fenêtre | Échap |

Pour planter ou décorer : choisir des graines ou un meuble dans le sac, puis agir sur le sol (dehors ou dans la tente). Agir sur un objet posé, les mains vides, le remet dans le sac.

## Technologies

- **HTML, CSS et JavaScript pur**, sans framework ni bibliothèque.
- **Canvas 2D** : tout est dessiné par le code (aucune image), y compris l'île, les personnages et les icônes.
- Boucle de jeu avec `requestAnimationFrame`.
- Carte générée par un générateur pseudo-aléatoire à graine fixe.
- Éclairage de nuit avec un second canvas et des dégradés radiaux.
- Sons générés avec la Web Audio API.
- Sauvegarde dans le `localStorage`.

## Structure

```
index.html   structure de la page (canvas, boutons, fenêtres)
style.css    mise en forme (plein écran, fenêtres, version mobile)
jeu.js       logique du jeu (carte, dessin, déplacements, pêche, habitants, boutique, sauvegarde)
```

## Lancer en local

Ouvrir `index.html` dans un navigateur, ou servir le dossier :

```
python -m http.server
```

puis aller sur http://localhost:8000.

## Améliorations futures

Ajout d'une plus grande variété d'objets

Ajout d'actions plus variées (nage, assoiement...)
