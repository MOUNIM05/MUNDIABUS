# Vérifications du 20 décembre 2026

## Résultats exécutés

| Contrôle | Résultat |
| --- | --- |
| API : `pytest -q`, SQLite en mémoire, clés étrangères actives | 33 tests réussis |
| API : `MUNDIABUS_TEST_POSTGRES=1`, PostgreSQL 18, schémas isolés | 33 tests réussis |
| Migration locale : `alembic upgrade head` puis `alembic check` | Migration appliquée, aucun écart modèle/base |
| Seed idempotent | Vérifié par comparaison des comptes de toutes les tables avant/après une seconde exécution |
| Mobile : `npm test` | 4 suites, 21 tests réussis |
| TypeScript : `npm run typecheck` | Réussi |
| ESLint : `npm run lint` | Réussi, zéro avertissement autorisé |
| Edge, viewport 390 × 844 : `npm run test:integration` | 4 parcours réussis en 41,3 s |
| Export web de production | HTML, 27 bundles et ressources générés ; commande finale terminée avec code 0 |
| Export Android de production | Bundle Hermes de 3,4 Mo et ressources générés ; code 0 |
| API locale : `/health` | HTTP 200, base accessible |
| OpenAPI et collection Postman | Exportés à partir du schéma réel de FastAPI |
| `git diff --check` | Réussi |

Les tests API couvrent sessions et déconnexion, droits des rôles, confidentialité
des dossiers et notifications, unicité, réordonnancement des arrêts, cohérence des
horaires et conflits de bus, maintenance, publication/audience des annonces,
suppression avec dépendances, indicateurs et simulation partagée.

Les tests mobiles couvrent la validation des champs et dates, les erreurs et délais
HTTP, les sessions remplacées pendant une requête, les modales, le cache hors
connexion, les refus serveur et les réponses tardives d'une ancienne route.

## Parcours navigateur

1. Étudiant : connexion, recherche par arrêt, recherche vide, détail d'une ligne,
   horaires, notifications et lecture du cache après coupure simulée de l'API.
2. Administration : connexion, dashboard, création d'une ligne après confirmation,
   lecture de la fiche et suppression confirmée. La ligne temporaire est retirée.
3. Récupération du mot de passe : demande et confirmation explicitement simulées.
4. Deux comptes : démarrage de la simulation par ADMIN, lecture du même trajet
   par STUDENT, arrêt et constat de l'arrêt dans les deux sessions.

Captures locales générées et consultées dans `tmp/validation` :
`student-home.png`, `student-line.png`, `student-offline.png`,
`admin-dashboard.png`, `admin-line-form.png`, `student-simulation.png`.
Les captures et résultats Playwright ne sont pas versionnés et sont régénérés
par les tests. Les données fictives de base restent disponibles.

## Particularités de l'environnement

PostgreSQL natif est lié à `127.0.0.1:55432`. Le moteur Docker était arrêté ;
la variante Docker n'a pas été exécutée. Les tests utilisent des schémas isolés
pour préserver les données de développement.

Le bac à sable Windows a refusé le lancement d'Hermes et certains nettoyages
d'anciens exports (`EPERM`, `ENOTEMPTY`). Les exports finaux ont été vérifiés
hors bac à sable avec des dossiers neufs. L'export web vérifié se trouve aussi
dans `tmp/web-verified-final-20261220` ; les sorties usuelles sont
`mobile/web-build` et `mobile/android-build`. Les workers Metro sont limités à
deux pour réduire la mémoire nécessaire.

L'installation npm a signalé 22 avis de sévérité modérée, notamment sur les
dépendances transitives glob/minimatch. Leur mise à jour avec vérification de
compatibilité Expo reste un travail distinct ; ces contrôles ne constituent pas
une validation de sécurité pour un déploiement en production.

## Validations encore nécessaires

- Le PDF contenant RG01–RG20 n'est pas présent : correspondance textuelle en attente.
- La comparaison exhaustive des 54 maquettes et des rendus reste à faire.
- Téléphone iOS/Android : zones sûres, clavier, retour, réseau LAN, SecureStore,
  cache après redémarrage et expiration de session restent à vérifier physiquement.
- Le bundle Hermes exporté est un livrable JavaScript compilé ; aucun APK/IPA
  signé n'a été construit ni installé sur un appareil.

## Validation complémentaire du 28 décembre 2026

- Rapport remis retrouvé : pages 10–13, correspondance RG01–RG20 dans CONFORMITE_RG.md.
- 33 tests API historiques + 4 nouveaux tests ciblés exécutés sur SQLite et
  PostgreSQL : **37/37 pour chaque moteur**. Alembic check : aucun écart.
- Jest : 4 suites, 21/21 ; TypeScript et ESLint : code de sortie 0.
- Ancien export web identifié comme obsolète (bouton de remplissage démo absent).
  Export recompilé depuis la source actuelle dans tmp/web-verified-20261228.
