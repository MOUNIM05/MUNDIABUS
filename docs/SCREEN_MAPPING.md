# Correspondance des 54 maquettes

Chaque original est identifié par son numéro MB dans references/figma. Analyse
visuelle individuelle effectuée ; aucun original utilisé comme fond d'écran.
Les parcours ci-dessous sont désormais implémentés. Les routes
avec paramètres désignent des écrans réutilisés. Les états partagés ne nécessitent
pas une route publique distincte. L'état final vérifié est consigné plus bas.

| MB | Rôle et route / état | Composants et données | Interactions / destination | Validation et erreur |
|---|---|---|---|---|
| 01 | Démarrage `/` | Marque, rubans bleu/turquoise, titre, bouton | Découvrir → onboarding | Session en cours → accueil du rôle |
| 02 | Onboarding `/onboarding` 1 | Carte départ 07:40, arrivée 08:15, progression | Continuer → 03 ; passer → login | Données illustratives signalées |
| 03 | Onboarding 2 | Carte L01, Orangers, Al Amal, campus | Continuer → 04 ; passer → login | Aucun formulaire |
| 04 | Onboarding 3 | Bouclier, GPS fictif, progression | Commencer → login | Aucun GPS réel |
| 05 | `/login` étudiant | Marque, segments rôle, e-mail, mot de passe | Connexion → `/student` ; oubli → 41 | E-mail valide, champs requis, erreur API |
| 06 | Login invalide | Bordure rouge, aide e-mail, bouton désactivé | Correction → 05 | Validation avant envoi |
| 07 | Login mot de passe visible | Champ texte, œil, mêmes données | Masquer/afficher | Ne pas journaliser le mot de passe |
| 08 | `/student` accueil | Date, profil, prochain départ, carte sombre, annonce | Lignes, horaires, simulation, notifications | Chargement, départ absent, erreur/cache |
| 09 | `/student/lines` | Recherche, filtres, favoris, cartes L01–L03 | Carte → détail ; filtres → 39 | Aucun résultat ; réseau indisponible |
| 10 | `/student/lines/[id]` | Titre, métriques trajet, arrêts 1–6 | GPS → 12 ; horaires → 11 ; favori | Ligne inexistante, arrêts vides |
| 11 | `/student/schedules` | Sens, jours, heures de départ/arrivée | Changer jour/sens/ligne | Jour sans départ, cache périmé signalé |
| 12 | `/student/simulation` | Schéma carte, bus, prochain arrêt, ETA | Actualiser ; détails → 10 | Simulation arrêtée/hors connexion |
| 13 | `/student/notifications` | Toutes/non lues, cartes et dates | Ouvrir annonce → 42 ; dossier → 43 | Confidentialité, marquage lu confirmé |
| 14 | `/student/complaints` | Bouton création, dossiers, badges | Nouvelle → 15 ; dossier → 43 | Historique personnel seulement |
| 15 | `/student/complaints/new` | Catégorie, ligne, date, objet, description 1000 | Envoyer → 16 | Champs requis, date non future, erreurs API |
| 16 | `/student/success` réclamation | Carte verte, référence serveur, délai indicatif | Historique → 52 ; accueil → 08 | Réussite seulement après HTTP 201 |
| 17 | `/student/profile` | Profil fictif, matricule, menus, déconnexion | Dossiers, notifications, contact | Session effacée, contact explicitement fictif |
| 18 | `/admin` | Statistiques, raccourcis, navigation | CRUD, dossiers, annonces, GPS | Réservé ADMIN ; chiffres DB |
| 19 | `/admin/lines` | Création, recherche, statut, cartes | Créer → 47 ; modifier → 27 | Liste réelle, recherche vide |
| 20 | `/admin/stops` | Compteur, recherche, ordre, ligne | Créer → 48 ; modifier → 28 | Association et ordre valides |
| 21 | `/admin/schedules` | Départs, bus, jours, filtres | Créer → 49 ; modifier → 29 | Cohérence et conflits bus |
| 22 | `/admin/buses` | Compteurs, capacité, affectation, statut | Ajouter → 50 ; modifier → 30 | Maintenance, capacité positive |
| 23 | `/admin/complaints` | Dossiers, recherche, filtres de statut | Dossier → 31 | Accès ADMIN, aucun dossier |
| 24 | `/admin/announcements` | Publiées/brouillons, destinataires | Nouvelle → 32 ; modifier → formulaire | Brouillons invisibles aux étudiants |
| 25 | `/admin/simulation` arrêtée | Ligne/bus sélectionnés, carte, bouton démarrer | Choisir ; démarrer → 26 | Bus disponible, ligne active, arrêts suffisants |
| 26 | Simulation active | Carte sombre, progression, prochain arrêt | Arrêter → 25 | Progression serveur, pas de GPS réel |
| 27 | `/admin/lines/[id]` | Code, nom, terminus, bus, statut | Enregistrer → 44 ; supprimer → 33 | Code unique, bus valide |
| 28 | `/admin/stops/[id]` | Nom, ligne, ordre, latitude/longitude | Enregistrer → 44 ; supprimer | Coordonnées bornées, renumérotation |
| 29 | `/admin/schedules/[id]` | Ligne, heures, jours, bus | Enregistrer → 44 ; supprimer | Arrivée après départ ; maintenance refusée |
| 30 | `/admin/buses/[id]` | Identifiant, plaque fictive, capacité, ligne, statut | Enregistrer → 44 ; supprimer | Unicité, capacité, dépendances |
| 31 | `/admin/complaints/[id]` | Auteur démo, description, statut, réponse | Envoyer ; marquer traitée | Réponse requise pour traitement, notification |
| 32 | `/admin/announcements/new` | Titre, audience, niveau, message | Publier ; enregistrer brouillon | Titre/message requis, ligne existante |
| 33 | Confirmation suppression (modale) | Ressource et conséquences, bouton rouge | Confirmer → API → 46 ; annuler | Aucune mutation avant confirmation |
| 34 | Chargement partagé | Squelettes cartes, indicateur, boutons inactifs | Attente requête | Pas de double requête ni faux succès |
| 35 | Recherche vide | Recherche Marina, carte bleutée | Réinitialiser → liste | Message lié au filtre |
| 36 | Erreur service | Carte rose, message, bouton réessayer | Réessayer | Conserver saisie, afficher échec |
| 37 | Hors connexion | Carte jaune, dernière synchronisation | Réessayer ; consulter horaires cache | Lecture seule, simulation suspendue |
| 38 | Accès refusé | Carte bleutée, bouclier, explication | Retour accueil du rôle | Backend 403 et protection navigation |
| 39 | Filtres lignes (modale) | Direction, avant 08:00, actives | Appliquer ; réinitialiser | Combinaison avec recherche/favoris |
| 40 | `/login` administration | Segment ADMIN, formulaire | Connexion → 18 | Le serveur valide le rôle du compte |
| 41 | `/forgot-password` | Adresse e-mail, explication simulation | Envoyer → 54 ; login | Adresse valide, réponse non révélatrice |
| 42 | `/student/announcements/[id]` | Titre, ligne, date, message | Horaires ; notifications | Publication/audience vérifiées |
| 43 | `/student/complaints/[id]` | Référence, statut, réponse et date | Historique ; accueil | Uniquement propriétaire ou ADMIN |
| 44 | Confirmation modification (modale) | Récapitulatif, confirmer/retour | Confirmer → API → 45 | Serveur valide à nouveau |
| 45 | `/admin/success` | Titre succès, retour administration | Retour → 18 | Après transaction confirmée seulement |
| 46 | Liste lignes après suppression | Compteurs et ressources recalculés | Créer/modifier | Ne pas conserver ressources supprimées |
| 47 | `/admin/lines/new` | Code, nom, terminus, bus, statut | Créer → API | Champs requis, code unique |
| 48 | `/admin/stops/new` | Nom, ligne, ordre, coordonnées fictives | Créer → API | Ordre dans bornes du trajet |
| 49 | `/admin/schedules/new` | Ligne, départ/arrivée, jours, bus | Créer → API | Heures valides, bus compatible |
| 50 | `/admin/buses/new` | Code, plaque, capacité, ligne, disponibilité | Créer → API | Code/plaque uniques, capacité > 0 |
| 51 | Login ADMIN mot de passe visible | Œil, mot de passe texte | Masquer/afficher | Même authentification que 40 |
| 52 | Historique après envoi | Nouvelle référence dans liste, compteurs | Dossier → 43 | Relire API après création |
| 53 | Dashboard après suppression | Lignes/arrêts/départs recalculés | CRUD et GPS | Les chiffres des maquettes sont indicatifs |
| 54 | Oubli confirmé | Adresse, statut demande démo, bouton retour | Login | Aucun e-mail réel prétendu envoyé |

## Vérification finale
Les routes, composants et états partagés sont implémentés. Les collections
administratives utilisent `/admin/[resource]` et `/admin/[resource]/[id]`, avec
`new` pour la création. Le succès MB16 apparaît sur le détail de la réclamation
après création ; MB45 apparaît dans le formulaire administratif après transaction.
Les confirmations MB33/44 et états MB34–39 sont des composants réutilisés.

Les captures web 390 × 844 de l'accueil, du détail d'une ligne, du cache hors
connexion, du dashboard, du formulaire et de la simulation sont contrôlées dans
`tmp/validation`. Les tests de parcours vérifient les actions et échanges API.
Il ne s'agit pas d'une comparaison pixel par pixel des 54 captures. La comparaison
exhaustive et la validation visuelle sur un téléphone physique restent à effectuer.
