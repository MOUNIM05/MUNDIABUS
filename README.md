# MUNDIABUS — Application mobile de transport universitaire

**Abdelmounim Maani & Oussama Laqsour** · 2A Cycle Ingénieur Informatique · Université Mundiapolis · 2026–2027
Encadrante : Mme Samar Mouchawrab

MUNDIABUS centralise les informations de transport du campus : trajets attribués, arrêts, horaires, simulation GPS, occupation fictive du bus et communication avec le service transport. L'espace administration permet de gérer les ressources et les comptes étudiants.

> Version finale du 30 décembre 2026. Les données, positions et occupations sont fictives : aucun GPS ni trafic réel n'est mesuré. Application académique, non déployée en production.

## Livrables et documentation

| Document | Description |
| --- | --- |
| [Rapport technique final (PDF, 35 pages)](docs/livrables/MUNDIABUS_RAPPORT_TECHNIQUE_V2.pdf) | Spécification, planification, architecture, UML, réalisation, sécurité, tests et démonstration |
| [Présentation 3D V5 (PowerPoint, 24 slides)](docs/livrables/MUNDIABUS_PRESENTATION_3D_V5.pptx) | Présentation avec transitions et notes orales |
| [Présentation 3D V5 (PDF)](docs/livrables/MUNDIABUS_PRESENTATION_3D_V5.pdf) | Support de lecture et de secours |
| [Soutenance HTML interactive V5](docs/livrables/MUNDIABUS_SOUTENANCE_3D_V5.html) | Téléchargez le fichier puis ouvrez-le localement dans Chrome/Edge : sommaire cliquable, animations, zoom des captures et notes, sans Internet |
| [Dossier initial de conception (PDF)](references/MUNDIABUS.pdf) | Livrable 01 : 54 écrans Figma et règles de gestion |
| [Architecture](docs/ARCHITECTURE.md) · [Conformité RG01–RG20](docs/CONFORMITE_RG.md) | Modèle de données, règles et preuves |
| [Validation](docs/VALIDATION.md) · [Guide de démonstration](docs/DEMONSTRATION.md) | Tests, scénarios, instructions et limites |

## Interfaces de l’application : captures et explications

Captures authentiques du 30 décembre 2026 après la mise à jour du domaine étudiant. Les captures mobiles sont prises dans Edge (390 × 844) à partir de l’application réellement développée. Aucun écran n’est généré artificiellement ; aucune donnée personnelle réelle ni compte institutionnel n’est utilisé.

### 1. Authentification et espace personnel
L’étudiant se connecte avec un identifiant fictif au format @mundiapolis.ma ; l’API vérifie le mot de passe, la session et le rôle. Les comptes ne sont pas des comptes institutionnels réels. Le profil présente le trajet attribué.

| Connexion étudiant | Accueil | Profil |
| :---: | :---: | :---: |
| <img src="docs/captures-demo/student-login.png" alt="Connexion étudiant" width="215"> | <img src="docs/captures-demo/student-home.png" alt="Accueil" width="215"> | <img src="docs/captures-demo/student-profile.png" alt="Profil" width="215"> |
| Adresse @mundiapolis.ma ; champ mot de passe masqué. | Prochain départ, destination, annonce et carte. | Compte, email, filière, trajet et déconnexion. |

### 2. Trajet, horaires et fonctionnement hors connexion
L’itinéraire autorisé vient du backend et les arrêts sont ordonnés. Les horaires sont filtrables par jour et sens. Le cache local ne contient que les données de trajet déjà consultées ; il reste séparé par compte.

| Itinéraire | Horaires | Hors connexion |
| :---: | :---: | :---: |
| <img src="docs/captures-demo/student-line.png" alt="Itinéraire" width="215"> | <img src="docs/captures-demo/student-schedules.png" alt="Horaires" width="215"> | <img src="docs/captures-demo/student-offline.png" alt="Hors connexion" width="215"> |
| Arrêts, horaires et accès GPS. | Départs et arrivées, aller/retour, jours. | Dernières données disponibles et GPS suspendu. |

### 3. GPS simulé et temporalité
Heure locale de Casablanca : 06h–09h aller, 09h–16h message des cours, 16h–19h retour, 19h–06h fermeture. OpenStreetMap si disponible et fond schématique de secours. Les bus sont animés sur un trajet fictif.

