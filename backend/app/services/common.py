from fastapi import HTTPException
from sqlalchemy import select

from app.models.entities import Line


def require(db, model, resource_id):
    record = db.get(model, resource_id)
    if record is None:
        raise HTTPException(404, 'Ressource introuvable.')
    return record


def line_access(db, line_id, user):
    line = require(db, Line, line_id)
    if user.role != 'ADMIN' and (line.status != 'ACTIVE' or user.line_id != line_id):
        raise HTTPException(404, 'Ligne indisponible.')
    return line


def public(record):
    return {column.name: getattr(record, column.name) for column in record.__table__.columns}


def lock_line(db, line_id):
    line = db.scalar(select(Line).where(Line.id == line_id).with_for_update())
    if not line:
        raise HTTPException(404, 'Ligne introuvable.')
    return line
