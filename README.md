# MUNDIABUS — Application mobile de transport universitaire

**Abdelmounim Maani & Oussama Laqsour** · 2A Cycle Ingénieur Informatique · Université Mundiapolis · 2026–2027
Encadrante : Mme Samar Mouchawrab

MUNDIABUS centralise les informations de transport du campus : trajets attribués, arrêts, horaires, simulation GPS, occupation fictive du bus et communication avec le service transport. L'espace administration permet de gérer les ressources et les comptes étudiants.

> Version finale du 30 décembre 2026. Les données, positions et occupations sont fictives : aucun GPS ni trafic réel n'est mesuré. Application académique, non déployée en production.

## Livrables et documentation

| Document | Description |
| --- | --- |
| [Rapport technique final (PDF, 23 pages)](docs/livrables/MUNDIABUS_RAPPORT_TECHNIQUE.pdf) | Spécification, planification, architecture, UML, réalisation, sécurité, tests et démonstration |
| [Présentation 3D V4 (PowerPoint, 24 slides)](docs/livrables/MUNDIABUS_PRESENTATION_3D_V4.pptx) | Présentation avec transitions et notes orales |
| [Présentation 3D V4 (PDF)](docs/livrables/MUNDIABUS_PRESENTATION_3D_V4.pdf) | Support de lecture et de secours |
| [Soutenance HTML interactive V4](docs/livrables/MUNDIABUS_SOUTENANCE_3D_V4.html) | Téléchargez le fichier puis ouvrez-le localement dans Chrome/Edge : sommaire cliquable, animations, zoom des captures et notes, sans Internet |
| [Dossier initial de conception (PDF)](references/MUNDIABUS.pdf) | Livrable 01 : 54 écrans Figma et règles de gestion |
| [Architecture](docs/ARCHITECTURE.md) · [Conformité RG01–RG20](docs/CONFORMITE_RG.md) | Modèle de données, règles et preuves |
| [Validation](docs/VALIDATION.md) · [Guide de démonstration](docs/DEMONSTRATION.md) | Tests, scénarios, instructions et limites |

## Aperçu de l'application

Captures réelles du projet développé, prises le 30 décembre 2026 dans Edge au format mobile (390 × 844). Les comptes et horaires affichés sont des données de démonstration.

### Parcours étudiant

| Accueil personnel | Trajet attribué | Hors connexion |
| :---: | :---: | :---: |
| <img src="docs/captures-demo/student-home.png" alt="Accueil étudiant" width="220"> | <img src="docs/captures-demo/student-line.png" alt="Itinéraire et arrêts" width="220"> | <img src="docs/captures-demo/student-offline.png" alt="Mode hors connexion" width="220"> |
| Prochain départ, annonce, accès au GPS | Arrêts ordonnés, horaires et carte | Cache des informations autorisées ; GPS suspendu |

### GPS simulé

| 06h–09h : matin | 09h–16h : cours | 16h–19h : soir |
| :---: | :---: | :---: |
| <img src="docs/captures-demo/gps-matin.png" alt="Simulation GPS du matin" width="220"> | <img src="docs/captures-demo/gps-cours.png" alt="Message pendant les cours" width="220"> | <img src="docs/captures-demo/gps-soir.png" alt="Simulation GPS du soir" width="220"> |

Service fermé de 19h à 06h. Carte OpenStreetMap si disponible, fond schématique de secours. Le déplacement est calculé à partir d'horaires fictifs ou d'une simulation manuelle.

### Administration, affectation et occupation

| Tableau de bord | Gestion des comptes | Bus complet | Après réaffectation |
| :---: | :---: | :---: | :---: |
| <img src="docs/captures-demo/admin-dashboard.png" alt="Tableau de bord administrateur" width="170"> | <img src="docs/captures-demo/admin-students.png" alt="Gestion des étudiants" width="170"> | <img src="docs/captures-demo/student-bus-full.png" alt="48 passagers sur 48" width="170"> | <img src="docs/captures-demo/student-reassigned.png" alt="29 places libres après réaffectation" width="170"> |
| Gestion du réseau | Création et attribution du trajet | L01 : 48/48, COMPLET | L02 : 19/48, 29 places libres |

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
│   └── livrables/    # Rapport PDF et présentation 3D V4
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

## Résultats de validation (30/12/2026)

| Suite | Résultat |
| --- | :---: |
| Pytest avec SQLite | 39/39 |
| Pytest avec PostgreSQL | 39/39 |
| Jest (6 suites mobile) | 32/32 |
| Playwright (parcours navigateur) | 6/6 |
| TypeScript + ESLint | Réussis |
| Alembic check | Aucun écart |
| Export Expo Android | Bundle compilé, non signé |

La même suite de 39 tests API a été exécutée sur deux moteurs. Six scénarios intégrés : parcours étudiant, CRUD admin, récupération simulée du mot de passe, simulation partagée, horaires GPS, affectation et occupation. La validation sur téléphone physique reste à faire.

## Récupérer le projet

```powershell
git clone https://github.com/MOUNIM05/MUNDIABUS.git
cd MUNDIABUS
```

Le dépôt est privé : utiliser un compte GitHub autorisé. Les instructions détaillées de démarrage et les comptes fictifs suivent.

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
| Étudiant | sara.bennani@etudiant.demo.ma |
| Étudiant (confidentialité) | yassine.amrani@etudiant.demo.ma |
| Administration | admin@transport.demo.ma |

Choisir l’espace correspondant sur la connexion. Le serveur contrôle les droits.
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
