# Données de démonstration
Source : backend/app/database/seed.py.
Depuis backend : `python -m app.database.seed` après `alembic upgrade head`.
Les insertions sont recherchées par codes, e-mails, références et titres.
Le seed ne réinitialise pas les modifications existantes et ne supprime rien.
Il recrée les ressources initiales supprimées : ne pas le relancer au milieu
d'un scénario de suppression.