| GPS matin | Temps des cours | GPS soir |
| :---: | :---: | :---: |
| <img src="docs/captures-demo/gps-matin.png" alt="GPS matin" width="215"> | <img src="docs/captures-demo/gps-cours.png" alt="Temps des cours" width="215"> | <img src="docs/captures-demo/gps-soir.png" alt="GPS soir" width="215"> |
| Carte et départ vers campus. | Carte remplacée par le message. | Simulation de retour. |

### 4. Simulation partagée et occupation
L’administration peut lancer ou arrêter une simulation partagée. Le nombre de places est calculé à partir de la capacité et des passagers renseignés. Exemple de recette : 48/48 sur L01, puis 19/48 sur L02, soit 29 places libres.

| Simulation partagée | L01 : complet | L02 : réaffectation |
| :---: | :---: | :---: |
| <img src="docs/captures-demo/student-simulation.png" alt="Simulation partagée" width="215"> | <img src="docs/captures-demo/student-bus-full.png" alt="L01 : complet" width="215"> | <img src="docs/captures-demo/student-reassigned.png" alt="L02 : réaffectation" width="215"> |
| Marqueur animé, arrêts et estimation. | 48 passagers / 48 places. | 29 places libres ; ancien trajet inaccessible. |

### 5. Communication étudiant
Les notifications sont filtrées selon le compte. Un étudiant consulte ses réclamations, peut envoyer une demande et recevoir une réponse du service transport. Le dossier et les données restent privés.

| Notifications | Mes réclamations | Formulaire |
| :---: | :---: | :---: |
| <img src="docs/captures-demo/student-notifications.png" alt="Notifications" width="215"> | <img src="docs/captures-demo/student-complaints.png" alt="Mes réclamations" width="215"> | <img src="docs/captures-demo/student-complaint-form.png" alt="Formulaire" width="215"> |
| Annonce de bienvenue et réponse à une réclamation. | Historique et statuts. | Catégorie, ligne, date, objet et description. |

| Validation du formulaire |
| :---: |
| <img src="docs/captures-demo/student-complaint-submit.png" alt="Validation du formulaire" width="215"> |
| Exemple de saisie non soumis. |

### 6. Authentification et administration
Le tableau de bord calcule les indicateurs du réseau. La gestion passe par des routes et formulaires réservés au rôle ADMIN ; aucune mutation sans permission serveur.

| Connexion administration | Tableau de bord | Lignes |
| :---: | :---: | :---: |
| <img src="docs/captures-demo/admin-login.png" alt="Connexion administration" width="215"> | <img src="docs/captures-demo/admin-dashboard.png" alt="Tableau de bord" width="215"> | <img src="docs/captures-demo/admin-lines.png" alt="Lignes" width="215"> |
| Compte local fictif du service transport. | Lignes, bus, départs, dossiers et navigation. | Liste, recherche, statut et création. |

| Créer une ligne |
| :---: |
| <img src="docs/captures-demo/admin-line-form.png" alt="Créer une ligne" width="215"> |
| Code, nom, terminus, bus et statut. |

### 7. Gestion opérationnelle
L’administration gère les arrêts avec leur ordre, les horaires par jours/sens, les bus par disponibilité et capacité. Les contraintes métiers sont validées dans l’API et la base.

| Arrêts | Horaires | Bus |
| :---: | :---: | :---: |
| <img src="docs/captures-demo/admin-stops.png" alt="Arrêts" width="215"> | <img src="docs/captures-demo/admin-schedules.png" alt="Horaires" width="215"> | <img src="docs/captures-demo/admin-buses.png" alt="Bus" width="215"> |
| Ligne, ordre de passage et création. | Gestion des départs et arrivées. | Disponibilité, capacité, occupation et maintenance. |

### 8. Comptes et affectation des étudiants
Création du compte, matricule, filière et ligne active. La nouvelle affectation produit une notification et est prise en compte sans que l’étudiant puisse voir l’ancienne ligne. Les adresses affichées sont des exemples fictifs, aucune activation institutionnelle.

| Étudiants | Créer un étudiant | Validation |
| :---: | :---: | :---: |
| <img src="docs/captures-demo/admin-students.png" alt="Étudiants" width="215"> | <img src="docs/captures-demo/admin-student-form.png" alt="Créer un étudiant" width="215"> | <img src="docs/captures-demo/admin-student-submit.png" alt="Validation" width="215"> |
| Deux comptes fictifs au nouveau domaine. | Adresse de saisie @mundiapolis.ma et matricule. | Trajet attribué, mot de passe initial et bouton Enregistrer ; formulaire non soumis. |

