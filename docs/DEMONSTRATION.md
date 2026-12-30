# Démonstration et soutenance

## Déroulé conseillé

1. Démarrer PostgreSQL, appliquer `scripts/setup-db.py`, lancer FastAPI et Expo.
2. Se connecter comme Sara. Montrer le prochain départ, une ligne, ses arrêts,
   les favoris, les horaires aller/retour et un jour sans service.
3. Ouvrir une nouvelle réclamation, saisir une date passée, un objet et une
   description. Envoyer et relever la référence réellement retournée par l’API.
4. Ouvrir un second navigateur ou une seconde fenêtre privée comme administrateur.
   Montrer les indicateurs, ouvrir le nouveau dossier et répondre avec statut
   « En cours » ou « Traitée ». Revenir sur les notifications de Sara, ouvrir
   la réponse et constater le marquage comme lu.
5. Créer une annonce en brouillon. Vérifier son absence côté étudiant, puis la
   publier. Une annonce de ligne vise les étudiants autorisés pour cette ligne.
6. Démarrer une simulation L01 / MB-01 et consulter la même ligne côté étudiant pendant une plage de service. De 09h à 16h, expliquer l’écran des cours.
   Les deux comptes voient la progression calculée par le serveur. Arrêter.
7. Créer L99 sans bus ; constater zéro arrêt. Ajouter deux arrêts ordonnés.
   Affecter un bus libre dans sa fiche, puis créer un horaire. Tester une arrivée
   antérieure au départ et un conflit de bus : le serveur rejette ces saisies.
8. Supprimer la ligne de test après confirmation. Ses arrêts et horaires
   disparaissent ; les indicateurs sont recalculés. Les dossiers historiques
   restent présents sans association à la ligne supprimée.
9. Après avoir consulté lignes et horaires, couper la connexion à l’API et
   rouvrir ces pages : cache daté et lecture seule. Rétablir la connexion et
   appuyer sur « Réessayer ». Ne pas présenter le cache comme une donnée à jour.
10. Montrer la déconnexion et la récupération de mot de passe simulée.

## Questions de soutenance

| Question | Élément de réponse |
| --- | --- |
| Pourquoi une API commune ? | Une seule source de données relie les mutations administratives aux lectures des étudiants. |
| Où sont contrôlés les rôles ? | Dépendances FastAPI `CurrentUser` et `AdminUser`, complétées par les layouts mobiles. Le rôle envoyé par un client n’est jamais une autorisation. |
| Comment une déconnexion prend-elle effet ? | Révocation de `AuthSession`, suppression du stockage local, puis vérification de la session à chaque requête. |
| Pourquoi garder les migrations ? | Alembic rend le schéma reproductible. `alembic check` compare le modèle à la base. |
| Comment éviter un doublon de code ? | Validations de saisie et contraintes uniques PostgreSQL ; conflit HTTP 409 et transaction annulée. |
| Comment garder les arrêts ordonnés ? | Verrouillage de la ligne et renumérotation en deux passes pour respecter la contrainte unique ligne/position. |
| Comment protéger les dossiers ? | Filtrage par propriétaire pour l’étudiant et contrôle d’accès sur chaque détail ; un autre étudiant reçoit 404. |
| Comment gérer les horaires incompatibles ? | Arrivée après départ, jours valides, bus disponible de la bonne ligne, contrôle des créneaux sous verrou du bus. |
| Pourquoi ne pas utiliser un GPS réel ? | Le périmètre est une démonstration : interpolation entre coordonnées fictives, sans capteur ni permission de localisation. |
| Que contient le cache ? | Seulement les lignes, leurs arrêts et les horaires consultés, avec date de synchronisation et séparation par compte/rôle. |
| Comment prouver le fonctionnement ? | Pytest sur SQLite et PostgreSQL, tests mobiles, vérification TypeScript/lint/export et scénarios avec deux comptes. |
| Quelles limites restent-elles ? | Rapport RG01–RG20 audité ; contrôle physique iOS/Android à réaliser. GPS et occupation fictifs, pas de SMS ni e-mail réels. |

## Validation physique à réaliser

- Tester les zones sûres, clavier, retour Android et lisibilité sur iOS/Android.
- Vérifier l’accès API via l’adresse LAN et les permissions du réseau privé.
- Parcourir les formulaires longs, les modales et les notifications.
- Vérifier SecureStore, reconnexion, expiration et cache après redémarrage hors ligne.
- Comparer les rendus aux 54 références ; relever les écarts visuels restants.
