# MUNDIABUS · application mobile

Le guide complet est dans [README.md à la racine](../README.md).

```powershell
npm ci
npm start
```

L'API FastAPI doit être démarrée séparément avec `scripts/start-api.ps1`
depuis la racine. Sur téléphone, renseigner `EXPO_PUBLIC_API_URL` dans `.env`
avec l'IPv4 LAN du PC, comme dans [.env.example](.env.example).

Comptes fictifs : `sara.bennani@etudiant.demo.ma` et `admin@transport.demo.ma`.
Mot de passe : `Campus2026!`. Choisir le rôle correspondant à la connexion.

```powershell
npm test
npm run typecheck
npm run lint
npm run test:integration
npm run export:web
npm run export:android
```

Les parcours navigateur attendent l'API sur le port 8000. Playwright utilise
le serveur Expo existant sur 8081 ou le démarre, et lance Edge sans fenêtre sur
Windows. Les captures sont dans `../tmp/validation`.

L'export web se trouve dans `web-build`, le bundle Hermes Android dans
`android-build`. Le bundle Android ne constitue pas un APK installé sur téléphone.
Les essais physiques restent nécessaires.

Routes : `src/app/student`, `src/app/admin`, authentification à la racine.
Composants partagés dans `src/components`, tokens dans `src/theme`, accès API
dans `src/services`. La carte et la récupération du mot de passe sont simulées.
