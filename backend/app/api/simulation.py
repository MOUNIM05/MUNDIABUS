from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException
from sqlalchemy import select

from app.dependencies.auth import AdminUser, CurrentUser, Db
from app.models.entities import Simulation, Stop
from app.schemas.contracts import SimulationIn
from app.services.common import line_access, lock_line, require
from app.services.network import ready_bus

router = APIRouter(prefix='/simulation', tags=['simulation'])


def simulation_view(db, record):
    stops = list(db.scalars(select(Stop).where(Stop.line_id == record.line_id).order_by(Stop.position)))
    start = record.started_at
    if start and start.tzinfo is None:
        start = start.replace(tzinfo=timezone.utc)
    elapsed = max(0, (datetime.now(timezone.utc) - start).total_seconds()) if start else 0
    finished = bool(start and elapsed >= record.duration_seconds)
    progress = 1.0 if finished else min(1.0, elapsed / record.duration_seconds) if record.active else 0.0
    index = min(int(progress * max(1, len(stops) - 1)), max(0, len(stops) - 1))
    current = stops[index] if stops else None
    following = stops[min(index + 1, len(stops) - 1)] if stops else None
    fraction = progress * max(1, len(stops) - 1) - index
    return {'id': record.id, 'line_id': record.line_id, 'bus_id': record.bus_id,
            'active': record.active and not finished, 'finished': finished,
            'progress': progress, 'duration_seconds': record.duration_seconds, 'simulated': True,
            'next_stop': following.name if following else None,
            'eta_seconds': max(0, round(record.duration_seconds - elapsed)) if record.active else None,
            'latitude': current.latitude + (following.latitude - current.latitude) * fraction if current else None,
            'longitude': current.longitude + (following.longitude - current.longitude) * fraction if current else None}


@router.get('')
def current_simulation(db: Db, user: CurrentUser, line_id: int):
    line_access(db, line_id, user)
    record = db.scalar(select(Simulation).where(Simulation.line_id == line_id))
    if not record:
        return {'active': False, 'simulated': True, 'line_id': line_id, 'progress': 0, 'next_stop': None, 'eta_seconds': None}
    return simulation_view(db, record)


@router.post('/start')
def start_simulation(data: SimulationIn, db: Db, user: AdminUser):
    line = lock_line(db, data.line_id)
    if line.status != 'ACTIVE':
        raise HTTPException(409, 'La ligne doit être active.')
    ready_bus(db, data.bus_id, data.line_id)
    stops = list(db.scalars(select(Stop.id).where(Stop.line_id == data.line_id)))
    if len(stops) < 2:
        raise HTTPException(409, 'Deux arrêts au minimum sont nécessaires.')
    other = db.scalar(select(Simulation).where(Simulation.bus_id == data.bus_id, Simulation.active.is_(True),
                                              Simulation.line_id != data.line_id))
    if other and simulation_view(db, other)['active']:
        raise HTTPException(409, 'Ce bus participe déjà à une simulation.')
    record = db.scalar(select(Simulation).where(Simulation.line_id == data.line_id))
    if record and simulation_view(db, record)['active']:
        raise HTTPException(409, 'Une simulation est déjà active sur cette ligne.')
    record = record or Simulation(line_id=data.line_id)
    record.bus_id, record.duration_seconds = data.bus_id, data.duration_seconds
    record.active, record.started_at = True, datetime.now(timezone.utc)
    db.add(record)
    db.flush()
    return simulation_view(db, record)


@router.post('/{simulation_id}/stop')
def stop_simulation(simulation_id: int, db: Db, user: AdminUser):
    record = require(db, Simulation, simulation_id)
    record.active = False
    record.started_at = None
    return simulation_view(db, record)
