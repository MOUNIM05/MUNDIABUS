from fastapi import HTTPException
from sqlalchemy import delete, select, update

from app.models.entities import Announcement, Bus, Line, Notification, Schedule, Simulation, Stop
from app.services.common import lock_line, require
from app.services.simulation import expire_simulations


def ready_bus(db, bus_id, line_id=None):
    bus = db.scalar(select(Bus).where(Bus.id == bus_id).with_for_update())
    if not bus:
        raise HTTPException(404, 'Bus introuvable.')
    expire_simulations(db, bus_id)
    if bus.status != 'AVAILABLE':
        raise HTTPException(409, 'Un bus en maintenance ne peut pas être affecté.')
    if line_id and bus.line_id != line_id:
        raise HTTPException(409, "Ce bus n'est pas affecté à cette ligne.")
    return bus


def save_line(db, data, record=None):
    values = data.model_dump(exclude={'bus_id'})
    record = record or Line()
    if record.id:
        lock_line(db, record.id)
    for key, value in values.items():
        setattr(record, key, value)
    db.add(record)
    db.flush()
    if data.bus_id:
        bus = ready_bus(db, data.bus_id)
        if bus.line_id and bus.line_id != record.id:
            raise HTTPException(409, 'Ce bus est déjà affecté à une autre ligne.')
        bus.line_id = record.id
    if record.status == 'DRAFT':
        db.execute(update(Simulation).where(Simulation.line_id == record.id).values(active=False))
    db.flush()
    return record


def save_bus(db, data, record=None):
    if data.line_id:
        lock_line(db, data.line_id)
    if record:
        ready = db.scalar(select(Bus).where(Bus.id == record.id).with_for_update())
        expire_simulations(db, record.id)
        used = db.scalar(select(Schedule.id).where(Schedule.bus_id == record.id).limit(1))
        running = db.scalar(select(Simulation.id).where(Simulation.bus_id == record.id, Simulation.active.is_(True)))
        if (data.status == 'MAINTENANCE' or data.line_id != ready.line_id) and (used or running):
            raise HTTPException(409, 'Retirez les horaires et arrêtez la simulation avant de changer cette affectation.')
    record = record or Bus()
    for key, value in data.model_dump().items():
        setattr(record, key, value)
    db.add(record)
    db.flush()
    return record


def normalize_stops(db, rows):
    # Deux passes évitent les collisions de la contrainte UNIQUE pendant un déplacement.
    for index, row in enumerate(rows):
        row.position = 100000 + index
    db.flush()
    for index, row in enumerate(rows):
        row.position = index + 1
    db.flush()


def save_stop(db, data, record=None):
    line_ids = sorted({data.line_id, record.line_id if record else data.line_id})
    for line_id in line_ids:
        lock_line(db, line_id)
        for simulation in db.scalars(select(Simulation).where(Simulation.line_id == line_id)):
            expire_simulations(db, simulation.bus_id)
        if db.scalar(select(Simulation.id).where(Simulation.line_id == line_id, Simulation.active.is_(True))):
            raise HTTPException(409, 'Arrêtez la simulation avant de modifier son itinéraire.')
    old_line_id = record.line_id if record else None
    rows = list(db.scalars(select(Stop).where(Stop.line_id == data.line_id).order_by(Stop.position)))
    rows = [row for row in rows if record is None or row.id != record.id]
    if data.position > len(rows) + 1:
        raise HTTPException(422, f"L'ordre doit être compris entre 1 et {len(rows) + 1}.")
    record = record or Stop()
    for key, value in data.model_dump(exclude={'position'}).items():
        setattr(record, key, value)
    record.position = 200000
    db.add(record)
    db.flush()
    rows.insert(data.position - 1, record)
    normalize_stops(db, rows)
    if old_line_id and old_line_id != data.line_id:
        old_rows = list(db.scalars(select(Stop).where(Stop.line_id == old_line_id).order_by(Stop.position)))
        normalize_stops(db, old_rows)
    return record


def save_schedule(db, data, record=None):
    line = lock_line(db, data.line_id)
    if line.status != 'ACTIVE':
        raise HTTPException(409, 'Un horaire nécessite une ligne active.')
    ready_bus(db, data.bus_id, data.line_id)
    query = select(Schedule).where(Schedule.bus_id == data.bus_id,
                                  Schedule.departure < data.arrival, Schedule.arrival > data.departure)
    if record:
        query = query.where(Schedule.id != record.id)
    for other in db.scalars(query):
        if set(other.days) & set(data.days):
            raise HTTPException(409, 'Ce bus possède déjà un départ sur ce créneau.')
    record = record or Schedule()
    for key, value in data.model_dump().items():
        setattr(record, key, value)
    db.add(record)
    db.flush()
    return record


def delete_resource(db, model, resource_id, confirmed):
    if not confirmed:
        raise HTTPException(409, 'Confirmation de suppression requise.')
    record = require(db, model, resource_id)
    if model is Line:
        lock_line(db, record.id)
        # Une annonce ciblée ne doit jamais devenir globale à cause du SET NULL.
        announcements = select(Announcement.id).where(Announcement.line_id == record.id)
        db.execute(delete(Notification).where(Notification.announcement_id.in_(announcements)))
        db.execute(update(Announcement).where(Announcement.line_id == record.id).values(status='DRAFT'))
    elif model is Bus:
        expire_simulations(db, record.id)
        if db.scalar(select(Schedule.id).where(Schedule.bus_id == record.id).limit(1)):
            raise HTTPException(409, 'Ce bus possède des horaires ; retirez-les avant suppression.')
        if db.scalar(select(Simulation.id).where(Simulation.bus_id == record.id, Simulation.active.is_(True))):
            raise HTTPException(409, 'Arrêtez la simulation avant suppression du bus.')
        db.execute(delete(Simulation).where(Simulation.bus_id == record.id))
    elif model is Stop:
        lock_line(db, record.line_id)
        for simulation in db.scalars(select(Simulation).where(Simulation.line_id == record.line_id)):
            expire_simulations(db, simulation.bus_id)
        if db.scalar(select(Simulation.id).where(Simulation.line_id == record.line_id, Simulation.active.is_(True))):
            raise HTTPException(409, 'Arrêtez la simulation avant de supprimer un arrêt.')
    db.delete(record)
    db.flush()
    if model is Stop:
        normalize_stops(db, list(db.scalars(select(Stop).where(Stop.line_id == record.line_id).order_by(Stop.position))))
