from datetime import datetime, timezone

from sqlalchemy import select

from app.models.entities import Simulation


def expire_simulations(db, bus_id):
    """Un trajet terminé ne doit plus bloquer l'entretien ou la réaffectation."""
    now = datetime.now(timezone.utc)
    for record in db.scalars(select(Simulation).where(Simulation.bus_id == bus_id, Simulation.active.is_(True))):
        start = record.started_at
        if start:
            if start.tzinfo is None:
                start = start.replace(tzinfo=timezone.utc)
            if (now - start).total_seconds() >= record.duration_seconds:
                record.active = False
    db.flush()
