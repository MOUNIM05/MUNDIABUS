# Galerie complète des captures MUNDIABUS

[Retour au README](../README.md)

Captures authentiques du 30 décembre 2026 après la mise à jour du domaine étudiant. Les captures mobiles sont prises dans Edge (390 × 844) à partir de l’application réellement développée. Aucun écran n’est généré artificiellement ; aucune donnée personnelle réelle ni compte institutionnel n’est utilisé.

### 1. Authentification et espace personnel
L’étudiant se connecte avec un identifiant fictif au format @mundiapolis.ma ; l’API vérifie le mot de passe, la session et le rôle. Les comptes ne sont pas des comptes institutionnels réels. Le profil présente le trajet attribué.

| Connexion étudiant | Accueil | Profil |
| :---: | :---: | :---: |
| <img src="captures-demo/student-login.png" alt="Connexion étudiant" width="215"> | <img src="captures-demo/student-home.png" alt="Accueil" width="215"> | <img src="captures-demo/student-profile.png" alt="Profil" width="215"> |
| Adresse @mundiapolis.ma ; champ mot de passe masqué. | Prochain départ, destination, annonce et carte. | Compte, email, filière, trajet et déconnexion. |

### 2. Trajet, horaires et fonctionnement hors connexion
L’itinéraire autorisé vient du backend et les arrêts sont ordonnés. Les horaires sont filtrables par jour et sens. Le cache local ne contient que les données de trajet déjà consultées ; il reste séparé par compte.

| Itinéraire | Horaires | Hors connexion |
| :---: | :---: | :---: |
| <img src="captures-demo/student-line.png" alt="Itinéraire" width="215"> | <img src="captures-demo/student-schedules.png" alt="Horaires" width="215"> | <img src="captures-demo/student-offline.png" alt="Hors connexion" width="215"> |
| Arrêts, horaires et accès GPS. | Départs et arrivées, aller/retour, jours. | Dernières données disponibles et GPS suspendu. |

### 3. GPS simulé et temporalité
Heure locale de Casablanca : 06h–09h aller, 09h–16h message des cours, 16h–19h retour, 19h–06h fermeture. OpenStreetMap si disponible et fond schématique de secours. Les bus sont animés sur un trajet fictif.

| GPS matin | Temps des cours | GPS soir |
| :---: | :---: | :---: |
| <img src="captures-demo/gps-matin.png" alt="GPS matin" width="215"> | <img src="captures-demo/gps-cours.png" alt="Temps des cours" width="215"> | <img src="captures-demo/gps-soir.png" alt="GPS soir" width="215"> |
| Carte et départ vers campus. | Carte remplacée par le message. | Simulation de retour. |

### 4. Simulation partagée et occupation
L’administration peut lancer ou arrêter une simulation partagée. Le nombre de places est calculé à partir de la capacité et des passagers renseignés. Exemple de recette : 48/48 sur L01, puis 19/48 sur L02, soit 29 places libres.

| Simulation partagée | L01 : complet | L02 : réaffectation |
| :---: | :---: | :---: |
| <img src="captures-demo/student-simulation.png" alt="Simulation partagée" width="215"> | <img src="captures-demo/student-bus-full.png" alt="L01 : complet" width="215"> | <img src="captures-demo/student-reassigned.png" alt="L02 : réaffectation" width="215"> |
| Marqueur animé, arrêts et estimation. | 48 passagers / 48 places. | 29 places libres ; ancien trajet inaccessible. |

### 5. Communication étudiant
Les notifications sont filtrées selon le compte. Un étudiant consulte ses réclamations, peut envoyer une demande et recevoir une réponse du service transport. Le dossier et les données restent privés.

| Notifications | Mes réclamations | Formulaire |
| :---: | :---: | :---: |
| <img src="captures-demo/student-notifications.png" alt="Notifications" width="215"> | <img src="captures-demo/student-complaints.png" alt="Mes réclamations" width="215"> | <img src="captures-demo/student-complaint-form.png" alt="Formulaire" width="215"> |
| Annonce de bienvenue et réponse à une réclamation. | Historique et statuts. | Catégorie, ligne, date, objet et description. |