### 9. Réclamations et annonces administratives
Le service traite les dossiers et répond au propriétaire ; une annonce peut être enregistrée en brouillon ou publiée vers une ligne ou tout le réseau. Les formulaires capturés ici sont des exemples non soumis.

| Réclamations | Traitement du dossier | Annonces |
| :---: | :---: | :---: |
| <img src="docs/captures-demo/admin-complaints.png" alt="Réclamations" width="215"> | <img src="docs/captures-demo/admin-complaint-form.png" alt="Traitement du dossier" width="215"> | <img src="docs/captures-demo/admin-announcements.png" alt="Annonces" width="215"> |
| Recherche, statuts, dossiers et traitement. | Statut, réponse et envoi. | Liste des brouillons et publications. |

| Nouvelle annonce |
| :---: |
| <img src="docs/captures-demo/admin-announcement-form.png" alt="Nouvelle annonce" width="215"> |
| Titre, audience, message, niveau et publication. |

### 10. API REST et documentation Swagger
FastAPI expose la documentation interactive OpenAPI. Les routes authentifiées acceptent un jeton Bearer et contrôlent les permissions selon le rôle.

<img src="docs/captures-demo/api-swagger.png" alt="Documentation API Swagger MUNDIABUS" width="900">


## Fonctionnalités principales

| Étudiant | Administration |
| --- | --- |
| Authentification personnelle et accès à son trajet | Tableau de bord des ressources |
| Consultation des arrêts et horaires | CRUD lignes, arrêts, horaires, bus et annonces |
| Carte et simulation selon plage horaire | Création de compte et changement d'affectation |
| Occupation fictive et places libres | Traitement des réclamations et annonces |
| Notifications, réclamations et profil | Démarrage / arrêt de simulation partagée |
| Consultation hors connexion des données autorisées | Validation et confirmation des changements |

## Architecture technique

```mermaid
flowchart TD
    U["Étudiant / Administrateur"] --> M["React Native · Expo · TypeScript"]
    M -->|"REST JSON · Bearer JWT"| A["FastAPI · Pydantic"]
    A --> S["Services métier · contrôle d'accès"]
    S --> O["SQLAlchemy ORM"]
    O --> DB[("PostgreSQL")]
    AL["Alembic · migrations"] --> DB
    M --> C["SecureStore / cache par compte"]
```

- **Mobile** : React Native, Expo SDK 58, Expo Router, TypeScript et composants UI partagés.
- **Backend** : FastAPI, Pydantic, Argon2id, JWT HS256, SQLAlchemy.
- **Base** : PostgreSQL, migrations Alembic, clés étrangères, contraintes et transactions.
- **Tests** : Pytest sur SQLite et PostgreSQL, Jest, Playwright.
- **Mise en service** : scripts Windows et Docker Compose fournis ; qualité et exports exécutés localement, sans prétendre à un pipeline CI/CD distant.

## Organisation du dépôt

```text
MUNDIABUS/
├── backend/          # API FastAPI, services, modèles, tests, migrations
├── mobile/           # Application Expo React Native et tests
├── database/         # Éléments de base de données
├── scripts/          # Configuration locale et démarrage
├── docs/             # Architecture, règles, validation, captures
│   ├── captures-demo/
│   └── livrables/    # Rapport PDF et présentation 3D V5
├── references/       # Maquettes et dossier de conception
├── docker-compose.yml
└── README.md
```

## Sécurité et intégrité

- **Authentification** : Argon2id et JWT à durée limitée ; la déconnexion révoque la session.
- **Autorisation** : rôle et affectation vérifiés par le serveur ; l'étudiant ne peut pas consulter un autre trajet (404).
- **Cache** : séparé par compte et affectation ; jeton mobile dans SecureStore, jeton navigateur en mémoire.
- **Règles métier** : capacité positive, occupation dans les limites, horaires cohérents, arrêt ordonné et opérations sensibles confirmées.
- Les secrets, fichiers .env réels, bases locales, dépendances et clés privées ne sont pas publiés.

## Résultats de validation finale (30/12/2026)

