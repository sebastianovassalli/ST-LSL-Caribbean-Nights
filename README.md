# Caribbean Nights RPG — SillyTavern

Extension fan-made en français, v1.2.0. Installation depuis l’interface de SillyTavern, sans terminal Docker.

1. Dans Extensions > Install Extension, coller `https://github.com/sebastianovassalli/ST-LSL-Caribbean-Nights` et installer. Recharger la page si nécessaire.
2. Dans les réglages Extensions > Caribbean Nights — 1.2.0, sélectionner l’archive originale `Caribbean_Nights_Extension_v1.1.0.zip` (ne pas décompresser ni recompresser). Le SHA-256 est vérifié et le fichier reste dans IndexedDB du navigateur. Les graphismes ne sont pas inclus dans ce dépôt pour le moment.
3. Cliquer Installer le RPG. L’installateur ajoute le lorebook, la carte PNG V2 et la persona Larry via les API de SillyTavern, sans écraser un élément déjà présent. Si l’installation est partielle, relancer ; vérifier les éventuels conflits de nom.
4. Ouvrir la carte Leisure Suit Larry — Caribbean Nights puis cliquer Jouer Larry dans le HUD. Vérifier la persona et son verrouillage. Choisir l’une des six ouvertures.

## Persistance
Le jeu, les conversations et les personas sont enregistrés dans le profil SillyTavern ; les graphismes restent dans le stockage du navigateur. Pour partager les graphismes entre appareils, le propriétaire peut ajouter le ZIP original à la racine du dépôt puis mettre à jour l’extension. Le code détecte alors le ZIP à côté du manifeste. En cas d’effacement du cache, sélectionner de nouveau le ZIP.

## Validation
Manifeste relu et syntaxe JavaScript vérifiée ; archive originale vérifiée et décompressée en test local (25 fichiers, 6 ouvertures, 22 entrées de lorebook). API contrôlées dans le code source de SillyTavern. Pas encore de test d’installation sur une instance ST active. Utiliser une version récente disposant de /persona-create et un navigateur moderne en HTTPS. Les conséquences et statistiques restent pilotées par le LLM ; aucun moteur de règles indépendant.

Projet de fans non officiel, sans affiliation à Sierra ou aux ayants droit de Leisure Suit Larry.