| Validation du formulaire |
| :---: |
| <img src="captures-demo/student-complaint-submit.png" alt="Validation du formulaire" width="215"> |
| Exemple de saisie non soumis. |

### 6. Authentification et administration
Le tableau de bord calcule les indicateurs du réseau. La gestion passe par des routes et formulaires réservés au rôle ADMIN ; aucune mutation sans permission serveur.

| Connexion administration | Tableau de bord | Lignes |
| :---: | :---: | :---: |
| <img src="captures-demo/admin-login.png" alt="Connexion administration" width="215"> | <img src="captures-demo/admin-dashboard.png" alt="Tableau de bord" width="215"> | <img src="captures-demo/admin-lines.png" alt="Lignes" width="215"> |
| Compte local fictif du service transport. | Lignes, bus, départs, dossiers et navigation. | Liste, recherche, statut et création. |

| Créer une ligne |
| :---: |
| <img src="captures-demo/admin-line-form.png" alt="Créer une ligne" width="215"> |
| Code, nom, terminus, bus et statut. |

### 7. Gestion opérationnelle
L’administration gère les arrêts avec leur ordre, les horaires par jours/sens, les bus par disponibilité et capacité. Les contraintes métiers sont validées dans l’API et la base.

| Arrêts | Horaires | Bus |
| :---: | :---: | :---: |
| <img src="captures-demo/admin-stops.png" alt="Arrêts" width="215"> | <img src="captures-demo/admin-schedules.png" alt="Horaires" width="215"> | <img src="captures-demo/admin-buses.png" alt="Bus" width="215"> |
| Ligne, ordre de passage et création. | Gestion des départs et arrivées. | Disponibilité, capacité, occupation et maintenance. |

### 8. Comptes et affectation des étudiants
Création du compte, matricule, filière et ligne active. La nouvelle affectation produit une notification et est prise en compte sans que l’étudiant puisse voir l’ancienne ligne. Les adresses affichées sont des exemples fictifs, aucune activation institutionnelle.

| Étudiants | Créer un étudiant | Validation |
| :---: | :---: | :---: |
| <img src="captures-demo/admin-students.png" alt="Étudiants" width="215"> | <img src="captures-demo/admin-student-form.png" alt="Créer un étudiant" width="215"> | <img src="captures-demo/admin-student-submit.png" alt="Validation" width="215"> |
| Deux comptes fictifs au nouveau domaine. | Adresse de saisie @mundiapolis.ma et matricule. | Trajet attribué, mot de passe initial et bouton Enregistrer ; formulaire non soumis. |

### 9. Réclamations et annonces administratives
Le service traite les dossiers et répond au propriétaire ; une annonce peut être enregistrée en brouillon ou publiée vers une ligne ou tout le réseau. Les formulaires capturés ici sont des exemples non soumis.

| Réclamations | Traitement du dossier | Annonces |
| :---: | :---: | :---: |
| <img src="captures-demo/admin-complaints.png" alt="Réclamations" width="215"> | <img src="captures-demo/admin-complaint-form.png" alt="Traitement du dossier" width="215"> | <img src="captures-demo/admin-announcements.png" alt="Annonces" width="215"> |
| Recherche, statuts, dossiers et traitement. | Statut, réponse et envoi. | Liste des brouillons et publications. |

| Nouvelle annonce |
| :---: |
| <img src="captures-demo/admin-announcement-form.png" alt="Nouvelle annonce" width="215"> |
| Titre, audience, message, niveau et publication. |

### 10. API REST et documentation Swagger
FastAPI expose la documentation interactive OpenAPI. Les routes authentifiées acceptent un jeton Bearer et contrôlent les permissions selon le rôle.

<img src="captures-demo/api-swagger.png" alt="Documentation API Swagger MUNDIABUS" width="900">
