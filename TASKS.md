# MUNDIABUS — suivi réel

## Phase 1 — Audit et références
- [x] Inventorier le workspace, lire les instructions et le projet Expo existant.
- [x] Examiner individuellement les 54 captures (390 × 844).
- [x] Identifier acteurs, parcours et entités à partir du cahier des charges et des captures.
- [x] Rapport original retrouvé et comparé aux RG01–RG20 : voir docs/CONFORMITE_RG.md.
- [x] Créer la correspondance des écrans et documenter les divergences.

## Phases suivantes
- [x] 2. Architecture, tokens et composants du Design System.
- [x] 3. Modèle SQLAlchemy, migration Alembic, PostgreSQL, seed idempotent.
- [x] 4. API REST, authentification, droits et validations métier.
- [x] 5. Parcours étudiant et états des maquettes implémentés.
- [x] 6. CRUD administration, réclamations et annonces.
- [x] 7. Intégration API, cache hors connexion, simulation partagée.
- [ ] 8. Comparaison exhaustive des 54 rendus et contrôle sur téléphone. Échantillon web vérifié.
- [x] 9. Pytest, Jest/RNTL, TypeScript, lint, démarrage, collection Postman fournie.
- [x] 10. Documentation, démonstration, questions de soutenance.

## Conditions de clôture
- [x] Conformité fonctionnelle auditée contre le rapport et tests ciblés ajoutés. La vérification visuelle exhaustive et physique reste distincte.
- [ ] Validation sur téléphone physique effectuée par l'utilisateur.
- [x] Aucun test non exécuté présenté comme réussi.

## Reprise du 20 décembre 2026
Les routes étudiant et administration manquantes sont développées. Les formulaires
utilisent l'API, les succès suivent la transaction et les suppressions sont
confirmées. Les favoris et caches sont séparés par compte/rôle. Les annonces et
notifications respectent l'audience actuelle. Les simulations terminées ne bloquent
plus la maintenance, et un trajet actif interdit la modification de ses arrêts.

Vérifications : 33 tests API sur SQLite et PostgreSQL, 21 tests Jest/RNTL,
TypeScript et lint sans erreur. Les parcours navigateur sont documentés dans
`docs/VALIDATION.md`, avec les limites des contrôles visuels et physiques.

## Environnement constaté
Windows, Node 24.11.1, Python 3.10.11, Expo ~58.1.4, React 19.3, RN 0.88.2.
PostgreSQL 18 installé et service existant actif. Docker installé, moteur arrêté.
Le seul dépôt initial est mobile/.git, sans aucun commit. Il est remonté à la racine
pour versionner les livrables ensemble, sans effacer ni réécrire d'historique.
Les caches et données de développement supplémentaires sont placés sur F:.

## Reprise du 28 décembre 2026
Rapport original vérifié dans references/MUNDIABUS.pdf. 37 cas API réussis sur SQLite et PostgreSQL, 21 tests mobiles, TypeScript et ESLint réussis ; export web actuel recompilé. Voir docs/CONFORMITE_RG.md.
