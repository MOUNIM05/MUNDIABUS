# Architecture MUNDIABUS

Projet de 2e année du cycle ingénieur informatique, Mundiapolis, 2026–2027.
Abdelmounim Maani et Oussama Laqsour ; encadrement Mme Mouchawrab Samar.

## Organisation
Un client React Native / Expo Router en TypeScript et un serveur FastAPI Python.
Les routes délèguent les validations et modifications à des services métier.
SQLAlchemy 2 assure la persistance ; Alembic versionne le schéma PostgreSQL.
Une seule API et une seule base suffisent pour ce périmètre universitaire.
La prévisualisation web est une application cliente avec export HTML unique
(`web.output = single`) ; les données sont chargées par l'API après connexion.

Le Design System centralise couleurs, espacements, rayons et typographie.
Les écrans consomment des composants React Native, jamais les captures Figma.
Un service HTTP commun gère Bearer JWT, délai et erreurs. Le contexte de session
partage l'utilisateur connecté ; les données restent gérées par domaine.

## Modèle relationnel
User 1–N Complaint et Notification ; User N–N Line via Favorite.
Line 1–N Stop ordonnés, Schedule, Bus, Simulation ; Bus 1–N Schedule.
Announcement vise le réseau (line_id nul) ou une ligne ; Notification référence
une annonce ou une réclamation. Complaint conserve son historique après retrait
d'une ligne (clé nullable). Les contraintes protègent codes uniques, capacités,
coordonnées, statut, ordre et cohérence des heures.

## Authentification et sécurité
Mots de passe Argon2id. JWT signé HS256, durée limitée, sujet identifiant technique,
identifiant de session et expiration ; aucun mot de passe ni donnée personnelle.
Le serveur relit le compte et le rôle à chaque requête et vérifie la session.
Une déconnexion révoque la session. Les jetons mobiles sont gardés dans SecureStore ;
le navigateur conserve le jeton en mémoire uniquement. Les dossiers/notifications
sont filtrés sur l'utilisateur authentifié et les brouillons réservés à ADMIN.
Le cache de données hors connexion ne contient que les lignes, arrêts et horaires
consultés, séparés par compte et rôle. Sur mobile, SecureStore conserve aussi
un profil minimal et l'expiration de session pour rouvrir ce cache hors réseau.
Ce profil ne constitue pas une autorisation serveur. Aucun brouillon administratif,
dossier de réclamation ou contenu de notification n'est conservé dans ce cache.

## Réseau et simulation
PostgreSQL reste lié à localhost ou au réseau privé Docker. FastAPI écoute sur
0.0.0.0 pour le téléphone en réseau local. Le tunnel Expo transporte le bundle,
pas l'API. EXPO_PUBLIC_API_URL doit contenir l'adresse LAN du PC et le port API.
Le HTTP local est réservé aux données fictives de développement ; un déploiement
réel exige HTTPS. Aucun tunnel public ni service externe n'est créé automatiquement.
La simulation calcule une progression à partir du temps serveur et du trajet ;
les étudiants relisent la même simulation. Aucun capteur GPS n'est sollicité.

## Parcours et composants
Les layouts `student` et `admin` vérifient la session et le rôle avant le rendu.
Les écrans étudiants sont des routes dédiées. Les six collections d'administration
partagent les routes `/admin/[resource]` et `/admin/[resource]/[id]`, avec champs
et règles propres au domaine ; `new` désigne un formulaire de création.
Les états de succès sont affichés dans le formulaire après la réponse serveur.
Les modales de confirmation, listes vides, erreurs, chargements et cache utilisent
le kit commun ; aucun écran n'utilise une capture Figma comme fond.

## Transactions et intégrité
Une requête utilise une session SQLAlchemy, validée en fin de traitement ou
annulée intégralement en cas d'erreur. La ligne est verrouillée lors d'une
modification de trajet ; le bus est verrouillé lors d'une affectation d'horaire.
Un itinéraire en simulation active ne peut pas être modifié. Une simulation
terminée ne bloque plus la maintenance. Une annonce dépubliée ou dont l'audience
change retire les anciennes notifications. La lecture des notifications vérifie
aussi l'audience actuelle après retrait d'un favori.

```mermaid
erDiagram
  USER ||--o{ COMPLAINT : soumet
  USER ||--o{ NOTIFICATION : recoit
  USER ||--o{ AUTH_SESSION : ouvre
  USER ||--o{ FAVORITE : choisit
  LINE ||--o{ FAVORITE : concerne
  LINE ||--o{ STOP : ordonne
  LINE ||--o{ SCHEDULE : planifie
  LINE |o--o{ BUS : affecte
  BUS ||--o{ SCHEDULE : assure
  LINE |o--o{ COMPLAINT : concerne
  LINE |o--o{ ANNOUNCEMENT : cible
  ANNOUNCEMENT |o--o{ NOTIFICATION : annonce
  COMPLAINT |o--o{ NOTIFICATION : reponse
  LINE ||--o| SIMULATION : partage
  BUS ||--o{ SIMULATION : participe
```

## Références techniques consultées
- [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/)
- [Expo Router](https://docs.expo.dev/versions/v58.0.0/sdk/router/)
- [SecureStore](https://docs.expo.dev/versions/v58.0.0/sdk/securestore/)
- [Tests Expo/Jest](https://docs.expo.dev/develop/unit-testing/)
- [FastAPI : JWT et mots de passe](https://fastapi.tiangolo.com/tutorial/security/oauth2-jwt/)
- [SQLAlchemy 2](https://docs.sqlalchemy.org/en/20/orm/quickstart.html)