- Playwright sur le nouvel export, viewport 390 × 844 : **4/4 en 23,5 s**.
- API PostgreSQL locale et aperçu web : HTTP 200.
- Test Expo Go sur téléphone réel : en attente de réseau local sécurisé et
  validation sur l'appareil. Aucun APK signé ni validation physique ne sont revendiqués.

### Extension GPS et horaires (28 décembre, après audit)

- Plages locales Casablanca : [06:00,09:00) aller et [16:00,19:00) retour.
  L'écran des cours et l'arrêt nocturne masquent intégralement la carte étudiant.
- Carte avec fond OpenStreetMap (attribution visible ; fond schématique si le réseau est indisponible),
  tracé indicatif entre arrêts, zoom et recentrage, interpolation animée du bus.
  Les horaires fictifs alimentent une estimation ; le mode d'animation entre
  départs est explicitement séparé d'un trajet planifié. Aucun vrai GPS/trafic.
- Jest : 6 suites, 32 tests réussis ; TypeScript, ESLint et export web réussis.
- Les 3 parcours non GPS ont réussi sur le nouveau build ; les 2 parcours GPS
  ont ensuite réussi (27 s), y compris déplacement réel du marqueur pendant la
  simulation administrative et contrôle des horaires sur une horloge de test.
- Captures authentiques : docs/captures-gps. Le test physique Expo Go reste différé.

### Comptes étudiants, confidentialité et occupation (extension du 28 décembre)

- Création des comptes étudiants et attribution de ligne par l’administration.
  Aucun mot de passe ni hash ne figure dans les réponses API. L’élève ne peut
  ni modifier son trajet ni accéder aux lignes, arrêts, horaires, GPS ou annonces
  ciblées d’une autre ligne. Les réclamations historiques restent privées.
- La modification de ligne est notifiée ; le profil se resynchronise toutes
  les cinq secondes et sépare le cache par compte et affectation. Hors ligne,
  seules les dernières données autorisées disponibles sont affichées.
- Occupation simulée saisie par l’administration ; capacité contrôlée par API
  et base. Migration additive 9dd4ecf1a001 appliquée, Alembic check sans écart.
- 39/39 tests SQLite et 39/39 PostgreSQL, 32/32 Jest, TypeScript et ESLint propres.
- Parcours navigateur réel : création d’un compte, connexion personnelle, bus
  complet 48/48, réaffectation L01 vers L02 sans reconnexion, 29 places libres,
  accès à la ligne précédente refusé. Compte temporaire supprimé après test.
- Extension additionnelle au rapport initial : les favoris sont limités au
  trajet attribué ; aucune modification du document remis le 8 décembre.


## Validation finale du 30 décembre 2026

- Pytest SQLite : **39/39** ; PostgreSQL : **39/39**.
- Alembic check : aucun écart entre modèles et base.
- Jest : **32/32** (6 suites) ; TypeScript et ESLint : réussis.
- Playwright Edge, viewport 390 × 844 : **6/6** (2,8 min), y compris comptes privés, bus complet, réaffectation et occupation.
- API locale : HTTP 200, base OK, données fictives. Le port de test configurable a été vérifié sur 8082.
- Correction : variable inutilisée et port de test ; fonctions métier inchangées.
- Téléphone physique : non testé. GPS, trafic et occupation sont des simulations académiques.

- Export Expo Android du 30 décembre : réussi, 1 427 modules, bundle Hermes 3,5 Mo ; pas un APK.

- Dernier contrôle visuel : correction des rendus conditionnels React Native (aucun nœud texte vide hors Text) ; ESLint et TypeScript réussis ; 6/6 parcours navigateur relancés (1,7 min). Le scénario d'occupation/réaffectation a aussi été rejoué : réussite et captures des 48/48 et des 29 places libres.


## Mise à jour finale du domaine étudiant et de la galerie (30 décembre 2026)

- Identifiants fictifs de démonstration : étudiants au format @mundiapolis.ma ; aucun SSO institutionnel ni envoi d'e-mail réel. Deux comptes connus migrés en conservant leurs identifiants, leurs trajets et leurs données. Le domaine ne remplace pas la vérification du rôle côté serveur.
- Test de migration du seed : préservation des IDs, affectations et nombre de comptes lors d'une seconde exécution. **40/40 Pytest SQLite** ; **40/40 Pytest PostgreSQL** (130,30 s).
- **32/32 Jest** (six suites) ; TypeScript et ESLint réussis ; Alembic check sans écart.
- **6/6 Playwright** (2,0 min), Edge, viewport 390 × 844. Le nouveau login Sara a été vérifié sur l'API (role STUDENT, ligne L01) et dans le navigateur.
- 31 captures authentiques : login, profil, horaires, réclamations, notifications, administration, simulation, occupation, API Swagger. Les formulaires d'exemple de la galerie n'ont pas été soumis. Voir docs/captures-demo/ et docs/CAPTURES.md.
- Les comptes temporaires issus des tests navigateur ont été retirés après validation ; les comptes de démonstration ont été conservés.
- Le test sur téléphone physique reste à réaliser ; la simulation est fictive. L'export Android antérieur (bundle non signé) est un résultat de construction, pas une preuve d'installation physique.