| Suite | Résultat |
| --- | :---: |
| Pytest avec SQLite | 40/40 |
| Pytest avec PostgreSQL | 40/40 |
| Jest (6 suites mobile) | 32/32 |
| Playwright (parcours navigateur) | 6/6 |
| TypeScript + ESLint | Réussis |
| Alembic check | Aucun écart |
| Export Expo Android | Bundle compilé, non signé |

La même suite de 40 tests API a été exécutée sur deux moteurs. Six scénarios intégrés : parcours étudiant, CRUD admin, récupération simulée du mot de passe, simulation partagée, horaires GPS, affectation et occupation. Le test de migration des comptes fictifs confirme la conservation des IDs et affectations. La validation sur téléphone physique reste à faire.

## Récupérer le projet

```powershell
git clone https://github.com/MOUNIM05/MUNDIABUS.git
cd MUNDIABUS
```

Le dépôt est public : le clonage en lecture est accessible sans invitation. Les instructions détaillées de démarrage et les comptes fictifs suivent.

---

Application universitaire de transport : Expo / React Native / TypeScript,
FastAPI, SQLAlchemy, Alembic et PostgreSQL. Données et positions GPS fictives.

## Démarrage sur Windows

Depuis la racine, avec Python 3.10+ et PostgreSQL 18 installés :

Dans le workspace déjà préparé, lancer directement `./scripts/start-api.ps1`,
puis `npm start` depuis `mobile` dans un second terminal.

```powershell
python -m venv .venv
.venv/Scripts/python.exe -m pip install -r backend/requirements.txt
.venv/Scripts/python.exe scripts/init-local.py
```

`init-local.py` génère les secrets locaux sans écraser un `.env` existant.
Pour le cluster de développement déjà présent dans ce workspace :

```powershell
& 'C:/Program Files/PostgreSQL/18/bin/pg_ctl.exe' -D .local/postgres/data -l .local/postgres/server.log -o '-p 55432 -h 127.0.0.1' start
.venv/Scripts/python.exe scripts/setup-db.py
Set-Location backend
../.venv/Scripts/python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

Sur une installation neuve sans cluster :

```powershell
& 'C:/Program Files/PostgreSQL/18/bin/initdb.exe' -D .local/postgres/data -U mundia --auth=scram-sha-256 --pwfile=.local/postgres/password.txt --encoding=UTF8 --locale=C
```

Lancer ensuite `pg_ctl` et `setup-db.py` comme ci-dessus. Ne pas lancer
`initdb` sur un cluster existant. `setup-db.py` crée la base absente,
applique les migrations et ajoute les données de démonstration de façon idempotente.

Dans un second terminal :

```powershell
Set-Location mobile
npm ci
npm start
```

La prévisualisation web utilise `http://localhost:8000/api` par défaut.
Pour le téléphone, créer `mobile/.env` à partir de `mobile/.env.example` et
remplacer l’IP par l’IPv4 LAN du PC. PC et téléphone doivent être sur le même Wi-Fi.
Le tunnel Expo transporte le bundle, pas l’API. Le pare-feu doit autoriser le port
8000 sur le réseau privé. Relancer Expo après un changement de variable publique.

Autre installation possible avec le moteur Docker actif :

```powershell
docker compose up --build
```

Ne pas lancer PostgreSQL natif et Docker sur le port 55432 simultanément.
API : <http://localhost:8000/docs> ; diagnostic : <http://localhost:8000/health>.

## Comptes de démonstration

Mot de passe commun : `Campus2026!`.

| Espace | Adresse |
| --- | --- |
| Étudiant | sara.bennani@mundiapolis.ma |
| Étudiant (confidentialité) | yassine.amrani@mundiapolis.ma |
| Administration | admin@transport.demo.ma |

Les adresses @mundiapolis.ma sont des identifiants fictifs locaux : aucun SSO institutionnel ni e-mail réel. Choisir l’espace correspondant sur la connexion. Le serveur contrôle les droits.
Le bouton « Remplir le compte démo » renseigne l'adresse et le mot de passe de
l'espace sélectionné ; cliquer ensuite sur « Se connecter ».

## Fonctionnement

- Étudiant : compte personnel, trajet unique attribué, arrêts et horaires du trajet,
  départ à venir, favoris de sa propre ligne, notifications, réclamations et réponses.
  Le serveur interdit l’accès direct aux autres lignes (404), même en modifiant l’URL.
