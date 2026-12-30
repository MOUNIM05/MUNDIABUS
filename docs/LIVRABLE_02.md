# MUNDIABUS — Livrable 02

**Abdelmounim Maani, Oussama Laqsour** — 2A CI informatique, Université Mundiapolis, 2026–2027. Encadrante : Mme Samar Mouchawrab. Remise du code de l'application mobile et de la présentation.

## Périmètre développé
- Étudiant : authentification, trajet personnel, horaires, carte de simulation, occupation fictive, réclamations et notifications, cache hors connexion.
- Administration : tableau de bord, lignes, arrêts, horaires, bus, comptes étudiants et affectation, réclamations, annonces, simulation partagée.
- L'accès aux trajets, dossiers et annonces est vérifié côté serveur. Service GPS simulé : 06h–09h et 16h–19h (Casablanca). De 09h à 16h, l'écran des cours remplace la carte ; la nuit, service fermé.

## Démarrage
Suivre `README.md` pour installer les dépendances. `scripts/init-local.py` génère la configuration locale ; `scripts/setup-db.py` prépare PostgreSQL, les migrations et les données fictives. Démarrer FastAPI et `npm start` depuis `mobile`. Le README présente les comptes fictifs. Les vrais fichiers `.env`, la base locale et les dépendances installées ne sont pas inclus ; les modèles `.env.example` sont fournis.

## Résultats du 30/12/2026
| Contrôle | Résultat |
|---|---|
| Pytest SQLite | 40/40 |
| Pytest PostgreSQL | 40/40 |
| Alembic check | Aucun écart |
| Jest | 32/32, 6 suites |
| TypeScript et ESLint | Réussis |
| Playwright Edge (390×844) | 6/6 |
| API `/health` | HTTP 200, base OK |
| Export Expo Android | Réussi (bundle Hermes 3,5 Mo), non signé |

Voir `docs/VALIDATION.md`, `docs/CONFORMITE_RG.md`, `docs/ARCHITECTURE.md` et les captures réelles dans `docs/captures-demo/`. Le rapport initial et les maquettes Figma sont conservés dans `references/`.

## Limites
Les positions, horaires, comptes et passagers sont fictifs. Aucun GPS ni trafic réel n'est mesuré. Le test sur téléphone physique n'a pas été réalisé ; l'interface mobile a été testée dans Edge à 390×844. Aucun APK/IPA signé n'est revendiqué. Un déploiement réel exige HTTPS et une validation complémentaire de sécurité et d'accessibilité.

## Actualisation : 31 captures et domaine étudiant
Les identifiants étudiants fictifs utilisent @mundiapolis.ma. Il n’existe pas de connexion SSO à l’université ni d’e-mail réel. Les deux comptes de démonstration historiques ont été migrés avec conservation de leurs identifiants.
