# Audit de conception

Audit du 18 décembre 2026. Les 54 originaux de references/figma ont été consultés,
sans modification. Planches de lecture dérivées dans tmp/audit (non versionnées).
Le dossier references ne contient aucun PDF au moment de l'audit.

## Acteurs et données
STUDENT consulte les lignes, leurs arrêts ordonnés, les horaires, les annonces
publiées, ses notifications et ses propres réclamations. ADMIN gère le réseau,
les dossiers, les publications et la simulation. Le serveur détermine le rôle.
Entités : User, Line, Stop, Bus, Schedule, Complaint, Announcement, Notification,
Simulation ; favoris utilisateur-ligne et destinataires des annonces.
Flux : mobile → REST/JWT → services métier → SQLAlchemy/PostgreSQL ; mutations
administratives → nouvelles lectures étudiant ; publication/réponse → notification.

## Décisions et divergences
- Rapport absent : les règles ci-dessous sont celles du prompt, **pas une
  transcription des règles numérotées RG01–RG20 du rapport**. Cette correspondance
  est en attente du document.
- E-mails différents dans MB05, MB40, MB41, MB51 : comptes synthétiques sous
  etudiant.demo.ma et transport.demo.ma, noms fictifs de démonstration.
- MB33 annonce suppression ligne + horaires ; MB53 conserve 8 départs après
  suppression : les indicateurs seront recalculés réellement. La suppression
  retire arrêts et horaires, désaffecte bus et préserve l'historique des dossiers.
- MB47 affiche « 6 arrêts » sur une ligne neuve : compteur réel, initialement zéro.
- MB48 propose l'ordre 4 : insertion ordonnée et renumérotation des autres arrêts.
- MB18 montre « 15 arrêts » pour 6 + 5 + 4 : les points campus sont des arrêts
  associés à chaque trajet, donc 15 associations de passage distinctes.
- MB42 contient une annonce de novembre : conserver son texte comme donnée fictive,
  afficher les dates réellement stockées. Le prochain départ est calculé au jour
  et à l'heure Africa/Casablanca, pas figé au 16 novembre à 07:40.
- MB54 : confirmation explicitement simulée, aucun véritable e-mail envoyé.
- Les captures présentent des écrans de succès : ceux-ci ne sont affichés qu'après
  confirmation du serveur. Hors connexion : lecture du cache, simulation suspendue.
- Les coordonnées sont fictives. La carte est un schéma de trajet local ; aucun
  SDK cartographique payant, suivi GPS réel ou autorisation de localisation.

## Contraintes métier provisoires à vérifier avec le rapport
Séparation des rôles ; e-mail valide et unique ; codes métier uniques ; clés
étrangères existantes ; ordre des arrêts positif et cohérent ; arrivée après départ ;
jours non vides ; capacité positive ; bus disponible et affectation compatible ;
pas de chevauchement des missions d'un bus ; confirmation des suppressions ;
transactions et dépendances ; confidentialité des dossiers ; transitions de statut
et réponse ; annonces publiées visibles seulement aux destinataires ; notifications
privées ; GPS fictif ; cache consultable sans réseau ; suspension hors connexion ;
indicateurs calculés après mutation. Les validations sont appliquées au serveur.
