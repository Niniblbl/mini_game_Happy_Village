# Happy Village

Un petit jeu d'île douillette en vue de dessus, jouable directement dans le navigateur. On s'y promène, on secoue les arbres, on pêche, on attrape des insectes, on ramasse des coquillages et on aide les habitants du village.

**Jouer :** https://niniblbl.github.io/mini_game_Happy_Village/

Inspiré de l'ambiance des jeux de simulation de vie ; les personnages, les noms et les graphismes sont originaux.

## Fonctionnalités

- **Exploration** d'une île avec une plage, une mare, des pommiers, des palmiers et des fleurs sauvages.
- **Cueillette** : secouer les arbres pour faire tomber pommes et noix de coco, qui repoussent avec le temps.
- **Pêche** en mer ou dans la mare : il faut réagir dès que le « ! » apparaît. Certains poissons ne sortent qu'à certaines heures.
- **Insectes** : papillons, coccinelles et libellules le jour, lucioles la nuit.
- **Habitants** : Moka la hérissonne, Brioche la lapine et Gaston la grenouille confient chaque jour une petite demande. Après trois services rendus, ils offrent un cadeau.
- **Boutique de Pépin** : vendre ses trouvailles, acheter des graines, une lanterne ou un banc, puis les planter ou les poser sur l'île.
- **Encyclopédie** de 17 poissons, insectes et trésors de la mer.
- **Jour et nuit** synchronisés avec l'heure réelle : les fenêtres et les lanternes s'allument le soir.
- **Sauvegarde automatique** dans le navigateur.
- **Version mobile** avec croix directionnelle et bouton d'action.

## Commandes

| Action | Clavier |
|---|---|
| Se déplacer | Flèches, ZQSD ou WASD |
| Courir | Maj |
| Agir (secouer, pêcher, parler, ramasser, attraper) | Espace ou E |
| Sac | I |
| Demandes des habitants | O |
| Encyclopédie | P |
| Fermer une fenêtre | Échap |

Pour planter ou décorer : choisir des graines ou un objet dans le sac, puis agir sur l'herbe.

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
Ajout d'un musé qui répertorie les différentes espèces capturables
Ajout d'une plus grande variété d'objets
Ajout d'acctions plus variées (nage, assoiement...)
Ajout de l'interieur de la tente
