# Caribbean Nights RPG — SillyTavern

Extension fan-made en français, v1.2.4. Installation depuis l’interface de SillyTavern, sans terminal Docker.

1. Dans Extensions > Install Extension, coller `https://github.com/sebastianovassalli/ST-LSL-Caribbean-Nights` et installer. Recharger la page si nécessaire.
2. Dans les réglages Extensions > Caribbean Nights — 1.2.4, appuyer sur « Choisir le ZIP » puis sélectionner l’archive originale `Caribbean_Nights_Extension_v1.1.0.zip` (ne pas décompresser ni recompresser). Le SHA-256 est vérifié et le fichier reste dans IndexedDB du navigateur. Les graphismes ne sont pas inclus dans ce dépôt pour le moment.
3. Cliquer Installer le RPG. L’installateur ajoute le lorebook, la carte PNG V2 et la persona Larry via les API de SillyTavern, sans écraser un élément déjà présent. Attendre « Ressources présentes » avant de recharger : l’installateur confirme aussi la sauvegarde effective du nom et de la description de Larry. Si l’installation est partielle, relancer ; vérifier les éventuels conflits de nom.
4. Ouvrir la carte Leisure Suit Larry — Caribbean Nights puis cliquer Jouer Larry dans le HUD. Vérifier la persona et son verrouillage. Choisir l’une des six ouvertures.

## Persistance
Le jeu, les conversations et les personas sont enregistrés dans le profil SillyTavern ; les graphismes restent dans le stockage du navigateur. Pour partager les graphismes entre appareils sans publier l’archive, déposer le ZIP original dans le dossier persistant de l’extension, à côté de `manifest.json` (par exemple `data/default-user/extensions/ST-LSL-Caribbean-Nights/`). Le code détecte alors le ZIP sur le serveur. Conserver ce fichier hors Git. En cas d’effacement du cache, le serveur le fournit de nouveau ; sinon, sélectionner de nouveau le ZIP.

## Validation
API contrôlées dans le code source de SillyTavern 1.19.0. Tests navigateur effectués sur une instance réelle avec le ZIP original v1.1.0 : vérification SHA-256, imports natifs de la carte PNG, du lorebook et de Larry avec son avatar original, reprise sans doublon, nom et description conservés après rechargement, six ouvertures disponibles, carte et six portraits affichés, HUD et brouillons de déplacement. Un premier échange a été généré avec le modèle déjà configuré, puis sauvegardé avec un bloc État reconnu. L’archive reste nécessaire et son SHA-256 de production est inchangé. Les premiers tests avec un ZIP synthétique restent limités au profil de test. Utiliser une version récente disposant de /persona-create et un navigateur moderne en HTTPS. Les conséquences et statistiques restent pilotées par le LLM ; aucun moteur de règles indépendant.

La version 1.2.1 corrige une confirmation trop précoce : `/persona-create` termine avant la sauvegarde différée des paramètres de SillyTavern. Un rechargement immédiat pouvait laisser un avatar sans nom ni description enregistrés. L’installateur attend désormais la confirmation du profil sauvegardé et signale un échec si elle n’arrive pas.

Projet de fans non officiel, sans affiliation à Sierra ou aux ayants droit de Leisure Suit Larry.

La version 1.2.2 ajoute un bouton visible de sélection du ZIP, notamment sur iPhone où le champ fichier natif peut être masqué par SillyTavern. Correctif de syntaxe vérifié ; test sur iPhone à effectuer.

La version 1.2.3 utilise directement le gestionnaire natif de `/persona-create` exposé par SillyTavern 1.19.0. L'avatar original de Larry reste dans les arguments JavaScript au lieu d'être inséré en base64 dans le texte d'une commande : cette chaîne de plus d'un million de caractères pouvait bloquer le parseur et le navigateur. Les images, le ZIP et sa vérification SHA-256 sont conservés sans modification.

La version 1.2.4 ancre le HUD sur la hauteur de la fenêtre. Elle corrige le panneau hors écran lorsque le thème de SillyTavern transforme l'élément HTML alors que sa hauteur est nulle. Carte, six portraits et reprise du chat vérifiés via Tailscale dans Chrome à 390 px de large ; le test sur un iPhone physique reste à effectuer.
