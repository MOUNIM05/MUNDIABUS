# Conformité aux règles de gestion – 28 décembre 2026

Source : rapport de conception MUNDIABUS remis le 8 décembre, pages 10–13,
copie originale vérifiée dans `references/MUNDIABUS.pdf`. Les 54 écrans du
fichier Figma sont présents et reliés par 220 actions de navigation, sans
destination absente. L'audit ci-dessous porte sur le code courant ; il ne
remplace pas un essai visuel sur un téléphone physique.

| Règle | Mise en œuvre | Preuve |
|---|---|---|
| RG01 – espaces distincts | Layouts étudiant/admin et dépendances API de rôle | Tests accès admin et mutations par étudiant : 401/403 |
| RG02 – e-mail valide | Validation mobile + EmailStr côté API | Jest validation ; nouveau test e-mail mal formé : 422 |
| RG03 – mot de passe masqué/visible | Champ secret et bouton révéler | Jest UI-kit |
| RG04 – rôle serveur | AdminUser, CurrentUser, session authentifiée | Tests API autorisations |
| RG05 – codes uniques | Contraintes uniques sur Line.code, Bus.code et plaque | CRUD ligne ; nouveau test doublon bus : 409 |
| RG06 – arrêt lié et ordre positif | FK, StopIn, réordonnancement transactionnel | Insertion/déplacement/suppression et ordre testé |
| RG07 – ligne/bus/horaire cohérents | FK, validation des heures, bus compatible et chevauchements | Tests horaires et maintenance |
| RG08 – bus en maintenance non affectable | BusIn, contraintes SQL et ready_bus | Tests existants d'horaire ; nouveau test affectation maintenance : 422 |
| RG09 – capacité entière positive | Pydantic int gt=0, contrainte SQL | Nouveaux tests capacité 0 ou négative : 422 |
| RG10 – suppression confirmée et horaires retirés | Paramètre confirmed, cascade horaires/arrêts, actualisation | Test 409 avant confirmation, 204 après, compteurs vérifiés ; réclamations historiques conservées |
| RG11 – réclamation complète, description max. 1 000 | ComplaintIn, date et ligne vérifiées | Nouveau test 1 000 caractères accepté / 1 001 refusé |
| RG12 – référence et trois états | REC- unique ; NEW, IN_PROGRESS, RESOLVED | Nouveau test transition réelle via API |
| RG13 – réponse visible étudiant | Consultation du dossier et notification | Test réponse admin puis GET étudiant |
| RG14 – confidentialité et traitement admin | complaint_access et AdminUser | Autre étudiant 404, traitement étudiant 403 |
| RG15 – brouillon ou publication ciblée/réseau | AnnouncementIn, audience et notifications | Tests audience ciblée et nouveau test réseau entier |
| RG16 – simulation fictive démarrable/arrêtable | SimulationScreen et service partagé | Tests API de démarrage, arrêt et garde itinéraire |
| RG17 – consultation cache hors connexion | useResource + ResourceState, état simulation suspendue | Tests Jest cache et refus serveur ; contrôle physique à compléter |
| RG18 – résultat vide et erreur récupérable | UI-kit et composants d'état, réinitialisation/retry | Implémentation vérifiée ; contrôle visuel web de certains états prévu |
| RG19 – récupération simulée | Endpoint générique sans envoi, écran confirmation | Test API simulated=true |
| RG20 – validation avant mutation, indicateurs actualisés | Confirmation de l'interface, validation Pydantic et dashboard calculé | Test suppression/compteurs ; Jest confirmations |

## Exécution récente

- API initiale : 33/33 SQLite et 33/33 PostgreSQL ; Alembic check sans écart.
- Quatre tests complémentaires dans `backend/tests/test_report_rules.py` :
  4/4 SQLite et 4/4 PostgreSQL. Total 37 cas API sur chacun des deux moteurs.
- Mobile : 21/21 Jest, TypeScript et ESLint réussis.
- Export web actuel recompilé avec succès ; 4/4 parcours Playwright réussis en 23,5 s. Téléphone physique non encore validé.

Le code et les données sont destinés à une démonstration académique.


## Dernière recette (30/12/2026)
40/40 tests API SQLite et 40/40 PostgreSQL ; 32/32 Jest ; 6/6 parcours navigateur. La nouvelle validation porte également sur la migration idempotente des identifiants fictifs étudiants au domaine @mundiapolis.ma, sans modification des règles d’accès.