- Administration : indicateurs calculés, création/modification/suppression des
  lignes, arrêts, horaires, bus et annonces ; création de comptes étudiants,
  changement de trajet et traitement des réclamations. Le changement de ligne
  prend effet côté serveur immédiatement et actualise l’écran connecté en ligne.
- Occupation fictive des bus : l’administration indique le nombre de passagers
  (facultatif), entre 0 et la capacité ; affichage du nombre de places libres
  ou COMPLET dans le GPS. Un nombre inconnu n’est pas inventé.
- Le GPS étudiant est ouvert de 06h à 09h (aller) et de 16h à 19h (retour), en heure locale Casablanca. De 09h à 16h, un message d'encouragement remplace la carte ; de 19h à 06h, service fermé. Pendant l'ouverture, la position est une estimation fondée sur les horaires réels de démonstration, ou la simulation manuelle active ; le trajet retour inverse les arrêts. Aucun trafic/GPS réel n'est mesuré. Carte avec fond OpenStreetMap disponible, tracé indicatif, arrêts, bus animé et contrôles de zoom/recentrage ; fond schématique de secours. Entre deux départs, une animation fictive explicitement marquée « bus démo » illustre le trajet. Voir [carte du soir](docs/captures-gps/gps-soir.png), [carte du matin](docs/captures-gps/gps-matin.png) et [temps des cours](docs/captures-gps/gps-cours.png).
- La simulation de 120 secondes se partage entre les comptes et se relit toutes
  les cinq secondes. Il s’agit d’une simulation sur une carte, sans GPS réel.
- Les lectures de lignes et horaires sont mises en cache par compte. Hors réseau,
  le cache déjà consulté reste lisible et la simulation est suspendue. Sur mobile,
  le profil minimal et la date d’expiration sont conservés dans SecureStore pour
  rouvrir le cache avant expiration de la session. Le navigateur garde le jeton
  uniquement en mémoire ; son rechargement demande une nouvelle connexion.
- Les confirmations de succès suivent la réponse de l’API. Les erreurs conservent
  la saisie. Les suppressions et modifications d’administration sont confirmées.
- La récupération du mot de passe est une simulation sans envoi d’e-mail.

## Vérifications

```powershell
Set-Location backend
../.venv/Scripts/python.exe -m pytest -q
$env:MUNDIABUS_TEST_POSTGRES='1'
../.venv/Scripts/python.exe -m pytest -q
../.venv/Scripts/python.exe -m alembic check
Set-Location ../mobile
npm test -- --runInBand
npm run typecheck
npm run lint
npm run export:web
npm run export:android
```

Les tests PostgreSQL créent un schéma temporaire distinct par test et le retirent
ensuite ; ils n’effacent pas les données de démonstration. Sans la variable, les
tests API utilisent SQLite en mémoire avec les clés étrangères activées.

Pour les parcours dans le navigateur, démarrer API et Expo sur les ports 8000
et 8081, puis exécuter `npm run test:integration` depuis `mobile`. Les tests
utilisent Edge sans fenêtre sur Windows. Sur les autres systèmes, installer
Chromium avec `npx playwright install chromium`. `PLAYWRIGHT_CHANNEL` permet de
choisir un autre navigateur installé. Les captures sont dans `tmp/validation`.
Ces tests créent une ligne temporaire puis la suppriment ; ils consultent aussi
les données de démonstration et simulent une coupure réseau.

La collection [Postman](docs/MUNDIABUS.postman_collection.json) permet également
de consulter l’API. Les logins mettent à jour la variable `token` de la collection.

Voir [le guide de démonstration](docs/DEMONSTRATION.md), [l’architecture](docs/ARCHITECTURE.md),
[la correspondance des 54 maquettes](docs/SCREEN_MAPPING.md) et [le suivi](TASKS.md).
Le rapport original RG01–RG20 est disponible dans `references/MUNDIABUS.pdf`. Voir [la matrice de conformité](docs/CONFORMITE_RG.md). La validation sur téléphone physique reste à effectuer.

Les exports sont générés dans `mobile/web-build` et `mobile/android-build`.
Le second est un bundle Hermes, pas un APK. Les résultats et limites de validation
sont détaillés dans [VALIDATION.md](docs/VALIDATION.md).


### Port de test alternatif

Si 8081 est occupé, configurez `$env:MUNDIABUS_WEB_URL="http://localhost:8082"` en PowerShell. Le serveur web de test et le navigateur utilisent le même port. Voir `docs/LIVRABLE_02.md`.
